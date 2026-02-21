// ========================================
// Agent Marketplace 型定義
// ========================================

// ユーザー関連
export type UserRole = 'buyer' | 'seller' | 'admin';

export interface User {
  id: string;
  clerkId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// エージェント関連
export type AgentCategory = 
  | 'productivity'
  | 'marketing'
  | 'sales'
  | 'support'
  | 'development'
  | 'data'
  | 'creative'
  | 'other';

export type AgentStatus = 'draft' | 'pending' | 'active' | 'suspended';

export type PricingModel = 'one-time' | 'subscription' | 'usage-based';

export interface AgentPricing {
  model: PricingModel;
  price: number; // cents
  currency: string;
  interval?: 'month' | 'year'; // subscription用
  usageUnit?: string; // usage-based用
}

export interface Agent {
  id: string;
  sellerId: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: AgentCategory;
  tags: string[];
  pricing: AgentPricing;
  status: AgentStatus;
  thumbnailUrl?: string;
  demoUrl?: string;
  documentationUrl?: string;
  rating: number;
  reviewCount: number;
  downloadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// レビュー関連
export interface Review {
  id: string;
  agentId: string;
  userId: string;
  rating: number; // 1-5
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

// 購入関連
export type PurchaseStatus = 'pending' | 'completed' | 'refunded' | 'cancelled';

export interface Purchase {
  id: string;
  userId: string;
  agentId: string;
  stripePaymentIntentId?: string;
  stripeSubscriptionId?: string;
  amount: number;
  currency: string;
  status: PurchaseStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ランキング関連
export type RankTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface SellerRank {
  tier: RankTier;
  score: number;
  totalSales: number;
  averageRating: number;
}

// API レスポンス
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// フィルター・ソート
export type SortOrder = 'asc' | 'desc';

export interface AgentFilters {
  category?: AgentCategory;
  tags?: string[];
  priceMin?: number;
  priceMax?: number;
  pricingModel?: PricingModel;
  rating?: number;
  search?: string;
}

export interface AgentSortOptions {
  field: 'createdAt' | 'price' | 'rating' | 'downloadCount' | 'name';
  order: SortOrder;
}

// カート関連
export interface CartItem {
  agentId: string;
  agent: Agent;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// 通知関連
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

// ダッシュボード統計
export interface SellerStats {
  totalRevenue: number;
  totalSales: number;
  totalAgents: number;
  averageRating: number;
  revenueByMonth: { month: string; revenue: number }[];
  topAgents: Pick<Agent, 'id' | 'name' | 'downloadCount' | 'rating'>[];
}

export interface BuyerStats {
  totalPurchases: number;
  totalSpent: number;
  purchasedAgents: Agent[];
}
