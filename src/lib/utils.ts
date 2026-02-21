import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RankTier, AgentCategory, PricingModel } from "@/types";

// ========================================
// クラス名ユーティリティ
// ========================================
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ========================================
// 価格フォーマット
// ========================================
export function formatPrice(
  priceInCents: number,
  currency: string = "JPY"
): string {
  const price = currency === "JPY" ? priceInCents : priceInCents / 100;
  
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "JPY" ? 0 : 2,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(price);
}

export function formatPriceCompact(
  priceInCents: number,
  currency: string = "JPY"
): string {
  const price = currency === "JPY" ? priceInCents : priceInCents / 100;
  
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(1)}M`;
  }
  if (price >= 1000) {
    return `${(price / 1000).toFixed(1)}K`;
  }
  return formatPrice(priceInCents, currency);
}

// ========================================
// ランクバッジ
// ========================================
export interface RankBadgeInfo {
  tier: RankTier;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

export function getRankBadge(tier: RankTier): RankBadgeInfo {
  const ranks: Record<RankTier, RankBadgeInfo> = {
    bronze: {
      tier: "bronze",
      label: "ブロンズ",
      color: "text-amber-700",
      bgColor: "bg-amber-100",
      borderColor: "border-amber-300",
      icon: "🥉",
    },
    silver: {
      tier: "silver",
      label: "シルバー",
      color: "text-gray-600",
      bgColor: "bg-gray-100",
      borderColor: "border-gray-300",
      icon: "🥈",
    },
    gold: {
      tier: "gold",
      label: "ゴールド",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      borderColor: "border-yellow-400",
      icon: "🥇",
    },
    platinum: {
      tier: "platinum",
      label: "プラチナ",
      color: "text-cyan-600",
      bgColor: "bg-cyan-100",
      borderColor: "border-cyan-400",
      icon: "💎",
    },
    diamond: {
      tier: "diamond",
      label: "ダイヤモンド",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      borderColor: "border-purple-400",
      icon: "👑",
    },
  };

  return ranks[tier];
}

// ========================================
// カテゴリ関連
// ========================================
export interface CategoryInfo {
  id: AgentCategory;
  label: string;
  description: string;
  icon: string;
}

export function getCategoryInfo(category: AgentCategory): CategoryInfo {
  const categories: Record<AgentCategory, CategoryInfo> = {
    productivity: {
      id: "productivity",
      label: "生産性",
      description: "タスク管理、スケジュール、効率化",
      icon: "⚡",
    },
    marketing: {
      id: "marketing",
      label: "マーケティング",
      description: "SEO、SNS、広告運用",
      icon: "📈",
    },
    sales: {
      id: "sales",
      label: "セールス",
      description: "リード獲得、CRM、営業支援",
      icon: "💼",
    },
    support: {
      id: "support",
      label: "サポート",
      description: "カスタマーサポート、FAQ、チャットボット",
      icon: "🎧",
    },
    development: {
      id: "development",
      label: "開発",
      description: "コーディング、テスト、DevOps",
      icon: "💻",
    },
    data: {
      id: "data",
      label: "データ",
      description: "分析、可視化、レポート",
      icon: "📊",
    },
    creative: {
      id: "creative",
      label: "クリエイティブ",
      description: "デザイン、コンテンツ、動画",
      icon: "🎨",
    },
    other: {
      id: "other",
      label: "その他",
      description: "その他のカテゴリ",
      icon: "📦",
    },
  };

  return categories[category];
}

export function getAllCategories(): CategoryInfo[] {
  const categoryIds: AgentCategory[] = [
    "productivity",
    "marketing",
    "sales",
    "support",
    "development",
    "data",
    "creative",
    "other",
  ];
  return categoryIds.map(getCategoryInfo);
}

// ========================================
// 料金モデル関連
// ========================================
export interface PricingModelInfo {
  id: PricingModel;
  label: string;
  description: string;
}

export function getPricingModelInfo(model: PricingModel): PricingModelInfo {
  const models: Record<PricingModel, PricingModelInfo> = {
    "one-time": {
      id: "one-time",
      label: "買い切り",
      description: "一度の支払いで永久利用",
    },
    subscription: {
      id: "subscription",
      label: "サブスクリプション",
      description: "月額または年額課金",
    },
    "usage-based": {
      id: "usage-based",
      label: "従量課金",
      description: "使用量に応じた課金",
    },
  };

  return models[model];
}

// ========================================
// 評価関連
// ========================================
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function getRatingStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStar;
  
  return "★".repeat(fullStars) + (halfStar ? "☆" : "") + "☆".repeat(emptyStars);
}

// ========================================
// 日付フォーマット
// ========================================
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - d.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    if (diffInHours === 0) {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      return `${diffInMinutes}分前`;
    }
    return `${diffInHours}時間前`;
  }
  if (diffInDays === 1) return "昨日";
  if (diffInDays < 7) return `${diffInDays}日前`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}週間前`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)}ヶ月前`;
  return `${Math.floor(diffInDays / 365)}年前`;
}

// ========================================
// 数値フォーマット
// ========================================
export function formatNumber(num: number): string {
  return new Intl.NumberFormat("ja-JP").format(num);
}

export function formatCompactNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

// ========================================
// スラッグ生成
// ========================================
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ========================================
// バリデーション
// ========================================
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// ========================================
// ストレージサイズ
// ========================================
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

// ========================================
// テキスト処理
// ========================================
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string
): string {
  // 日本語は基本的に単複同形だが、カウンター表示用
  return `${count}${singular}`;
}
