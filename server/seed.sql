-- Seed Data for Testing Phase 4 (Employees & Skills)
-- Note: Passwords are all 'Password123!' hashed with bcrypt.

-- 1. Insert Mock Users
INSERT INTO users (full_name, email, username, password_hash, role, force_password_change) VALUES 
('Alice Smith', 'alice@prm.com', 'alice_emp', '$2b$10$CLn2WevMO0bEYSRXUm/.auYU6pkrR/EodkfvVcdLmzegKmISqXlpW', 'Employee', 0),
('Bob Jones', 'bob@prm.com', 'bob_mgr', '$2b$10$CLn2WevMO0bEYSRXUm/.auYU6pkrR/EodkfvVcdLmzegKmISqXlpW', 'Manager', 0),
('Charlie Brown', 'charlie@prm.com', 'charlie_qa', '$2b$10$CLn2WevMO0bEYSRXUm/.auYU6pkrR/EodkfvVcdLmzegKmISqXlpW', 'Employee', 0);

-- Get the inserted user IDs to map to Employees (assuming IDs 2, 3, 4 since Admin is 1)
-- 2. Insert Mock Employees
INSERT INTO employees (user_id, department, manager_id) VALUES 
(2, 'Engineering', NULL), -- Alice
(3, 'Management', NULL),  -- Bob
(4, 'Quality Assurance', NULL); -- Charlie

-- Assign Bob as manager for Alice and Charlie
-- Assuming Employee IDs are 101, 102, 103
UPDATE employees SET manager_id = 102 WHERE user_id IN (2, 4);

-- 3. Insert Master Skills
INSERT INTO skills (name, category) VALUES 
('TypeScript', 'Frontend'),
('Node.js', 'Backend'),
('SQL Server', 'Backend'),
('React', 'Frontend'),
('AWS', 'DevOps'),
('Cypress', 'QA');

-- 4. Map Skills to Employees (employee_skills)
-- Alice (Employee 101) knows TS, Node, and React
INSERT INTO employee_skills (employee_id, skill_id, proficiency) VALUES 
(101, 1, 'Advanced'),
(101, 2, 'Intermediate'),
(101, 4, 'Advanced');

-- Bob (Employee 102) knows AWS
INSERT INTO employee_skills (employee_id, skill_id, proficiency) VALUES 
(102, 5, 'Intermediate');

-- Charlie (Employee 103) knows Cypress and TS
INSERT INTO employee_skills (employee_id, skill_id, proficiency) VALUES 
(103, 6, 'Advanced'),
(103, 1, 'Beginner');

PRINT 'Seed data inserted successfully!';
