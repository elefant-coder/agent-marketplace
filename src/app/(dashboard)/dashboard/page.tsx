export const dynamic = "force-dynamic";

import { StatsCard } from "@/components/dashboard/stats-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";
import Link from "next/link";

// Mock data - replace with real data from database
const stats = {
  totalAgents: 5,
  totalSales: 12,
  totalRevenue: 24800,
  conversionRate: 3.2,
};

const recentOrders = [
  { id: "1", agentName: "コード分析AI", buyer: "田中太郎", amount: 2980, date: "2024-01-15", status: "completed" },
  { id: "2", agentName: "翻訳エージェント", buyer: "山田花子", amount: 1980, date: "2024-01-14", status: "completed" },
  { id: "3", agentName: "データ整理AI", buyer: "佐藤健", amount: 4980, date: "2024-01-13", status: "pending" },
];

const topAgents = [
  { id: "1", name: "コード分析AI", sales: 8, revenue: 23840 },
  { id: "2", name: "翻訳エージェント", sales: 3, revenue: 5940 },
  { id: "3", name: "データ整理AI", sales: 1, revenue: 4980 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">概要</h2>
        <p className="text-muted-foreground">
          あなたのエージェントのパフォーマンスと売上を確認できます
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="登録エージェント"
          value={stats.totalAgents}
          icon={Bot}
          description="アクティブなエージェント数"
        />
        <StatsCard
          title="総販売数"
          value={stats.totalSales}
          icon={ShoppingCart}
          trend={{ value: 12, isPositive: true }}
          description="先月比"
        />
        <StatsCard
          title="総収益"
          value={`¥${stats.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend={{ value: 8, isPositive: true }}
          description="先月比"
        />
        <StatsCard
          title="コンバージョン率"
          value={`${stats.conversionRate}%`}
          icon={TrendingUp}
          trend={{ value: 0.5, isPositive: true }}
          description="先月比"
        />
      </div>

      {/* Recent Orders & Top Agents */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>最近の注文</CardTitle>
            <CardDescription>直近の売上を確認</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{order.agentName}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.buyer} • {order.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      ¥{order.amount.toLocaleString()}
                    </p>
                    <Badge
                      variant={order.status === "completed" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {order.status === "completed" ? "完了" : "処理中"}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
            <Link
              href="/dashboard/orders"
              className="block text-center text-sm text-primary hover:underline mt-4"
            >
              すべての注文を見る →
            </Link>
          </CardContent>
        </Card>

        {/* Top Agents */}
        <Card>
          <CardHeader>
            <CardTitle>人気エージェント</CardTitle>
            <CardDescription>売上上位のエージェント</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topAgents.map((agent, index) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {agent.sales}件の販売
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium">
                    ¥{agent.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard/agents"
              className="block text-center text-sm text-primary hover:underline mt-4"
            >
              すべてのエージェントを見る →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
