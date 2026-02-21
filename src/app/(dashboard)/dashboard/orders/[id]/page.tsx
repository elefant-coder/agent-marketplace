export const dynamic = "force-dynamic";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Download, RefreshCw, Mail, ExternalLink } from "lucide-react";

// Mock data - replace with real data from database
const order = {
  id: "ord_1",
  agent: {
    id: "agent_1",
    name: "コード分析AI",
    price: 2980,
  },
  buyer: {
    name: "田中太郎",
    email: "tanaka@example.com",
  },
  amount: 2980,
  platformFee: 298,
  netAmount: 2682,
  status: "completed",
  paymentMethod: "card",
  cardLast4: "4242",
  stripePaymentId: "pi_1234567890",
  createdAt: "2024-01-15T10:30:00",
  completedAt: "2024-01-15T10:30:05",
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  completed: { label: "完了", variant: "default" },
  pending: { label: "処理中", variant: "secondary" },
  refunded: { label: "返金済", variant: "destructive" },
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/orders">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight font-mono">
                {order.id}
              </h2>
              <Badge variant={statusLabels[order.status].variant}>
                {statusLabels[order.status].label}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            領収書
          </Button>
          {order.status === "completed" && (
            <Button variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              返金
            </Button>
          )}
        </div>
      </div>

      {/* Order Details */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Agent Info */}
        <Card>
          <CardHeader>
            <CardTitle>購入されたエージェント</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">エージェント名</p>
                <p className="font-medium">{order.agent.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">販売価格</p>
                <p className="font-medium">¥{order.agent.price.toLocaleString()}</p>
              </div>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/agents/${order.agent.id}`}>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  エージェントページを見る
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Buyer Info */}
        <Card>
          <CardHeader>
            <CardTitle>購入者情報</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">お名前</p>
                <p className="font-medium">{order.buyer.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">メールアドレス</p>
                <p className="font-medium">{order.buyer.email}</p>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                購入者に連絡
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Details */}
      <Card>
        <CardHeader>
          <CardTitle>支払い詳細</CardTitle>
          <CardDescription>
            Stripe経由での決済情報
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">支払い方法</span>
              <span className="font-medium">
                クレジットカード (**** {order.cardLast4})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Stripe Payment ID</span>
              <span className="font-mono text-sm">{order.stripePaymentId}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">販売価格</span>
              <span>¥{order.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">プラットフォーム手数料 (10%)</span>
              <span className="text-destructive">-¥{order.platformFee.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>受取金額</span>
              <span>¥{order.netAmount.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>タイムライン</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <div className="h-full w-px bg-border" />
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium">注文完了</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(order.completedAt || order.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <div className="h-full w-px bg-border" />
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium">支払い確認</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(order.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-muted" />
              </div>
              <div>
                <p className="text-sm font-medium">注文作成</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(order.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
