import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import {
  getTaskById,
  getUserByClerkId,
  createReview,
  getReviewsByAgent,
} from '@/db/queries';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/tasks/[id]/review
 * タスクに関連するレビューを取得
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    const user = await getUserByClerkId(clerkId);

    if (!user) {
      return NextResponse.json(
        { error: 'ユーザーが見つかりません' },
        { status: 404 }
      );
    }

    const { id } = await params;
    const task = await getTaskById(id);

    if (!task) {
      return NextResponse.json(
        { error: 'タスクが見つかりません' },
        { status: 404 }
      );
    }

    // 自分のタスクまたは管理者のみアクセス可能
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクにアクセスする権限がありません' },
        { status: 403 }
      );
    }

    // このエージェントのレビューを取得
    const reviews = await getReviewsByAgent(task.agentId, { limit: 10 });

    // このタスクに関連するレビューをフィルタ
    const taskReview = reviews.find((r) => r.taskId === id);

    return NextResponse.json({
      taskReview,
      agentReviews: reviews,
    });
  } catch (error) {
    console.error('レビュー取得エラー:', error);
    return NextResponse.json(
      { error: 'レビューの取得に失敗しました' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks/[id]/review
 * タスクに対するレビューを投稿
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    const user = await getUserByClerkId(clerkId);

    if (!user) {
      return NextResponse.json(
        { error: 'ユーザーが見つかりません' },
        { status: 404 }
      );
    }

    const { id } = await params;
    const task = await getTaskById(id);

    if (!task) {
      return NextResponse.json(
        { error: 'タスクが見つかりません' },
        { status: 404 }
      );
    }

    // 自分のタスクのみレビュー可能
    if (task.userId !== user.id) {
      return NextResponse.json(
        { error: 'このタスクにレビューを投稿する権限がありません' },
        { status: 403 }
      );
    }

    // 完了済みタスクのみレビュー可能
    if (task.status !== 'completed') {
      return NextResponse.json(
        { error: '完了したタスクのみレビューを投稿できます' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { rating, title, comment } = body;

    // バリデーション
    if (rating === undefined || rating === null) {
      return NextResponse.json(
        { error: 'rating（1-5）が必要です' },
        { status: 400 }
      );
    }

    const ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json(
        { error: 'ratingは1〜5の整数で指定してください' },
        { status: 400 }
      );
    }

    // 既存のレビューをチェック
    const existingReviews = await getReviewsByAgent(task.agentId);
    const alreadyReviewed = existingReviews.some(
      (r) => r.taskId === id && r.userId === user.id
    );

    if (alreadyReviewed) {
      return NextResponse.json(
        { error: 'このタスクには既にレビューを投稿済みです' },
        { status: 400 }
      );
    }

    // レビューを作成
    const review = await createReview({
      userId: user.id,
      agentId: task.agentId,
      taskId: task.id,
      rating: ratingNum,
      title: title || null,
      comment: comment || null,
      isVerified: true, // タスク経由のレビューは検証済み
    });

    return NextResponse.json(
      {
        review,
        message: 'レビューを投稿しました',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('レビュー投稿エラー:', error);
    return NextResponse.json(
      { error: 'レビューの投稿に失敗しました' },
      { status: 500 }
    );
  }
}
