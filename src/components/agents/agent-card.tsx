"use client";

import Link from "next/link";
import { Star, Zap, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface AgentCardProps {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  iconUrl?: string;
  pricePerTask?: string;
  monthlyPrice?: string;
  isFreeTier?: boolean;
  averageRating?: string;
  reviewCount?: number;
  totalTasks?: number;
  tags?: string[];
  className?: string;
}

const categoryLabels: Record<string, string> = {
  productivity: "生産性",
  marketing: "マーケティング",
  sales: "セールス",
  support: "サポート",
  development: "開発",
  data: "データ分析",
  creative: "クリエイティブ",
  other: "その他",
};

export function AgentCard({
  id,
  name,
  slug,
  description,
  category,
  iconUrl,
  pricePerTask,
  monthlyPrice,
  isFreeTier,
  averageRating,
  reviewCount = 0,
  totalTasks = 0,
  tags = [],
  className,
}: AgentCardProps) {
  const rating = averageRating ? parseFloat(averageRating) : 0;
  const price = pricePerTask ? parseFloat(pricePerTask) : 0;
  const monthly = monthlyPrice ? parseFloat(monthlyPrice) : 0;

  return (
    <Link href={`/agents/${slug}`}>
      <Card
        className={cn(
          "group h-full overflow-hidden transition-all hover:border-primary/50 hover:shadow-lg",
          className
        )}
      >
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {iconUrl ? (
                <img
                  src={iconUrl}
                  alt={name}
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <Zap className="h-6 w-6" />
              )}
            </div>
            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold group-hover:text-primary">
                  {name}
                </h3>
                {isFreeTier && (
                  <Badge variant="secondary" className="shrink-0 text-xs">
                    無料
                  </Badge>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {description}
              </p>
            </div>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs font-normal">
                  {tag}
                </Badge>
              ))}
              {tags.length > 3 && (
                <Badge variant="outline" className="text-xs font-normal">
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t border-border/50 bg-secondary/30 px-5 py-3">
          <div className="flex w-full items-center justify-between text-sm">
            {/* Stats */}
            <div className="flex items-center gap-3 text-muted-foreground">
              {rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  <span>{rating.toFixed(1)}</span>
                  <span className="text-xs">({reviewCount})</span>
                </div>
              )}
              {totalTasks > 0 && (
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{totalTasks.toLocaleString()}回実行</span>
                </div>
              )}
            </div>
            {/* Price */}
            <div className="font-medium">
              {isFreeTier ? (
                <span className="text-green-600">無料</span>
              ) : price > 0 ? (
                <span>¥{price.toLocaleString()}/タスク</span>
              ) : monthly > 0 ? (
                <span>¥{monthly.toLocaleString()}/月</span>
              ) : (
                <span className="text-muted-foreground">価格未設定</span>
              )}
            </div>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
