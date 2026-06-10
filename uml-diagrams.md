# PRM Tool - UML Diagrams

This document contains architectural diagrams using Mermaid.js.

## 1. System Architecture Diagram
This diagram shows the high-level architecture of the application, including the Frontend CLI, Backend Server, Database, and External AI Services.

```mermaid
graph TD
    A[CLI Client] -->|HTTP / JSON| B[Express Backend API]
    B -->|T-SQL| C[(MSSQL Database)]
    B -->|REST API| D[Google Gemini / Groq API]
    
    subgraph Client [Frontend (Node.js CLI)]
        UI[Inquirer.js Prompts]
        View[CLI-Table3 Views]
        Auth[JWT State Management]
    end
    
    subgraph Server [Backend (Node.js + Express)]
        Routes[API Routes]
        Controllers[Controllers]
        Services[Business Logic & BRD Rules]
        Repos[Data Access Layer]
    end
    
    A -.-> UI
    B -.-> Routes
    Routes --> Controllers --> Services --> Repos --> C
```

## 2. CLI Navigation Flowchart
This flowchart represents the overall user journey from the moment the CLI is launched, capturing role-based routing and all available screens defined in the BRD.

```mermaid
flowchart TD
    Start([Start CLI Application]) --> Login{Login Screen}
    Login -- Auth Failed --> Login
    Login -- Success --> CheckPW{Force Password Change?}
    CheckPW -- Yes --> ChangePW[Change Password Screen] --> CheckPW
    CheckPW -- No --> RouteRole{Check User Role}
    
    RouteRole -- Admin --> AdminMenu[Admin Panel]
    RouteRole -- Manager --> ManagerMenu[Manager Dashboard]
    RouteRole -- Employee --> EmployeeMenu[Employee Portal]
    
    %% Admin Flow
    AdminMenu --> A1[1. Manage Users]
    AdminMenu --> A2[2. Manage Employees]
    AdminMenu --> A3[3. Manage Projects]
    AdminMenu --> A4[4. View All Allocations]
    AdminMenu --> Logout
    
    %% Manager Flow
    ManagerMenu --> M1[1. Resource Dashboard]
    ManagerMenu --> M2[2. Allocate Resource]
    ManagerMenu --> M3[3. My Projects]
    ManagerMenu --> M4[4. Manage Milestones]
    ManagerMenu --> M5[5. AI Assistant]
    ManagerMenu --> Logout
    
    %% Employee Flow
    EmployeeMenu --> E1[1. My Dashboard]
    EmployeeMenu --> E2[2. My Projects]
    EmployeeMenu --> E3[3. Submit Timesheet]
    EmployeeMenu --> E4[4. View My Profile]
    EmployeeMenu --> Logout
    
    Logout([Logout]) --> Login
```

## 3. Use Case Diagram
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

## 4. Entity-Relationship (ER) Diagram
This ER diagram represents the SQL Database tables and their relational mapping.

```mermaid
erDiagram
    users ||--o| employees : "1:1 user profile"
    employees ||--o{ employees : "1:N manages"
    employees ||--o{ employee_skills : "1:N possesses"
    skills ||--o{ employee_skills : "1:N categorized as"
    
    employees ||--o{ projects : "1:N manages"
    projects ||--o{ milestones : "1:N contains"
    
    projects ||--o{ allocations : "1:N assigned to"
    employees ||--o{ allocations : "1:N allocated via"
    
    employees ||--o{ timesheets : "1:N submits"
    timesheets ||--o{ timesheet_entries : "1:N contains"
    projects ||--o{ timesheet_entries : "1:N logged against"

    users {
        int id PK
        string username UK
        string email UK
        string password_hash
        string role
        boolean force_password_change
        boolean is_active
    }

    employees {
        int id PK
        int user_id FK
        string full_name
        string department
        int manager_id FK
    }

    skills {
        int id PK
        string name UK
        string category
    }

    employee_skills {
        int employee_id PK,FK
        int skill_id PK,FK
        string proficiency
    }

    projects {
        int id PK
        string name
        string description
        int manager_id FK
        date start_date
        date end_date
        string status
        int total_story_points
    }

    milestones {
        int id PK
        int project_id FK
        string title
        date due_date
        int story_points
        string status
    }

    allocations {
        int id PK
        int employee_id FK
        int project_id FK
        int utilisation_percentage
        date from_date
        date to_date
    }

    timesheets {
        int id PK
        int employee_id FK
        date week_start_date
        string status
        int total_hours
    }

    timesheet_entries {
        int id PK
        int timesheet_id FK
        int project_id FK
        int hours
        string activity_tags
    }
```

## 5. Class Diagram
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

## 6. Sequence Diagram: AI-Assisted Resource Allocation
This sequence diagram shows the flow of a Manager requesting an AI skill match and subsequently allocating an employee.

```mermaid
sequenceDiagram
    actor Manager
    participant CLI as Client (CLI)
    participant API as Express Router
    participant AS as AllocationService
    participant LLM as LLMService
    participant DB as MSSQL Database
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

## 7. Sequence Diagram: Submit Timesheet
This sequence diagrams shows the flow of an Employee submitting their weekly timesheet.

```mermaid
sequenceDiagram
    actor Employee
    participant CLI as Client (CLI)
    participant API as Express Router
    participant TS as TimesheetService
    participant DB as MSSQL Database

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

## 8. End-to-End Application Lifecycle Sequence Diagram
This comprehensive sequence diagram illustrates the complete, end-to-end flow of the PRM Tool. It covers the entire lifecycle from Admin setup, to Manager allocation (via AI), to Employee timesheet logging.

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    actor Manager
    actor Employee
    participant CLI as Client (CLI)
    participant API as Backend API
    participant DB as MSSQL Database
    participant Gemini as Gemini AI (External)

    %% PHASE 1: ADMIN SETUP
    rect rgb(240, 248, 255)
    Note over Admin, DB: PHASE 1: System Initialization (Admin)
    Admin->>CLI: Login (Admin)
    CLI->>API: POST /api/auth/login
    API->>DB: Verify Credentials
    DB-->>API: Valid User
    API-->>CLI: Return JWT Token
    
    Admin->>CLI: Create User & Employee Profile
    CLI->>API: POST /api/users
    API->>DB: INSERT User & Employee
    DB-->>API: Success
    API-->>CLI: 201 Created

    Admin->>CLI: Create New Project
    CLI->>API: POST /api/projects
    API->>DB: INSERT Project
    DB-->>API: Success
    API-->>CLI: 201 Created
    end

    %% PHASE 2: MANAGER ALLOCATION
    rect rgb(255, 245, 238)
    Note over Manager, Gemini: PHASE 2: Resource Allocation (Manager)
    Manager->>CLI: Login (Manager)
    CLI->>API: POST /api/auth/login
    API-->>CLI: Return JWT Token
    
    Manager->>CLI: Request AI Skill Match (e.g., "Need Backend Dev")
    CLI->>API: POST /api/ai/skill-match
    API->>DB: Query Employees, Skills, Capacity
    DB-->>API: Employee Data
    API->>Gemini: Request best fit based on NLP Prompt
    Gemini-->>API: Return JSON ranked candidates
    API-->>CLI: Display Top Candidates
    
    Manager->>CLI: Allocate Employee to Project
    CLI->>API: POST /api/allocations
    API->>DB: Validate 100% Capacity Rule    
    DB-->>API: Capacity Valid
    API->>DB: INSERT Allocation
    DB-->>API: Success
    API-->>CLI: 201 Created
    end

    %% PHASE 3: EMPLOYEE TIMESHEET
    rect rgb(245, 255, 250)
    Note over Employee, DB: PHASE 3: Weekly Execution (Employee)
    Employee->>CLI: Login (Employee)
    CLI->>API: POST /api/auth/login
    API-->>CLI: Return JWT Token
    
    Employee->>CLI: Submit Weekly Timesheet
    CLI->>API: GET /api/allocations/me
    API->>DB: Query Active Allocations for Week
    DB-->>API: Return Assigned Projects
    API-->>CLI: Project List
    
    Employee->>CLI: Enter Hours for Projects
    CLI->>CLI: Client-Side Validate Hours <= 40
    CLI->>API: POST /api/timesheets
    API->>DB: BEGIN TRANSACTION
    API->>DB: INSERT Timesheet & Entries
    API->>DB: COMMIT TRANSACTION
    DB-->>API: Success
    API-->>CLI: 201 Created
    end
```
