export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AgentList } from "@/components/agents/agent-list";
import { Skeleton } from "@/components/ui/skeleton";

// Mock data for demonstration
const mockAgents = [
  {
    id: "1",
    name: "ドキュメント要約AI",
    slug: "document-summarizer",
    description: "長文のドキュメントを自動的に要約し、重要なポイントを抽出します。",
    category: "productivity",
    pricePerTask: "100",
    averageRating: "4.8",
    reviewCount: 156,
    totalTasks: 3420,
    tags: ["要約", "ドキュメント", "テキスト処理"],
  },
  {
    id: "2",
    name: "SNS投稿ジェネレーター",
    slug: "sns-post-generator",
    description: "ブランドに合わせたSNS投稿文を自動生成。複数プラットフォーム対応。",
    category: "marketing",
    pricePerTask: "50",
    averageRating: "4.5",
    reviewCount: 89,
    totalTasks: 1890,
    tags: ["SNS", "マーケティング", "コンテンツ生成"],
  },
  {
    id: "3",
    name: "コードレビューアシスタント",
    slug: "code-review-assistant",
    description: "プルリクエストを自動分析し、改善点やバグの可能性を指摘します。",
    category: "development",
    monthlyPrice: "2980",
    averageRating: "4.9",
    reviewCount: 234,
    totalTasks: 8920,
    tags: ["開発", "コードレビュー", "品質管理"],
  },
  {
    id: "4",
    name: "カスタマーサポートBot",
    slug: "customer-support-bot",
    description: "よくある質問への自動回答とチケット分類を行うサポートエージェント。",
    category: "support",
    monthlyPrice: "4980",
    averageRating: "4.6",
    reviewCount: 67,
    totalTasks: 15600,
    tags: ["サポート", "チャットボット", "自動応答"],
  },
  {
    id: "5",
    name: "データ分析レポーター",
    slug: "data-analysis-reporter",
    description: "CSVやExcelデータを分析し、インサイトとビジュアルレポートを生成。",
    category: "data",
    pricePerTask: "200",
    averageRating: "4.7",
    reviewCount: 112,
    totalTasks: 2340,
    tags: ["データ分析", "レポート", "可視化"],
  },
  {
    id: "6",
    name: "メール返信アシスタント",
    slug: "email-reply-assistant",
    description: "ビジネスメールの返信文を自動生成。トーンや長さを調整可能。",
    category: "productivity",
    isFreeTier: true,
    averageRating: "4.3",
    reviewCount: 445,
    totalTasks: 12300,
    tags: ["メール", "ビジネス", "文章生成"],
  },
];

const categories = [
  { value: "all", label: "すべてのカテゴリ" },
  { value: "productivity", label: "生産性" },
  { value: "marketing", label: "マーケティング" },
  { value: "sales", label: "セールス" },
  { value: "support", label: "サポート" },
  { value: "development", label: "開発" },
  { value: "data", label: "データ分析" },
];

const sortOptions = [
  { value: "popular", label: "人気順" },
  { value: "rating", label: "評価順" },
  { value: "newest", label: "新着順" },
  { value: "price-low", label: "価格（安い順）" },
  { value: "price-high", label: "価格（高い順）" },
];

export default function AgentsPage() {
  return (
    <div className="container-wide py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">エージェント一覧</h1>
        <p className="mt-2 text-muted-foreground">
          あなたの業務に最適なAIエージェントを見つけましょう
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="エージェントを検索..."
              className="pl-9"
            />
          </div>
          {/* Category Filter */}
          <Select defaultValue="all">
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="カテゴリ" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          {/* Sort */}
          <Select defaultValue="popular">
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="並び替え" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Advanced Filters */}
          <Button variant="outline" size="icon">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-muted-foreground">
        {mockAgents.length}件のエージェントが見つかりました
      </div>

      {/* Agent List */}
      <Suspense fallback={<AgentListSkeleton />}>
        <AgentList agents={mockAgents} />
      </Suspense>

      {/* Load More */}
      <div className="mt-8 flex justify-center">
        <Button variant="outline">もっと見る</Button>
      </div>
    </div>
  );
}

function AgentListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-background">
          <div className="p-5">
            <div className="flex items-start gap-4">
              <Skeleton className="h-12 w-12 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </div>
          <div className="border-t border-border/50 bg-secondary/30 px-5 py-3">
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
