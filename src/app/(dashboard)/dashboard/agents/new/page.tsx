"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Save, Eye } from "lucide-react";
import Link from "next/link";

const categories = [
  { value: "productivity", label: "生産性" },
  { value: "development", label: "開発" },
  { value: "writing", label: "ライティング" },
  { value: "analysis", label: "分析" },
  { value: "translation", label: "翻訳" },
  { value: "other", label: "その他" },
];

export default function NewAgentPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // TODO: Implement actual submission logic
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    setIsSubmitting(false);
    router.push("/dashboard/agents");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/agents">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">新規エージェント登録</h2>
          <p className="text-muted-foreground">
            マーケットプレイスに公開するエージェントを登録します
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>基本情報</CardTitle>
            <CardDescription>
              エージェントの名前や説明を入力してください
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">エージェント名 *</Label>
              <Input
                id="name"
                name="name"
                placeholder="例: コード分析AI"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">説明 *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="エージェントの機能や特徴を詳しく説明してください"
                rows={4}
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">カテゴリ *</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="カテゴリを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">価格 (円) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="100"
                  placeholder="1980"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Details */}
        <Card>
          <CardHeader>
            <CardTitle>技術詳細</CardTitle>
            <CardDescription>
              エージェントの技術的な設定を行います
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prompt">システムプロンプト *</Label>
              <Textarea
                id="prompt"
                name="prompt"
                placeholder="エージェントの動作を定義するシステムプロンプトを入力してください"
                rows={6}
                required
              />
              <p className="text-xs text-muted-foreground">
                このプロンプトがエージェントの基本動作を決定します
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">使用モデル</Label>
              <Select name="model" defaultValue="gpt-4">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4">GPT-4</SelectItem>
                  <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                  <SelectItem value="claude-3">Claude 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Media */}
        <Card>
          <CardHeader>
            <CardTitle>メディア</CardTitle>
            <CardDescription>
              サムネイル画像やデモ動画を追加できます
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="thumbnail">サムネイル画像</Label>
              <Input
                id="thumbnail"
                name="thumbnail"
                type="file"
                accept="image/*"
              />
              <p className="text-xs text-muted-foreground">
                推奨サイズ: 1200x630px (PNG, JPG)
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="demoUrl">デモURL（オプション）</Label>
              <Input
                id="demoUrl"
                name="demoUrl"
                type="url"
                placeholder="https://example.com/demo"
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <Button type="button" variant="outline">
            <Eye className="mr-2 h-4 w-4" />
            プレビュー
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "保存中..." : "下書きとして保存"}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            公開する
          </Button>
        </div>
      </form>
    </div>
  );
}
