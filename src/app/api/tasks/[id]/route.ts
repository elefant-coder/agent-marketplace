import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getTaskById, getUserByClerkId, updateTask } from '@/db/queries';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/tasks/[id]
 * タスク詳細を取得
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

    return NextResponse.json({ task });
  } catch (error) {
    console.error('タスク詳細取得エラー:', error);
    return NextResponse.json(
      { error: 'タスク詳細の取得に失敗しました' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/tasks/[id]
 * タスクを更新
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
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

    // 自分のタスクまたは管理者のみ更新可能
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクを更新する権限がありません' },
        { status: 403 }
      );
    }

    // 完了・失敗済みのタスクは更新不可
    if (['completed', 'failed'].includes(task.status)) {
      return NextResponse.json(
        { error: '完了または失敗したタスクは更新できません' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status, input } = body;

    const updateData: Record<string, unknown> = {};

    if (status && ['pending', 'cancelled'].includes(status)) {
      updateData.status = status;
    }

    if (input && task.status === 'pending') {
      updateData.input = typeof input === 'string' ? input : JSON.stringify(input);
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: '更新するデータがありません' },
        { status: 400 }
      );
    }

    const updatedTask = await updateTask(id, updateData);

    return NextResponse.json({
      task: updatedTask,
      message: 'タスクを更新しました',
    });
  } catch (error) {
    console.error('タスク更新エラー:', error);
    return NextResponse.json(
      { error: 'タスクの更新に失敗しました' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/tasks/[id]
 * タスクをキャンセル
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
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

    // 自分のタスクまたは管理者のみキャンセル可能
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクをキャンセルする権限がありません' },
        { status: 403 }
      );
    }

    // 完了・失敗済みのタスクはキャンセル不可
    if (['completed', 'failed'].includes(task.status)) {
      return NextResponse.json(
        { error: '完了または失敗したタスクはキャンセルできません' },
        { status: 400 }
      );
    }

    // 実行中のタスクもキャンセル不可
    if (task.status === 'in_progress') {
      return NextResponse.json(
        { error: '実行中のタスクはキャンセルできません' },
        { status: 400 }
      );
    }

    const cancelledTask = await updateTask(id, { status: 'cancelled' });

    return NextResponse.json({
      task: cancelledTask,
      message: 'タスクをキャンセルしました',
    });
  } catch (error) {
    console.error('タスクキャンセルエラー:', error);
    return NextResponse.json(
      { error: 'タスクのキャンセルに失敗しました' },
      { status: 500 }
    );
  }
}
