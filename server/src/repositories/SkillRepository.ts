import { Skill, EmployeeSkill } from '../models/Skill';
import { poolPromise } from '../core/database';
import { ISkillRepository } from "../interfaces/ISkillRepository";

export class SkillRepository implements ISkillRepository {
    async findAll(): Promise<Skill[]> {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM skills');
        return result.recordset;
    }

    async findByName(name: string): Promise<Skill | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Name', name)
            .query('SELECT * FROM skills WHERE name = @Name');
        return result.recordset.length ? result.recordset[0] : null;
    }

    async create(name: string, category: string): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Name', name)
            .input('Category', category)
            .query(`
                INSERT INTO skills (name, category) 
                OUTPUT INSERTED.id 
                VALUES (@Name, @Category)
            `);
        return result.recordset[0].id;
    }

    async findEmployeeSkills(employeeId: number): Promise<EmployeeSkill[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('EmployeeId', employeeId)
            .query(`
                SELECT es.profile_id as employee_id, es.skill_id, es.proficiency, s.name as skill_name, s.category as skill_category
                FROM employee_skills_new es
                INNER JOIN skills s ON es.skill_id = s.id
                WHERE es.profile_id = @EmployeeId
            `);
        return result.recordset;
    }

    async addEmployeeSkill(employeeId: number, skillId: number, proficiency: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('EmployeeId', employeeId)
            .input('SkillId', skillId)
            .input('Proficiency', proficiency)
            .query(`
                INSERT INTO employee_skills_new (profile_id, skill_id, proficiency)
                VALUES (@EmployeeId, @SkillId, @Proficiency)
            `);
    }

    async updateEmployeeSkill(employeeId: number, skillId: number, proficiency: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('EmployeeId', employeeId)
            .input('SkillId', skillId)
            .input('Proficiency', proficiency)
            .query(`
                UPDATE employee_skills_new 
                SET proficiency = @Proficiency
                WHERE profile_id = @EmployeeId AND skill_id = @SkillId
            `);
    }

    async removeEmployeeSkill(employeeId: number, skillId: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('EmployeeId', employeeId)
            .input('SkillId', skillId)
            .query(`
                DELETE FROM employee_skills_new
                WHERE profile_id = @EmployeeId AND skill_id = @SkillId
            `);
    }
}
