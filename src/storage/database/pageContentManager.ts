import { eq, and, SQL, like, sql } from "drizzle-orm";
import { getDb } from "./db";
import { 
  pageContents, 
  insertPageContentSchema, 
  updatePageContentSchema,
  type PageContent,
  type InsertPageContent,
  type UpdatePageContent 
} from "./shared/schema";

export class PageContentManager {
  async createContent(data: InsertPageContent): Promise<PageContent> {
    const db = await getDb();
    const validated = insertPageContentSchema.parse(data);
    const [content] = await db.insert(pageContents).values(validated).returning();
    return content;
  }

  async getContents(options: { 
    skip?: number; 
    limit?: number; 
    filters?: Partial<Pick<PageContent, 'id' | 'page' | 'section' | 'type' | 'isActive'>> 
  } = {}): Promise<PageContent[]> {
    const { skip = 0, limit = 100, filters = {} } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    if (filters.id !== undefined) {
      conditions.push(eq(pageContents.id, filters.id));
    }
    if (filters.page !== undefined) {
      conditions.push(eq(pageContents.page, filters.page));
    }
    if (filters.section !== undefined) {
      conditions.push(eq(pageContents.section, filters.section));
    }
    if (filters.type !== undefined) {
      conditions.push(eq(pageContents.type, filters.type));
    }
    if (filters.isActive !== undefined) {
      conditions.push(eq(pageContents.isActive, filters.isActive));
    }

    if (conditions.length > 0) {
      return db.select()
        .from(pageContents)
        .where(and(...conditions))
        .limit(limit)
        .offset(skip);
    }

    return db.select().from(pageContents).limit(limit).offset(skip);
  }

  async getContentById(id: string): Promise<PageContent | null> {
    const db = await getDb();
    const [content] = await db.select().from(pageContents).where(eq(pageContents.id, id));
    return content || null;
  }

  async getPageContents(page: string): Promise<PageContent[]> {
    const db = await getDb();
    return db.select()
      .from(pageContents)
      .where(and(
        eq(pageContents.page, page),
        eq(pageContents.isActive, true)
      ))
      .orderBy(pageContents.section, pageContents.type);
  }

  async updateContent(id: string, data: UpdatePageContent): Promise<PageContent | null> {
    const db = await getDb();
    const validated = updatePageContentSchema.parse(data);
    const [content] = await db
      .update(pageContents)
      .set({ ...validated, lastModified: new Date() })
      .where(eq(pageContents.id, id))
      .returning();
    return content || null;
  }

  async deleteContent(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(pageContents).where(eq(pageContents.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async toggleContentActive(id: string): Promise<PageContent | null> {
    const content = await this.getContentById(id);
    if (!content) {
      throw new Error('Content not found');
    }

    return this.updateContent(id, { isActive: !content.isActive });
  }

  async getPagesList(): Promise<{ page: string; sections: string[] }[]> {
    const db = await getDb();
    const results = await db.select({
      page: pageContents.page,
      section: pageContents.section
    })
    .from(pageContents)
    .where(eq(pageContents.isActive, true))
    .orderBy(pageContents.page, pageContents.section);

    // Group by page
    const pagesMap = new Map<string, Set<string>>();
    results.forEach(item => {
      if (!pagesMap.has(item.page)) {
        pagesMap.set(item.page, new Set());
      }
      pagesMap.get(item.page)!.add(item.section);
    });

    return Array.from(pagesMap.entries()).map(([page, sections]) => ({
      page,
      sections: Array.from(sections)
    }));
  }

  async getSectionsByPage(page: string): Promise<string[]> {
    const db = await getDb();
    const results = await db.select({
      section: pageContents.section
    })
    .from(pageContents)
    .where(and(
      eq(pageContents.page, page),
      eq(pageContents.isActive, true)
    ))
    .orderBy(pageContents.section);

    return Array.from(new Set(results.map(r => r.section)));
  }

  async searchContents(searchTerm: string): Promise<PageContent[]> {
    const db = await getDb();
    return db.select()
      .from(pageContents)
      .where(
        sql`${pageContents.content} ILIKE ${'%' + searchTerm + '%'} OR ${pageContents.page} ILIKE ${'%' + searchTerm + '%'}`
      );
  }

  async bulkUpdate(contents: { id: string; updates: UpdatePageContent }[]): Promise<PageContent[]> {
    const db = await getDb();
    const updatedContents = [];

    for (const { id, updates } of contents) {
      const validated = updatePageContentSchema.parse({
        ...updates,
        lastModified: new Date()
      });
      const [content] = await db
        .update(pageContents)
        .set(validated)
        .where(eq(pageContents.id, id))
        .returning();
      if (content) {
        updatedContents.push(content);
      }
    }

    return updatedContents;
  }
}

export const pageContentManager = new PageContentManager();