<div align="center">

# ⚡ ReconcileFlow

**A modular, RESTful Expense & Invoice Reconciliation Engine built with Node.js, Express, and MongoDB.**

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com/)
[![REST API](https://img.shields.io/badge/REST-API-02569B?style=for-the-badge&logo=fastapi&logoColor=white)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

</div>

---

## 📌 Overview

**ReconcileFlow** automates matching incoming bank/payment **Transactions** against open **Invoices**. Instead of cramming business rules into routes or controllers, it uses a clean layered architecture (`models` → `services` → `controllers` → `routes`) with strict idempotency, vendor normalization, and deterministic state transitions.

Built to mirror real-world financial reconciliation workflows, ReconcileFlow guarantees that duplicate entries are rejected, messy vendor names are normalized before comparison, and every record moves cleanly through a controlled lifecycle.

---

## ✨ Key Features

- **Idempotent Ingestion:** Unique MongoDB indexes on `invoiceNumber` and `externalRef` prevent duplicate records (`409 Conflict`).
- **Clean Layered Architecture:** Domain matching logic lives strictly in `src/services/reconciliationService.js`, keeping controllers focused purely on HTTP request/response handling.
- **Data Normalization:** Vendor names are trimmed and lowercased before comparison to prevent false mismatches (`"  CloudHost India  "` == `"cloudhost india"`).
- **State Machine Lifecycle:** Documents move cleanly across `unmatched`, `needs_review`, and `reconciled` statuses enforced by Mongoose enums.
- **Explicit Error Handling:** Clean HTTP responses for Mongoose `ValidationError` (`400`), duplicate key `11000` (`409`), invalid ObjectId `CastError` (`400`), and missing records (`404`).

---

## 🧠 How Reconciliation Works

When `POST /api/reconcile/transactions/:transactionId` is called:

```mermaid
flowchart TD
    A[POST /api/reconcile/transactions/:transactionId] --> B{Transaction exists?}
    B -- No --> C[404 Not Found]
    B -- Yes --> D[Normalize vendorName<br/>trim + lowercase]
    D --> E[Fetch all unmatched Invoices]
    E --> F{Exact Match?<br/>Same vendor + same amount}
    F -- Yes --> G[Invoice → reconciled<br/>Transaction → reconciled]
    F -- No --> H{Vendor-Only Match?<br/>Same vendor, different amount}
    H -- Yes --> I[Transaction → needs_review<br/>Invoice stays unmatched]
    H -- No --> J[Transaction → unmatched]
```

| Priority | Rule | Condition | Invoice Status | Transaction Status |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Exact Match** | Normalized vendor **+** exact amount | `reconciled` | `reconciled` |
| **2** | **Vendor-Only** | Same vendor, different amount | `unmatched` *(untouched)* | `needs_review` |
| **3** | **No Match** | No matching open invoice | *(none)* | `unmatched` |

---

## 🏗️ Architecture & Project Structure

```text
ReconcileFlow/
└── backend/
    ├── src/
    │   ├── models/
    │   │   ├── Invoice.js
    │   │   └── Transaction.js
    │   ├── controllers/
    │   │   ├── invoiceController.js
    │   │   ├── transactionController.js
    │   │   └── reconciliationController.js
    │   ├── services/
    │   │   └── reconciliationService.js
    │   ├── routes/
    │   │   ├── invoiceRoutes.js
    │   │   ├── transactionRoutes.js
    │   │   └── reconciliationRoutes.js
    │   └── server.js
    ├── .env.example
    ├── .gitignore
    └── package.json
```

### Why This Separation Matters
- **Models:** Define schema constraints, unique indexes, timestamps, and allowed status enums.
- **Services:** Own the reconciliation rules and persistence logic—independent of Express.
- **Controllers:** Parse request inputs, call services/models, and map outcomes to HTTP status codes.
- **Routes:** Keep URL definitions clean and modular.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/ReconcileFlow.git
cd ReconcileFlow/backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in `backend/` (based on `.env.example`):
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/reconcileflow
```

### 4. Start the Server
```bash
npm run dev
```

You should see:
```text
Connected to MongoDB
Server is running on port 3000
```

---

## 📡 API Reference

### Invoices
| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/invoices` | Create a new invoice | `201`, `400`, `409` |
| `GET` | `/api/invoices` | List all invoices (newest first) | `200`, `500` |

**Sample Request (`POST /api/invoices`):**
```json
{
  "invoiceNumber": "INV-1001",
  "vendorName": "CloudHost India",
  "amount": 4500,
  "invoiceDate": "2026-12-05"
}
```

### Transactions
| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/transactions` | Create a new transaction | `201`, `400`, `409` |
| `GET` | `/api/transactions` | List all transactions (newest first) | `200`, `500` |

**Sample Request (`POST /api/transactions`):**
```json
{
  "externalRef": "UTR-9001",
  "vendorName": "  cloudhost india  ",
  "amount": 4500,
  "txnDate": "2026-12-06"
}
```

### Reconciliation
| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reconcile/transactions/:transactionId` | Run matching rules against open invoices | `200`, `400`, `404`, `500` |

> **Note:** No JSON body is required—just pass the transaction's MongoDB `_id` in the URL path.

**Exact Match Response (`200 OK`):**
```json
{
  "outcome": "reconciled",
  "invoiceId": "676b8f2c1a2b3c4d5e6f7a8b",
  "transactionId": "676b8f391a2b3c4d5e6f7a9c"
}
```

**Amount Mismatch Response (`200 OK`):**
```json
{
  "outcome": "needs_review",
  "reason": "Vendor matched, but amount differs",
  "invoiceId": "676b8f2c1a2b3c4d5e6f7a8b",
  "transactionId": "676b8f421a2b3c4d5e6f7a9d"
}
```

**No Match Response (`200 OK`):**
```json
{
  "outcome": "unmatched",
  "reason": "No matching unmatched invoice found",
  "transactionId": "676b8f551a2b3c4d5e6f7a9e"
}
```

---

## 📸 Screenshots

> Create a `docs/screenshots/` folder in your repository, add your Postman PNGs, and uncomment the lines below:

<!--
### Exact Match (`reconciled`)
![Exact Match](docs/screenshots/exact-match.png)

### Vendor-Only Mismatch (`needs_review`)
![Needs Review](docs/screenshots/needs-review.png)

### No Match (`unmatched`)
![Unmatched](docs/screenshots/unmatched.png)
-->

---

## 🗺️ Roadmap

- [ ] Store `matchedInvoiceId` (`ObjectId` ref to `Invoice`) on `Transaction` for full audit linking
- [ ] Idempotency guard to skip already-reconciled transactions on re-runs
- [ ] Atomic conditional updates (`findOneAndUpdate`) and MongoDB session transactions for concurrency safety
- [ ] Query filters (e.g., `GET /api/transactions?status=needs_review`) for review queues
- [ ] Bulk reconciliation endpoint (`POST /api/reconcile/batch`)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
