# RxPulse — Manual Demo & Acceptance Script (Demo Company: Pixora Pharma)

## 1. Local Setup Commands

```sh
composer install
npm install
php artisan migrate --seed
npm run build
php artisan serve
```

> **Database Note:** Default `.env` uses SQLite (`database/database.sqlite`) for zero-config local evaluation. For MySQL 8 / InnoDB production or concurrency locking tests, set `DB_CONNECTION=mysql` in `.env` and run `php artisan migrate --seed`.

---

## 2. Demo Credentials (Local Seed)

All seeded accounts use the password **`password`**:

| Role | Email | Landing Route |
| :--- | :--- | :--- |
| Group Owner | `owner@pixora.test` | `/dashboard` |
| Warehouse Supervisor | `warehouse@pixora.test` | `/dashboard` |
| Quality Officer | `qa@pixora.test` | `/dashboard` |
| Sales Manager | `sales@pixora.test` | `/dashboard` |
| Dispatcher | `dispatch@pixora.test` | `/dashboard` |
| Rider | `rider@pixora.test` | `/rider/stops` |
| Cashier | `cashier@pixora.test` | `/dashboard` |
| Accountant | `accountant@pixora.test` | `/dashboard` |

---

## 3. Section 11 Manual Acceptance Walkthrough (Product A, PKR)

1. **Receive & QA Release (`/receiving` -> `/quality/release` -> `/payables/bills`)**:
   - Sign in as `warehouse@pixora.test`, open **Receiving (GRN)**, select `MedSource Pharmaceuticals` and `Product A (Demo Acceptance)`.
   - Add two lines: Batch `EARLY` (expiry +120 days, Qty `100`, Cost `80`) and Batch `LATE` (expiry +300 days, Qty `50`, Cost `90`). Submit into Quarantine.
   - Sign in as `qa@pixora.test`, open **QA Release Queue**, and click **Approve & Release to Saleable**.
   - Open **Vendor Bills**, match the GRN to supplier invoice `SUP-INV-1001` for `PKR 12,500.00` (unpaid).
2. **Order & FEFO Reservation (`/sales/orders/create`)**:
   - Create an order for `Al-Shifa Wholesalers` for `110` boxes of `Product A` at `PKR 120`.
   - Confirm: system reserves `100 EARLY` + `10 LATE`; available drops to `40`.
   - Attempt a competing order for `41` boxes -> blocked with insufficient eligible stock.
3. **Dispatch & Partial Delivery Proof (`/dispatch` -> `/rider/stops`)**:
   - Assign the order to `Rider (Ali Raza)` and dispatch.
   - Sign in as `rider@pixora.test`, open **Rider Stops & COD**, record delivery proof: `100 EARLY` accepted, `5 LATE` accepted, `5 LATE` declined.
   - Verify posted invoice = `PKR 12,600.00`, COGS = `PKR 8,450.00`, Gross Profit = `PKR 4,150.00`, and `5 LATE` returned to Quarantine (`40` available, `5` held, total `PKR 4,050.00`).
4. **COD Collection & Cashier Handover (`/rider/stops` -> `/treasury/rider-custody`)**:
   - Rider collects `PKR 10,000.00` cash against the invoice (AR = `PKR 2,600.00`).
   - Cashier (`cashier@pixora.test`) verifies handover of `PKR 9,800.00` into `Lahore Main Cash Till` -> `discrepancy_open` (`PKR 200.00` remains in rider custody).
   - Cashier verifies remaining `PKR 200.00` -> Till = `PKR 10,000.00`, Rider Custody = `PKR 0.00`.
5. **Sales Return (`/returns`)**:
   - Authorize return of `2` accepted `LATE` boxes (`PKR 240.00` credit, recoverable at `PKR 90.00` into Quarantine).
   - Net Sales = `12,360.00`, Net COGS = `8,270.00`, Gross Profit = `4,090.00`, AR = `2,360.00`, Stock = `47 LATE` (`4,230.00`: `40` available, `7` held).
6. **Till Expense & Owner Reconciliation (`/expenses` -> `/dashboard` & `/accounting/ledger`)**:
   - Post a `PKR 300.00` delivery expense from `Lahore Main Cash Till`.
   - Owner Dashboard shows: Net Profit = `3,790.00`, Cash = `9,700.00`, Total Assets = `16,290.00`, Payables = `12,500.00`, Equity = `3,790.00`, GL Balanced.
7. **Lot Recall (`/recalls`)**:
   - Initiate recall on `LATE`. All `47` company-held units are blocked (`0` available), `3` net units identified at `Al-Shifa Wholesalers` (`47 + 3 = 50`), and new orders cannot allocate `LATE`.

