import { drizzle } from "drizzle-orm/libsql";
import {
  tenants,
  entities,
  fxPositions,
  fxRates,
  tenantCriteria,
  auditLog,
  users,
} from "./schema";

const db = drizzle("file:local.db");

// ── Helpers ─────────────────────────────────────────────────────────

/** Format a Date as YYYY-MM-DD */
function fmtDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

/** Return a date N days from today */
function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return fmtDate(d);
}

/** Return a date N days ago */
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return fmtDate(d);
}

// ── Seed ────────────────────────────────────────────────────────────

async function seed() {
  console.log("Seeding FX Treasury database...\n");

  // Clear existing data in reverse dependency order
  await db.delete(auditLog);
  await db.delete(fxPositions);
  await db.delete(fxRates);
  await db.delete(tenantCriteria);
  await db.delete(users);
  await db.delete(entities);
  await db.delete(tenants);

  // ── 1. Tenant ───────────────────────────────────────────────────

  const [tenant] = await db
    .insert(tenants)
    .values({
      name: "HJ Group N.V.",
      slug: "hj-group",
      sector: "conglomeraat",
      baseCurrency: "SRD",
      language: "nl",
      plan: "enterprise",
      active: 1,
    })
    .returning();

  console.log(`Tenant: ${tenant.name} (id=${tenant.id})`);

  // ── 2. Entities ─────────────────────────────────────────────────

  const entityData = [
    { name: "HJ Group N.V.", code: "HJG", entityRole: "holding" as const },
    { name: "HJ Motors", code: "HJM", entityRole: "operating" as const },
    { name: "HJ Chemco", code: "HJC", entityRole: "operating" as const },
    { name: "HJ Agro", code: "HJA", entityRole: "operating" as const },
    { name: "HJ Exchange", code: "HJX", entityRole: "fx_provider" as const },
  ];

  const insertedEntities = await db
    .insert(entities)
    .values(
      entityData.map((e) => ({
        tenantId: tenant.id,
        name: e.name,
        code: e.code,
        entityRole: e.entityRole,
        country: "SR",
        baseCurrency: "SRD",
        active: 1,
      }))
    )
    .returning();

  const entityMap: Record<string, number> = {};
  for (const e of insertedEntities) {
    entityMap[e.code!] = e.id;
  }

  console.log(`Entities: ${insertedEntities.length}`);

  // ── 3. FX Positions ─────────────────────────────────────────────

  const positions = [
    // HJ Motors — large USD payables (auto imports from Japan/US)
    {
      entityCode: "HJM",
      currency: "USD",
      amount: 1_850_000,
      direction: "payable",
      rateAtEntry: 36.25,
      dueDate: daysFromNow(12),
      counterparty: "Toyota Motor Corp",
      invoiceRef: "HJM-2026-0412",
      source: "csv",
    },
    {
      entityCode: "HJM",
      currency: "USD",
      amount: 920_000,
      direction: "payable",
      rateAtEntry: 36.30,
      dueDate: daysFromNow(25),
      counterparty: "Honda Trading Americas",
      invoiceRef: "HJM-2026-0398",
      source: "csv",
    },
    {
      entityCode: "HJM",
      currency: "USD",
      amount: 475_000,
      direction: "payable",
      rateAtEntry: 36.40,
      dueDate: daysFromNow(45),
      counterparty: "Bridgestone Tire Co",
      invoiceRef: "HJM-2026-0421",
      source: "manual",
    },
    {
      entityCode: "HJM",
      currency: "EUR",
      amount: 310_000,
      direction: "payable",
      rateAtEntry: 39.60,
      dueDate: daysFromNow(30),
      counterparty: "Bosch GmbH",
      invoiceRef: "HJM-2026-0415",
      source: "csv",
    },
    {
      entityCode: "HJM",
      currency: "USD",
      amount: 680_000,
      direction: "payable",
      rateAtEntry: 36.35,
      dueDate: daysFromNow(60),
      counterparty: "Denso International",
      invoiceRef: "HJM-2026-0430",
      source: "api",
    },

    // HJ Chemco — EUR payables (European chemical suppliers)
    {
      entityCode: "HJC",
      currency: "EUR",
      amount: 1_240_000,
      direction: "payable",
      rateAtEntry: 39.55,
      dueDate: daysFromNow(18),
      counterparty: "BASF SE",
      invoiceRef: "HJC-2026-0287",
      source: "csv",
    },
    {
      entityCode: "HJC",
      currency: "EUR",
      amount: 560_000,
      direction: "payable",
      rateAtEntry: 39.70,
      dueDate: daysFromNow(35),
      counterparty: "Evonik Industries AG",
      invoiceRef: "HJC-2026-0291",
      source: "csv",
    },
    {
      entityCode: "HJC",
      currency: "EUR",
      amount: 385_000,
      direction: "payable",
      rateAtEntry: 39.65,
      dueDate: daysFromNow(50),
      counterparty: "Solvay S.A.",
      invoiceRef: "HJC-2026-0295",
      source: "manual",
    },
    {
      entityCode: "HJC",
      currency: "USD",
      amount: 220_000,
      direction: "payable",
      rateAtEntry: 36.45,
      dueDate: daysFromNow(40),
      counterparty: "Dow Chemical",
      invoiceRef: "HJC-2026-0299",
      source: "api",
    },

    // HJ Agro — USD receivables (gold/rice/wood exports) + SRD payables
    {
      entityCode: "HJA",
      currency: "USD",
      amount: 750_000,
      direction: "receivable",
      rateAtEntry: 36.30,
      dueDate: daysFromNow(15),
      counterparty: "Cargill Inc.",
      invoiceRef: "HJA-2026-0178",
      source: "api",
    },
    {
      entityCode: "HJA",
      currency: "USD",
      amount: 1_100_000,
      direction: "receivable",
      rateAtEntry: 36.40,
      dueDate: daysFromNow(28),
      counterparty: "Louis Dreyfus Company",
      invoiceRef: "HJA-2026-0182",
      source: "csv",
    },
    {
      entityCode: "HJA",
      currency: "USD",
      amount: 430_000,
      direction: "receivable",
      rateAtEntry: 36.35,
      dueDate: daysFromNow(55),
      counterparty: "Olam International",
      invoiceRef: "HJA-2026-0186",
      source: "manual",
    },
    {
      entityCode: "HJA",
      currency: "EUR",
      amount: 280_000,
      direction: "receivable",
      rateAtEntry: 39.75,
      dueDate: daysFromNow(70),
      counterparty: "Ecom Agroindustrial",
      invoiceRef: "HJA-2026-0190",
      source: "csv",
    },

    // HJ Exchange — mixed FX inventory positions
    {
      entityCode: "HJX",
      currency: "USD",
      amount: 2_000_000,
      direction: "receivable",
      rateAtEntry: 36.50,
      dueDate: daysFromNow(7),
      counterparty: "Interbank FX Pool",
      invoiceRef: "HJX-2026-0055",
      source: "api",
    },
    {
      entityCode: "HJX",
      currency: "EUR",
      amount: 850_000,
      direction: "payable",
      rateAtEntry: 39.80,
      dueDate: daysFromNow(14),
      counterparty: "CBvS Reserve Account",
      invoiceRef: "HJX-2026-0058",
      source: "api",
    },
    {
      entityCode: "HJX",
      currency: "USD",
      amount: 500_000,
      direction: "payable",
      rateAtEntry: 36.48,
      dueDate: daysFromNow(21),
      counterparty: "De Surinaamsche Bank",
      invoiceRef: "HJX-2026-0061",
      source: "manual",
    },
    {
      entityCode: "HJX",
      currency: "EUR",
      amount: 620_000,
      direction: "receivable",
      rateAtEntry: 39.72,
      dueDate: daysFromNow(42),
      counterparty: "Hakrinbank N.V.",
      invoiceRef: "HJX-2026-0064",
      source: "webhook",
    },
  ];

  const insertedPositions = await db
    .insert(fxPositions)
    .values(
      positions.map((p) => ({
        tenantId: tenant.id,
        entityId: entityMap[p.entityCode],
        currency: p.currency,
        amount: p.amount,
        direction: p.direction,
        rateAtEntry: p.rateAtEntry,
        dueDate: p.dueDate,
        counterparty: p.counterparty,
        invoiceRef: p.invoiceRef,
        source: p.source,
        status: "open",
      }))
    )
    .returning();

  console.log(`FX Positions: ${insertedPositions.length}`);

  // ── 4. FX Rates (30 days of history) ────────────────────────────

  const rateRows: Array<{
    pair: string;
    rate: number;
    source: string;
    rateDate: string;
  }> = [];

  for (let i = 30; i >= 0; i--) {
    const dateStr = daysAgo(i);

    // USD/SRD — around 36.50 with slight uptrend over the month
    const usdSrdBase = 36.20 + (30 - i) * 0.01 + (Math.random() * 0.12 - 0.06);
    rateRows.push({
      pair: "USD/SRD",
      rate: Math.round(usdSrdBase * 100) / 100,
      source: "cbvs",
      rateDate: dateStr,
    });

    // EUR/SRD — around 39.80
    const eurSrdBase = 39.50 + (30 - i) * 0.012 + (Math.random() * 0.16 - 0.08);
    rateRows.push({
      pair: "EUR/SRD",
      rate: Math.round(eurSrdBase * 100) / 100,
      source: "cbvs",
      rateDate: dateStr,
    });

    // XAU/USD — around 2350
    const xauBase = 2320 + (30 - i) * 1.2 + (Math.random() * 30 - 15);
    rateRows.push({
      pair: "XAU/USD",
      rate: Math.round(xauBase * 100) / 100,
      source: "exchangerate-api",
      rateDate: dateStr,
    });

    // EUR/USD — around 1.09
    const eurUsdBase = 1.085 + (30 - i) * 0.0002 + (Math.random() * 0.006 - 0.003);
    rateRows.push({
      pair: "EUR/USD",
      rate: Math.round(eurUsdBase * 10000) / 10000,
      source: "ecb",
      rateDate: dateStr,
    });
  }

  await db.insert(fxRates).values(rateRows);
  console.log(`FX Rates: ${rateRows.length} (4 pairs x 31 days)`);

  // ── 5. User ─────────────────────────────────────────────────────

  const [user] = await db
    .insert(users)
    .values({
      tenantId: tenant.id,
      name: "Ken Alimoestar",
      email: "ken@hjgroup.sr",
      role: "admin",
    })
    .returning();

  console.log(`User: ${user.name} (${user.role})`);

  // ── 6. Tenant Criteria ──────────────────────────────────────────

  const criteriaMarkdown = `# HJ Group N.V. — FX Treasury Beoordelingscriteria

## 1. Risicotolerantie
- **Maximale open FX-positie per entiteit**: USD 3.000.000 of equivalent
- **Maximale geconsolideerde blootstelling**: USD 10.000.000
- **Koersverlies-drempel voor escalatie**: > 2% beweging in 5 werkdagen
- **Stop-loss limiet**: 5% ongunstige koersbeweging

## 2. Hedging Beleid
- Alle posities > USD 500.000 moeten binnen 48 uur na boekingsdatum gehedged worden
- Natuurlijke hedging via netting heeft voorrang boven externe hedging
- Forward contracten maximaal 90 dagen
- Geen speculatieve posities toegestaan

## 3. Goedkeuringsniveaus
| Bedrag (USD equivalent) | Goedkeuring vereist |
|--------------------------|---------------------|
| < 100.000                | Treasury Manager    |
| 100.000 - 500.000        | CFO                 |
| > 500.000                | Board approval      |

## 4. Rapportage
- Dagelijkse FX-positie rapportage aan Treasury Manager
- Wekelijkse consolidatie aan CFO
- Maandelijkse board rapportage met AI-analyse
- Onmiddellijke escalatie bij overschrijding limieten

## 5. Tegenpartij Limieten
- Maximaal 40% van totale FX-volume bij een enkele tegenpartij
- Alleen CBvS-geregistreerde cambio's voor SRD-transacties
- Intercompany netting via HJ Exchange (HJX) bij voorkeur

## 6. Compliance
- Alle transacties moeten CBvS-richtlijnen volgen
- AML/KYC documentatie vereist voor tegenpartijen > USD 15.000
- Kwartaalrapportage aan CBvS voor posities > SRD 1.000.000
`;

  await db.insert(tenantCriteria).values({
    tenantId: tenant.id,
    version: 1,
    title: "FX Treasury Beoordelingscriteria v1",
    contentMd: criteriaMarkdown,
    isActive: 1,
  });

  console.log("Tenant Criteria: 1 document");

  // ── 7. Initial Audit Log Entry ──────────────────────────────────

  await db.insert(auditLog).values({
    tenantId: tenant.id,
    entityId: null,
    action: "import",
    details: JSON.stringify({
      message: "Initial database seed with demo data",
      positionsImported: insertedPositions.length,
      ratesImported: rateRows.length,
      seededBy: "system",
    }),
  });

  console.log("Audit Log: 1 entry");

  // ── Summary ─────────────────────────────────────────────────────

  console.log("\nSeeding complete!");
  console.log("  - 1 tenant (HJ Group N.V.)");
  console.log(`  - ${insertedEntities.length} entities`);
  console.log(`  - ${insertedPositions.length} FX positions`);
  console.log(`  - ${rateRows.length} FX rate data points`);
  console.log("  - 1 user (Ken Alimoestar, admin)");
  console.log("  - 1 tenant criteria document");
  console.log("  - 1 audit log entry");
}

seed().catch(console.error);
