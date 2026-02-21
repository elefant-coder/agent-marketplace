import Stripe from 'stripe';

// Stripe インスタンス（サーバーサイド用）
// ビルド時に環境変数がない場合はダミーキーを使用
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', {
  apiVersion: '2026-01-28.clover',
  typescript: true,
});

// 手数料設定
export const FEES = {
  // プラットフォーム手数料: 10%
  PLATFORM_FEE_PERCENT: 10,
  // Stripe手数料: 3.6%
  STRIPE_FEE_PERCENT: 3.6,
} as const;

/**
 * 手数料計算結果
 */
export interface FeeCalculation {
  /** 元の価格（円） */
  originalPrice: number;
  /** Stripe手数料（円） */
  stripeFee: number;
  /** プラットフォーム手数料（円） */
  platformFee: number;
  /** 合計手数料（円） */
  totalFee: number;
  /** 出品者の受取額（円） */
  sellerAmount: number;
}

/**
 * 手数料を計算する
 * @param price 商品価格（円）
 * @returns 手数料計算結果
 */
export function calculateFees(price: number): FeeCalculation {
  // Stripe手数料: 3.6%
  const stripeFee = Math.ceil(price * (FEES.STRIPE_FEE_PERCENT / 100));
  
  // プラットフォーム手数料: 10%
  const platformFee = Math.ceil(price * (FEES.PLATFORM_FEE_PERCENT / 100));
  
  // 合計手数料
  const totalFee = stripeFee + platformFee;
  
  // 出品者の受取額
  const sellerAmount = price - totalFee;
  
  return {
    originalPrice: price,
    stripeFee,
    platformFee,
    totalFee,
    sellerAmount,
  };
}

/**
 * Stripe Connect用のアプリケーション手数料を計算
 * （プラットフォーム手数料のみ。Stripe手数料は自動的に引かれる）
 * @param price 商品価格（円）
 * @returns アプリケーション手数料（円）
 */
export function calculateApplicationFee(price: number): number {
  return Math.ceil(price * (FEES.PLATFORM_FEE_PERCENT / 100));
}

/**
 * Stripeの金額フォーマット（円は最小単位がそのまま円）
 * @param amount 金額（円）
 * @returns Stripe用の金額
 */
export function formatAmountForStripe(amount: number): number {
  return Math.round(amount);
}

/**
 * Stripeからの金額を円に変換
 * @param amount Stripeの金額
 * @returns 金額（円）
 */
export function formatAmountFromStripe(amount: number): number {
  return amount;
}

/**
 * Stripe Connect アカウントのステータス
 */
export interface ConnectAccountStatus {
  /** アカウントが存在するか */
  exists: boolean;
  /** オンボーディング完了か */
  onboardingComplete: boolean;
  /** 支払い受取可能か */
  chargesEnabled: boolean;
  /** 銀行振込可能か */
  payoutsEnabled: boolean;
  /** 追加情報が必要か */
  requiresInformation: boolean;
}

/**
 * Connect アカウントのステータスを取得
 * @param accountId Stripe Connect アカウントID
 * @returns アカウントステータス
 */
export async function getConnectAccountStatus(
  accountId: string
): Promise<ConnectAccountStatus> {
  try {
    const account = await stripe.accounts.retrieve(accountId);
    
    return {
      exists: true,
      onboardingComplete: account.details_submitted ?? false,
      chargesEnabled: account.charges_enabled ?? false,
      payoutsEnabled: account.payouts_enabled ?? false,
      requiresInformation: (account.requirements?.currently_due?.length ?? 0) > 0,
    };
  } catch (error) {
    return {
      exists: false,
      onboardingComplete: false,
      chargesEnabled: false,
      payoutsEnabled: false,
      requiresInformation: false,
    };
  }
}
