import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getAgentById, getUserByClerkId } from "@/db/queries";
import { testEndpointSchema } from "../../validation";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

interface EndpointTestResult {
  success: boolean;
  status?: number;
  statusText?: string;
  responseTime: number;
  headers?: Record<string, string>;
  error?: string;
  healthCheck?: {
    healthy: boolean;
    version?: string;
    capabilities?: string[];
  };
}

/**
 * POST /api/agents/[id]/test
 * エージェントのエンドポイント接続テストを実行する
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

    // 所有者または管理者のみテスト可能
    if (user.id !== agent.developerId && user.role !== "admin") {
      return NextResponse.json(
        { error: "このエージェントをテストする権限がありません" },
        { status: 403 }
      );
    }

    if (!agent.apiEndpoint) {
      return NextResponse.json(
        { error: "APIエンドポイントが設定されていません" },
        { status: 400 }
      );
    }

    // リクエストボディのパース
    let body = {};
    try {
      body = await request.json();
    } catch {
      // ボディなしでもOK
    }

    const validationResult = testEndpointSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "無効なパラメータです", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { timeout } = validationResult.data;

    // エンドポイントテストを実行
    const result = await testEndpoint(agent.apiEndpoint, timeout);

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Failed to test endpoint:", error);
    return NextResponse.json(
      { error: "エンドポイントテストに失敗しました" },
      { status: 500 }
    );
  }
}

/**
 * エンドポイントの接続テストを実行
 */
async function testEndpoint(
  endpoint: string,
  timeout: number
): Promise<EndpointTestResult> {
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    // まずヘルスチェックエンドポイントを試す
    const healthUrl = new URL("/health", endpoint).toString();
    
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "User-Agent": "AgentMarketplace/1.0",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    // レスポンスヘッダーを取得
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    // ヘルスチェックレスポンスをパース
    let healthCheck: EndpointTestResult["healthCheck"];
    if (response.ok) {
      try {
        const data = await response.json();
        healthCheck = {
          healthy: data.healthy !== undefined ? data.healthy : (data.status === "ok" || true),
          version: data.version,
          capabilities: data.capabilities,
        };
      } catch {
        healthCheck = { healthy: response.ok };
      }
    }

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      responseTime,
      headers,
      healthCheck,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        return {
          success: false,
          responseTime,
          error: `タイムアウト（${timeout}ms）`,
        };
      }

      // ヘルスエンドポイントが404の場合、ルートエンドポイントを試す
      if (error.message.includes("404")) {
        return await testRootEndpoint(endpoint, timeout);
      }

      return {
        success: false,
        responseTime,
        error: error.message,
      };
    }

    return {
      success: false,
      responseTime,
      error: "不明なエラーが発生しました",
    };
  }
}

/**
 * ルートエンドポイントのテスト（ヘルスエンドポイントがない場合のフォールバック）
 */
async function testRootEndpoint(
  endpoint: string,
  timeout: number
): Promise<EndpointTestResult> {
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(endpoint, {
      method: "HEAD",
      headers: {
        "User-Agent": "AgentMarketplace/1.0",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      success: response.ok || response.status === 405, // 405はHEADが許可されていないだけ
      status: response.status,
      statusText: response.statusText,
      responseTime,
      headers,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        return {
          success: false,
          responseTime,
          error: `タイムアウト（${timeout}ms）`,
        };
      }

      return {
        success: false,
        responseTime,
        error: error.message,
      };
    }

    return {
      success: false,
      responseTime,
      error: "不明なエラーが発生しました",
    };
  }
}
