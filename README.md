Nice catch — your README was showing as plain/unstructured because there were stray/mismatched code fences and extra backticks that turned large parts into a single code block. I cleaned everything up and fixed the Markdown so it will render properly on GitHub.

Copy **this** entire file into your `README.md` (overwrite the broken one). It should render correctly:

```markdown
# 🚚 SFA Load Request & Assignment Module

<p>
<img src="https://img.shields.io/badge/Frontend-Angular-red?logo=angular" alt="Angular">
<img src="https://img.shields.io/badge/Backend-NodeJS-green?logo=node.js" alt="Node.js">
<img src="https://img.shields.io/badge/Database-Supabase-lightgreen?logo=supabase" alt="Supabase">
</p>

**Hosted On**  
- **Frontend:** Vercel  
- **Backend:** Node.js APIs  

**Live Demo:** https://sfa-load-management.vercel.app/login

---

## 📖 Overview
The **SFA Load Request & Assignment Module** is part of the Sales Force Automation (SFA) system.  
It enables Van Sales Representatives (LSRs) to submit daily load requests, lets Logistics Officers review/adjust/approve and assign loads, and allows Forklift Operators to log shipments and discrepancies.  
Full visibility is maintained across **Requested → Approved → Shipped** quantities for traceability and compliance.

---

## 🚀 Features
- 📦 LSR load requests with SKU drill-down and buffer adjustments  
- ✅ Depot-wise approval view for Logistics Officers  
- 🚚 Truck / Driver / Helper assignment and utilization meter  
- 📝 Load sheet & pick list generation  
- ⚠️ Discrepancy logging with reasons and timestamps  
- 🔔 Notifications when Approved_Qty < Requested_Qty  
- 📉 Auto stock deduction and reconciliation reporting

---

## 🛠 Tech Stack

**Frontend**
- Angular  
- Tailwind CSS  
- Angular Router

**Backend**
- Node.js  
- Express  
- dotenv, cors, body-parser

**Database**
- Supabase (PostgreSQL + Auth)

---

## 📂 Project Structure
```

sfa-load-management/
├── client/         # Angular frontend
├── server/         # Node.js backend (Express)
├── .env            # API keys & secrets (ignored by git)
└── README.md

````

---

## 🔑 Environment Variables
Create `server/.env`:
```env
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-key
PORT=5000
````

---

## ⚙️ Installation & Setup

### Frontend (Angular)

```bash
cd client
npm install
npm start      # or 'ng serve' depending on your Angular setup
```

### Backend (Node.js)

```bash
cd server
npm install
npm run dev    # or 'node index.js' / 'nodemon' per your setup
```

---

## 🔗 API Endpoints

| Method | Endpoint              | Description                            |
| ------ | --------------------- | -------------------------------------- |
| POST   | `/api/load-request`   | Submit daily load request (LSR)        |
| GET    | `/api/approval-view`  | Depot-wise approval view (Officer)     |
| POST   | `/api/finalize-load`  | Finalize load & generate load sheet    |
| POST   | `/api/log-loading`    | Log shipped quantities & discrepancies |
| GET    | `/api/reconciliation` | Get reconciliation report              |

---

## 👥 Actors & Roles

* **LSR (Van Sales Rep):** Submits requests, edits buffers, drills into SKUs/outlets
* **Logistics Officer:** Reviews, adjusts, approves, assigns trucks/drivers/helpers
* **Depot Manager:** Supervises & handles escalations (future scope)
* **Forklift Operator:** Logs Shipped\_Qty, timestamps, discrepancy reasons
* **System (SFA):** Consolidates recommendations, enforces rules, triggers notifications, updates stock

---

## 🔄 Process Flow

```mermaid
flowchart TD
  A[LSR: Create Load Request] --> B[System: Generate Recommended Load]
  B --> C[LSR: Drill-down & Buffer Adjust]
  C --> D[Submit Request]
  D --> E[Officer: Depot-wise Approval View]
  E --> F[Officer: Adjust Approved Qty & Assign Truck]
  F --> G[System: Generate Load Sheet & Pick List]
  G --> H[Forklift Operator: Log Shipped Qty & Times]
  H --> I[Discrepancy Handling (if any)]
  I --> J[Stock Auto-Deduction]
  J --> K[Reconciliation Report]
```

> **Note:** If your repo or organization does not render Mermaid diagrams, GitHub may require enabling it in Settings or you can export the diagram as an image and include it in the README.

---

## 📜 Business Rules

1. No SKU mixing between trucks when using dual-truck handling.
2. Approved load must not exceed truck capacity.
3. Excise compliance (if applicable) enforced by separate pick lists.
4. Stock is deducted based on final **Shipped\_Qty** after confirmation.
5. Every SKU must record Requested → Approved → Shipped.
6. Notification triggered when Approved\_Qty < Requested\_Qty.
7. If Shipped\_Qty < Approved\_Qty, a Discrepancy Reason is mandatory.

---

## ✅ Tips for GitHub rendering (why your previous file looked wrong)

* Avoid placing triple backticks (\`\`\`) inside a larger code block — that creates unclosed fences and forces Markdown to display raw text.
* Keep code blocks and Markdown sections separate.
* Use only one top-level triple backtick pair per code block and close it properly.
* Do not nest fenced blocks; instead, use inline code (backticks) for short code fragments inside lists or sentences.

---

## 📄 License

MIT License © 2025
Made with ❤️ by **Shubham Tiwari**

---

If you want, I can:

* Add placeholders for UI screenshots (and the Markdown to show them), or
* Render the Mermaid diagrams to PNG/SVG and give you images to include (if GitHub does not render Mermaid for you).

Which would you like next?
