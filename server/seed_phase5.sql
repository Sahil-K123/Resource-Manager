-- Seed Data for Phase 5 (Projects & Milestones)
-- Assumes you already ran seed.sql to create users and employees (specifically manager_id 101/102/103)

INSERT INTO projects (name, description, start_date, end_date, status, manager_id, total_story_points) 
VALUES 
('Alpha Portal Rewrite', 'Rewriting the legacy portal in modern stack', '2026-01-01', '2026-06-30', 'ACTIVE', 102, 120),
('Beta CRM Migration', 'Migrating CRM to new cloud provider', '2026-04-15', '2026-08-15', 'ACTIVE', 102, 80),
('Gamma Data Pipeline', 'Building new analytical pipelines', '2026-09-01', '2026-12-31', 'PLANNED', 101, 100);

-- Insert milestones for Alpha Portal
-- ID 201 should be Alpha Portal
INSERT INTO milestones (project_id, title, due_date, story_points, status)
VALUES 
(201, 'Design Complete', '2026-02-15', 20, 'DONE'),
(201, 'Backend API', '2026-04-15', 40, 'IN_PROGRESS'),
(201, 'Frontend Integration', '2026-05-30', 30, 'NOT_STARTED');

-- Insert milestones for Beta CRM
-- ID 202 should be Beta CRM
INSERT INTO milestones (project_id, title, due_date, story_points, status)
VALUES 
(202, 'Cloud Provider Setup', '2026-05-01', 15, 'DONE'),
(202, 'Data Migration', '2026-07-01', 40, 'NOT_STARTED');

PRINT 'Phase 5 Seed data inserted successfully!';
