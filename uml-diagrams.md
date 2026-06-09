# PRM Tool - UML Diagrams

This document contains architectural diagrams using Mermaid.js.

## 1. Use Case Diagram
This diagram maps the three primary actors (Admin, Manager, Employee) to the core system functionalities.

```mermaid
usecaseDiagram
    actor Admin
    actor Manager
    actor Employee

    package "PRM Tool" {
        usecase "Login & Change Password" as UC1
        usecase "Manage Users & Skills" as UC2
        usecase "Manage Projects & Milestones" as UC3
        usecase "View All Allocations" as UC4
        
        usecase "View Resource Dashboard" as UC5
        usecase "Allocate Resources (Manual/AI)" as UC6
        usecase "View Project Health & Risks" as UC7
        usecase "View Team Timesheets" as UC8
        
        usecase "Submit Weekly Timesheet" as UC9
        usecase "View Own Allocations" as UC10
        usecase "Tag Work Activities" as UC11
    }

    Admin --> UC1
    Manager --> UC1
    Employee --> UC1

    Admin --> UC2
    Admin --> UC3
    Admin --> UC4

    Manager --> UC5
    Manager --> UC6
    Manager --> UC7
    Manager --> UC8

    Employee --> UC9
    Employee --> UC10
    Employee --> UC11
```

## 2. Class Diagram
This diagram represents the Domain Entities and their relationships. It maps directly to the Database schema.

```mermaid
classDiagram
    class User {
        +int id
        +string username
        +string email
        +string password_hash
        +Role role
        +boolean force_password_change
        +boolean is_active
        +login()
        +changePassword()
    }

    class Employee {
        +int id
        +int user_id
        +string full_name
        +string department
        +int manager_id
        +Status status
    }

    class Skill {
        +int id
        +string name
        +Category category
    }

    class EmployeeSkill {
        +int employee_id
        +int skill_id
        +Proficiency proficiency
    }

    class Project {
        +int id
        +string name
        +int manager_id
        +date start_date
        +date end_date
        +Status status
        +int total_story_points
        +HealthStatus health_status
    }

    class Milestone {
        +int id
        +int project_id
        +string title
        +date due_date
        +int story_points
        +Status status
    }

    class Allocation {
        +int id
        +int employee_id
        +int project_id
        +int utilisation_percentage
        +date from_date
        +date to_date
    }

    class Timesheet {
        +int id
        +int employee_id
        +date week_start_date
        +int total_hours
        +Status status
    }

    class TimesheetEntry {
        +int id
        +int timesheet_id
        +int project_id
        +int hours
        +string activity_tags
    }

    User "1" -- "1" Employee : has profile
    Employee "1" -- "*" Employee : manages (manager_id)
    Employee "1" -- "*" EmployeeSkill : possesses
    Skill "1" -- "*" EmployeeSkill : belongs to
    
    Employee "1" -- "*" Project : manages (manager_id)
    Project "1" -- "*" Milestone : contains
    
    Project "1" -- "*" Allocation : has
    Employee "1" -- "*" Allocation : assigned to
    
    Employee "1" -- "*" Timesheet : submits
    Timesheet "1" -- "*" TimesheetEntry : logs hours for
```

## 3. Sequence Diagram: AI-Assisted Resource Allocation
This sequence diagram shows the flow of a Manager requesting an AI skill match and subsequently allocating an employee.

```mermaid
sequenceDiagram
    actor Manager
    participant CLI as Client (CLI)
    participant API as Express Router
    participant AS as AllocationService
    participant LLM as LLMService
    participant DB as PostgreSQL Database
    participant Gemini as Gemini API (External)

    Manager->>CLI: Request AI Skill Match (Project + English Requirement)
    CLI->>API: POST /api/ai/skill-match { projectId, text }
    API->>LLM: fetchSkillMatch(projectId, text)
    LLM->>DB: Query Employees (skills, allocations, recent tags)
    DB-->>LLM: Return aggregated employee data
    LLM->>LLM: Filter out employees with 0% free capacity
    LLM->>Gemini: POST Prompt (Requirement + Employee Data)
    Gemini-->>LLM: Return JSON ranked list & reasons
    LLM-->>API: Return Top Candidates
    API-->>CLI: Display Ranked Candidates
    CLI-->>Manager: Shows Suggestions (Names & Reasons)
    
    Manager->>CLI: Selects Employee & Enters Utilization %
    CLI->>API: POST /api/allocations
    API->>AS: createAllocation(employeeId, projectId, %)
    AS->>DB: Query existing overlapping allocations
    DB-->>AS: Return overlapping %s
    AS->>AS: Calculate total utilisation
    alt Total > 100%
        AS-->>API: Throw Validation Error (> 100%)
        API-->>CLI: 400 Bad Request
        CLI-->>Manager: Display Error Message
    else Total <= 100%
        AS->>DB: INSERT into Allocations
        DB-->>AS: Success
        AS-->>API: Return Allocation DTO
        API-->>CLI: 201 Created
        CLI-->>Manager: Display Success Confirmation
    end
```

## 4. Sequence Diagram: Submit Timesheet
This sequence diagrams shows the flow of an Employee submitting their weekly timesheet.

```mermaid
sequenceDiagram
    actor Employee
    participant CLI as Client (CLI)
    participant API as Express Router
    participant TS as TimesheetService
    participant DB as PostgreSQL Database

    Employee->>CLI: Select "Submit Timesheet"
    CLI->>CLI: Prompt for Week Start Date
    CLI->>API: GET /api/allocations/me?week={date}
    API->>DB: Query active allocations for week
    DB-->>API: Return Allocations
    API-->>CLI: Return Allocations
    
    loop For each Active Allocation
        CLI->>Employee: Prompt for hours & activity tags
        Employee-->>CLI: Enter hours, select tags
    end
    
    CLI->>CLI: Validate total hours <= 40
    CLI->>API: POST /api/timesheets { data }
    API->>TS: submitTimesheet()
    TS->>DB: Query if Timesheet already exists for week
    DB-->>TS: Return null (does not exist)
    
    TS->>DB: BEGIN TRANSACTION
    TS->>DB: INSERT into Timesheets
    TS->>DB: INSERT into TimesheetEntries
    TS->>DB: COMMIT TRANSACTION
    
    TS-->>API: Success
    API-->>CLI: 201 Created
    CLI-->>Employee: Display Success Confirmation
```
