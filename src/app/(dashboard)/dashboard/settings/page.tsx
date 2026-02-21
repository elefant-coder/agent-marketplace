"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Link as LinkIcon, ExternalLink, Check, AlertCircle } from "lucide-react";

// Mock data - replace with real data
const stripeStatus = {
  connected: true,
  accountId: "acct_1234567890",
  payoutsEnabled: true,
  chargesEnabled: true,
  country: "JP",
};

const payoutSettings = {
  schedule: "weekly",
  minAmount: 1000,
};

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">設定</h2>
        <p className="text-muted-foreground">
          アカウントと支払いの設定を管理します
        </p>
      </div>

      {/* Stripe Connect */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5" />
              <div>
                <CardTitle>Stripe連携</CardTitle>
                <CardDescription>
                  売上を受け取るためのStripeアカウント設定
                </CardDescription>
              </div>
            </div>
            {stripeStatus.connected ? (
              <Badge variant="default" className="gap-1">
                <Check className="h-3 w-3" />
                連携済み
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                未連携
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {stripeStatus.connected ? (
            <div className="space-y-4">
              <div className="rounded-lg border p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">アカウントID</span>
                  <span className="font-mono text-sm">{stripeStatus.accountId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">国</span>
                  <span>{stripeStatus.country}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">決済受付</span>
                  <Badge variant={stripeStatus.chargesEnabled ? "default" : "secondary"}>
                    {stripeStatus.chargesEnabled ? "有効" : "無効"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">出金</span>
                  <Badge variant={stripeStatus.payoutsEnabled ? "default" : "secondary"}>
                    {stripeStatus.payoutsEnabled ? "有効" : "無効"}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Stripeダッシュボード
                </Button>
                <Button variant="outline">
                  連携を解除
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Stripeアカウントを連携すると、エージェントの販売代金を受け取ることができます。
                アカウントをお持ちでない場合は、連携プロセスで新規作成できます。
              </p>
              <Button>
                <LinkIcon className="mr-2 h-4 w-4" />
                Stripeアカウントを連携
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payout Settings */}
      {stripeStatus.connected && (
        <Card>
          <CardHeader>
            <CardTitle>出金設定</CardTitle>
            <CardDescription>
              売上金の振込スケジュールを設定します
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="schedule">振込スケジュール</Label>
                <Select defaultValue={payoutSettings.schedule}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">毎日</SelectItem>
                    <SelectItem value="weekly">毎週</SelectItem>
                    <SelectItem value="monthly">毎月</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="minAmount">最低振込金額</Label>
                <Input
                  id="minAmount"
                  type="number"
                  defaultValue={payoutSettings.minAmount}
                  min="1000"
                  step="1000"
                />
                <p className="text-xs text-muted-foreground">
                  最低1,000円から設定可能
                </p>
              </div>
            </div>
            <Button>設定を保存</Button>
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>プロフィール設定</CardTitle>
          <CardDescription>
            マーケットプレイスで表示される情報を設定します
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">表示名</Label>
              <Input
                id="displayName"
                placeholder="表示される名前"
                defaultValue="山田太郎"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">自己紹介</Label>
              <Input
                id="bio"
                placeholder="自己紹介を入力"
                defaultValue="AIエージェント開発者"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">ウェブサイト</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="twitter">Twitter / X</Label>
              <Input
                id="twitter"
                placeholder="@username"
              />
            </div>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "保存中..." : "プロフィールを保存"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>通知設定</CardTitle>
          <CardDescription>
            メール通知の設定を管理します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">販売通知</p>
              <p className="text-sm text-muted-foreground">
                エージェントが購入されたときに通知を受け取る
              </p>
            </div>
            <Button variant="outline" size="sm">
              オン
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">週次レポート</p>
              <p className="text-sm text-muted-foreground">
                毎週の売上サマリーをメールで受け取る
              </p>
            </div>
            <Button variant="outline" size="sm">
              オン
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">マーケティング</p>
              <p className="text-sm text-muted-foreground">
                新機能やプロモーション情報を受け取る
              </p>
            </div>
            <Button variant="ghost" size="sm">
              オフ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">危険な操作</CardTitle>
          <CardDescription>
            この操作は取り消せません
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">アカウントを削除</p>
              <p className="text-sm text-muted-foreground">
                すべてのデータが完全に削除されます
              </p>
            </div>
            <Button variant="destructive" size="sm">
              削除する
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
