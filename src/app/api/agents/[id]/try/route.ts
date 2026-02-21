import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getAgentById, getUserByClerkId, createTask, completeTask, failTask } from "@/db/queries";
import { tryAgentSchema } from "../../validation";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

interface TryResult {
  success: boolean;
  taskId: string;
  output?: unknown;
  error?: string;
  executionTime: number;
}

/**
 * POST /api/agents/[id]/try
 * エージェントのお試し実行を行う
 */
export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // UUIDのバリデーション
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: "無効なエージェントIDです" },
        { status: 400 }
      );
    }

    const user = await getUserByClerkId(userId);

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 }
      );
    }

    const agent = await getAgentById(id);

    if (!agent) {
      return NextResponse.json(
        { error: "エージェントが見つかりません" },
        { status: 404 }
      );
    }

    // アクティブでないエージェントは所有者・管理者のみ試用可能
    if (agent.status !== "active") {
      if (user.id !== agent.developerId && user.role !== "admin") {
        return NextResponse.json(
          { error: "このエージェントは現在利用できません" },
          { status: 403 }
        );
      }
    }

    if (!agent.apiEndpoint) {
      return NextResponse.json(
        { error: "APIエンドポイントが設定されていません" },
        { status: 400 }
      );
    }

    // リクエストボディをパース
    const body = await request.json();

    const validationResult = tryAgentSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "入力内容に誤りがあります", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { input, timeout } = validationResult.data;

    // configSchemaがある場合、入力を検証
    if (agent.configSchema) {
      try {
        const schema = JSON.parse(agent.configSchema);
        const validationError = validateInput(input, schema);
        if (validationError) {
          return NextResponse.json(
            { error: validationError },
            { status: 400 }
          );
        }
      } catch {
        // スキーマのパースに失敗した場合は検証をスキップ
        console.warn("Failed to parse config schema:", agent.configSchema);
      }
    }

    // タスクを作成
    const task = await createTask({
      userId: user.id,
      agentId: agent.id,
      input: JSON.stringify(input),
      status: "pending",
    });

    // エージェントを実行
    const result = await executeAgent(agent.apiEndpoint, input, timeout, task.id);

    // タスクを更新
    if (result.success) {
      await completeTask(task.id, JSON.stringify(result.output), result.executionTime);
    } else {
      await failTask(task.id, result.error || "Unknown error");
    }

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Failed to try agent:", error);
    return NextResponse.json(
      { error: "エージェントの実行に失敗しました" },
      { status: 500 }
    );
  }
}

/**
 * エージェントを実行
 */
async function executeAgent(
  endpoint: string,
  input: Record<string, unknown>,
  timeout: number,
  taskId: string
): Promise<TryResult> {
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    // エージェントのexecuteエンドポイントを呼び出し
    const executeUrl = new URL("/execute", endpoint).toString();

    const response = await fetch(executeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "AgentMarketplace/1.0",
        "X-Task-Id": taskId,
      },
      body: JSON.stringify({
        input,
        taskId,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      let errorMessage: string;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || `HTTP ${response.status}`;
      } catch {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }

      return {
        success: false,
        taskId,
        error: errorMessage,
        executionTime,
      };
    }

    let output: unknown;
    try {
      output = await response.json();
    } catch {
      output = { rawResponse: await response.text() };
    }

    return {
      success: true,
      taskId,
      output,
      executionTime,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const executionTime = Date.now() - startTime;

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        return {
          success: false,
          taskId,
          error: `タイムアウト（${timeout}ms）`,
          executionTime,
        };
      }

      return {
        success: false,
        taskId,
        error: error.message,
        executionTime,
      };
    }

    return {
      success: false,
      taskId,
      error: "不明なエラーが発生しました",
      executionTime,
    };
  }
}

/**
 * 入力値をスキーマで検証（簡易版）
 */
function validateInput(
  input: Record<string, unknown>,
  schema: { required?: string[]; properties?: Record<string, { type?: string }> }
): string | null {
  // 必須フィールドのチェック
  if (schema.required) {
    for (const field of schema.required) {
      if (!(field in input) || input[field] === null || input[field] === undefined) {
        return `必須フィールド「${field}」がありません`;
      }
    }
  }

  // 型チェック
  if (schema.properties) {
    for (const [field, prop] of Object.entries(schema.properties)) {
      if (field in input && input[field] !== null && input[field] !== undefined) {
        const value = input[field];
        const expectedType = prop.type;

        if (expectedType) {
          let actualType: string = typeof value;
          if (actualType === "object" && Array.isArray(value)) {
            actualType = "array";
          }

          if (expectedType !== actualType) {
            return `フィールド「${field}」の型が不正です（期待: ${expectedType}、実際: ${actualType}）`;
          }
        }
      }
    }
  }

  return null;
}
