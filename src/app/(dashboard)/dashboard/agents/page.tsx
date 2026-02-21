export const dynamic = "force-dynamic";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, MoreVertical, Eye, Edit, Trash2, Bot } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock data - replace with real data from database
const agents = [
  {
    id: "1",
    name: "コード分析AI",
    description: "コードの品質を分析し、改善提案を行うエージェント",
    price: 2980,
    status: "published",
    sales: 8,
    views: 245,
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    name: "翻訳エージェント",
    description: "日本語⇔英語の高精度な翻訳を提供",
    price: 1980,
    status: "published",
    sales: 3,
    views: 156,
    createdAt: "2024-01-05",
  },
  {
    id: "3",
    name: "データ整理AI",
    description: "CSVやExcelデータを自動で整理・分析",
    price: 4980,
    status: "draft",
    sales: 0,
    views: 0,
    createdAt: "2024-01-10",
  },
  {
    id: "4",
    name: "メール自動返信",
    description: "ビジネスメールの自動返信を生成",
    price: 3980,
    status: "published",
    sales: 1,
    views: 89,
    createdAt: "2024-01-12",
  },
];

export default function AgentsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">エージェント一覧</h2>
          <p className="text-muted-foreground">
            登録済みのエージェントを管理します
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/agents/new">
            <Plus className="mr-2 h-4 w-4" />
            新規登録
          </Link>
        </Button>
      </div>

      {/* Agents Grid */}
      {agents.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-12">
          <Bot className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">エージェントがありません</h3>
          <p className="text-muted-foreground text-sm mb-4">
            最初のエージェントを登録してみましょう
          </p>
          <Button asChild>
            <Link href="/dashboard/agents/new">
              <Plus className="mr-2 h-4 w-4" />
              エージェントを登録
            </Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{agent.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {agent.description}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Eye className="mr-2 h-4 w-4" />
                        プレビュー
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="mr-2 h-4 w-4" />
                        編集
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        削除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xl font-bold">
                    ¥{agent.price.toLocaleString()}
                  </span>
                  <Badge
                    variant={agent.status === "published" ? "default" : "secondary"}
                  >
                    {agent.status === "published" ? "公開中" : "下書き"}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{agent.sales}件の販売</span>
                  <span>{agent.views}回の閲覧</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
