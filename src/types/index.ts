// ── Domain enums / union types ──────────────────────────────────────

export type Sector =
  | "conglomeraat"
  | "gold_exchange"
  | "cambio"
  | "import_export"
  | "bank";

export type EntityRole =
  | "operating"
  | "fx_provider"
  | "holding"
  | "treasury"
  | "reporting_only";

export type Direction = "payable" | "receivable";

export type PositionStatus = "open" | "closed" | "cancelled";

export type UserRole = "admin" | "cfo" | "treasury_manager" | "analyst" | "member";

export type RiskLevel = "laag" | "matig" | "hoog" | "kritiek";

export type Priority = "urgent" | "week" | "kans";

// ── Table row types ─────────────────────────────────────────────────

export type Tenant = {
  id: number;
  name: string;
  slug: string;
  sector: Sector;
  baseCurrency: string;
  language: string;
  plan: string;
  active: number;
  createdAt: string;
};

export type Entity = {
  id: number;
  tenantId: number;
  name: string;
  code: string | null;
  entityRole: EntityRole;
  country: string;
  baseCurrency: string;
  active: number;
  createdAt: string;
};

export type FxPosition = {
  id: number;
  tenantId: number;
  entityId: number;
  currency: string;
  amount: number;
  direction: Direction;
  rateAtEntry: number | null;
  dueDate: string | null;
  counterparty: string | null;
  invoiceRef: string | null;
  source: string | null;
  status: PositionStatus;
  notes: string | null;
  createdAt: string;
};

export type FxRate = {
  id: number;
  pair: string;
  rate: number;
  source: string | null;
  rateDate: string;
  fetchedAt: string;
};

export type TenantCriteria = {
  id: number;
  tenantId: number;
  version: number;
  title: string | null;
  contentMd: string;
  isActive: number;
  createdAt: string;
};

export type AuditLogEntry = {
  id: number;
  tenantId: number;
  entityId: number | null;
  action: string;
  details: string | null;
  createdAt: string;
};

export type User = {
  id: number;
  tenantId: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
};

// ── AI analysis response ────────────────────────────────────────────

export type AIAnalysisResponse = {
  risk_score: number;
  risk_level: RiskLevel;
  summary: string;
  exposures: Record<string, number>;
  potential_loss_base: number;
  recommendations: Array<{
    priority: Priority;
    action: string;
    impact_base: number;
    entity: string;
    deadline: string;
    rationale: string;
  }>;
  ai_insight: string;
  cbvs_flags: string[];
  compliance_alerts: string[];
  netting_opportunity: number | null;
};
