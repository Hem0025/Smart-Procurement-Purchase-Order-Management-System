# Smart Procurement & Purchase Order Management System

A starter full-stack project using React + Vite + Tailwind CSS, Java Spring Boot, MySQL, Axios and React Router.

## Project structure

- `frontend/` — React dashboard, responsive layout, Tailwind styling and API client
- `backend/` — Spring Boot REST API, JPA entities and MySQL configuration
- `database/schema.sql` — optional database schema and sample rows

## Requirements

- Node.js 20+ and npm
- Java 17+
- Maven 3.8+
- MySQL 8+

## 1. Create the database

Start MySQL, then run `database/schema.sql` in MySQL Workbench. The Spring Boot application can also create the database if the configured MySQL user has permission, because the JDBC URL includes `createDatabaseIfNotExist=true`.

Default local settings:
- Database: `smart_procurement`
- Username: `root`
- Password: blank

If your MySQL password is not blank, set environment variables before starting the backend:
- Windows PowerShell: `$env:DB_USERNAME="root"; $env:DB_PASSWORD="your_password"`
- macOS/Linux: `export DB_USERNAME=root; export DB_PASSWORD='your_password'`

## 2. Run the backend in IntelliJ IDEA

1. Open IntelliJ IDEA.
2. Select **Open** and choose the `backend` folder (the folder containing `pom.xml`).
3. Wait for Maven dependencies to finish downloading.
4. Confirm Project SDK is Java 17.
5. Open `src/main/java/com/procura/SmartProcurementApplication.java`.
6. Click the green Run icon beside `main`.
7. Backend runs at `http://localhost:8080`.

Useful API endpoints:
- `GET http://localhost:8080/api/purchase-orders`
- `POST http://localhost:8080/api/purchase-orders`
- `GET http://localhost:8080/api/suppliers`
- `POST http://localhost:8080/api/suppliers`

## 3. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if you want to configure the API URL. The default is already `http://localhost:8080/api`.

```bash
npm run dev
```

Open `http://localhost:5173`.

## Notes before production

- The frontend currently includes demo dashboard/requisition/user data so the UI is visible immediately. Purchase orders are loaded from the backend when the API is available.
- Supplier and purchase-order REST endpoints are implemented. The supplier UI currently uses local demo state; connect it to `/suppliers` as a next step.
- Authentication and role-based access are not implemented yet. The included Spring Security configuration is intentionally permissive for local development only. Do not deploy it publicly as-is.
- Before production, implement login (for example JWT), password hashing, authorization by role, audit logs, server-side validation, pagination, tests, and secure environment-based secrets.
- Dashboard KPI figures and chart are illustrative demo values, not calculated financial reporting.
