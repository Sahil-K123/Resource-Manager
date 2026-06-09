# Database Schema Design Details

This document explains the rationale and detailed constraints behind the database schema design for the PRM Tool. The schema is designed for a relational SQL database (like PostgreSQL) focusing on data integrity, normalization, and efficient querying.

## 1. Normalization & Core Entities

The database follows the **Third Normal Form (3NF)** to ensure no data redundancy and no update anomalies.

### Separation of Users and Employees
- **Why?** Not everyone who can log into the system is an allocatable resource (e.g., system admins), and the authentication logic (passwords, tokens, active flags) changes at a different frequency than HR data (departments, status).
- **Design:** The `users` table holds authentication data. The `employees` table holds business data. They are linked by a `user_id` Foreign Key.

### Separation of Skills and Employee Skills
- **Why?** Many employees share the same skills. Storing skills as text arrays in the employee table leads to typos and impossible reporting. 
- **Design:** A master `skills` table serves as a dictionary. The `employee_skills` junction table links an employee to a skill and includes the `proficiency` attribute (e.g., Beginner, Intermediate). This supports exact AI matching.

## 2. Relationships & Referential Integrity

Foreign Keys (FK) are strictly used to enforce relationships and ensure cascading rules (or protections) are in place.

- **Self-Referential Employee Table:** To support team hierarchy, the `employees` table has a `manager_id` column that points back to `employees.id`.
- **Project Ownership:** The `projects` table has a `manager_id` linking to the `employees` table, defining who owns the project.
- **Cascading Deletes:** 
  - Deleting a `Timesheet` will `CASCADE DELETE` its `TimesheetEntries`.
  - We will **prevent** deleting Employees, Users, or Projects. Instead, we use "Soft Deletes" via `status` enums or `is_active` booleans to preserve historical timesheets and allocation data.

## 3. Data Integrity & Constraints

### The 100% Allocation Constraint
The most critical business rule is that an employee cannot be allocated over 100% at any given date. 
- **Database Level:** We cannot easily enforce complex date-overlap math in a standard SQL `CHECK` constraint.
- **Application Level:** When a new allocation is inserted via the Repository, the application executes a `SELECT SUM(utilisation_percentage)` for the target employee where the `from_date` and `to_date` overlap with the requested dates. If the sum exceeds 100, the API aborts the transaction.

### Timesheet Limits
- **Constraint:** A single timesheet entry cannot exceed the maximum configured system hours.
- **Design:** The `system_settings` table stores the `max_weekly_hours` (default 40). When a timesheet is submitted, the backend fetches this setting and validates the payload before inserting rows into `timesheets` and `timesheet_entries`.
- **Uniqueness:** A `UNIQUE` constraint is placed on `(employee_id, week_start_date)` in the `timesheets` table to prevent duplicate timesheet submissions for the same week.

## 4. Enums vs. Reference Tables

For fields with a small, strictly bounded set of possible values, we use SQL `ENUM` types (or `VARCHAR` with `CHECK` constraints if the dialect doesn't support enums):
- `User Role`: `ADMIN`, `MANAGER`, `EMPLOYEE`.
- `Project Status`: `PLANNED`, `ACTIVE`, `ON_HOLD`, `COMPLETED`.
- `Milestone Status`: `NOT_STARTED`, `IN_PROGRESS`, `DONE`.
- `Employee Status`: `ALLOCATED`, `BENCH`, `INACTIVE`.

*Reasoning:* These values drive application logic (e.g., a Manager cannot allocate a person to a `COMPLETED` project). If they were dynamic lookup tables, the backend logic would be brittle.

## 5. Capturing AI Inputs (Activity Tags)

The AI Skill Matcher relies heavily on recent activity.
- **Design:** The `timesheet_entries` table contains an `activity_tags` column. We will store this as a `JSON` array (supported natively by Postgres/MySQL) or a comma-separated string. 
- **Reasoning:** Since users select tags during timesheet submission, we can easily extract these tags over the last X weeks to feed the LLM prompt exactly what the employee has been doing recently.

## 6. Indexing Strategy

To ensure queries remain fast as the database grows, specific indexes will be created:
1. `idx_alloc_employee_dates`: Index on `allocations (employee_id, from_date, to_date)`. This speeds up the overlap validation query which runs constantly.
2. `idx_timesheet_employee_week`: Index on `timesheets (employee_id, week_start_date)`.
3. `idx_project_manager`: Index on `projects (manager_id)` since Managers filter by their owned projects heavily.

## 7. The Scheduler and Project Health

The `projects` table has a `health_status` column. 
- **How it updates:** This column is not manually set by a user. Instead, a background Cron job runs, queries the `milestones` table (checking for overdue dates) and `timesheets` (checking for unexpectedly low logged hours against allocations). The job then executes an `UPDATE` on the `projects` table to reflect the computed health status.
