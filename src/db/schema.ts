import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const tenants = sqliteTable("tenants", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  sector: text("sector").notNull(), // 'conglomeraat' | 'gold_exchange' | 'cambio' | 'import_export' | 'bank'
  baseCurrency: text("base_currency").default("SRD"),
  language: text("language").default("nl"),
  plan: text("plan").default("enterprise"),
  active: integer("active").default(1),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const entities = sqliteTable("entities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tenantId: integer("tenant_id")
    .notNull()
    .references(() => tenants.id),
  name: text("name").notNull(),
  code: text("code"),
  entityRole: text("entity_role").default("operating"), // 'operating' | 'fx_provider' | 'holding' | 'treasury' | 'reporting_only'
  country: text("country").default("SR"),
  baseCurrency: text("base_currency").default("SRD"),
  active: integer("active").default(1),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const fxPositions = sqliteTable("fx_positions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tenantId: integer("tenant_id")
    .notNull()
    .references(() => tenants.id),
  entityId: integer("entity_id")
    .notNull()
    .references(() => entities.id),
  currency: text("currency").notNull(), // 'USD', 'EUR', etc.
  amount: real("amount").notNull(),
  direction: text("direction").notNull(), // 'payable' | 'receivable'
  rateAtEntry: real("rate_at_entry"),
  dueDate: text("due_date"), // YYYY-MM-DD
  counterparty: text("counterparty"),
  invoiceRef: text("invoice_ref"),
  source: text("source"), // 'csv' | 'api' | 'webhook' | 'manual'
  status: text("status").default("open"), // 'open' | 'closed' | 'cancelled'
  notes: text("notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const fxRates = sqliteTable("fx_rates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pair: text("pair").notNull(), // e.g., 'USD/SRD'
  rate: real("rate").notNull(),
  source: text("source"), // 'cbvs' | 'ecb' | 'exchangerate-api' | 'manual'
  rateDate: text("rate_date").notNull(), // YYYY-MM-DD
  fetchedAt: text("fetched_at").default(sql`CURRENT_TIMESTAMP`),
});

export const tenantCriteria = sqliteTable("tenant_criteria", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tenantId: integer("tenant_id")
    .notNull()
    .references(() => tenants.id),
  version: integer("version").default(1),
  title: text("title"),
  contentMd: text("content_md").notNull(),
  isActive: integer("is_active").default(1),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const auditLog = sqliteTable("audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tenantId: integer("tenant_id")
    .notNull()
    .references(() => tenants.id),
  entityId: integer("entity_id").references(() => entities.id),
  action: text("action").notNull(), // 'ai_analysis' | 'import' | 'rate_fetch' | 'manual_edit'
  details: text("details"), // JSON string
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tenantId: integer("tenant_id")
    .notNull()
    .references(() => tenants.id),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  avatarUrl: text("avatar_url"),
  role: text("role").default("member"), // 'admin' | 'cfo' | 'treasury_manager' | 'analyst' | 'member'
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});
