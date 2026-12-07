# 📊 MEDWATCH — Project Status Report

**Prepared for:** Project Manager  
**Project:** MEDWATCH — Kerala Drug Control Department (Drug Quality Verification & Pharmacovigilance Platform)  
**Repository:** `https://github.com/evinshibu/medwatch.git` (`main` — Latest Commit: `f5c2298`)  
**Overall Status:** 🟢 **Complete & Demo / Handover Ready**

---

## 1. Executive Summary

**MEDWATCH** is a full-stack, bilingual (**English / മലയാളം**) public health and regulatory platform built for the **Kerala Drug Control Department**. It enables citizens to verify medicine batches instantly (by typing or scanning a QR/barcode) and report suspected fake or adverse medicines, while giving government officers a role-protected portal to manage recalls, ingest national CDSCO NSQ PDFs, investigate complaints, and maintain a tamper-evident audit trail.

---

## 2. Phase-by-Phase Status

| Phase | Scope | Status | Key Deliverables |
| :--- | :--- | :---: | :--- |
| **Phase 1** | **Backend Foundation** | ✅ **Done** | Django 4.2 + DRF + PostgreSQL 18, 6-verdict Search API, RBAC Staff Portal, Citizen Reports, Audit Log |
| **Phase 2** | **Production Hardening** | ✅ **Done** | Gunicorn, WhiteNoise, rate limiting, Swagger/Redoc API docs (`/api/docs/`), Automated Test Suite (`4/4` passing) |
| **Phase 3** | **Web Frontend & PWA** | ✅ **Done** | Next.js 16 (21 routes), Camera QR/Barcode Scanner, Citizen Tracker, Malayalam/English UI, Cross-platform PWA (`manifest.json` + icons) |
| **Phase 4** | **Data Ingestion Pipeline** | ✅ **Done** | Automated CDSCO NSQ PDF parser (`pdfplumber`) with smart non-drug row filtering + 1-click Auto-Sync + Two-Person Staging Queue |
| **Phase 5** | **Push Notifications** | ✅ **Done** | 100% Free Web Push (VAPID) + Service Worker (`sw.js`) + DPDP Act discreet lock-screen mode |
| **Phase 6** | **Native Flutter App** | ⏸️ **Deferred** | Optional native Play/App Store binary; currently covered across iOS, Android, Mac, Windows & Linux via the installable PWA |
| **Phase 7** | **Production Docker Setup** | ✅ **Done** | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` (standalone), `.env.production.example` |
| **Phase 8** | **Handover Documentation** | ✅ **Done** | Interactive Swagger/Redoc API Reference, `HANDOVER_GUIDE.md`, `start_medwatch.bat` / `stop_medwatch.bat` |

---

## 3. System Architecture

```mermaid
flowchart LR
    C["Citizens (Web & PWA)\nAndroid / iOS / Mac / Windows / Linux"] --> F["Next.js 16 Frontend\n(21 Routes, Bilingual EN/ML)"]
    S["Dept. Staff (4 Roles)\nSuper Admin / Approver / Uploader / Officer"] --> F
    F -->|REST API + JWT| B["Django 4.2 REST API\n+ Swagger / Redoc Docs"]
    B --> D[("PostgreSQL 18\nDrugs, Reports, Audit Logs")]
    B -->|VAPID| P["Web Push Alerts"]
    B -->|pdfplumber| PDF["CDSCO Monthly NSQ PDFs"]
```

---

## 4. Key Implemented Features

### 👥 Public Citizen Portal (No Login Required)
* **Drug Batch Verification (`/search`):**
  * Supports manual search and **Live Camera / Image QR & Barcode Scanning** (`html5-qrcode`).
  * Enforces **6 strict legal verdict stamps** (never displays `"PASS"`): `NSQ FOUND`, `SPURIOUS DRUG`, `ADULTERATED`, `MISBRANDED`, `NO ADVERSE REPORT FOUND`, `DATA UNAVAILABLE`.
* **Anonymous Citizen Reporting & Live Tracker (`/report`):**
  * Citizens can report suspected fake/adverse medicines across all **14 Kerala districts** and receive a tracking code (`MW-RPT-<id>`) with a 3-stage progress bar and Inspector Action Notes.
* **Live Recall Alerts & Discreet Push (`/alerts`):**
  * Free VAPID browser/PWA push notifications with DPDP Act 2023 discreet lock-screen titles.
* **Bilingual Interface:** Instant **English / മലയാളം** switcher across public pages.

### 🛡️ Government Staff Portal (`/staff`)
* **4-Role Access Control (RBAC):** `SUPER_ADMIN`, `APPROVER`, `UPLOADER`, `DEPT_OFFICER`, with credential verification and role-based registration (`/staff/register`).
* **Two-Person Verification Rule:** All uploaded or CDSCO-imported records enter **Staging** (`is_active=False`) and only go live after **Data Approver** sign-off (`/staff/approve`).
* **CDSCO PDF Ingestion (`/staff/cdsco-import`):** Upload PDF, paste URL, or trigger **1-click Auto-Sync**; smart row filtering skips non-drug/directory rows automatically.
* **Inspector Reports Queue (`/staff/reports`):** Mandatory investigation notes before resolving + 1-click **"Flag to Drug DB"**.
* **Government Audit Trail (`/staff/audit-log`) & Excel Export:** Categorized audit tabs + UTF-8 BOM **Export CSV** across Drug DB, Reports, and Audit Logs.

---

## 5. Verification & Quality Summary

* **Automated Backend Tests (`python manage.py test apps.drugs.tests`):** `4/4` tests passed (6 verdict rules & no `"PASS"`, two-person approval & RBAC, citizen report tracking & mandatory notes, CDSCO sync permissions).
* **Frontend Production Build (`npm run build`):** `21/21` routes compiled with `0` TypeScript errors.
* **Local 1-Click Operations:** [start_medwatch.bat](file:///d:/medwatch/start_medwatch.bat) launches the Django backend (`:8000`) and fast Next.js production server (`:3000`) in one click.
