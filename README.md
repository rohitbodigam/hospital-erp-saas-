# 🏥 MedCore ERP — Hospital Management SaaS Platform

> A complete, production-style hospital ERP web application built with modern technologies. Digitizes core hospital operations including patient management, appointments, OP records, prescriptions, billing, and healthcare workflow automation.

[![Tech Stack](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Backend](https://img.shields.io/badge/Express-5.0-green)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/PostgreSQL-15-blue)](https://postgresql.org/)
[![ORM](https://img.shields.io/badge/Prisma-5.7-2D3748)](https://prisma.io/)
[![Styling](https://img.shields.io/badge/Tailwind-3.4-38B2AC)](https://tailwindcss.com/)

---

## 📌 Project Overview

MedCore ERP is a full-stack SaaS hospital management system with:
- **4 user roles**: Admin, Doctor, Receptionist, Patient
- **12 functional modules** covering the complete hospital workflow
- **14-table normalized database** with realistic relationships
- **RESTful API** with JWT authentication and role-based access control
- **Beautiful healthcare UI** with responsive design

---

## ✨ Features

### 🔐 Authentication & Authorization
- Secure JWT-based login with HTTP-only cookies
- Role-based dashboards (Admin, Doctor, Receptionist, Patient)
- Protected routes and API endpoints
- Audit logging for all actions

### 👥 Patient Management
- Register patients with unique Patient IDs (PID-YYYY-XXXXX)
- Full demographic and medical history management
- Search and filter by name, email, phone, Patient ID
- 360° patient profile with visits, prescriptions, and bills

### 📅 Appointment Management
- Book, reschedule, and cancel appointments
- Auto-assign token numbers per doctor per day
- Status workflow: Scheduled → Confirmed → In Progress → Completed
- Department and doctor assignment
- Calendar/list view with filters

### 🩺 Outpatient (OP) Consultations
- Create consultation records linked to appointments
- Record vitals: temperature, BP, pulse, weight, height
- Doctor's clinical notes, symptoms, and diagnosis
- Auto-updates appointment status to "In Progress"
- Follow-up date scheduling

### 💊 Prescription Management
- Multi-medicine prescriptions linked to consultations
- Medicine name, dosage, frequency, duration, route
- Printable prescription view
- Patient and doctor linkage

### 🔬 Treatment Tracking
- Long-term treatment records with status tracking
- Follow-up schedules and doctor notes
- Status: Active, Completed, On Hold, Discontinued
- Patient treatment history timeline

### 🧾 Billing Module
- Auto-generated bill numbers (BILL-YYYYMM-XXXX)
- Multi-item bills with consultation and treatment charges
- Payment recording (Cash, Card, Online, Insurance)
- Status: Pending → Partially Paid → Paid
- Printable invoice view

### 🏢 Hospital Administration
- Department management (CRUD)
- Doctor management with specialization and license
- Staff listing
- System settings

### 📊 Reports & Analytics
- Dashboard summary metrics
- Revenue charts (6-month trend with Recharts)
- Appointment statistics by status, department, doctor
- Recent patient registrations

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18 |
| **Styling** | Tailwind CSS 3.4, Custom Design System |
| **State Management** | TanStack Query v5, React Context |
| **Forms** | React Hook Form + Zod validation |
| **Charts** | Recharts |
| **Backend** | Node.js + Express 4, TypeScript |
| **Database** | PostgreSQL 15 |
| **ORM** | Prisma 5.7 |
| **Auth** | JWT + HTTP-only cookies |
| **API** | RESTful, with role-based middleware |
| **Containerization** | Docker + docker-compose |

---

## 📁 Project Structure

```
hospital-erp/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema (14 tables)
│   │   └── seed.ts              # Sample data seed
│   ├── src/
│   │   ├── controllers/         # Business logic (8 controllers)
│   │   ├── middlewares/         # Auth, error handling
│   │   ├── routes/              # API routes (10 route files)
│   │   ├── utils/               # JWT, response helpers
│   │   ├── lib/prisma.ts        # Prisma client singleton
│   │   └── index.ts             # Express app entry
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/
│   │   ├── login/               # Login page
│   │   ├── dashboard/           # Role-based dashboard
│   │   ├── patients/            # Patient management
│   │   ├── appointments/        # Appointment management
│   │   ├── consultations/       # OP records
│   │   ├── prescriptions/       # Prescription management
│   │   ├── treatments/          # Treatment tracking
│   │   ├── billing/             # Billing module
│   │   ├── reports/             # Analytics
│   │   ├── departments/         # Dept management
│   │   └── doctors/             # Doctor management
│   ├── components/
│   │   ├── layout/              # DashboardLayout, Sidebar, Navbar
│   │   ├── modules/             # Feature-specific components
│   │   ├── providers/           # Auth, Query providers
│   │   └── ui/                  # Reusable UI primitives
│   ├── hooks/                   # useAuth
│   ├── lib/                     # api.ts, utils.ts
│   ├── types/                   # TypeScript interfaces
│   ├── Dockerfile
│   └── package.json
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+ running locally
- Git

### 1. Clone & Navigate

```bash
git clone https://github.com/your-username/hospital-erp.git
cd hospital-erp
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
copy ..\\.env.example .env
# Edit .env with your database credentials

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database with demo data
npm run db:seed

# Start backend in development mode
npm run dev
```

The backend will start at **http://localhost:5000**

### 3. Frontend Setup

```bash
# Open a new terminal
cd frontend

# Install dependencies
npm install

# Copy and configure environment
# Create a file called .env.local with:
# NEXT_PUBLIC_API_URL=http://localhost:5000

# Start frontend
npm run dev
```

The frontend will start at **http://localhost:3000**

---

## 🗄 Database Setup

### Ensure PostgreSQL is running

```powershell
# Windows (via services or command)
net start postgresql-x64-15

# Or via pgAdmin / any PostgreSQL client
```

### Create the database

```sql
CREATE DATABASE hospital_erp;
```

### Run migrations and seed

```bash
cd backend
npm run db:migrate   # Creates all tables
npm run db:seed      # Populates demo data
```

### View database in Prisma Studio

```bash
cd backend
npm run db:studio    # Opens browser-based DB explorer
```

---

## 🌍 Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/hospital_erp?schema=public"
JWT_SECRET="your-super-secret-key-min-32-characters"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="http://localhost:3000"
NODE_ENV="development"
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🔑 Demo Credentials

After running the seed script, use these credentials:

| Role | Email | Password | Access |
|---|---|---|---|
| **Admin** | admin@hospital.com | Admin@123 | Full system access |
| **Receptionist** | reception@hospital.com | Reception@123 | Appointments, patients, billing |
| **Doctor (Cardiologist)** | dr.ramesh@hospital.com | Doctor@123 | Consultations, prescriptions |
| **Doctor (Gen. Medicine)** | dr.ananya@hospital.com | Doctor@123 | Consultations, prescriptions |
| **Doctor (Orthopedics)** | dr.suresh@hospital.com | Doctor@123 | Consultations |
| **Doctor (Pediatrics)** | dr.meena@hospital.com | Doctor@123 | Consultations |
| **Patient 1** | patient1@example.com | Patient@123 | Own records only |
| **Patient 2** | patient2@example.com | Patient@123 | Own records only |

---

## 📋 API Endpoints

### Authentication
```
POST /api/auth/login          # Login
POST /api/auth/logout         # Logout
GET  /api/auth/me             # Get current user
PUT  /api/auth/change-password
```

### Patients
```
GET    /api/patients          # List (with search/pagination)
POST   /api/patients          # Create
GET    /api/patients/:id      # Get with full details
PUT    /api/patients/:id      # Update
DELETE /api/patients/:id      # Soft delete
```

### Appointments
```
GET    /api/appointments       # List (filterable by status, doctor, date)
POST   /api/appointments       # Book
GET    /api/appointments/:id   # Get with consultation and bill
PUT    /api/appointments/:id   # Update/reschedule
PATCH  /api/appointments/:id/cancel
```

### Consultations
```
GET    /api/consultations
POST   /api/consultations
GET    /api/consultations/:id
PUT    /api/consultations/:id
```

### Prescriptions
```
GET    /api/prescriptions
POST   /api/prescriptions
GET    /api/prescriptions/:id
```

### Treatments
```
GET    /api/treatments
POST   /api/treatments
PUT    /api/treatments/:id
```

### Billing
```
GET    /api/bills
POST   /api/bills
GET    /api/bills/:id
PUT    /api/bills/:id
POST   /api/bills/:id/pay     # Record payment
```

### Reports
```
GET    /api/reports/summary       # Dashboard metrics
GET    /api/reports/appointments  # Appointment statistics
GET    /api/reports/revenue       # Revenue trends
```

---

## 🐳 Docker Deployment

### Run everything with one command

```bash
# From the root directory
docker-compose up -d

# The app will be available at:
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# Database: localhost:5432
```

### Run seed after Docker setup

```bash
docker-compose exec backend npm run db:seed
```

### Stop and remove containers

```bash
docker-compose down
docker-compose down -v  # Also removes database volume
```

---

## ☁️ Deployment Guidance

### Backend (Railway / Render / Fly.io)

1. Push backend to GitHub
2. Connect to Railway/Render
3. Set environment variables (DATABASE_URL, JWT_SECRET, etc.)
4. Deploy — it automatically runs `npm run build && node dist/index.js`

### Frontend (Vercel — Recommended)

1. Push frontend to GitHub
2. Import to Vercel
3. Set `NEXT_PUBLIC_API_URL` to your backend URL
4. Deploy — Vercel handles Next.js automatically

### Database (Supabase / Railway / Neon)

1. Create a PostgreSQL database on any provider
2. Copy the connection string to `DATABASE_URL`
3. Run `npm run db:migrate` and `npm run db:seed`

---

## 🗺 Database Schema

```
users ──────────────┬── doctor ──┬── departments
                    │            ├── appointments ──── consultations ──── prescriptions
                    └── patient ─┤                                              └── prescription_items
                                 ├── appointments
                                 ├── consultations
                                 ├── prescriptions
                                 ├── treatments
                                 └── bills ──────────── bill_items
                                                         └── payments
```

---

## 🎯 Resume Alignment

This project fully supports these resume bullet points:

✅ **Developed a SaaS-based hospital ERP** platform for patient management, appointments, and OP records  
✅ **Implemented appointment booking**, prescription management, and treatment tracking modules  
✅ **Built patient medical record management** and healthcare workflow automation features  
✅ **Centralized hospital administration**, billing, and healthcare data management  
✅ **Improved operational efficiency** through digitized healthcare processes  

### What IS fully implemented:
- Complete CRUD for all modules
- JWT authentication with role-based access
- Auto-linking: appointment → consultation → prescription → bill
- Token number generation for appointments
- Revenue and appointment analytics
- 5 seeded patients, 4 doctors, 6 departments, real bills and prescriptions
- Printable prescription and bill views
- Audit logging

### What can be enhanced in future:
- File upload for lab reports (needs storage like S3)
- Real-time notifications (needs WebSockets)
- SMS/Email appointment reminders
- More detailed reporting (export to PDF/Excel)
- Telemedicine video call integration

---

## 🔮 Future Improvements

- [ ] Lab test management module
- [ ] Ward/bed management
- [ ] Pharmacy management
- [ ] Insurance claim processing
- [ ] Bulk patient import (CSV)
- [ ] Email/SMS notification system
- [ ] PDF export for bills and prescriptions
- [ ] Multi-branch hospital support
- [ ] Mobile app (React Native)
- [ ] HL7/FHIR healthcare data standard compliance

---

## 🧑‍💻 Development Commands

```bash
# Backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm run db:generate  # Regenerate Prisma client
npm run db:migrate   # Run pending migrations
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio (DB explorer)

# Frontend
npm run dev          # Start Next.js dev server
npm run build        # Build for production
npm run lint         # Run ESLint
```

---

## 📄 License

MIT License — Free to use for personal and commercial projects.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/add-lab-module`)
3. Commit changes (`git commit -m 'Add lab module'`)
4. Push to branch (`git push origin feature/add-lab-module`)
5. Open a Pull Request

---

Built with ❤️ for modern healthcare digitization.
