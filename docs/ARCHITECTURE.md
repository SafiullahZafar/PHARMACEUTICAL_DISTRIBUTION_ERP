# Pixora Pharma — System Architecture, ER Diagram, State Machines & Posting Matrix

## 1. Modular Monolith Architecture

```mermaid
flowchart TB
    subgraph Client["Browser / Mobile Web (React + TypeScript + Inertia.js + Tailwind v4)"]
        Shell["App Shell (Navy Sidebar, EN/UR RTL, Company/Branch Switcher)"]
        Dash["Owner / Branch / Ops Dashboards (Recharts)"]
        Ops["Operational Workspaces (GRN, QA, Orders, Dispatch, Rider, POS, Recall)"]
        Tables["TanStack Server-Paginated Tables"]
    end

    subgraph Web["Laravel 13 HTTP Layer (Session Auth + Sanctum + Scoped RBAC)"]
        MW["HandleInertiaRequests + CompanyContext + Permission Middleware"]
        Ctrl["Thin Controllers + Form Requests + Policies"]
    end

    subgraph Domains["app/Domains (Business Logic & Authoritative Calculations)"]
        Tenancy["Tenancy & Org (Tenant, Company, Branch, Warehouse, Bin, Membership)"]
        Catalog["Catalog & Lots (Product, PackConversion, Lot, CostLayer)"]
        Inventory["Inventory & QA (StockMovement, StockBalance, Reservation, Recall)"]
        Procurement["Procurement (PO, GoodsReceipt, Inspection, VendorBill)"]
        Sales["Sales & Dispatch (SalesOrder, Shipment, DeliveryStop, Invoice, Return)"]
        Treasury["Treasury & Collections (Collection, Handover, Till, Discrepancy, Expense)"]
        Accounting["Accounting (COA, JournalEntry, JournalLine, FiscalPeriod)"]
        Audit["Audit & Outbox (AuditLog, OutboxEvent, IdempotencyKey)"]
    end

    subgraph Infra["Persistence & Async"]
        DB[("MySQL 8 InnoDB / SQLite Fallback")]
        Queue["Redis / Database Queue + Reverb"]
        Disk["Private S3 / Local Disk"]
    end

    Client --> Web --> Domains --> DB
    Domains --> Queue
    Domains --> Disk
```

---

## 2. Core Entity-Relationship Diagram

```mermaid
erDiagram
    TENANT ||--o{ COMPANY : operates
    COMPANY ||--o{ BRANCH : has
    COMPANY ||--o{ WAREHOUSE : owns
    WAREHOUSE ||--o{ BIN : contains
    COMPANY ||--o{ MEMBERSHIP : grants
    USER ||--o{ MEMBERSHIP : holds
    COMPANY ||--o{ PARTY : manages
    COMPANY ||--o{ PRODUCT : catalogs
    PRODUCT ||--o{ LOT : batches
    LOT ||--o{ COST_LAYER : receipt_layers
    LOT ||--o{ STOCK_MOVEMENT : append_only_ledger
    BIN ||--o{ STOCK_MOVEMENT : located_at
    PARTY ||--o{ PURCHASE_ORDER : supplies
    PURCHASE_ORDER ||--o{ GOODS_RECEIPT : receives
    GOODS_RECEIPT ||--o{ VENDOR_BILL : matches
    PARTY ||--o{ SALES_ORDER : orders
    SALES_ORDER ||--o{ RESERVATION : reserves
    SALES_ORDER ||--o{ SHIPMENT : dispatches
    SHIPMENT ||--o{ DELIVERY_STOP : delivers
    DELIVERY_STOP ||--o{ SALES_INVOICE : bills
    SALES_INVOICE ||--o{ COLLECTION_ALLOCATION : settles
    COLLECTION ||--o{ COLLECTION_ALLOCATION : allocates
    COLLECTION ||--o{ RIDER_HANDOVER : transfers_to_till
    SALES_INVOICE ||--o{ SALES_RETURN : returns
    COMPANY ||--o{ JOURNAL_ENTRY : posts
    JOURNAL_ENTRY ||--o{ JOURNAL_LINE : balances
    LOT ||--o{ RECALL_CASE : recalls
```

---

## 3. Document State Transitions

| Document | States | Allowed Actor | Key Preconditions | Writes & Compensation |
| :--- | :--- | :--- | :--- | :--- |
| **Goods Receipt** | `draft` -> `quarantined` -> `released` / `rejected` | Warehouse Supervisor -> Quality Officer | Valid lot, non-expired date, positive qty | `quarantined`: Dr Held Inv / Cr GRNI. `released`: Reclassify to Saleable Inv, lot status = `released`. |
| **Sales Order** | `draft` -> `confirmed` -> `dispatched` -> `partially_delivered` / `delivered` -> `closed` / `cancelled` | Sales / Counter / Dispatcher / Rider | Active customer, credit limit >= exposure, FEFO eligible stock | `confirmed`: Lock & reserve FEFO cost layers. `cancelled`: Release active reservations. |
| **Delivery Stop** | `pending` -> `in_transit` -> `delivered` / `partial` / `failed` | Rider | Active trip, load verified | `delivered`/`partial`: Post Invoice for accepted qty, COGS, move declined qty to Quarantine. |
| **Collection & Handover** | `collected` -> `partially_handed_over` -> `verified` | Rider -> Cashier | Open customer receivable / open rider custody | `collected`: Dr Rider Custody / Cr AR. `verified`: Dr Till / Cr Rider Custody; shortage stays open in custody. |
| **Sales Return** | `requested` -> `quarantined` -> `approved` / `rejected` | Customer / QA / Finance | Returned qty <= delivered - prior returns | `approved`: Dr Sales Returns / Cr AR; if recoverable, Dr Quarantine Inv / Cr COGS at original layer cost. |
| **Lot Recall** | `active` -> `closed` | Quality Officer | Target lot exists | Immediately sets `lot.is_recalled = true`, blocks all company stock without double-counting held units, computes buyer net exposure. |

---

## 4. Double-Entry Posting Matrix (Demo Default: PKR, Zero Tax)

| Event | Debit Account | Credit Account | Amount Basis |
| :--- | :--- | :--- | :--- |
| **GRN Receipt (Quarantine)** | `1310` Inventory Held for Inspection | `2110` Goods Received Pending Invoice | Qty × Unit Cost |
| **QA Release** | `1300` Saleable Warehouse Inventory | `1310` Inventory Held for Inspection | Released Qty × Layer Cost |
| **Vendor Bill Match** | `2110` Goods Received Pending Invoice | `2000` Accounts Payable | Matched Receipt Value |
| **Shipment Dispatch** | `1320` Inventory in Transit | `1300` Saleable Warehouse Inventory | Allocated Layer Cost |
| **Delivery Accepted (Sale)** | `1200` Accounts Receivable | `4000` Sales Revenue | Accepted Qty × Unit Price |
| **Delivery Accepted (COGS)** | `5000` Cost of Goods Sold | `1320` Inventory in Transit | Accepted Qty × Layer Cost |
| **Declined at Door (Quarantine)** | `1310` Inventory Held for Inspection | `1320` Inventory in Transit | Declined Qty × Layer Cost |
| **Rider COD Collection** | `1050` Rider Cash Custody | `1200` Accounts Receivable | Collected Amount |
| **Cashier Handover** | `1010` Cash in Till | `1050` Rider Cash Custody | Handed Over Amount |
| **Sales Return (Credit)** | `4100` Sales Returns | `1200` Accounts Receivable | Returned Qty × Original Price |
| **Sales Return (Recoverable Stock)** | `1310` Inventory Held for Inspection | `5000` Cost of Goods Sold | Returned Qty × Original Layer Cost |
| **Till Expense** | `6100` Delivery & Operating Expenses | `1010` Cash in Till | Expense Amount |

