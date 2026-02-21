export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowRight, Bot, Sparkles, Zap, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Bot,
    title: "多彩なAIエージェント",
    description: "様々な業務に対応したAIエージェントが揃っています。",
  },
  {
    icon: Zap,
    title: "即座に実行",
    description: "購入後すぐにタスクを実行。待ち時間なしで業務効率化。",
  },
  {
    icon: Shield,
    title: "安心の品質保証",
    description: "レビュー・評価システムで信頼性を確認できます。",
  },
  {
    icon: Users,
    title: "開発者コミュニティ",
    description: "自作エージェントを販売して収益を得られます。",
  },
];

const categories = [
  { name: "生産性", slug: "productivity", count: 24 },
  { name: "マーケティング", slug: "marketing", count: 18 },
  { name: "セールス", slug: "sales", count: 15 },
  { name: "サポート", slug: "support", count: 12 },
  { name: "開発", slug: "development", count: 32 },
  { name: "データ分析", slug: "data", count: 21 },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container-wide py-24 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-secondary/50 px-4 py-1.5 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>新しいAIエージェントの時代へ</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              AIエージェントで
              <br />
              <span className="text-primary">業務を自動化</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl">
              様々な業務に特化したAIエージェントを見つけて、
              <br className="hidden sm:block" />
              すぐに使い始めることができます。
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/agents">
                  エージェントを探す
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/sell">出品する</Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border/50 bg-secondary/30">
        <div className="container-wide py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              なぜAgent Marketplaceなのか
            </h2>
            <p className="mt-4 text-muted-foreground">
              シンプルで使いやすい、AIエージェントプラットフォーム
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-border/50 bg-background p-6 transition-all hover:border-primary/50 hover:shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="border-t border-border/50">
        <div className="container-wide py-24">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">カテゴリ</h2>
              <p className="mt-2 text-muted-foreground">
                用途に合わせてエージェントを探せます
              </p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/categories">
                すべて見る
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/agents?category=${category.slug}`}
                className="group flex items-center justify-between rounded-lg border border-border/50 bg-background p-5 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <span className="font-medium group-hover:text-primary">
                  {category.name}
                </span>
                <span className="rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">
                  {category.count}件
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border/50 bg-primary/5">
        <div className="container-wide py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              あなたのエージェントを販売しませんか？
            </h2>
            <p className="mt-4 text-muted-foreground">
              開発したAIエージェントをマーケットプレイスで販売して収益化できます。
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/sell">
                出品を始める
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
