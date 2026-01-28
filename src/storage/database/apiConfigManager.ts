import { eq, and, SQL, like, sql } from "drizzle-orm";
import { getDb } from "./db";
import { 
  apiConfigs, 
  insertApiConfigSchema, 
  updateApiConfigSchema,
  type ApiConfig,
  type InsertApiConfig,
  type UpdateApiConfig 
} from "./shared/schema";

export class ApiConfigManager {
  async createConfig(data: InsertApiConfig): Promise<ApiConfig> {
    const db = await getDb();
    const validated = insertApiConfigSchema.parse(data);
    const [config] = await db.insert(apiConfigs).values(validated).returning();
    return config;
  }

  async getConfigs(options: { 
    skip?: number; 
    limit?: number; 
    filters?: Partial<Pick<ApiConfig, 'id' | 'modelId' | 'provider' | 'isActive' | 'testStatus'>> 
  } = {}): Promise<ApiConfig[]> {
    const { skip = 0, limit = 100, filters = {} } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    if (filters.id !== undefined) {
      conditions.push(eq(apiConfigs.id, filters.id));
    }
    if (filters.modelId !== undefined) {
      conditions.push(eq(apiConfigs.modelId, filters.modelId));
    }
    if (filters.provider !== undefined) {
      conditions.push(eq(apiConfigs.provider, filters.provider));
    }
    if (filters.isActive !== undefined) {
      conditions.push(eq(apiConfigs.isActive, filters.isActive));
    }
    if (filters.testStatus !== undefined) {
      conditions.push(eq(apiConfigs.testStatus, filters.testStatus));
    }

    if (conditions.length > 0) {
      return db.select()
        .from(apiConfigs)
        .where(and(...conditions))
        .limit(limit)
        .offset(skip);
    }

    return db.select().from(apiConfigs).limit(limit).offset(skip);
  }

  async getConfigById(id: string): Promise<ApiConfig | null> {
    const db = await getDb();
    const [config] = await db.select().from(apiConfigs).where(eq(apiConfigs.id, id));
    return config || null;
  }

  async getConfigByModelId(modelId: string): Promise<ApiConfig | null> {
    const db = await getDb();
    const [config] = await db.select().from(apiConfigs).where(eq(apiConfigs.modelId, modelId));
    return config || null;
  }

  async getActiveConfigs(): Promise<ApiConfig[]> {
    const db = await getDb();
    return db.select().from(apiConfigs).where(eq(apiConfigs.isActive, true));
  }

  async updateConfig(id: string, data: UpdateApiConfig): Promise<ApiConfig | null> {
    const db = await getDb();
    const validated = updateApiConfigSchema.parse(data);
    const [config] = await db
      .update(apiConfigs)
      .set({ ...validated, updatedAt: new Date() })
      .where(eq(apiConfigs.id, id))
      .returning();
    return config || null;
  }

  async deleteConfig(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(apiConfigs).where(eq(apiConfigs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async toggleConfigActive(id: string): Promise<ApiConfig | null> {
    const config = await this.getConfigById(id);
    if (!config) {
      throw new Error('Config not found');
    }

    return this.updateConfig(id, { isActive: !config.isActive });
  }

  async updateTestResult(id: string, testStatus: string, testResult?: any): Promise<ApiConfig | null> {
    return this.updateConfig(id, { 
      testStatus,
      testResult,
      lastTested: new Date()
    });
  }

  async getConfigOptions(): Promise<{ id: string; modelId: string; modelName: string; provider: string }[]> {
    const db = await getDb();
    return db.select({
      id: apiConfigs.id,
      modelId: apiConfigs.modelId,
      modelName: apiConfigs.modelName,
      provider: apiConfigs.provider
    }).from(apiConfigs).where(eq(apiConfigs.isActive, true)).orderBy(apiConfigs.modelName);
  }

  async searchConfigs(searchTerm: string): Promise<ApiConfig[]> {
    const db = await getDb();
    return db.select()
      .from(apiConfigs)
      .where(
        sql`${apiConfigs.modelName} ILIKE ${'%' + searchTerm + '%'} OR ${apiConfigs.provider} ILIKE ${'%' + searchTerm + '%'}`
      );
  }
}

export const apiConfigManager = new ApiConfigManager();