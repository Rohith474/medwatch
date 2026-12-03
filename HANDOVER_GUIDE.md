# 🛡️ MEDWATCH — System Handover & Operations Guide
**Kerala Drug Control Department — Drug Quality Verification & Pharmacovigilance Platform**

---

## 1. System Overview
MEDWATCH is a full-stack, bilingual (**English / മലയാളം**) drug quality verification and pharmacovigilance platform designed for citizens, pharmacies, and Kerala Drug Control Department officers.

### Core Compliance & Safety Rules
* **6 Official Verdict Stamps Only (Never Displays "PASS"):**
  `NSQ FOUND`, `SPURIOUS DRUG`, `ADULTERATED`, `MISBRANDED`, `NO ADVERSE REPORT FOUND`, `DATA UNAVAILABLE`.
* **DPDP Act 2023 Privacy:** Citizen drug searches do not store personal identifiers; client IPs are anonymized before logging; lock-screen push alerts use discreet titles.
* **Two-Person Verification Rule:** All manually uploaded or CDSCO-imported records default to `is_active=False` (Staging) until a licensed **Data Approver** or **Super Admin** signs off.

---

## 2. Architecture & Tech Stack
* **Frontend:** Next.js 16 (React 19, TypeScript, Tailwind CSS v4, `html5-qrcode`, Web Push Service Worker, PWA `manifest.json`)
* **Backend:** Django 4.2 + Django REST Framework + `drf-spectacular` (Swagger/Redoc) + `pdfplumber` + `pywebpush` + Celery
* **Database:** PostgreSQL 18 (local) / PostgreSQL 16 + Redis 7 (Docker)

---

## 3. Quick Start (Windows Laptop)
* **1-Click Start:** Double-click `start_medwatch.bat` in `D:\medwatch\`.
* **1-Click Stop:** Double-click `stop_medwatch.bat`.

### Key URLs
| Service | URL |
| :--- | :--- |
| **Public Citizen Portal** | `http://localhost:3000` |
| **Drug Verification & Scanner** | `http://localhost:3000/search` |
| **Citizen Reporting & Tracker** | `http://localhost:3000/report` |
| **Staff Login Portal** | `http://localhost:3000/staff/login` |
| **Swagger Interactive API Docs** | `http://localhost:8000/api/docs/` |
| **Redoc API Reference** | `http://localhost:8000/api/redoc/` |
| **Django Database Admin** | `http://localhost:8000/admin/` |

---

## 4. Staff Roles & Demo Credentials

| Role | Mobile | Password | Access |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `9000000001` | `SuperAdmin@2024` | Full control, staff verification, audit logs, drug CRUD, alerts |
| **Data Approver** | `9000000002` | `Approver@2024` | Approve/reject staged drugs, investigate citizen reports |
| **Data Uploader** | `9000000003` | `Uploader@2024` | Upload drugs, run CDSCO PDF import / auto-sync |
| **Department Officer** | `9000000004` | `DeptOfficer@2024` | Field inspection & gazette regulations |

*(Super Admin registration code at `/staff/register`: `KDC-ADMIN-2024`)*

---

## 5. Production Deployment (Docker / Cloud)
1. Copy `.env.production.example` to `backend/.env` and `.env`, and set strong `SECRET_KEY`, `DB_PASSWORD`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `NEXT_PUBLIC_API_URL` (HTTPS), and `VAPID_*` keys.
2. Run:
   ```bash
   docker compose up --build -d
   ```
3. **Free Cloud Hosting Alternative (No Docker on Laptop):**
   * **Frontend:** Vercel (`frontend/` root directory, set `NEXT_PUBLIC_API_URL` to backend HTTPS URL).
   * **Backend:** Render (uses `backend/Dockerfile`).
   * **Database:** Neon.tech or Supabase (free persistent PostgreSQL).

---

## 6. Testing & Verification
Run the automated backend test suite anytime:
```bash
cd backend
python manage.py test apps.drugs.tests
```
Build & type-check the frontend:
```bash
cd frontend
npm run build
```
