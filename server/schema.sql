-- PRM Tool - MSSQL Database Schema
-- Phase 1: Project Initialization
-- Database: PRM_Tool

-- Phase 2: Authentication API
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) UNIQUE NOT NULL,
    username NVARCHAR(50) UNIQUE NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(50) CHECK (role IN ('Admin', 'Manager', 'Employee')) NOT NULL,
    status NVARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    force_password_change BIT DEFAULT 1,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

-- Insert a default Admin user (Password is 'Admin@123' hashed with bcrypt)
INSERT INTO users (full_name, email, username, password_hash, role, force_password_change) 
VALUES ('System Admin', 'admin@prm.com', 'admin', '$2b$10$CLn2WevMO0bEYSRXUm/.auYU6pkrR/EodkfvVcdLmzegKmISqXlpW', 'Admin', 1);

-- Phase 4: Employee & User API
CREATE TABLE employees (
    id INT IDENTITY(101,1) PRIMARY KEY, -- Starting from 101 to match BRD examples
    user_id INT UNIQUE NOT NULL FOREIGN KEY REFERENCES users(id),
    department NVARCHAR(100),
    manager_id INT FOREIGN KEY REFERENCES employees(id),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE skills (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) UNIQUE NOT NULL,
    category NVARCHAR(50) CHECK (category IN ('Backend', 'Frontend', 'DevOps', 'QA', 'Other')) NOT NULL
);

CREATE TABLE employee_skills (
    employee_id INT FOREIGN KEY REFERENCES employees(id),
    skill_id INT FOREIGN KEY REFERENCES skills(id),
    proficiency NVARCHAR(50) CHECK (proficiency IN ('Beginner', 'Intermediate', 'Advanced')) NOT NULL,
    PRIMARY KEY (employee_id, skill_id)
);

-- Phase 5: Project API
CREATE TABLE projects (
    id INT IDENTITY(201,1) PRIMARY KEY, -- Starting from 201 to match BRD
    name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status NVARCHAR(50) CHECK (status IN ('PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED')) DEFAULT 'PLANNED',
    manager_id INT FOREIGN KEY REFERENCES employees(id),
    total_story_points INT DEFAULT 0,
    health_status NVARCHAR(50) DEFAULT 'ON_TRACK',
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    CHECK (start_date <= end_date)
);

CREATE TABLE milestones (
    id INT IDENTITY(1,1) PRIMARY KEY,
    project_id INT NOT NULL FOREIGN KEY REFERENCES projects(id),
    title NVARCHAR(255) NOT NULL,
    due_date DATE NOT NULL,
    story_points INT NOT NULL DEFAULT 0,
    status NVARCHAR(50) CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'DONE')) DEFAULT 'NOT_STARTED',
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);
