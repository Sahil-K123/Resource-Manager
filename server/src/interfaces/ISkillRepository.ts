import { Skill, EmployeeSkill } from "../models/Skill";
import { poolPromise } from "../core/database";

export interface ISkillRepository {
    findAll(): Promise<Skill[]>;
    findByName(name: string): Promise<Skill | null>;
    create(name: string, category: string): Promise<number>;
    findEmployeeSkills(employeeId: number): Promise<EmployeeSkill[]>;
    addEmployeeSkill(employeeId: number, skillId: number, proficiency: string): Promise<void>;
    updateEmployeeSkill(employeeId: number, skillId: number, proficiency: string): Promise<void>;
    removeEmployeeSkill(employeeId: number, skillId: number): Promise<void>;
}
