# RxPulse — Pharmaceutical Distribution ERP

A full-stack ERP system for pharmaceutical distributors. It covers the complete operational cycle: purchasing and goods receiving, QA quarantine and release, FEFO inventory management, sales order processing, rider dispatch and COD collection, treasury and cash custody, double-entry accounting, lot traceability, and instant recall management.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend framework | Laravel 13 (PHP 8.3) |
| Frontend framework | React 19 + TypeScript |
| SPA bridge | Inertia.js v3 |
| Styling | Tailwind CSS v4 |
| Charts | Recharts v3 |
| Icons | Lucide React |
| Auth & permissions | Laravel Sanctum + Spatie Laravel Permission |
| Build tool | Vite 8 |
| Database | MySQL / SQLite (configurable via `.env`) |

---

## Project Structure

```
app/
├── Domains/
│   ├── Accounting/        # Double-entry journal, chart of accounts, trial balance
│   ├── Catalog/           # Products, lots/batches, pack conversions, cost layers
│   ├── Inventory/         # Stock balances, movements (append-only), reservations
│   ├── Parties/           # Customers and suppliers (shared Party model)
│   ├── Purchasing/        # Goods receipts (GRN), QA release, vendor bill matching
│   ├── Recall/            # Lot recall cases, impact tracing
│   ├── Sales/             # Orders, dispatch, delivery proof, invoices, returns
│   ├── Tenancy/           # Companies, branches, warehouses, bins, audit log
│   └── Treasury/          # Tills, rider cash custody, handovers, expenses, collections
├── Http/
│   ├── Controllers/       # One controller per functional area
│   └── Middleware/        # Inertia shared props, company context resolution
└── Models/
    └── User.php

resources/js/
├── components/            # Money, StatusBadge, RxPulseLogo
├── layouts/               # AppLayout (sidebar + top bar)
├── pages/
│   ├── Accounting/        # GeneralLedger
│   ├── Auth/              # Login
│   ├── Catalog/           # Products
│   ├── Dashboard/         # OwnerDashboard
│   ├── Dispatch/          # DispatchBoard
│   ├── Inventory/         # Availability, Movements
│   ├── Lots/              # LotRegister, LotPassport
│   ├── Ops/               # AuditTrail
│   ├── Parties/           # Customers, Suppliers, CustomerStatement
│   ├── Payables/          # VendorBills
│   ├── Purchasing/        # Receiving
│   ├── Quality/           # ReleaseQueue
│   ├── Recall/            # Recalls
│   ├── Rider/             # Stops (COD + delivery proof)
│   ├── Sales/             # Orders, OrderCreate, Invoices, InvoiceDetail, Returns
│   ├── Settings/          # Company
│   └── Treasury/          # RiderCustody, Expenses
└── i18n/                  # English / Urdu translations
```

---

## Features

### Owner Dashboard
- Greeting with live clock and date
- 8 KPI tiles across two rows: Net Sales, Gross Profit, Net Profit, AR, Cash in Till, Rider Custody, Payables, Total Equity
- Profitability bar chart (Gross Sales → Net Profit)
- Stock position donut chart with unit counts and inventory value breakdown
- Operational exceptions panel (QA queue, rider discrepancies, active recalls)
- Expiring lots panel (next 150 days)
- Quick actions grid (8 one-click workflow shortcuts)
- Recent sales orders table
- Open & overdue invoices table

### Purchasing & QA
- Goods Receipt Note (GRN) creation with multi-line batches
- Automatic quarantine on receipt
- QA release to saleable stock with journal posting
- Vendor bill 3-way match (GRN ↔ PO ↔ invoice)

### Inventory & Traceability
- Append-only stock movement ledger (immutable audit trail)
- Stock balances by product, lot, warehouse, bin, and quality bucket (saleable / quarantine / recalled / in-transit)
- FEFO automatic allocation on sales order confirmation
- Lot passport: full forward and backward trace per batch

### Sales & Delivery
- Sales order creation with FEFO stock reservation
- Order cancellation with automatic stock release
- Rider dispatch assignment with vehicle number
- Rider stop list with proof-of-delivery capture (accepted / declined quantities)
- COD collection with numbered receipt generation
- Invoice posting on delivery confirmation
- Sales returns with quarantine movement and credit note

### Lot Recalls
- Instant lot block across all stock locations
- Automatic tracing: company-held quantity vs buyer-outstanding quantity
- Recall reconciliation summary

### Treasury & Finance
- Rider cash custody tracking
- Cashier handover verification with discrepancy detection
- Till balance management
- Operating expense posting
- Double-entry general ledger with trial balance
- GL balanced / unbalanced indicator

### Multi-tenancy
- Multiple companies and branches per user
- Context switcher in top bar
- Per-company document number sequences
- Immutable audit log on every write operation

---

## Database Migrations (in order)

| File | Tables created |
|---|---|
| `create_users_table` | users, password_reset_tokens, sessions |
| `create_cache_table` | cache, cache_locks |
| `create_jobs_table` | jobs, job_batches, failed_jobs |
| `create_permission_tables` | roles, permissions, model_has_roles/permissions |
| `create_personal_access_tokens_table` | personal_access_tokens |
| `create_tenancy_and_org_tables` | tenants, companies, branches, warehouses, bins, memberships, fiscal_periods, document_sequences, audit_logs |
| `create_catalog_and_lots_tables` | products, lots, pack_conversions, cost_layers |
| `create_parties_tables` | parties |
| `create_inventory_tables` | stock_balances, stock_movements, stock_reservations |
| `create_purchasing_tables` | goods_receipts, goods_receipt_lines, vendor_bills |
| `create_sales_and_dispatch_tables` | sales_orders, sales_order_lines, shipments, delivery_stops, delivery_stop_lines, sales_invoices, sales_invoice_lines, sales_returns, sales_return_lines |
| `create_treasury_and_accounting_tables` | tills, collections, collection_allocations, rider_handovers, expenses, accounts, journal_entries, journal_lines |
| `create_recall_tables` | recall_cases, recall_impacts |

---

## Demo Accounts

The seeder creates these accounts (password: `password`):

| Role | Email |
|---|---|
| Owner | owner@pixora.test |
| Cashier | cashier@pixora.test |
| Rider | rider@pixora.test |
| QA Officer | qa@pixora.test |
| Purchasing | purchasing@pixora.test |

---

## Local Setup

```bash
# 1. Install PHP dependencies
composer install

# 2. Install JS dependencies
npm install

# 3. Configure environment
cp .env.example .env
php artisan key:generate

# 4. Run migrations and seed demo data
php artisan migrate --seed

# 5. Start development servers
php artisan serve
npm run dev
```

Then open `http://localhost:8000` and sign in with any demo account above.

---

## UI Design

- **Colour palette** — `#FFF8F5` page background (near-white warm), `#FFB599` brand coral accent, `#2a1a10 → #3d261a` dark warm-brown sidebar
- **Buttons** — coral gradient (`#FFB599 → #ff7347`), black text
- **Cards** — white with `1px rgba(255,181,153,0.2)` border and a soft warm shadow
- **Scrollbar** — 6px coral thumb on near-white track (Webkit + Firefox)
- **Favicon** — SVG pulse-line icon with the coral gradient

---

## Key Design Decisions

**FEFO allocation** — when a sales order is confirmed, stock is reserved starting from the earliest-expiring lot. This is enforced in `ConfirmSalesOrderAction` and cannot be overridden at the UI level.

**Append-only stock ledger** — `StockMovement` records are never updated or deleted. All inventory changes (receipt, release, dispatch, return, recall) produce a new movement row. The current balance is maintained in `StockBalance` as a running aggregate.

**Double-entry accounting** — every business event (GRN, invoice, payment, expense, return) posts a balanced journal entry through `PostJournalEntryAction`. The dashboard GL indicator confirms debit total equals credit total.

**Idempotent COD receipts** — the rider COD form sends a `client_operation_id` UUID. The backend deduplicates on this key so double-tapping the submit button on a mobile network never double-posts a payment.

**Lot recall cascade** — `InitiateLotRecallAction` simultaneously blocks the lot (`is_recalled = true`), moves all company-held stock to the recalled bucket, and builds a `RecallImpact` record for every invoice line that shipped from that lot, giving an instant buyer-outstanding count.
