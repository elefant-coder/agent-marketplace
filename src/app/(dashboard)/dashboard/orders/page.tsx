export const dynamic = "force-dynamic";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Download, ShoppingCart } from "lucide-react";

// Mock data - replace with real data from database
const orders = [
  {
    id: "ord_1",
    agentName: "コード分析AI",
    buyerName: "田中太郎",
    buyerEmail: "tanaka@example.com",
    amount: 2980,
    status: "completed",
    paymentMethod: "card",
    createdAt: "2024-01-15T10:30:00",
  },
  {
    id: "ord_2",
    agentName: "翻訳エージェント",
    buyerName: "山田花子",
    buyerEmail: "yamada@example.com",
    amount: 1980,
    status: "completed",
    paymentMethod: "card",
    createdAt: "2024-01-14T15:45:00",
  },
  {
    id: "ord_3",
    agentName: "データ整理AI",
    buyerName: "佐藤健",
    buyerEmail: "sato@example.com",
    amount: 4980,
    status: "pending",
    paymentMethod: "card",
    createdAt: "2024-01-13T09:15:00",
  },
  {
    id: "ord_4",
    agentName: "コード分析AI",
    buyerName: "鈴木一郎",
    buyerEmail: "suzuki@example.com",
    amount: 2980,
    status: "completed",
    paymentMethod: "card",
    createdAt: "2024-01-12T14:20:00",
  },
  {
    id: "ord_5",
    agentName: "メール自動返信",
    buyerName: "高橋美咲",
    buyerEmail: "takahashi@example.com",
    amount: 3980,
    status: "refunded",
    paymentMethod: "card",
    createdAt: "2024-01-11T11:00:00",
  },
];

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  completed: { label: "完了", variant: "default" },
  pending: { label: "処理中", variant: "secondary" },
  refunded: { label: "返金済", variant: "destructive" },
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">注文履歴</h2>
          <p className="text-muted-foreground">
            すべての販売履歴を確認できます
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          CSVエクスポート
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="注文ID、購入者名で検索..."
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="ステータス" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  <SelectItem value="completed">完了</SelectItem>
                  <SelectItem value="pending">処理中</SelectItem>
                  <SelectItem value="refunded">返金済</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="30">
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="期間" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">過去7日</SelectItem>
                  <SelectItem value="30">過去30日</SelectItem>
                  <SelectItem value="90">過去90日</SelectItem>
                  <SelectItem value="all">すべて</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      {orders.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-12">
          <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">注文がありません</h3>
          <p className="text-muted-foreground text-sm">
            エージェントが販売されると、ここに表示されます
          </p>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>注文一覧</CardTitle>
            <CardDescription>
              {orders.length}件の注文が見つかりました
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {/* Header */}
              <div className="hidden md:grid md:grid-cols-6 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                <span>注文ID</span>
                <span>エージェント</span>
                <span>購入者</span>
                <span>金額</span>
                <span>ステータス</span>
                <span>日時</span>
              </div>

              {/* Rows */}
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="grid md:grid-cols-6 gap-2 md:gap-4 px-4 py-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <span className="font-mono text-sm">
                    <span className="md:hidden text-muted-foreground">ID: </span>
                    {order.id}
                  </span>
                  <span className="font-medium">
                    <span className="md:hidden text-muted-foreground">エージェント: </span>
                    {order.agentName}
                  </span>
                  <span className="text-sm">
                    <span className="md:hidden text-muted-foreground">購入者: </span>
                    {order.buyerName}
                  </span>
                  <span className="font-medium">
                    <span className="md:hidden text-muted-foreground">金額: </span>
                    ¥{order.amount.toLocaleString()}
                  </span>
                  <span>
                    <Badge variant={statusLabels[order.status].variant}>
                      {statusLabels[order.status].label}
                    </Badge>
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
