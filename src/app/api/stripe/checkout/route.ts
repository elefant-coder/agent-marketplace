import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { stripe, calculateApplicationFee, formatAmountForStripe } from '@/lib/stripe';
import { db } from '@/db';
import { agents, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface CheckoutRequest {
  agentId: string;
}

/**
 * POST /api/stripe/checkout
 * Stripe Checkout セッションを作成する
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    const body: CheckoutRequest = await request.json();
    const { agentId } = body;

    if (!agentId) {
      return NextResponse.json(
        { error: 'agentIdが必要です' },
        { status: 400 }
      );
    }

    // エージェント情報を取得
    const [agent] = await db
      .select()
      .from(agents)
      .where(eq(agents.id, agentId))
      .limit(1);

    if (!agent) {
      return NextResponse.json(
        { error: 'エージェントが見つかりません' },
        { status: 404 }
      );
    }

    if (agent.status !== 'active') {
      return NextResponse.json(
        { error: 'このエージェントは購入できません' },
        { status: 400 }
      );
    }

    // 出品者情報を取得
    const [seller] = await db
      .select()
      .from(users)
      .where(eq(users.id, agent.developerId))
      .limit(1);

    if (!seller) {
      return NextResponse.json(
        { error: '出品者が見つかりません' },
        { status: 404 }
      );
    }

    if (!seller.stripeConnectAccountId) {
      return NextResponse.json(
        { error: '出品者の決済設定が完了していません' },
        { status: 400 }
      );
    }

    // 購入者情報を取得
    const [buyer] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (!buyer) {
      return NextResponse.json(
        { error: '購入者情報が見つかりません' },
        { status: 404 }
      );
    }

    // 自分のエージェントは購入できない
    if (agent.developerId === buyer.id) {
      return NextResponse.json(
        { error: '自分のエージェントは購入できません' },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const price = Number(agent.pricePerTask) || 0;

    // プラットフォーム手数料を計算（10%）
    const applicationFeeAmount = calculateApplicationFee(price);

    // Checkout セッションを作成
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'jpy',
            product_data: {
              name: agent.name,
              description: agent.description || undefined,
              images: agent.iconUrl ? [agent.iconUrl] : undefined,
            },
            unit_amount: formatAmountForStripe(price),
          },
          quantity: 1,
        },
      ],
      // Stripe Connect: 出品者に直接支払い、手数料を徴収
      payment_intent_data: {
        application_fee_amount: formatAmountForStripe(applicationFeeAmount),
        transfer_data: {
          destination: seller.stripeConnectAccountId!,
        },
      },
      customer_email: buyer.email ?? undefined,
      metadata: {
        agentId: agent.id.toString(),
        buyerId: buyer.id.toString(),
        sellerId: seller.id.toString(),
        buyerClerkId: userId,
      },
      success_url: `${baseUrl}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/agents/${agent.id}?canceled=true`,
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Checkout session creation error:', error);
    return NextResponse.json(
      { error: '決済セッションの作成に失敗しました' },
      { status: 500 }
    );
  }
}
