import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import {
  createAgent,
  getActiveAgents,
  getAgentsByDeveloper,
  getUserByClerkId,
} from "@/db/queries";
import {
  createAgentSchema,
  agentQuerySchema,
} from "./validation";

/**
 * GET /api/agents
 * エージェント一覧を取得する
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // クエリパラメータをパース
    const queryResult = agentQuerySchema.safeParse({
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      limit: searchParams.get("limit") || undefined,
      offset: searchParams.get("offset") || undefined,
      developerId: searchParams.get("developerId") || undefined,
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { error: "無効なクエリパラメータです", details: queryResult.error.flatten() },
        { status: 400 }
      );
    }

    const { category, search, limit, offset, developerId } = queryResult.data;

    let agents;
    
    if (developerId) {
      // 特定の開発者のエージェント一覧
      agents = await getAgentsByDeveloper(developerId);
    } else {
      // アクティブなエージェント一覧（公開済み）
      agents = await getActiveAgents({ category, search, limit, offset });
    }

    return NextResponse.json({
      agents,
      pagination: {
        limit,
        offset,
        hasMore: agents.length === limit,
      },
    });
  } catch (error) {
    console.error("Failed to fetch agents:", error);
    return NextResponse.json(
      { error: "エージェント一覧の取得に失敗しました" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/agents
 * 新規エージェントを登録する
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "認証が必要です" },
        { status: 401 }
      );
    }

    // ユーザー情報を取得
    const user = await getUserByClerkId(userId);

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 }
      );
    }

    // 開発者権限をチェック
    if (user.role !== "developer" && user.role !== "admin") {
      return NextResponse.json(
        { error: "エージェントを作成するには開発者権限が必要です" },
        { status: 403 }
      );
    }

    const body = await request.json();

    // バリデーション
    const validationResult = createAgentSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "入力内容に誤りがあります", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // エージェントを作成
    const agent = await createAgent({
      developerId: user.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      longDescription: data.longDescription || null,
      iconUrl: data.iconUrl || null,
      bannerUrl: data.bannerUrl || null,
      category: data.category,
      tags: data.tags || null,
      pricePerTask: data.pricePerTask || null,
      monthlyPrice: data.monthlyPrice || null,
      isFreeTier: data.isFreeTier ?? false,
      apiEndpoint: data.apiEndpoint || null,
      configSchema: data.configSchema || null,
      status: "draft",
    });

    return NextResponse.json({ agent }, { status: 201 });
  } catch (error: unknown) {
    console.error("Failed to create agent:", error);

    // スラッグ重複エラーのハンドリング
    if (
      error instanceof Error &&
      error.message.includes("unique constraint") &&
      error.message.includes("slug")
    ) {
      return NextResponse.json(
        { error: "このスラッグは既に使用されています" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "エージェントの作成に失敗しました" },
      { status: 500 }
    );
  }
}
