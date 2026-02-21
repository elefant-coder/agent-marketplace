import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import {
  getAgentById,
  updateAgent,
  deleteAgent,
  getUserByClerkId,
} from "@/db/queries";
import { updateAgentSchema } from "../validation";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/agents/[id]
 * エージェント詳細を取得する
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;

    // UUIDのバリデーション
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: "無効なエージェントIDです" },
        { status: 400 }
      );
    }

    const agent = await getAgentById(id);

    if (!agent) {
      return NextResponse.json(
        { error: "エージェントが見つかりません" },
        { status: 404 }
      );
    }

    // 非公開エージェントの場合は所有者のみ閲覧可能
    if (agent.status !== "active") {
      const { userId } = await auth();
      
      if (!userId) {
        return NextResponse.json(
          { error: "エージェントが見つかりません" },
          { status: 404 }
        );
      }

      const user = await getUserByClerkId(userId);
      
      if (!user || (user.id !== agent.developerId && user.role !== "admin")) {
        return NextResponse.json(
          { error: "エージェントが見つかりません" },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ agent });
  } catch (error) {
    console.error("Failed to fetch agent:", error);
    return NextResponse.json(
      { error: "エージェントの取得に失敗しました" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/agents/[id]
 * エージェント情報を更新する
 */
export async function PATCH(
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

    // 所有者または管理者のみ更新可能
    if (user.id !== agent.developerId && user.role !== "admin") {
      return NextResponse.json(
        { error: "このエージェントを更新する権限がありません" },
        { status: 403 }
      );
    }

    const body = await request.json();

    // バリデーション
    const validationResult = updateAgentSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "入力内容に誤りがあります", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // ステータス変更の制限（draft -> pending_reviewのみユーザーが変更可能）
    if (data.status && user.role !== "admin") {
      if (agent.status === "draft" && data.status !== "pending_review") {
        return NextResponse.json(
          { error: "下書きからはレビュー申請のみ可能です" },
          { status: 400 }
        );
      }
      if (agent.status !== "draft" && agent.status !== data.status) {
        return NextResponse.json(
          { error: "ステータスの変更は管理者のみ可能です" },
          { status: 403 }
        );
      }
    }

    // publishedAtを設定（active に変更時）
    const updateData: Record<string, unknown> = { ...data };
    if (data.status === "active" && agent.status !== "active") {
      updateData.publishedAt = new Date();
    }

    const updatedAgent = await updateAgent(id, updateData);

    return NextResponse.json({ agent: updatedAgent });
  } catch (error: unknown) {
    console.error("Failed to update agent:", error);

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
      { error: "エージェントの更新に失敗しました" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/agents/[id]
 * エージェントを削除する
 */
export async function DELETE(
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

    // 所有者または管理者のみ削除可能
    if (user.id !== agent.developerId && user.role !== "admin") {
      return NextResponse.json(
        { error: "このエージェントを削除する権限がありません" },
        { status: 403 }
      );
    }

    // アクティブなサブスクリプションがある場合は削除不可
    if (agent.status === "active" && (agent.totalTasks ?? 0) > 0) {
      return NextResponse.json(
        { error: "利用実績のあるエージェントは削除できません。アーカイブしてください。" },
        { status: 400 }
      );
    }

    await deleteAgent(id);

    return NextResponse.json({ message: "エージェントを削除しました" });
  } catch (error) {
    console.error("Failed to delete agent:", error);
    return NextResponse.json(
      { error: "エージェントの削除に失敗しました" },
      { status: 500 }
    );
  }
}
