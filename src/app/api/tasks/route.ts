import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import {
  getTasksByUser,
  createTask,
  getUserByClerkId,
  getAgentById,
} from '@/db/queries';

/**
 * GET /api/tasks
 * ユーザーのタスク一覧を取得
 */
export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    // ユーザー情報を取得
    const user = await getUserByClerkId(clerkId);

    if (!user) {
      return NextResponse.json(
        { error: 'ユーザーが見つかりません' },
        { status: 404 }
      );
    }

    // クエリパラメータを取得
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // タスク一覧を取得
    const tasks = await getTasksByUser(user.id, { limit, offset });

    return NextResponse.json({
      tasks,
      pagination: {
        limit,
        offset,
        hasMore: tasks.length === limit,
      },
    });
  } catch (error) {
    console.error('タスク一覧取得エラー:', error);
    return NextResponse.json(
      { error: 'タスク一覧の取得に失敗しました' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks
 * 新規タスクを作成
 */
export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      );
    }

    // ユーザー情報を取得
    const user = await getUserByClerkId(clerkId);

    if (!user) {
      return NextResponse.json(
        { error: 'ユーザーが見つかりません' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { agentId, input } = body;

    if (!agentId) {
      return NextResponse.json(
        { error: 'agentIdが必要です' },
        { status: 400 }
      );
    }

    if (!input) {
      return NextResponse.json(
        { error: 'inputが必要です' },
        { status: 400 }
      );
    }

    // エージェントの存在確認
    const agent = await getAgentById(agentId);

    if (!agent) {
      return NextResponse.json(
        { error: 'エージェントが見つかりません' },
        { status: 404 }
      );
    }

    if (agent.status !== 'active') {
      return NextResponse.json(
        { error: 'このエージェントは現在利用できません' },
        { status: 400 }
      );
    }

    // タスクを作成
    const task = await createTask({
      userId: user.id,
      agentId: agent.id,
      input: typeof input === 'string' ? input : JSON.stringify(input),
      status: 'pending',
      cost: agent.pricePerTask || null,
    });

    return NextResponse.json(
      { task, message: 'タスクを作成しました' },
      { status: 201 }
    );
  } catch (error) {
    console.error('タスク作成エラー:', error);
    return NextResponse.json(
      { error: 'タスクの作成に失敗しました' },
      { status: 500 }
    );
  }
}
