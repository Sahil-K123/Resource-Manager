export enum Role {
    ADMIN = 'Admin',
    MANAGER = 'Manager',
    EMPLOYEE = 'Employee',
    RESOURCE = 'Resource'
}

export enum TimesheetStatus {
    SUBMITTED = 'Submitted',
    MISSED = 'Missed',
    APPROVED = 'Approved' // if applicable
}

export enum EmployeeStatus {
    ACTIVE = 'Active',
    INACTIVE = 'Inactive',
    BENCH = 'Bench',
    ALLOCATED = 'Allocated'
}

export enum ProjectStatus {
    PLANNED = 'PLANNED',
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED'
}

export enum ProjectHealth {
    AT_RISK = 'AT_RISK',
    ON_TRACK = 'ON_TRACK'
}

export enum MilestoneStatus {
    NOT_STARTED = 'NOT_STARTED',
    IN_PROGRESS = 'IN_PROGRESS',
    DONE = 'DONE'
}
