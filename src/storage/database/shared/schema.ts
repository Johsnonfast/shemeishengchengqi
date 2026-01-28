import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// API配置表
export const apiConfigs = pgTable(
  "api_configs",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    modelId: varchar("model_id", { length: 100 }).notNull(),
    modelName: varchar("model_name", { length: 200 }).notNull(),
    provider: varchar("provider", { length: 50 }).notNull(),
    apiKey: text("api_key").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    lastTested: timestamp("last_tested", { withTimezone: true }),
    testStatus: varchar("test_status", { length: 20 }),
    testResult: jsonb("test_result"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    modelIdIdx: index("api_configs_model_id_idx").on(table.modelId),
    providerIdx: index("api_configs_provider_idx").on(table.provider),
  })
);

// 页面内容表
export const pageContents = pgTable(
  "page_contents",
  {
    id: varchar("id", { length: 100 }).primaryKey(),
    page: varchar("page", { length: 50 }).notNull(),
    section: varchar("section", { length: 50 }).notNull(),
    type: varchar("type", { length: 20 }).notNull(),
    content: text("content").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    lastModified: timestamp("last_modified", { withTimezone: true })
      .defaultNow()
      .notNull(),
    modifiedBy: varchar("modified_by", { length: 100 }),
  },
  (table) => ({
    pageIdx: index("page_contents_page_idx").on(table.page),
    pageSectionIdx: index("page_contents_page_section_idx").on(table.page, table.section),
  })
);

// 云提供商表
export const cloudProviders = pgTable(
  "cloud_providers",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 200 }).notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    config: jsonb("config").notNull(),
    status: varchar("status", { length: 20 }).default('inactive').notNull(),
    lastTested: timestamp("last_tested", { withTimezone: true }),
    testResult: jsonb("test_result"),
    rateLimit: jsonb("rate_limit"),
    cost: jsonb("cost"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    typeIdx: index("cloud_providers_type_idx").on(table.type),
    statusIdx: index("cloud_providers_status_idx").on(table.status),
  })
);

// 用户表
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    username: varchar("username", { length: 50 }).notNull().unique(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: varchar("role", { length: 20 }).default("user").notNull(), // 'admin', 'user'
    isActive: boolean("is_active").default(true).notNull(),
    lastLogin: timestamp("last_login", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    usernameIdx: index("users_username_idx").on(table.username),
    emailIdx: index("users_email_idx").on(table.email),
    roleIdx: index("users_role_idx").on(table.role),
  })
);

// 会话表
export const sessions = pgTable(
  "sessions",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id", { length: 36 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index("sessions_user_id_idx").on(table.userId),
    tokenIdx: index("sessions_token_idx").on(table.token),
    expiresAtIdx: index("sessions_expires_at_idx").on(table.expiresAt),
  })
);

// 生成记录表
export const generationLogs = pgTable(
  "generation_logs",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    type: varchar("type", { length: 50 }).notNull(), // 'image', 'text', 'title'
    inputPrompt: text("input_prompt").notNull(),
    outputResult: jsonb("output_result"),
    providerId: varchar("provider_id", { length: 36 }),
    modelUsed: varchar("model_used", { length: 100 }),
    tokensUsed: integer("tokens_used"),
    cost: integer("cost"), // 以分为单位
    status: varchar("status", { length: 20 }).notNull(), // 'success', 'error', 'pending'
    errorMessage: text("error_message"),
    processingTime: integer("processing_time"), // 毫秒
    userId: varchar("user_id", { length: 36 }),
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    typeIdx: index("generation_logs_type_idx").on(table.type),
    statusIdx: index("generation_logs_status_idx").on(table.status),
    createdAtIdx: index("generation_logs_created_at_idx").on(table.createdAt),
    userIdIdx: index("generation_logs_user_id_idx").on(table.userId),
  })
);

// 提示词表
export const prompts = pgTable(
  "prompts",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: varchar("title", { length: 200 }).notNull(),
    content: text("content").notNull(),
    category: varchar("category", { length: 50 }).notNull(),
    tags: jsonb("tags").default(sql`'[]'::jsonb`).notNull(),
    userId: varchar("user_id", { length: 36 }), // null表示系统提示词，有值表示用户自定义
    isPublic: boolean("is_public").default(false).notNull(), // 是否公开共享
    usageCount: integer("usage_count").default(0).notNull(),
    likes: integer("likes").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index("prompts_user_id_idx").on(table.userId),
    categoryIdx: index("prompts_category_idx").on(table.category),
    isPublicIdx: index("prompts_is_public_idx").on(table.isPublic),
    isActiveIdx: index("prompts_is_active_idx").on(table.isActive),
    createdAtIdx: index("prompts_created_at_idx").on(table.createdAt),
  })
);

// 使用 createSchemaFactory 配置 date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// API配置 schemas
export const insertApiConfigSchema = createCoercedInsertSchema(apiConfigs).pick({
  modelId: true,
  modelName: true,
  provider: true,
  apiKey: true,
  isActive: true,
});

export const updateApiConfigSchema = createCoercedInsertSchema(apiConfigs)
  .pick({
    modelName: true,
    provider: true,
    apiKey: true,
    isActive: true,
    testStatus: true,
    testResult: true,
  })
  .partial();

// 页面内容 schemas
export const insertPageContentSchema = createCoercedInsertSchema(pageContents).pick({
  id: true,
  page: true,
  section: true,
  type: true,
  content: true,
  isActive: true,
  modifiedBy: true,
});

export const updatePageContentSchema = createCoercedInsertSchema(pageContents)
  .pick({
    content: true,
    isActive: true,
    modifiedBy: true,
  })
  .partial();

// 云提供商 schemas
export const insertCloudProviderSchema = createCoercedInsertSchema(cloudProviders).pick({
  name: true,
  type: true,
  config: true,
  status: true,
  rateLimit: true,
  cost: true,
});

export const updateCloudProviderSchema = createCoercedInsertSchema(cloudProviders)
  .pick({
    name: true,
    type: true,
    config: true,
    status: true,
    testResult: true,
    rateLimit: true,
    cost: true,
  })
  .partial();

// 用户 schemas
export const insertUserSchema = createCoercedInsertSchema(users).pick({
  username: true,
  email: true,
  passwordHash: true,
  role: true,
  isActive: true,
});

export const updateUserSchema = createCoercedInsertSchema(users)
  .pick({
    username: true,
    email: true,
    passwordHash: true,
    role: true,
    isActive: true,
    lastLogin: true,
  })
  .partial();

// 会话 schemas
export const insertSessionSchema = createCoercedInsertSchema(sessions).pick({
  userId: true,
  token: true,
  expiresAt: true,
  isActive: true,
  ipAddress: true,
  userAgent: true,
});

export const updateSessionSchema = createCoercedInsertSchema(sessions)
  .pick({
    isActive: true,
  })
  .partial();

// 生成记录 schemas
export const insertGenerationLogSchema = createCoercedInsertSchema(generationLogs).pick({
  type: true,
  inputPrompt: true,
  outputResult: true,
  providerId: true,
  modelUsed: true,
  tokensUsed: true,
  cost: true,
  status: true,
  errorMessage: true,
  processingTime: true,
  userId: true,
  ip: true,
  userAgent: true,
});

export const updateGenerationLogSchema = createCoercedInsertSchema(generationLogs)
  .pick({
    outputResult: true,
    providerId: true,
    modelUsed: true,
    tokensUsed: true,
    cost: true,
    status: true,
    errorMessage: true,
    processingTime: true,
  })
  .partial();

// TypeScript types
export type ApiConfig = typeof apiConfigs.$inferSelect;
export type InsertApiConfig = z.infer<typeof insertApiConfigSchema>;
export type UpdateApiConfig = z.infer<typeof updateApiConfigSchema>;

export type PageContent = typeof pageContents.$inferSelect;
export type InsertPageContent = z.infer<typeof insertPageContentSchema>;
export type UpdatePageContent = z.infer<typeof updatePageContentSchema>;

export type CloudProvider = typeof cloudProviders.$inferSelect;
export type InsertCloudProvider = z.infer<typeof insertCloudProviderSchema>;
export type UpdateCloudProvider = z.infer<typeof updateCloudProviderSchema>;

export type GenerationLog = typeof generationLogs.$inferSelect;
export type InsertGenerationLog = z.infer<typeof insertGenerationLogSchema>;
export type UpdateGenerationLog = z.infer<typeof updateGenerationLogSchema>;




