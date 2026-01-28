import { eq, and, SQL, like, sql } from "drizzle-orm";
import { getDb } from "./db";
import { 
  cloudProviders, 
  insertCloudProviderSchema, 
  updateCloudProviderSchema,
  type CloudProvider,
  type InsertCloudProvider,
  type UpdateCloudProvider 
} from "./shared/schema";

export class CloudProviderManager {
  async createProvider(data: InsertCloudProvider): Promise<CloudProvider> {
    const db = await getDb();
    const validated = insertCloudProviderSchema.parse(data);
    const [provider] = await db.insert(cloudProviders).values(validated).returning();
    return provider;
  }

  async getProviders(options: { 
    skip?: number; 
    limit?: number; 
    filters?: Partial<Pick<CloudProvider, 'id' | 'type' | 'status'>> 
  } = {}): Promise<CloudProvider[]> {
    const { skip = 0, limit = 100, filters = {} } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    if (filters.id !== undefined) {
      conditions.push(eq(cloudProviders.id, filters.id));
    }
    if (filters.type !== undefined) {
      conditions.push(eq(cloudProviders.type, filters.type));
    }
    if (filters.status !== undefined) {
      conditions.push(eq(cloudProviders.status, filters.status));
    }

    if (conditions.length > 0) {
      return db.select()
        .from(cloudProviders)
        .where(and(...conditions))
        .limit(limit)
        .offset(skip);
    }

    return db.select().from(cloudProviders).limit(limit).offset(skip);
  }

  async getProviderById(id: string): Promise<CloudProvider | null> {
    const db = await getDb();
    const [provider] = await db.select().from(cloudProviders).where(eq(cloudProviders.id, id));
    return provider || null;
  }

  async getProvidersByType(type: string): Promise<CloudProvider[]> {
    const db = await getDb();
    return db.select().from(cloudProviders).where(eq(cloudProviders.type, type));
  }

  async getActiveProviders(): Promise<CloudProvider[]> {
    const db = await getDb();
    return db.select().from(cloudProviders).where(eq(cloudProviders.status, 'active'));
  }

  async updateProvider(id: string, data: UpdateCloudProvider): Promise<CloudProvider | null> {
    const db = await getDb();
    const validated = updateCloudProviderSchema.parse(data);
    const [provider] = await db
      .update(cloudProviders)
      .set({ ...validated, updatedAt: new Date() })
      .where(eq(cloudProviders.id, id))
      .returning();
    return provider || null;
  }

  async deleteProvider(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(cloudProviders).where(eq(cloudProviders.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async testProvider(id: string): Promise<{ success: boolean; result?: any; error?: string }> {
    const provider = await this.getProviderById(id);
    if (!provider) {
      throw new Error('Provider not found');
    }

    try {
      // 模拟API测试 - 在实际应用中这里会调用真实的API
      const testResult = await this.simulateProviderTest(provider);
      
      // 更新提供商状态
      await this.updateProvider(id, {
        status: testResult.success ? 'active' : 'error',
        lastTested: new Date(),
        testResult: testResult.result || testResult.error
      });

      return testResult;
    } catch (error) {
      await this.updateProvider(id, {
        status: 'error',
        lastTested: new Date(),
        testResult: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async simulateProviderTest(provider: CloudProvider): Promise<{ success: boolean; result?: any }> {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    const config = provider.config as any;
    
    // 模拟测试结果
    if (config.apiKey && config.apiKey.trim() !== '') {
      return {
        success: true,
        result: {
          model: config.model || provider.type,
          latency: Math.floor(Math.random() * 1000) + 500,
          responseTime: new Date().toISOString(),
          provider: provider.name
        }
      };
    } else {
      throw new Error('API Key is required');
    }
  }

  async getProviderStats(id: string): Promise<{
    totalRequests: number;
    totalTokens: number;
    totalCost: number;
    avgLatency: number;
    successRate: number;
  }> {
    // 模拟统计数据 - 在实际应用中会从generation_logs表计算
    return {
      totalRequests: Math.floor(Math.random() * 10000),
      totalTokens: Math.floor(Math.random() * 1000000),
      totalCost: Math.random() * 100,
      avgLatency: Math.floor(Math.random() * 1000) + 200,
      successRate: 95 + Math.random() * 5
    };
  }

  async getProviderOptions(): Promise<{ id: string; name: string; type: string; status: string }[]> {
    const db = await getDb();
    return db.select({
      id: cloudProviders.id,
      name: cloudProviders.name,
      type: cloudProviders.type,
      status: cloudProviders.status
    }).from(cloudProviders).orderBy(cloudProviders.name);
  }

  async searchProviders(searchTerm: string): Promise<CloudProvider[]> {
    const db = await getDb();
    return db.select()
      .from(cloudProviders)
      .where(
        sql`${cloudProviders.name} ILIKE ${'%' + searchTerm + '%'} OR ${cloudProviders.type} ILIKE ${'%' + searchTerm + '%'}`
      );
  }

  async getTypes(): Promise<string[]> {
    const db = await getDb();
    const results = await db.select({
      type: cloudProviders.type
    })
    .from(cloudProviders)
    .orderBy(cloudProviders.type);

    return Array.from(new Set(results.map(r => r.type)));
  }

  async updateProviderConfig(id: string, config: any): Promise<CloudProvider | null> {
    return this.updateProvider(id, { config });
  }
}

export const cloudProviderManager = new CloudProviderManager();