import { EmployeeRepository } from "../repositories/EmployeeRepository";
import { SkillRepository } from "../repositories/SkillRepository";
import { TimesheetRepository } from "../repositories/TimesheetRepository";
import { Employee } from "../models/Employee";
import { EmployeeSkill } from "../models/Skill";

export interface IEmployeeService {
    getAllEmployees(): Promise<Employee[]>;
    getEmployeeById(id: number): Promise<Employee | null>;
    getEmployeeByUserId(userId: number): Promise<Employee | null>;
    getTeamByManagerId(managerId: number): Promise<Employee[]>;
    updateDepartment(id: number, department: string): Promise<void>;
    assignManager(employeeId: number, managerId: number): Promise<void>;
    getEmployeeSkills(employeeId: number): Promise<EmployeeSkill[]>;
    addSkillToEmployee(employeeId: number, skillName: string, category: string, proficiency: string): Promise<void>;
    updateEmployeeSkillProficiency(employeeId: number, skillId: number, proficiency: string): Promise<void>;
    removeSkillFromEmployee(employeeId: number, skillId: number): Promise<void>;
    getEmployeeRecentActivityTags(employeeId: number): Promise<string[]>;
    syncEmployeeStatuses(): Promise<void>;
    freezeEmployeeTimesheet(id: number): Promise<void>;
    restoreEmployeeTimesheet(id: number): Promise<void>;
}
