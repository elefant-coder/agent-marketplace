import { eq, desc, and, sql, ilike } from "drizzle-orm";
import { db } from "./index";
import {
  users,
  agents,
  tasks,
  reviews,
  transactions,
  subscriptions,
  type NewUser,
  type NewAgent,
  type NewTask,
  type NewReview,
  type NewTransaction,
  type NewSubscription,
} from "./schema";

// ============================================
// User Queries
// ============================================

export async function createUser(data: NewUser) {
  const [user] = await db.insert(users).values(data).returning();
  return user;
}

export async function getUserById(id: string) {
  return db.query.users.findFirst({
    where: eq(users.id, id),
  });
}

export async function getUserByClerkId(clerkId: string) {
  return db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
  });
}

export async function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export async function updateUser(id: string, data: Partial<NewUser>) {
  const [user] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return user;
}

export async function deleteUser(id: string) {
  await db.delete(users).where(eq(users.id, id));
}

// ============================================
// Agent Queries
// ============================================

export async function createAgent(data: NewAgent) {
  const [agent] = await db.insert(agents).values(data).returning();
  return agent;
}

export async function getAgentById(id: string) {
  return db.query.agents.findFirst({
    where: eq(agents.id, id),
    with: {
      developer: true,
    },
  });
}

export async function getAgentBySlug(slug: string) {
  return db.query.agents.findFirst({
    where: eq(agents.slug, slug),
    with: {
      developer: true,
    },
  });
}

export async function getAgentsByDeveloper(developerId: string) {
  return db.query.agents.findMany({
    where: eq(agents.developerId, developerId),
    orderBy: desc(agents.createdAt),
  });
}

export async function getActiveAgents(options?: {
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const { category, search, limit = 20, offset = 0 } = options ?? {};

  const conditions = [eq(agents.status, "active")];

  if (category) {
    conditions.push(eq(agents.category, category));
  }

  if (search) {
    conditions.push(
      sql`(${agents.name} ILIKE ${`%${search}%`} OR ${agents.description} ILIKE ${`%${search}%`})`
    );
  }

  return db.query.agents.findMany({
    where: and(...conditions),
    with: {
      developer: true,
    },
    orderBy: [desc(agents.averageRating), desc(agents.totalTasks)],
    limit,
    offset,
  });
}

export async function updateAgent(id: string, data: Partial<NewAgent>) {
  const [agent] = await db
    .update(agents)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(agents.id, id))
    .returning();
  return agent;
}

export async function deleteAgent(id: string) {
  await db.delete(agents).where(eq(agents.id, id));
}

export async function incrementAgentTaskCount(id: string) {
  await db
    .update(agents)
    .set({
      totalTasks: sql`${agents.totalTasks} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(agents.id, id));
}

// ============================================
// Task Queries
// ============================================

export async function createTask(data: NewTask) {
  const [task] = await db.insert(tasks).values(data).returning();
  return task;
}

export async function getTaskById(id: string) {
  return db.query.tasks.findFirst({
    where: eq(tasks.id, id),
    with: {
      user: true,
      agent: true,
    },
  });
}

export async function getTasksByUser(userId: string, options?: { limit?: number; offset?: number }) {
  const { limit = 20, offset = 0 } = options ?? {};

  return db.query.tasks.findMany({
    where: eq(tasks.userId, userId),
    with: {
      agent: true,
    },
    orderBy: desc(tasks.createdAt),
    limit,
    offset,
  });
}

export async function getTasksByAgent(agentId: string, options?: { limit?: number; offset?: number }) {
  const { limit = 20, offset = 0 } = options ?? {};

  return db.query.tasks.findMany({
    where: eq(tasks.agentId, agentId),
    orderBy: desc(tasks.createdAt),
    limit,
    offset,
  });
}

export async function updateTask(id: string, data: Partial<NewTask>) {
  const [task] = await db
    .update(tasks)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(tasks.id, id))
    .returning();
  return task;
}

export async function completeTask(
  id: string,
  output: string,
  executionTimeMs: number
) {
  const [task] = await db
    .update(tasks)
    .set({
      status: "completed",
      output,
      executionTimeMs,
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id))
    .returning();
  return task;
}

export async function failTask(id: string, errorMessage: string) {
  const [task] = await db
    .update(tasks)
    .set({
      status: "failed",
      errorMessage,
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id))
    .returning();
  return task;
}

// ============================================
// Review Queries
// ============================================

export async function createReview(data: NewReview) {
  const [review] = await db.insert(reviews).values(data).returning();

  // Update agent average rating
  await updateAgentRating(data.agentId);

  return review;
}

export async function getReviewById(id: string) {
  return db.query.reviews.findFirst({
    where: eq(reviews.id, id),
    with: {
      user: true,
      agent: true,
    },
  });
}

export async function getReviewsByAgent(
  agentId: string,
  options?: { limit?: number; offset?: number }
) {
  const { limit = 20, offset = 0 } = options ?? {};

  return db.query.reviews.findMany({
    where: eq(reviews.agentId, agentId),
    with: {
      user: true,
    },
    orderBy: desc(reviews.createdAt),
    limit,
    offset,
  });
}

export async function getReviewsByUser(userId: string) {
  return db.query.reviews.findMany({
    where: eq(reviews.userId, userId),
    with: {
      agent: true,
    },
    orderBy: desc(reviews.createdAt),
  });
}

export async function updateReview(id: string, data: Partial<NewReview>) {
  const [review] = await db
    .update(reviews)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(reviews.id, id))
    .returning();
  return review;
}

export async function deleteReview(id: string) {
  const review = await getReviewById(id);
  if (review) {
    await db.delete(reviews).where(eq(reviews.id, id));
    await updateAgentRating(review.agentId);
  }
}

async function updateAgentRating(agentId: string) {
  const result = await db
    .select({
      avgRating: sql<string>`AVG(${reviews.rating})::DECIMAL(3,2)`,
      count: sql<number>`COUNT(*)::INTEGER`,
    })
    .from(reviews)
    .where(eq(reviews.agentId, agentId));

  const { avgRating, count } = result[0];

  await db
    .update(agents)
    .set({
      averageRating: avgRating || null,
      reviewCount: count,
      updatedAt: new Date(),
    })
    .where(eq(agents.id, agentId));
}

// ============================================
// Transaction Queries
// ============================================

export async function createTransaction(data: NewTransaction) {
  const [transaction] = await db.insert(transactions).values(data).returning();
  return transaction;
}

export async function getTransactionById(id: string) {
  return db.query.transactions.findFirst({
    where: eq(transactions.id, id),
    with: {
      user: true,
      agent: true,
      task: true,
    },
  });
}

export async function getTransactionsByUser(
  userId: string,
  options?: { limit?: number; offset?: number }
) {
  const { limit = 20, offset = 0 } = options ?? {};

  return db.query.transactions.findMany({
    where: eq(transactions.userId, userId),
    with: {
      agent: true,
    },
    orderBy: desc(transactions.createdAt),
    limit,
    offset,
  });
}

export async function getTransactionByStripePaymentIntent(paymentIntentId: string) {
  return db.query.transactions.findFirst({
    where: eq(transactions.stripePaymentIntentId, paymentIntentId),
  });
}

export async function updateTransaction(id: string, data: Partial<NewTransaction>) {
  const [transaction] = await db
    .update(transactions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(transactions.id, id))
    .returning();
  return transaction;
}

// ============================================
// Subscription Queries
// ============================================

export async function createSubscription(data: NewSubscription) {
  const [subscription] = await db.insert(subscriptions).values(data).returning();
  return subscription;
}

export async function getSubscriptionById(id: string) {
  return db.query.subscriptions.findFirst({
    where: eq(subscriptions.id, id),
    with: {
      user: true,
      agent: true,
    },
  });
}

export async function getActiveSubscription(userId: string, agentId: string) {
  return db.query.subscriptions.findFirst({
    where: and(
      eq(subscriptions.userId, userId),
      eq(subscriptions.agentId, agentId),
      eq(subscriptions.status, "active")
    ),
  });
}

export async function getSubscriptionsByUser(userId: string) {
  return db.query.subscriptions.findMany({
    where: eq(subscriptions.userId, userId),
    with: {
      agent: true,
    },
    orderBy: desc(subscriptions.createdAt),
  });
}

export async function getSubscriptionByStripeId(stripeSubscriptionId: string) {
  return db.query.subscriptions.findFirst({
    where: eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId),
  });
}

export async function updateSubscription(id: string, data: Partial<NewSubscription>) {
  const [subscription] = await db
    .update(subscriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(subscriptions.id, id))
    .returning();
  return subscription;
}

export async function cancelSubscription(id: string) {
  const [subscription] = await db
    .update(subscriptions)
    .set({
      status: "cancelled",
      cancelledAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.id, id))
    .returning();
  return subscription;
}

// ============================================
// Stats Queries
// ============================================

export async function getDeveloperStats(developerId: string) {
  const developerAgents = await db
    .select({ id: agents.id })
    .from(agents)
    .where(eq(agents.developerId, developerId));

  const agentIds = developerAgents.map((a) => a.id);

  if (agentIds.length === 0) {
    return {
      totalAgents: 0,
      totalTasks: 0,
      totalRevenue: "0",
      averageRating: null,
    };
  }

  const stats = await db
    .select({
      totalAgents: sql<number>`COUNT(DISTINCT ${agents.id})::INTEGER`,
      totalTasks: sql<number>`SUM(${agents.totalTasks})::INTEGER`,
      averageRating: sql<string>`AVG(${agents.averageRating})::DECIMAL(3,2)`,
    })
    .from(agents)
    .where(eq(agents.developerId, developerId));

  const revenueResult = await db
    .select({
      totalRevenue: sql<string>`COALESCE(SUM(${transactions.developerPayout}), 0)::DECIMAL(10,2)`,
    })
    .from(transactions)
    .where(
      and(
        sql`${transactions.agentId} = ANY(${agentIds})`,
        eq(transactions.status, "completed")
      )
    );

  return {
    totalAgents: stats[0].totalAgents || 0,
    totalTasks: stats[0].totalTasks || 0,
    totalRevenue: revenueResult[0].totalRevenue || "0",
    averageRating: stats[0].averageRating,
  };
}
