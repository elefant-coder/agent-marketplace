import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle, NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// 遅延初期化のためのシングルトンパターン
let _db: NeonHttpDatabase<typeof schema> | null = null;

function getDb() {
  if (_db) return _db;
  
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  
  const sql = neon(process.env.DATABASE_URL);
  _db = drizzle(sql, { schema });
  return _db;
}

// Proxyを使って遅延アクセス
export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get(_target, prop) {
    const instance = getDb();
    return (instance as any)[prop];
  },
});

export type Database = typeof db;

// Re-export schema for convenience
export * from "./schema";
