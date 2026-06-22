export interface Milestone {
    id: number;
    project_id: number;
    title: string;
    due_date: Date;
    story_points: number;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'DONE';
    created_at?: Date;
    updated_at?: Date;
}

export interface Project {
    id: number;
    name: string;
    description: string;
    start_date: Date;
    end_date: Date;
    status: 'PLANNED' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
    manager_id: number;
    total_story_points: number;
    health_status: string;
    created_at?: Date;
    updated_at?: Date;
    manager_name?: string;
    completed_story_points?: number; // Aggregated from milestones
}
