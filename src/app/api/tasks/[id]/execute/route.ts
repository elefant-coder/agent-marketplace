import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import {
  getTaskById,
  getUserByClerkId,
  updateTask,
  completeTask,
  failTask,
  incrementAgentTaskCount,
} from '@/db/queries';

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface MCPRequest {
  jsonrpc: '2.0';
  id: string;
  method: string;
  params: Record<string, unknown>;
}

interface MCPResponse {
  jsonrpc: '2.0';
  id: string;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

/**
 * エージェントのMCPエンドポイントを呼び出す
 */
async function callAgentMCP(
  endpoint: string,
  input: Record<string, unknown>,
  taskId: string
): Promise<MCPResponse> {
  const request: MCPRequest = {
    jsonrpc: '2.0',
    id: taskId,
    method: 'execute',
    params: input,
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`MCPエンドポイントエラー: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * POST /api/tasks/[id]/execute
 * タスクを実行（エージェントのMCPエンドポイントを呼び出し）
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

    // 自分のタスクまたは管理者のみ実行可能
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクを実行する権限がありません' },
        { status: 403 }
      );
    }

    // 保留中のタスクのみ実行可能
    if (task.status !== 'pending') {
      return NextResponse.json(
        { error: '保留中のタスクのみ実行できます' },
        { status: 400 }
      );
    }

    // エージェント情報を確認
    if (!task.agent) {
      return NextResponse.json(
        { error: 'エージェント情報が見つかりません' },
        { status: 404 }
      );
    }

    if (!task.agent.apiEndpoint) {
      return NextResponse.json(
        { error: 'エージェントのAPIエンドポイントが設定されていません' },
        { status: 400 }
      );
    }

    // タスクを実行中に更新
    await updateTask(id, {
      status: 'in_progress',
      startedAt: new Date(),
    });

    const startTime = Date.now();

    try {
      // エージェントのMCPエンドポイントを呼び出し
      const input = JSON.parse(task.input);
      const mcpResponse = await callAgentMCP(
        task.agent.apiEndpoint,
        input,
        id
      );

      const executionTimeMs = Date.now() - startTime;

      if (mcpResponse.error) {
        // エラーレスポンスの場合
        const failedTask = await failTask(
          id,
          mcpResponse.error.message || 'エージェント実行エラー'
        );

        return NextResponse.json({
          task: failedTask,
          error: mcpResponse.error,
          message: 'タスクの実行に失敗しました',
        });
      }

      // 成功の場合
      const completedTask = await completeTask(
        id,
        JSON.stringify(mcpResponse.result),
        executionTimeMs
      );

      // エージェントのタスク数をインクリメント
      await incrementAgentTaskCount(task.agentId);

      return NextResponse.json({
        task: completedTask,
        result: mcpResponse.result,
        message: 'タスクを実行しました',
      });
    } catch (executionError) {
      // 実行中にエラーが発生した場合
      const errorMessage =
        executionError instanceof Error
          ? executionError.message
          : 'タスク実行中にエラーが発生しました';

      const failedTask = await failTask(id, errorMessage);

      return NextResponse.json(
        {
          task: failedTask,
          error: errorMessage,
          message: 'タスクの実行に失敗しました',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('タスク実行エラー:', error);
    return NextResponse.json(
      { error: 'タスクの実行に失敗しました' },
      { status: 500 }
    );
  }
}
