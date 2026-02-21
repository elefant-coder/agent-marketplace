import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * POST /api/stripe/connect
 * Stripe Connect アカウントを作成する
 */
export async function POST() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    // ユーザー情報を取得
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: 'ユーザーが見つかりません' },
        { status: 404 }
      );
    }

    // 既にConnectアカウントがある場合
    if (user.stripeConnectAccountId) {
      return NextResponse.json({
        accountId: user.stripeConnectAccountId,
        message: '既にConnectアカウントが存在します',
      });
    }

    // Stripe Connect Express アカウントを作成
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'JP',
      email: user.email ?? undefined,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: 'individual',
      metadata: {
        userId: user.id.toString(),
        clerkId: userId,
      },
    });

    // データベースにアカウントIDを保存
    await db
      .update(users)
      .set({
        stripeConnectAccountId: account.id,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      accountId: account.id,
      message: 'Connectアカウントを作成しました',
    });
  } catch (error) {
    console.error('Connect account creation error:', error);
    return NextResponse.json(
      { error: 'Connectアカウントの作成に失敗しました' },
      { status: 500 }
    );
  }
}
