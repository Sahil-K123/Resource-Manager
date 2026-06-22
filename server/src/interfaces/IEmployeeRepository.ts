import { Employee } from "../models/Employee";
import { sql, poolPromise } from "../core/database";
import { EmployeeStatus } from "../core/constants";

export interface IEmployeeRepository {
    findAll(): Promise<Employee[]>;
    findById(id: number): Promise<Employee | null>;
    findByUserId(userId: number): Promise<Employee | null>;
    findByManagerId(managerId: number): Promise<Employee[]>;
    create(userId: number): Promise<number>;
    update(id: number, department?: string, managerId?: number, status?: string): Promise<void>;
    updateStatus(id: number, status: string): Promise<void>;
    updateTimesheetFreezeStatus(id: number, frozen: boolean): Promise<void>;
    updateAutomatedStatuses(): Promise<number>;
}
