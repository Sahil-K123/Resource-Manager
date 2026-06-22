import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { SkillRepository } from '../repositories/SkillRepository';
import { TimesheetRepository } from '../repositories/TimesheetRepository';
import { Employee } from '../models/Employee';
import { EmployeeSkill } from '../models/Skill';
import { IEmployeeService } from "../interfaces/IEmployeeService";
import { IEmployeeRepository } from "../interfaces/IEmployeeRepository";
import { ISkillRepository } from "../interfaces/ISkillRepository";
import { ITimesheetRepository } from "../interfaces/ITimesheetRepository";

export class EmployeeService implements IEmployeeService {
    private employeeRepository: IEmployeeRepository;
    private skillRepository: ISkillRepository;
    private timesheetRepository: ITimesheetRepository;

    constructor(
        employeeRepository: IEmployeeRepository,
        skillRepository: ISkillRepository,
        timesheetRepository: ITimesheetRepository
    ) {
        this.employeeRepository = employeeRepository;
        this.skillRepository = skillRepository;
        this.timesheetRepository = timesheetRepository;
    }

    async getAllEmployees(): Promise<Employee[]> {
        return await this.employeeRepository.findAll();
    }

    async getEmployeeById(id: number): Promise<Employee | null> {
        return await this.employeeRepository.findById(id);
    }

    async getEmployeeByUserId(userId: number): Promise<Employee | null> {
        return await this.employeeRepository.findByUserId(userId);
    }

    async getTeamByManagerId(managerId: number): Promise<Employee[]> {
        const team = await this.employeeRepository.findByManagerId(managerId);
        for (const emp of team) {
            emp.skills = await this.skillRepository.findEmployeeSkills(emp.id);
        }
        return team;
    }

    async updateDepartment(id: number, department: string): Promise<void> {
        const employee = await this.employeeRepository.findById(id);
        if (!employee) throw new Error('Employee not found');
        await this.employeeRepository.update(id, department, undefined);
    }

    async assignManager(employeeId: number, managerId: number): Promise<void> {
        if (employeeId === managerId) throw new Error('Employee cannot be their own manager');

        const employee = await this.employeeRepository.findById(employeeId);
        if (!employee) throw new Error('Employee not found');

        const manager = await this.employeeRepository.findById(managerId);
        if (!manager) throw new Error('Manager not found');

        await this.employeeRepository.update(employeeId, undefined, managerId);
    }

    async getEmployeeSkills(employeeId: number): Promise<EmployeeSkill[]> {
        return await this.skillRepository.findEmployeeSkills(employeeId);
    }

    async addSkillToEmployee(employeeId: number, skillName: string, category: string, proficiency: string): Promise<void> {
        const employee = await this.employeeRepository.findById(employeeId);
        if (!employee) throw new Error('Employee not found');
        let skill = await this.skillRepository.findByName(skillName);
        let skillId: number;
        if (!skill) {
            skillId = await this.skillRepository.create(skillName, category);
        } else {
            skillId = skill.id;
        }
        const existingSkills = await this.skillRepository.findEmployeeSkills(employeeId);
        if (existingSkills.some(es => es.skill_id === skillId)) {
            throw new Error('Employee already has this skill');
        }

        await this.skillRepository.addEmployeeSkill(employeeId, skillId, proficiency);
    }

    async updateEmployeeSkillProficiency(employeeId: number, skillId: number, proficiency: string): Promise<void> {
        await this.skillRepository.updateEmployeeSkill(employeeId, skillId, proficiency);
    }

    async removeSkillFromEmployee(employeeId: number, skillId: number): Promise<void> {
        await this.skillRepository.removeEmployeeSkill(employeeId, skillId);
    }

    async getEmployeeRecentActivityTags(employeeId: number): Promise<string[]> {
        return await this.timesheetRepository.findRecentActivityTags(employeeId);
    }
    
    async syncEmployeeStatuses(): Promise<void> {
        try {
            console.log('Syncing employee statuses...');
            const count = await this.employeeRepository.updateAutomatedStatuses();
            console.log(`Successfully synced employee statuses. Allocated count updated: ${count}`);
        } catch (error) {
            console.error('Error syncing employee statuses:', error);
            throw error;
        }
    }

    async freezeEmployeeTimesheet(id: number): Promise<void> {
        await this.employeeRepository.updateTimesheetFreezeStatus(id, true);
    }

    async restoreEmployeeTimesheet(id: number): Promise<void> {
        await this.employeeRepository.updateTimesheetFreezeStatus(id, false);
    }
}
