import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import {
  getTaskById,
  getUserByClerkId,
  updateTask,
  completeTask,
  failTask,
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
 * エージェントのMCPエンドポイントを呼び出す（修正リクエスト）
 */
async function callAgentRevision(
  endpoint: string,
  originalInput: Record<string, unknown>,
  originalOutput: unknown,
  revisionRequest: string,
  taskId: string
): Promise<MCPResponse> {
  const request: MCPRequest = {
    jsonrpc: '2.0',
    id: `${taskId}-revision-${Date.now()}`,
    method: 'revise',
    params: {
      originalInput,
      originalOutput,
      revisionRequest,
    },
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
 * POST /api/tasks/[id]/revision
 * 修正依頼を送信（エージェントに再実行を要求）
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

    // 自分のタスクまたは管理者のみ修正依頼可能
    if (task.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'このタスクに修正依頼を送る権限がありません' },
        { status: 403 }
      );
    }

    // 完了済みタスクのみ修正依頼可能
    if (task.status !== 'completed') {
      return NextResponse.json(
        { error: '完了したタスクのみ修正依頼を送れます' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { revisionRequest, feedback } = body;

    if (!revisionRequest && !feedback) {
      return NextResponse.json(
        { error: '修正依頼内容（revisionRequest または feedback）が必要です' },
        { status: 400 }
      );
    }

    const revisionText = revisionRequest || feedback;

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
    });

    const startTime = Date.now();

    try {
      // オリジナルの入出力をパース
      const originalInput = JSON.parse(task.input);
      const originalOutput = task.output ? JSON.parse(task.output) : null;

      // エージェントのMCPエンドポイントを呼び出し（修正リクエスト）
      const mcpResponse = await callAgentRevision(
        task.agent.apiEndpoint,
        originalInput,
        originalOutput,
        revisionText,
        id
      );

      const executionTimeMs = Date.now() - startTime;

      if (mcpResponse.error) {
        // エラーレスポンスの場合
        const failedTask = await failTask(
          id,
          mcpResponse.error.message || '修正実行エラー'
        );

        return NextResponse.json({
          task: failedTask,
          error: mcpResponse.error,
          message: '修正依頼の実行に失敗しました',
        });
      }

      // 成功の場合 - 修正履歴を保存
      const revisionHistory = {
        revisedAt: new Date().toISOString(),
        revisionRequest: revisionText,
        previousOutput: originalOutput,
        newOutput: mcpResponse.result,
      };

      const newOutput = {
        ...mcpResponse.result as Record<string, unknown>,
        _revisionHistory: [
          ...(originalOutput?._revisionHistory || []),
          revisionHistory,
        ],
      };

      const completedTask = await completeTask(
        id,
        JSON.stringify(newOutput),
        (task.executionTimeMs || 0) + executionTimeMs
      );

      return NextResponse.json({
        task: completedTask,
        result: mcpResponse.result,
        message: '修正依頼を実行しました',
      });
    } catch (executionError) {
      // 実行中にエラーが発生した場合
      const errorMessage =
        executionError instanceof Error
          ? executionError.message
          : '修正依頼の実行中にエラーが発生しました';

      const failedTask = await failTask(id, errorMessage);

      return NextResponse.json(
        {
          task: failedTask,
          error: errorMessage,
          message: '修正依頼の実行に失敗しました',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('修正依頼エラー:', error);
    return NextResponse.json(
      { error: '修正依頼の送信に失敗しました' },
      { status: 500 }
    );
  }
}
