```markdown
# 🚚 SFA Load Request & Assignment Module

<p>
<img src="https://img.shields.io/badge/Frontend-Angular-red?logo=angular">
<img src="https://img.shields.io/badge/Backend-NodeJS-green?logo=node.js">
<img src="https://img.shields.io/badge/Database-Supabase-lightgreen?logo=supabase">
</p>

**Hosted On**  
- **Frontend:** Vercel  
- **Backend:** Node.js APIs  

**Live Demo:** [SFA Load Management](https://sfa-load-management.vercel.app/login)

---

## 📖 Overview
The **SFA Load Request & Assignment Module** is part of the Sales Force Automation (SFA) system.  
It allows Van Sales Representatives (LSRs) to submit daily load requirements, while Logistics Officers can review, adjust, approve, and finalize them.  
Forklift Operators can log shipped quantities and discrepancies, and the system ensures visibility across **Requested**, **Approved**, and **Shipped** quantities.

---

## 🚀 Features
- 📦 **LSR Load Request** with SKU drill-down and buffer adjustments
- ✅ **Approval Workflow** with depot-wise consolidated view
- 🚚 **Truck/Driver/Helper Assignment**
- 📊 **Truck Utilization %** display
- 📝 **Load Sheet Generation**
- ⚠️ **Discrepancy Logging** with reasons
- 🔔 **Notifications** for reduced approvals
- 📉 **Stock Auto-Deduction** with reconciliation reports

---

## 🛠 Tech Stack

**Frontend**
- Angular
- Tailwind CSS
- Angular Router

**Backend**
- Node.js
- Express
- dotenv
- cors
- body-parser

**Database**
- Supabase (PostgreSQL + Auth)

---

## 📂 Project Structure
```

sfa-load-management/
├── /         # Angular frontend
├── /         # Node.js backend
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
npm start
```

### Backend (Node.js)

```bash
cd server
npm install
npm run dev
```

---

## 🔗 API Endpoints

| Method | Endpoint              | Description                            |
| ------ | --------------------- | -------------------------------------- |
| POST   | `/api/load-request`   | Submit daily load request (LSR)        |
| GET    | `/api/approval-view`  | Get depot-wise approval view (Officer) |
| POST   | `/api/finalize-load`  | Finalize load & generate load sheet    |
| POST   | `/api/log-loading`    | Log shipped quantities & discrepancies |
| GET    | `/api/reconciliation` | Get reconciliation report              |

---

## 👥 Actors & Roles

* **LSR (Van Sales Rep):** Submits requests, adjusts buffers, adds SKUs
* **Logistics Officer:** Reviews, approves, assigns trucks/drivers/helpers
* **Depot Manager:** Supervises & manages escalations (future)
* **Forklift Operator:** Logs shipped quantities, timestamps, discrepancies
* **System (SFA):** Consolidates data, enforces rules, sends notifications, updates stock

---

## 🔄 Process Flow

1. **LSR Load Request**

   * System assigns a default truck
   * Recommended load: Orders, Pre-orders, Consignment, POSM, PSR
   * LSR can drill-down, adjust buffer, and submit

2. **Logistics Officer Approval**

   * Depot-wise view with filters
   * Adjust quantities, assign trucks
   * Bulk approve option
   * Notifications for reduced approvals

3. **Load Finalization**

   * Load sheet generated
   * Forklift Operator logs shipped quantities
   * Discrepancy reason required if shipped < approved
   * Stock auto-deducted, reconciliation report generated

---

## 📜 Business Rules

1. No SKU mixing between trucks (dual truck handling)
2. Approved load ≤ truck capacity
3. Excise compliance enforced
4. Stock deduction based on shipped quantity
5. Full traceability for every SKU
6. Notifications triggered when reducing approved quantity
7. Discrepancy reason required if shipped < approved

---

## 📄 License

MIT License © 2025
Made with ❤️ by **Shubham Tiwari**

```

---

Database ER
erDiagram
    LSR {
        int LSR_ID PK
        string Name
    }

    LoadRequest {
        int Request_ID PK
        int LSR_ID FK
        int Truck_ID FK
        date Journey_Date
        decimal Buffer_Adjustment
        string Status
    }

    LoadRequestLine {
        int Line_ID PK
        int Request_ID FK
        int SKU_ID FK
        int Requested_Qty
        int Approved_Qty
        int Shipped_Qty
    }

    SKU {
        int SKU_ID PK
        string Brand
        string Product_Name
        string Pack_Size
    }

    Truck {
        int Truck_ID PK
        string Truck_No
        int Capacity
        string Status
    }

    LoadRequest ||--o{ LoadRequestLine : contains
    LSR ||--o{ LoadRequest : makes
    SKU ||--o{ LoadRequestLine : "includes"
    Truck ||--o{ LoadRequest : assigned



