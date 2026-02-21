import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import {
  getTaskById,
  getUserByClerkId,
  updateTask,
  createTransaction,
  getAgentById,
} from '@/db/queries';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/tasks/[id]/complete
 * タスクを完了確定（ユーザーがアウトプットを承認）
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

    // 自分のタスクのみ完了確定可能（管理者も可）
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクを完了確定する権限がありません' },
        { status: 403 }
      );
    }

    // 完了済みタスクのみ承認可能
    if (task.status !== 'completed') {
      return NextResponse.json(
        { error: '完了したタスクのみ承認できます' },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { feedback } = body;

    // エージェント情報を取得
    const agent = await getAgentById(task.agentId);

    if (!agent) {
      return NextResponse.json(
        { error: 'エージェント情報が見つかりません' },
        { status: 404 }
      );
    }

    // トランザクションを作成（支払い処理）
    if (task.cost && parseFloat(task.cost) > 0) {
      const platformFeePercent = 0.1; // 10%
      const amount = parseFloat(task.cost);
      const platformFee = Math.ceil(amount * platformFeePercent);
      const developerPayout = amount - platformFee;

      await createTransaction({
        userId: user.id,
        agentId: task.agentId,
        taskId: task.id,
        type: 'purchase',
        status: 'completed',
        amount: task.cost,
        currency: 'JPY',
        platformFee: platformFee.toString(),
        developerPayout: developerPayout.toString(),
      });
    }

    // タスクにフィードバックを保存（オプション）
    const updateData: Record<string, unknown> = {};
    if (feedback) {
      // outputにフィードバックを追加
      try {
        const output = task.output ? JSON.parse(task.output) : {};
        output._userFeedback = feedback;
        updateData.output = JSON.stringify(output);
      } catch {
        // JSONパースに失敗した場合はそのまま追加
        updateData.output = JSON.stringify({
          _originalOutput: task.output,
          _userFeedback: feedback,
        });
      }
    }

    if (Object.keys(updateData).length > 0) {
      await updateTask(id, updateData);
    }

    return NextResponse.json({
      message: 'タスクを完了確定しました',
      task: {
        id: task.id,
        status: 'completed',
        completedAt: task.completedAt,
      },
    });
  } catch (error) {
    console.error('タスク完了確定エラー:', error);
    return NextResponse.json(
      { error: 'タスクの完了確定に失敗しました' },
      { status: 500 }
    );
  }
}
