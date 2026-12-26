# RxPulse — Build Status & Architectural Decisions

> **Last Updated:** 2026-12-26
> **System Name:** RxPulse
> **Workspace:** `PHARMACEUTICAL _ISTRIBUTION_ERP` (Modular Laravel 13 Monolith + React 19 / TypeScript / Inertia.js)
> **Demo Company Branding:** Pixora Pharma (configurable per tenant/company)
> **Demo Defaults:** English (`en`), `PKR`, `Asia/Karachi`, Urdu (`ur` RTL) translation & layout scaffolding ready.

---

## 1. Architectural Decisions

1. **Single Modular Monolith (`app/Domains`)**:
   - Business logic lives in `app/Domains/<Domain>/` organized into `Actions/`, `Models/`, `Policies/`, `Events/`, `Queries/`, and `Tests/` (plus `database/migrations`, `database/factories`, and `tests/Feature`).
   - Controllers in `app/Http/Controllers/` remain thin: they authorize, validate via Form Requests, call Domain Actions inside DB transactions where appropriate, and return Inertia responses or JSON.
2. **Frontend Stack (`resources/js`)**:
   - React + TypeScript via `@inertiajs/react`, Vite, Tailwind CSS v4, shadcn/ui-style primitives, Lucide icons, TanStack Table, and Recharts.
   - Organized into `layouts/`, `pages/`, `components/` (shared UI primitives), `features/` (domain forms), `hooks/`, `i18n/` (English + Urdu RTL), and `types/`.
   - Authoritative calculations (pricing, credit exposure, FEFO allocation, COGS, double-entry GL) remain strictly on the server.
3. **Multi-Tenancy, Legal Companies, and Scoped RBAC**:
   - Tenant -> Legal Company -> Branch -> Warehouse -> Zone/Rack/Bin hierarchy.
   - Context resolved server-side from authenticated `Membership` (never trusting client-supplied tenant/company IDs).
   - Scoped permissions (`module.resource.action`) using `spatie/laravel-permission` + custom `CompanyContext` & Laravel Policies.
4. **Inventory & Lot Traceability**:
   - Append-only `stock_movements` + rebuildable `stock_balances` + FIFO/FEFO `cost_layers` per receipt line.
   - Separate tracking of physical custody, quality status (`quarantine`, `released`, `rejected`, `recalled`), and reservations.
   - Transactional row-level locking (`lockForUpdate()`) in FEFO order (earliest eligible expiry, then receipt time) to prevent overselling.
5. **Double-Entry Accounting & Outbox**:
   - Every financial posting creates a balanced `journal_entries` header + `journal_lines` in functional currency (`PKR` in demo) with unique idempotent `source_key` (`source_type:source_id:event`).
   - Notifications, PDF/print rendering, and webhooks dispatch via a durable outbox after DB commit.
6. **Database & Environment Fallback**:
   - Designed for MySQL 8/InnoDB (`FOR UPDATE` locking, strict decimal precision `DECIMAL(18,4)` / `DECIMAL(18,2)`).
   - Local development & CI test suite supports both MySQL/InnoDB and SQLite fallback when MySQL service is not running locally, with real MySQL locking tests documented and runnable via `.env.testing.mysql`.

---

## 2. Phased Checklist

### Phase 1 — Foundation, Tenancy, Auth, App Shell & Docs
- [x] Scaffold Laravel 13 in workspace root
- [x] Install Inertia, React, TypeScript, Tailwind CSS v4, Lucide, TanStack Table, Recharts, Spatie Permission, Sanctum
- [x] Create `docs/ARCHITECTURE.md` (ER diagram, state transitions, posting matrix)
- [x] Create `docs/SCREEN_MATRIX.csv` (all 453 destinations mapped with status)
- [x] Core Tenancy, Company, Branch, Warehouse, Bin, Fiscal Period, Document Sequence & Audit Log migrations
- [x] Scoped Membership, Roles (25 seeded roles), Permissions (`module.resource.action`) & Company/Branch Switcher
- [x] App Shell (Dark navy sidebar, teal primary actions, light neutral canvas, EN/UR RTL toggle, Role-based nav)
- [x] Company Profile & Localization settings + Chart of Accounts seeding

### Phase 2 — Mandatory Acceptance Scenario (End-to-End Distribution Flow)
- [x] Medicine Catalog (Product, Pack Hierarchy, Units, Lot/Batch with Expiry)
- [x] Parties (Suppliers & Wholesale/Pharmacy/Hospital Customers with Credit Terms)
- [x] Purchasing & Quality (GRN Receiving, Quarantine, QA Release, Supplier Bill & 3-Way Match)
- [x] Inventory & FEFO (Append-only Stock Movements, Cost Layers, Reservations, Row Locking)
- [x] Order-to-Delivery (Sales Order, Credit Check, Dispatch / Rider Custody, Proof of Delivery, Partial Decline & Quarantine, Sales Invoice)
- [x] Collections & Treasury (Rider COD Collection, Numbered Receipt, Cashier Handover, Discrepancy Tracking & Resolution)
- [x] Returns & Expenses (Sales Return to Quarantine, Credit Note, Till Expense)
- [x] Lot Recall (Immediate Block across company & transit, Upstream/Downstream Trace, Buyer Outstanding Reconciliation)
- [x] Owner Reconciliation Dashboard (Net Sales, COGS, Gross Profit, Net Profit, Cash, AR, Inventory, AP, GL Trial Balance)
- [x] Automated Feature Test Suite verifying all 7 steps of Section 11 + tenant isolation & edge cases

### Phase 3 — Extended Catalog, Procurement, Warehousing, Transfers & Quality
- [ ] Full Catalog masters (Generics, Brands, Manufacturers, Strengths, Dosage Forms, Barcode Aliases, Label Designer)
- [ ] Branch Transfers (Requisition, Approval, In-Transit, Destination Receipt, Shortages)
- [ ] Cycle Counts & Blind Counts, Reorder Recommendations, Dead Stock
- [ ] Cold Storage Temperature Logs & Excursion Holds

### Phase 4 — Wholesale CRM, Pricing Engine, Counter POS, Dispatch, Fleet & Portals
- [ ] Multi-tier Pricing Engine (Contract, Wholesale Tier, Branch, Company, Volume Slabs, Bonus Units)
- [ ] Counter Sales / POS (Open Shift, Scan & Sell, Split Tender, Close Shift)
- [ ] Field Sales (Beat Plans, Visits, Targets, Commissions) & Fleet Management
- [ ] Customer Portal & Supplier Portal

### Phase 5 — Complete Finance, Credit Recovery, Treasury, Assets, HR & Payroll
- [ ] AR/AP Aging, Payment Runs, Cheques, Bank Reconciliation, Period Close & Reversals
- [ ] Expense Claims, Fixed Assets & Depreciation Runs
- [ ] People, Attendance, Leave, Payroll Calculation & Payslips

### Phase 6 — Production, Documents, Messaging, Reporting, Automation & SaaS Admin
- [ ] Optional Production Work Orders & BOM
- [ ] Report Registry & Export Queue
- [ ] Automation Rules & SaaS Tenant Lifecycle / Subscriptions

### Phase 7 — Mobile API (`/api/v1` Sanctum), Offline Sync, Performance & Handover
- [ ] Versioned `/api/v1` endpoints with OpenAPI docs & Idempotency keys
- [ ] Performance benchmarks, accessibility audit, backup/restore runbook & demo guide

