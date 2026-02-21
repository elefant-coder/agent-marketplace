import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { getConnectAccountStatus } from '@/lib/stripe';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/stripe/connect/status
 * Stripe Connect アカウントの状態を取得する
 */
export async function GET() {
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
      return NextResponse.json({
        hasAccount: false,
        status: null,
      });
    }

    // アカウントステータスを取得
    const status = await getConnectAccountStatus(user.stripeConnectAccountId);

    return NextResponse.json({
      hasAccount: true,
      accountId: user.stripeConnectAccountId,
      status,
    });
  } catch (error) {
    console.error('Get connect status error:', error);
    return NextResponse.json(
      { error: 'ステータスの取得に失敗しました' },
      { status: 500 }
    );
  }
}
