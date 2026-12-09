# 🏢 Smart Procurement & Purchase Order Management System

A full-stack web application designed to simplify and automate procurement operations, including purchase requisitions, supplier management, purchase order processing, and approval workflows.

Built using **React.js, Vite, Tailwind CSS, Java Spring Boot, MySQL, Axios, and React Router**.

![React](https://img.shields.io/badge/React-2026-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Fast%20Build-646CFF?logo=vite&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white)

---

## 📌 Project Overview

The Smart Procurement & Purchase Order Management System is developed to manage procurement activities efficiently through a centralized web-based platform.

It helps organizations streamline purchasing operations, manage suppliers, track purchase orders, and handle approval processes through an easy-to-use dashboard.

## ✨ Key Features

- 📊 **Dashboard:** View procurement statistics, KPIs, and purchase summaries.
- 📋 **Purchase Requisitions:** Create, view, update, and manage purchase requests.
- 🏭 **Supplier Management:** Maintain supplier information and records.
- 🛒 **Purchase Order Management:** Generate and track purchase orders.
- ✅ **Approval Workflow:** Support manager approval and rejection processes.
- 👥 **Role-Based Access:** Designed for Admin, Manager, and Procurement Officer roles.
- 📱 **Responsive UI:** Accessible across desktop, tablet, and mobile devices.
- 🔗 **REST API Integration:** Connect the React frontend with Spring Boot backend services.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Integration | Axios |
| Backend | Java 17, Spring Boot |
| Database | MySQL 8 |
| ORM | Spring Data JPA, Hibernate |
| API Architecture | REST APIs |
| Development Tools | IntelliJ IDEA, VS Code, Postman |

## 📁 Project Structure

```text
Smart-Procurement/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
├── database/
│   └── schema.sql
│
└── README.md
```

## ⚙️ Requirements

Install the following software before running the project:

- Node.js 20+
- npm
- Java JDK 17+
- Maven 3.8+
- MySQL 8+
- IntelliJ IDEA
- Visual Studio Code

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Smart-Procurement
```

### 2. Configure MySQL Database

Start MySQL and execute:

```sql
CREATE DATABASE smart_procurement;
```

Default database configuration:

| Configuration | Value |
|---|---|
| Database | smart_procurement |
| Username | root |
| Password | Your MySQL password |
| Port | 3306 |

Update the database credentials in the backend configuration or configure the environment variables:

**Windows PowerShell:**

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_password"
```

### 3. Run the Backend

1. Open IntelliJ IDEA.
2. Open the `backend` folder.
3. Wait for Maven dependencies to download.
4. Select Java 17 as the Project SDK.
5. Open `SmartProcurementApplication.java`.
6. Click the Run button.

Backend URL:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open a new terminal in VS Code.

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 🔗 API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/purchase-orders` | Retrieve purchase orders |
| POST | `/api/purchase-orders` | Create purchase order |
| GET | `/api/suppliers` | Retrieve suppliers |
| POST | `/api/suppliers` | Create supplier |

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage users, roles, suppliers, and system settings |
| Manager | Review, approve, or reject purchase requisitions |
| Procurement Officer | Manage suppliers, purchase orders, and delivery tracking |

*Note: Role-based access control is part of the intended system design; authentication and authorization must be implemented before production deployment.*

## 🔮 Future Enhancements

- JWT-based authentication and authorization.
- Complete CRUD operations for all modules.
- Email notifications for purchase approvals.
- Advanced procurement analytics and reporting.
- Supplier performance tracking.
- Purchase order PDF generation.
- Audit logs and activity tracking.

## 🎯 Project Objective

To develop a centralized procurement management platform that improves purchasing efficiency, simplifies supplier coordination, reduces manual processes, and provides better visibility into procurement activities.

## 👨‍💻 Developed By

**HEMAKUMAR S**

Computer Science and Business Systems

RMD Engineering College

---

⭐ If you find this project useful, consider giving the repository a star!
