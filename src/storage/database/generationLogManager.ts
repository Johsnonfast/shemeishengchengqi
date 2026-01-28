import { eq, and, SQL, like, sql, desc, gte, lte } from "drizzle-orm";
import { getDb } from "./db";
import { 
  generationLogs, 
  insertGenerationLogSchema, 
  updateGenerationLogSchema,
  type GenerationLog,
  type InsertGenerationLog,
  type UpdateGenerationLog 
} from "./shared/schema";

export class GenerationLogManager {
  async createLog(data: InsertGenerationLog): Promise<GenerationLog> {
    const db = await getDb();
    const validated = insertGenerationLogSchema.parse(data);
    const [log] = await db.insert(generationLogs).values(validated).returning();
    return log;
  }

  async getLogs(options: { 
    skip?: number; 
    limit?: number; 
    filters?: Partial<Pick<GenerationLog, 'id' | 'type' | 'status' | 'userId' | 'providerId'>>;
    dateRange?: { start: Date; end: Date };
  } = {}): Promise<GenerationLog[]> {
    const { skip = 0, limit = 100, filters = {}, dateRange } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    
    if (filters.id !== undefined) {
      conditions.push(eq(generationLogs.id, filters.id));
    }
    if (filters.type !== undefined) {
      conditions.push(eq(generationLogs.type, filters.type));
    }
    if (filters.status !== undefined) {
      conditions.push(eq(generationLogs.status, filters.status));
    }
    if (filters.userId !== undefined) {
      conditions.push(eq(generationLogs.userId, filters.userId));
    }
    if (filters.providerId !== undefined) {
      conditions.push(eq(generationLogs.providerId, filters.providerId));
    }

    // 日期范围过滤
    if (dateRange) {
      if (dateRange.start) {
        conditions.push(gte(generationLogs.createdAt, dateRange.start));
      }
      if (dateRange.end) {
        conditions.push(lte(generationLogs.createdAt, dateRange.end));
      }
    }

    let query = db.select().from(generationLogs);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return query
      .orderBy(desc(generationLogs.createdAt))
      .limit(limit)
      .offset(skip);
  }

  async getLogById(id: string): Promise<GenerationLog | null> {
    const db = await getDb();
    const [log] = await db.select().from(generationLogs).where(eq(generationLogs.id, id));
    return log || null;
  }

  async getUserLogs(userId: string, options: { 
    skip?: number; 
    limit?: number;
    type?: string;
  } = {}): Promise<GenerationLog[]> {
    const { skip = 0, limit = 100, type } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(generationLogs.userId, userId)];
    
    if (type) {
      conditions.push(eq(generationLogs.type, type));
    }

    return db.select()
      .from(generationLogs)
      .where(and(...conditions))
      .orderBy(desc(generationLogs.createdAt))
      .limit(limit)
      .offset(skip);
  }

  async getLogsByProvider(providerId: string, options: { 
    skip?: number; 
    limit?: number;
  } = {}): Promise<GenerationLog[]> {
    const { skip = 0, limit = 100 } = options;
    const db = await getDb();

    return db.select()
      .from(generationLogs)
      .where(eq(generationLogs.providerId, providerId))
      .orderBy(desc(generationLogs.createdAt))
      .limit(limit)
      .offset(skip);
  }

  async updateLog(id: string, data: UpdateGenerationLog): Promise<GenerationLog | null> {
    const db = await getDb();
    const validated = updateGenerationLogSchema.parse(data);
    const [log] = await db
      .update(generationLogs)
      .set(validated)
      .where(eq(generationLogs.id, id))
      .returning();
    return log || null;
  }

  async markLogSuccess(id: string, outputResult: any, tokensUsed?: number, cost?: number): Promise<GenerationLog | null> {
    return this.updateLog(id, {
      outputResult,
      tokensUsed,
      cost,
      status: 'success'
    });
  }

  async markLogError(id: string, errorMessage: string): Promise<GenerationLog | null> {
    return this.updateLog(id, {
      errorMessage,
      status: 'error'
    });
  }

  async getStats(options: {
    dateRange?: { start: Date; end: Date };
    type?: string;
    providerId?: string;
  } = {}): Promise<{
    totalLogs: number;
    successLogs: number;
    errorLogs: number;
    totalTokens: number;
    totalCost: number;
    avgProcessingTime: number;
  }> {
    const { dateRange, type, providerId } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    
    if (type) {
      conditions.push(eq(generationLogs.type, type));
    }
    
    if (providerId) {
      conditions.push(eq(generationLogs.providerId, providerId));
    }

    // 日期范围过滤
    if (dateRange) {
      if (dateRange.start) {
        conditions.push(gte(generationLogs.createdAt, dateRange.start));
      }
      if (dateRange.end) {
        conditions.push(lte(generationLogs.createdAt, dateRange.end));
      }
    }

    let query = db.select({
      total: sql<number>`count(*)`,
      success: sql<number>`count(*) FILTER (WHERE ${generationLogs.status} = 'success')`,
      error: sql<number>`count(*) FILTER (WHERE ${generationLogs.status} = 'error')`,
      totalTokens: sql<number>`sum(COALESCE(${generationLogs.tokensUsed}, 0))`,
      totalCost: sql<number>`sum(COALESCE(${generationLogs.cost}, 0))`,
      avgProcessingTime: sql<number>`avg(COALESCE(${generationLogs.processingTime}, 0))`
    })
    .from(generationLogs);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const [stats] = await query;

    return {
      totalLogs: Number(stats.total) || 0,
      successLogs: Number(stats.success) || 0,
      errorLogs: Number(stats.error) || 0,
      totalTokens: Number(stats.totalTokens) || 0,
      totalCost: Number(stats.totalCost) || 0,
      avgProcessingTime: Number(stats.avgProcessingTime) || 0
    };
  }

  async getDailyStats(days: number = 7): Promise<Array<{
    date: string;
    totalLogs: number;
    successLogs: number;
    errorLogs: number;
    totalCost: number;
  }>> {
    const db = await getDb();
    
    const result = await db.execute(sql`
      SELECT 
        DATE(created_at) as date,
        count(*) as total_logs,
        count(*) FILTER (WHERE status = 'success') as success_logs,
        count(*) FILTER (WHERE status = 'error') as error_logs,
        sum(COALESCE(cost, 0)) as total_cost
      FROM generation_logs
      WHERE created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    return result.map(row => ({
      date: row.date,
      totalLogs: Number(row.total_logs) || 0,
      successLogs: Number(row.success_logs) || 0,
      errorLogs: Number(row.error_logs) || 0,
      totalCost: Number(row.total_cost) || 0
    }));
  }

  async getTopProviders(days: number = 7): Promise<Array<{
    providerId: string;
    totalLogs: number;
    successRate: number;
    totalCost: number;
  }>> {
    const db = await getDb();
    
    const result = await db.execute(sql`
      SELECT 
        provider_id,
        count(*) as total_logs,
        count(*) FILTER (WHERE status = 'success') * 100.0 / count(*) as success_rate,
        sum(COALESCE(cost, 0)) as total_cost
      FROM generation_logs
      WHERE created_at >= NOW() - INTERVAL '${days} days'
        AND provider_id IS NOT NULL
      GROUP BY provider_id
      ORDER BY total_logs DESC
      LIMIT 10
    `);

    return result.map(row => ({
      providerId: row.provider_id,
      totalLogs: Number(row.total_logs) || 0,
      successRate: Number(row.success_rate) || 0,
      totalCost: Number(row.total_cost) || 0
    }));
  }

  async searchLogs(searchTerm: string): Promise<GenerationLog[]> {
    const db = await getDb();
    return db.select()
      .from(generationLogs)
      .where(
        sql`${generationLogs.inputPrompt} ILIKE ${'%' + searchTerm + '%'} OR ${generationLogs.errorMessage} ILIKE ${'%' + searchTerm + '%'}`
      )
      .orderBy(desc(generationLogs.createdAt))
      .limit(100);
  }

  async deleteLogs(olderThanDays: number): Promise<number> {
    const db = await getDb();
    const result = await db.execute(sql`
      DELETE FROM generation_logs 
      WHERE created_at < NOW() - INTERVAL '${olderThanDays} days'
    `);
    return Number(result.rowCount) || 0;
  }
}

export const generationLogManager = new GenerationLogManager();