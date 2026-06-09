-- PRM Tool - MSSQL Database Schema
-- Phase 1: Project Initialization
-- Database: PRM_Tool

-- Phase 2: Authentication API
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) UNIQUE NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(50) CHECK (role IN ('Admin', 'Manager', 'Employee')) NOT NULL,
    status NVARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

-- Insert a default Admin user (Password is 'Admin@123' hashed with bcrypt)
INSERT INTO users (email, password_hash, role) 
VALUES ('admin@prm.com', '$2b$10$CLn2WevMO0bEYSRXUm/.auYU6pkrR/EodkfvVcdLmzegKmISqXlpW', 'Admin');
