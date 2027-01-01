# Vehicle Maintenance & Service Booking Management System (AutoCare Pro)

A full-stack **Vehicle Maintenance and Service Booking Management System** built with **React.js + Vite**, **Node.js + Express.js (MVC)**, and **MySQL**.

---

## Features by Role

- **Vehicle Owner**
  - Register & manage vehicles (make, model, year, license plate, mileage, fuel type)
  - Book maintenance services from the service catalog
  - Track live repair stages (`Pending` → `Diagnosing` → `In Progress` → `Quality Check` → `Completed`)
  - View completed service history & pay invoices
  - Create and track maintenance reminders (date & mileage based)

- **Mechanic**
  - View assigned repair jobs
  - Update repair stages, diagnosis notes, parts used, labor cost, and parts cost
  - Automatically syncs booking status and generates service history upon completion

- **Administrator**
  - View workshop analytics (users, vehicles, bookings, collected revenue)
  - Approve bookings and assign mechanics
  - Manage users/mechanics and configure the service catalog

---

## Folder Structure

```text
Vehicle-Maintenance-System/
├── Backend/
│   ├── config/          # MySQL connection pool (db.js)
│   ├── controllers/     # Request handlers (MVC)
│   ├── database/        # schema.sql (tables + seed data)
│   ├── middleware/      # JWT auth & centralized error handling
│   ├── models/          # SQL queries per entity
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic (dashboard stats, reminder status)
│   ├── utils/           # Response helpers & validators
│   ├── .env
│   ├── index.js
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components (Sidebar, Navbar, Modal, etc.)
│   │   ├── context/     # AuthContext
│   │   ├── hooks/       # useAuth, useFetch
│   │   ├── layouts/     # MainLayout, AuthLayout
│   │   ├── pages/       # Auth, Dashboards, Vehicles, Bookings, Repairs, History, Payments, Reminders, Admin
│   │   ├── routes/      # AppRoutes
│   │   ├── services/    # Axios API clients
│   │   ├── styles/      # Responsive CSS design system
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 1. Database Setup (MySQL)

1. Start your MySQL Server (e.g. MySQL 8, XAMPP, or WAMP).
2. Import `Backend/database/schema.sql` using MySQL Workbench, phpMyAdmin, or the MySQL CLI:

```bash
mysql -u root -p < Backend/database/schema.sql
```

3. Update `Backend/.env` if your MySQL username or password differs:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=vehicle_maintenance_db
JWT_SECRET=super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## 2. Running the Backend

```bash
cd Backend
npm install
npm run dev
```

The API server runs on `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

---

## 3. Running the Frontend

```bash
cd Frontend
npm install
npm run dev
```

The React app runs on `http://localhost:5173`.

---

## Demo Login Accounts

All seeded accounts use the password: `Password123!`

| Role | Email |
| :--- | :--- |
| Vehicle Owner | `owner@autocare.com` |
| Mechanic | `mechanic@autocare.com` |
| Administrator | `admin@autocare.com` |
