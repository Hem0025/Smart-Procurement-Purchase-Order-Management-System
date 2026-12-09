CREATE DATABASE IF NOT EXISTS smart_procurement;
USE smart_procurement;

CREATE TABLE IF NOT EXISTS suppliers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  contact_person VARCHAR(120),
  email VARCHAR(150),
  phone VARCHAR(30),
  category VARCHAR(100),
  status VARCHAR(30) DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_number VARCHAR(60) NOT NULL UNIQUE,
  supplier VARCHAR(150) NOT NULL,
  order_date DATE,
  amount DOUBLE DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  item_count INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS requisitions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  req_number VARCHAR(60) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  requester VARCHAR(120) NOT NULL,
  amount DOUBLE DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  requested_date DATE
);

CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255),
  role VARCHAR(60) NOT NULL DEFAULT 'PROCUREMENT_OFFICER',
  status VARCHAR(30) NOT NULL DEFAULT 'Active'
);

INSERT INTO suppliers (name, contact_person, email, phone, category, status)
SELECT 'Apex Industrial Supplies', 'Rahul Sharma', 'sales@apex.example', '9000000001', 'Industrial', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM suppliers WHERE name='Apex Industrial Supplies');

INSERT INTO purchase_orders (order_number, supplier, order_date, amount, status, item_count)
SELECT 'PO-2026-0142', 'Apex Industrial Supplies', '2026-11-22', 84500, 'Pending', 12
WHERE NOT EXISTS (SELECT 1 FROM purchase_orders WHERE order_number='PO-2026-0142');

INSERT INTO requisitions (req_number, title, requester, amount, status, requested_date)
SELECT 'REQ-2026-0088', 'Laptop replacement batch', 'IT Department', 245000, 'Pending', '2026-11-22'
WHERE NOT EXISTS (SELECT 1 FROM requisitions WHERE req_number='REQ-2026-0088');

INSERT INTO users (name, email, role, status)
SELECT 'Admin User', 'admin@procura.example', 'ADMIN', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email='admin@procura.example');
