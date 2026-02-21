import { z } from "zod";

// ============================================
// Agent Validation Schemas
// ============================================

export const createAgentSchema = z.object({
  name: z
    .string()
    .min(1, "名前は必須です")
    .max(255, "名前は255文字以内で入力してください"),
  slug: z
    .string()
    .min(1, "スラッグは必須です")
    .max(255, "スラッグは255文字以内で入力してください")
    .regex(/^[a-z0-9-]+$/, "スラッグは小文字英数字とハイフンのみ使用できます"),
  description: z
    .string()
    .min(1, "説明は必須です")
    .max(1000, "説明は1000文字以内で入力してください"),
  longDescription: z
    .string()
    .max(5000, "詳細説明は5000文字以内で入力してください")
    .optional(),
  iconUrl: z.string().url("有効なURLを入力してください").optional().nullable(),
  bannerUrl: z.string().url("有効なURLを入力してください").optional().nullable(),
  category: z
    .string()
    .min(1, "カテゴリは必須です")
    .max(100, "カテゴリは100文字以内で入力してください"),
  tags: z.array(z.string()).optional(),
  pricePerTask: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "有効な価格を入力してください")
    .optional()
    .nullable(),
  monthlyPrice: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "有効な価格を入力してください")
    .optional()
    .nullable(),
  isFreeTier: z.boolean().optional(),
  apiEndpoint: z.string().url("有効なURLを入力してください").optional().nullable(),
  configSchema: z.string().optional().nullable(),
});

export const updateAgentSchema = createAgentSchema.partial().extend({
  status: z
    .enum(["draft", "pending_review", "active", "suspended", "archived"])
    .optional(),
});

export const agentQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  offset: z.coerce.number().min(0).optional().default(0),
  developerId: z.string().uuid().optional(),
});

export const testEndpointSchema = z.object({
  timeout: z.coerce.number().min(1000).max(30000).optional().default(10000),
});

export const tryAgentSchema = z.object({
  input: z.record(z.string(), z.unknown()),
  timeout: z.coerce.number().min(1000).max(60000).optional().default(30000),
});

// Type exports
export type CreateAgentInput = z.infer<typeof createAgentSchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;
export type AgentQueryInput = z.infer<typeof agentQuerySchema>;
export type TestEndpointInput = z.infer<typeof testEndpointSchema>;
export type TryAgentInput = z.infer<typeof tryAgentSchema>;
