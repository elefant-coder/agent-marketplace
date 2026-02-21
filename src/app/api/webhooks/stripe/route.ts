import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { db } from '@/db';
import { tasks, agents, users, transactions } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * POST /api/webhooks/stripe
 * Stripe Webhook を処理する
 */
export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    console.error('Missing stripe-signature header');
    return NextResponse.json(
      { error: 'Missing signature' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'checkout.session.expired':
        await handleCheckoutSessionExpired(event.data.object as Stripe.Checkout.Session);
        break;

      case 'account.updated':
        await handleAccountUpdated(event.data.object as Stripe.Account);
        break;

      case 'payment_intent.succeeded':
        console.log('Payment succeeded:', event.data.object.id);
        break;

      case 'payment_intent.payment_failed':
        console.log('Payment failed:', event.data.object.id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

/**
 * Checkout セッション完了時の処理
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout session completed:', session.id);

  const { taskId } = session.metadata || {};

  if (!taskId) {
    console.error('Missing taskId in checkout session metadata');
    return;
  }

  // タスクを取得
  const [task] = await db
    .select()
    .from(tasks)
    .where(eq(tasks.id, taskId))
    .limit(1);

  if (!task) {
    console.error('Task not found:', taskId);
    return;
  }

  // タスクを in_progress に更新
  await db
    .update(tasks)
    .set({
      status: 'in_progress',
      startedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, taskId));

  // トランザクション記録を作成
  await db.insert(transactions).values({
    userId: task.userId,
    agentId: task.agentId,
    taskId: task.id,
    type: 'purchase',
    amount: String((session.amount_total || 0) / 100), // 円単位に変換
    status: 'completed',
  });

  // エージェントの統計を更新
  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.id, task.agentId))
    .limit(1);

  if (agent) {
    await db
      .update(agents)
      .set({
        totalTasks: (agent.totalTasks || 0) + 1,
        updatedAt: new Date(),
      })
      .where(eq(agents.id, task.agentId));
  }

  console.log('Task updated to in_progress:', taskId);

  // エージェント実行をトリガー（非同期）
  try {
    await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/tasks/${taskId}/execute`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Failed to trigger task execution:', error);
  }
}

/**
 * Checkout セッション期限切れ時の処理
 */
async function handleCheckoutSessionExpired(session: Stripe.Checkout.Session) {
  console.log('Checkout session expired:', session.id);

  const { taskId } = session.metadata || {};

  if (taskId) {
    await db
      .update(tasks)
      .set({
        status: 'cancelled',
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, taskId));
  }
}

/**
 * Connect アカウント更新時の処理
 */
async function handleAccountUpdated(account: Stripe.Account) {
  console.log('Account updated:', account.id);

  const onboardingComplete = account.details_submitted && account.charges_enabled;

  console.log('User stripe status updated:', {
    accountId: account.id,
    onboardingComplete,
  });
}
