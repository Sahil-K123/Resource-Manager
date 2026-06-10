import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { SkillRepository } from '../repositories/SkillRepository';
import { Employee } from '../models/Employee';
import { EmployeeSkill } from '../models/Skill';

export class EmployeeService {
    private employeeRepository: EmployeeRepository;
    private skillRepository: SkillRepository;

    constructor() {
        this.employeeRepository = new EmployeeRepository();
        this.skillRepository = new SkillRepository();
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
        // Map skills to each team member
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

        // Check if skill exists globally, if not create it
        let skill = await this.skillRepository.findByName(skillName);
        let skillId: number;
        if (!skill) {
            skillId = await this.skillRepository.create(skillName, category);
        } else {
            skillId = skill.id;
        }

        // Check if employee already has this skill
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
}
