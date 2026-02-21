import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * POST /api/stripe/connect/link
 * Stripe Connect オンボーディングリンクを生成する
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

    if (!user.stripeConnectAccountId) {
      return NextResponse.json(
        { error: 'Connectアカウントが存在しません。先にアカウントを作成してください。' },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // オンボーディングリンクを生成
    const accountLink = await stripe.accountLinks.create({
      account: user.stripeConnectAccountId,
      refresh_url: `${baseUrl}/seller/settings?stripe=refresh`,
      return_url: `${baseUrl}/seller/settings?stripe=complete`,
      type: 'account_onboarding',
    });

    return NextResponse.json({
      url: accountLink.url,
      expiresAt: accountLink.expires_at,
    });
  } catch (error) {
    console.error('Account link creation error:', error);
    return NextResponse.json(
      { error: 'オンボーディングリンクの生成に失敗しました' },
      { status: 500 }
    );
  }
}
