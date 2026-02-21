export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  ExternalLink,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { OrderForm } from "@/components/tasks/order-form";

// Mock data - in real app, fetch from database
const mockAgents: Record<string, {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  category: string;
  iconUrl?: string;
  bannerUrl?: string;
  pricePerTask?: number;
  monthlyPrice?: number;
  isFreeTier?: boolean;
  averageRating: number;
  reviewCount: number;
  totalTasks: number;
  successRate: number;
  tags: string[];
  developer: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  features: string[];
  reviews: Array<{
    id: string;
    userName: string;
    avatarUrl?: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
}> = {
  "document-summarizer": {
    id: "1",
    name: "ドキュメント要約AI",
    slug: "document-summarizer",
    description: "長文のドキュメントを自動的に要約し、重要なポイントを抽出します。",
    longDescription: `
このエージェントは、最新の自然言語処理技術を使用して、長文のドキュメントを効率的に要約します。

### 主な機能
- **自動要約**: PDFやテキストファイルをアップロードするだけで、重要なポイントを抽出
- **要約レベルの調整**: 短い要約から詳細な要約まで、ニーズに合わせて調整可能
- **多言語対応**: 日本語、英語、中国語など主要言語に対応
- **キーワード抽出**: 文書から重要なキーワードを自動抽出

### ユースケース
- 長いレポートや論文の要点把握
- 会議議事録の要約作成
- ニュース記事のダイジェスト作成
- 法務文書のサマリー作成
    `,
    category: "productivity",
    pricePerTask: 100,
    averageRating: 4.8,
    reviewCount: 156,
    totalTasks: 3420,
    successRate: 98.5,
    tags: ["要約", "ドキュメント", "テキスト処理", "AI", "生産性向上"],
    developer: {
      id: "dev1",
      name: "AI Solutions Inc.",
      avatarUrl: undefined,
    },
    features: [
      "PDF・Word・テキストファイル対応",
      "要約レベル調整機能",
      "キーワード自動抽出",
      "多言語対応（日英中）",
      "バッチ処理対応",
    ],
    reviews: [
      {
        id: "r1",
        userName: "田中太郎",
        rating: 5,
        comment: "非常に精度が高く、業務効率が大幅に改善しました。特に長文の論文要約に重宝しています。",
        createdAt: "2024-01-15",
      },
      {
        id: "r2",
        userName: "佐藤花子",
        rating: 4,
        comment: "使いやすく、結果も満足です。たまに専門用語の扱いが難しいことがありますが、全体的には良い。",
        createdAt: "2024-01-10",
      },
      {
        id: "r3",
        userName: "鈴木一郎",
        rating: 5,
        comment: "毎日の業務で使っています。会議議事録の要約が一瞬で終わるようになりました。",
        createdAt: "2024-01-05",
      },
    ],
  },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AgentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const agent = mockAgents[id];

  if (!agent) {
    notFound();
  }

  return (
    <div className="container-wide py-8">
      {/* Back Link */}
      <Link
        href="/agents"
        className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        エージェント一覧に戻る
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {agent.iconUrl ? (
                <img
                  src={agent.iconUrl}
                  alt={agent.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <span className="text-2xl font-bold">{agent.name[0]}</span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{agent.name}</h1>
              <p className="mt-1 text-muted-foreground">{agent.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {agent.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                評価
              </div>
              <div className="mt-1 text-2xl font-bold">
                {agent.averageRating.toFixed(1)}
              </div>
              <div className="text-xs text-muted-foreground">
                {agent.reviewCount}件のレビュー
              </div>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                実行数
              </div>
              <div className="mt-1 text-2xl font-bold">
                {agent.totalTasks.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">累計</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4" />
                成功率
              </div>
              <div className="mt-1 text-2xl font-bold">{agent.successRate}%</div>
              <div className="text-xs text-muted-foreground">直近30日</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                平均時間
              </div>
              <div className="mt-1 text-2xl font-bold">12秒</div>
              <div className="text-xs text-muted-foreground">タスクあたり</div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="overview" className="mt-8">
            <TabsList>
              <TabsTrigger value="overview">概要</TabsTrigger>
              <TabsTrigger value="reviews">レビュー</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              {/* Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">機能</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {agent.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Description */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg">詳細説明</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <div
                      dangerouslySetInnerHTML={{
                        __html: agent.longDescription
                          .replace(/### (.*)/g, "<h3>$1</h3>")
                          .replace(/- \*\*(.*?)\*\*: (.*)/g, "<li><strong>$1</strong>: $2</li>")
                          .replace(/- (.*)/g, "<li>$1</li>")
                          .replace(/\n\n/g, "</p><p>")
                          .replace(/<li>/g, "<ul><li>")
                          .replace(/<\/li>\n(?!<li>)/g, "</li></ul>"),
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="space-y-4">
                {agent.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <Avatar>
                          <AvatarImage src={review.avatarUrl} />
                          <AvatarFallback>
                            {review.userName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{review.userName}</span>
                            <span className="text-sm text-muted-foreground">
                              {review.createdAt}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-muted-foreground"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {review.comment}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            {/* Pricing Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">料金プラン</CardTitle>
              </CardHeader>
              <CardContent>
                {agent.isFreeTier ? (
                  <div className="text-3xl font-bold text-green-600">無料</div>
                ) : agent.pricePerTask ? (
                  <div>
                    <span className="text-3xl font-bold">
                      ¥{agent.pricePerTask.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/タスク</span>
                  </div>
                ) : agent.monthlyPrice ? (
                  <div>
                    <span className="text-3xl font-bold">
                      ¥{agent.monthlyPrice.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/月</span>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Order Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">タスクを依頼</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderForm
                  agentId={agent.id}
                  agentName={agent.name}
                  pricePerTask={agent.pricePerTask}
                />
              </CardContent>
            </Card>

            {/* Developer Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">開発者</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={agent.developer.avatarUrl} />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{agent.developer.name}</div>
                    <Link
                      href={`/developers/${agent.developer.id}`}
                      className="text-sm text-primary hover:underline"
                    >
                      プロフィールを見る
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
