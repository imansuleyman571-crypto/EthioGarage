-- ==========================================================
-- Vehicle Maintenance & Service Booking Management System
-- MySQL Database Schema & Seed Data
-- ==========================================================

CREATE DATABASE IF NOT EXISTS vehicle_maintenance_db;
USE vehicle_maintenance_db;

-- 1. Users Table (Vehicle Owners, Mechanics, Administrators)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  role ENUM('owner', 'mechanic', 'admin') NOT NULL DEFAULT 'owner',
  specialization VARCHAR(120) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Service Catalog Table
CREATE TABLE IF NOT EXISTS service_catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  estimated_hours DECIMAL(4, 1) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Vehicles Table
CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  make VARCHAR(80) NOT NULL,
  model VARCHAR(80) NOT NULL,
  year INT NOT NULL,
  license_plate VARCHAR(40) NOT NULL UNIQUE,
  vin VARCHAR(64) DEFAULT NULL,
  mileage INT NOT NULL DEFAULT 0,
  fuel_type ENUM('Petrol', 'Diesel', 'Hybrid', 'Electric') NOT NULL DEFAULT 'Petrol',
  color VARCHAR(40) DEFAULT 'Silver',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vehicles_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  service_id INT NOT NULL,
  mechanic_id INT DEFAULT NULL,
  preferred_date DATE NOT NULL,
  preferred_time VARCHAR(20) NOT NULL,
  status ENUM('Pending', 'Approved', 'In Progress', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  notes TEXT,
  total_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_service FOREIGN KEY (service_id) REFERENCES service_catalog(id) ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_mechanic FOREIGN KEY (mechanic_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 5. Repairs Table (Live Repair Tracking)
CREATE TABLE IF NOT EXISTS repairs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,
  mechanic_id INT DEFAULT NULL,
  stage ENUM('Pending', 'Diagnosing', 'In Progress', 'Quality Check', 'Completed') NOT NULL DEFAULT 'Pending',
  diagnosis_notes TEXT,
  parts_used TEXT,
  labor_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  parts_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_repairs_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_repairs_mechanic FOREIGN KEY (mechanic_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Service History Table
CREATE TABLE IF NOT EXISTS service_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  booking_id INT DEFAULT NULL,
  service_name VARCHAR(150) NOT NULL,
  mechanic_name VARCHAR(120) DEFAULT 'Workshop Team',
  mileage_at_service INT NOT NULL DEFAULT 0,
  service_date DATE NOT NULL,
  summary TEXT,
  total_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- 7. Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  owner_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('Card', 'Cash', 'Bank Transfer', 'Mobile Money') NOT NULL DEFAULT 'Card',
  payment_status ENUM('Unpaid', 'Paid', 'Refunded') NOT NULL DEFAULT 'Unpaid',
  transaction_ref VARCHAR(100) DEFAULT NULL,
  paid_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. Maintenance Reminders Table
CREATE TABLE IF NOT EXISTS maintenance_reminders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  owner_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  due_date DATE NOT NULL,
  due_mileage INT DEFAULT NULL,
  status ENUM('Upcoming', 'Due Soon', 'Overdue', 'Completed') NOT NULL DEFAULT 'Upcoming',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reminders_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  CONSTRAINT fk_reminders_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================================================
-- Seed Data (Demo password for all seeded users: Password123!)
-- ==========================================================
INSERT INTO users (id, full_name, email, password_hash, phone, role, specialization) VALUES
(1, 'System Administrator', 'admin@autocare.com', '$2a$10$.0mwTVwctYvf07L2GjrO8e87XG6a22WoDPwKWEp2g5JEcdFR/6ADO', '+1-555-0100', 'admin', 'Operations & Fleet'),
(2, 'Marcus Vance', 'mechanic@autocare.com', '$2a$10$.0mwTVwctYvf07L2GjrO8e87XG6a22WoDPwKWEp2g5JEcdFR/6ADO', '+1-555-0102', 'mechanic', 'Engine & Diagnostics'),
(3, 'Elena Rostova', 'elena.mech@autocare.com', '$2a$10$.0mwTVwctYvf07L2GjrO8e87XG6a22WoDPwKWEp2g5JEcdFR/6ADO', '+1-555-0103', 'mechanic', 'Brakes & Suspension'),
(4, 'Daniel Brooks', 'owner@autocare.com', '$2a$10$.0mwTVwctYvf07L2GjrO8e87XG6a22WoDPwKWEp2g5JEcdFR/6ADO', '+1-555-0104', 'owner', NULL)
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO service_catalog (id, name, description, base_price, estimated_hours) VALUES
(1, 'Full Synthetic Oil Change', 'Complete oil and filter replacement with multi-point fluid top-up.', 85.00, 1.0),
(2, 'Brake Pad & Rotor Inspection', 'Front and rear brake pad replacement, rotor resurfacing, and fluid check.', 220.00, 2.5),
(3, 'Engine Diagnostics & Tune-Up', 'OBD-II computer scan, spark plug inspection, and fuel system check.', 150.00, 2.0),
(4, 'Tire Rotation & Wheel Alignment', 'Four-wheel alignment, balancing, and tread depth inspection.', 110.00, 1.5),
(5, 'Battery & Electrical Check', 'Battery load test, alternator output check, and terminal cleaning.', 65.00, 1.0),
(6, 'AC System Service', 'Refrigerant recharge, compressor check, and cabin air filter replacement.', 140.00, 1.5)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO vehicles (id, owner_id, make, model, year, license_plate, vin, mileage, fuel_type, color) VALUES
(1, 4, 'Toyota', 'Camry', 2021, 'ABC-4821', '4T1B11HKXMU123456', 42500, 'Hybrid', 'Pearl White'),
(2, 4, 'Ford', 'Ranger', 2020, 'TRK-9012', '1FTER4FH0LLA65432', 68200, 'Diesel', 'Magnetic Gray')
ON DUPLICATE KEY UPDATE license_plate = VALUES(license_plate);

INSERT INTO bookings (id, owner_id, vehicle_id, service_id, mechanic_id, preferred_date, preferred_time, status, notes, total_cost) VALUES
(1, 4, 1, 1, 2, '2026-12-28', '09:30', 'In Progress', 'Routine 42k mile oil service.', 85.00),
(2, 4, 2, 2, 3, '2026-12-20', '14:00', 'Completed', 'Squeaking noise when braking.', 245.00),
(3, 4, 1, 4, NULL, '2027-01-05', '11:00', 'Pending', 'Steering pulls slightly to the right.', 110.00)
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO repairs (id, booking_id, mechanic_id, stage, diagnosis_notes, parts_used, labor_cost, parts_cost) VALUES
(1, 1, 2, 'In Progress', 'Draining old oil and inspecting air filter.', '0W-20 Synthetic Oil (5L), OEM Filter', 35.00, 50.00),
(2, 2, 3, 'Completed', 'Front brake pads worn to 2mm. Replaced pads and cleaned calipers.', 'Ceramic Front Brake Pads, Brake Cleaner', 95.00, 150.00),
(3, 3, NULL, 'Pending', 'Awaiting mechanic assignment.', NULL, 0.00, 0.00)
ON DUPLICATE KEY UPDATE stage = VALUES(stage);

INSERT INTO service_history (id, vehicle_id, booking_id, service_name, mechanic_name, mileage_at_service, service_date, summary, total_cost) VALUES
(1, 2, 2, 'Brake Pad & Rotor Inspection', 'Elena Rostova', 68200, '2026-12-20', 'Replaced front ceramic brake pads and tested stopping performance.', 245.00)
ON DUPLICATE KEY UPDATE service_name = VALUES(service_name);

INSERT INTO payments (id, booking_id, owner_id, amount, payment_method, payment_status, transaction_ref, paid_at) VALUES
(1, 2, 4, 245.00, 'Card', 'Paid', 'TXN-20261220-8841', '2026-12-20 16:30:00'),
(2, 1, 4, 85.00, 'Card', 'Unpaid', NULL, NULL)
ON DUPLICATE KEY UPDATE payment_status = VALUES(payment_status);

INSERT INTO maintenance_reminders (id, vehicle_id, owner_id, title, due_date, due_mileage, status, notes) VALUES
(1, 1, 4, '45,000 Mile Tire Rotation', '2027-01-15', 45000, 'Upcoming', 'Rotate tires and check alignment.'),
(2, 2, 4, 'Diesel Fuel Filter Replacement', '2026-12-30', 70000, 'Due Soon', 'Recommended every 15,000 miles.')
ON DUPLICATE KEY UPDATE status = VALUES(status);
