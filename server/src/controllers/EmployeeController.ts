import { Request, Response } from 'express';
import { EmployeeService } from '../services/EmployeeService';

const employeeService = new EmployeeService();

export const getAllEmployees = async (req: Request, res: Response) => {
    try {
        const employees = await employeeService.getAllEmployees();
        res.json(employees);
    } catch (error: any) {
        console.error('Get All Employees Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getEmployeeByUserId = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.userId as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

        const employee = await employeeService.getEmployeeByUserId(id);
        if (!employee) return res.status(404).json({ message: 'Employee not found for this user' });
        
        res.json(employee);
    } catch (error: any) {
        console.error('Get Employee By User Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getTeamByManagerId = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.managerId as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

        const team = await employeeService.getTeamByManagerId(id);
        res.json(team);
    } catch (error: any) {
        console.error('Get Team Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateEmployeeDepartment = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { department } = req.body;
        if (isNaN(id) || !department) return res.status(400).json({ message: 'Invalid payload' });

        await employeeService.updateDepartment(id, department);
        res.json({ message: 'Department updated successfully' });
    } catch (error: any) {
        console.error('Update Employee Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const assignManager = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { manager_id } = req.body;
        if (isNaN(id) || isNaN(manager_id)) return res.status(400).json({ message: 'Invalid payload' });

        await employeeService.assignManager(id, manager_id);
        res.json({ message: 'Manager assigned successfully' });
    } catch (error: any) {
        console.error('Assign Manager Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getEmployeeSkills = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

        const skills = await employeeService.getEmployeeSkills(id);
        res.json(skills);
    } catch (error: any) {
        console.error('Get Employee Skills Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const addEmployeeSkill = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { skill_name, category, proficiency } = req.body;
        if (isNaN(id) || !skill_name || !category || !proficiency) return res.status(400).json({ message: 'Invalid payload' });

        await employeeService.addSkillToEmployee(id, skill_name, category, proficiency);
        res.json({ message: 'Skill added successfully' });
    } catch (error: any) {
        if (error.message.includes('already has this skill')) {
            res.status(409).json({ message: error.message });
        } else {
            console.error('Add Employee Skill Error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
};

export const updateEmployeeSkill = async (req: Request, res: Response) => {
    try {
        const employeeId = parseInt(req.params.id as string);
        const skillId = parseInt(req.params.skillId as string);
        const { proficiency } = req.body;
        
        if (isNaN(employeeId) || isNaN(skillId) || !proficiency) return res.status(400).json({ message: 'Invalid payload' });

        await employeeService.updateEmployeeSkillProficiency(employeeId, skillId, proficiency);
        res.json({ message: 'Skill updated successfully' });
    } catch (error: any) {
        console.error('Update Employee Skill Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const removeEmployeeSkill = async (req: Request, res: Response) => {
    try {
        const employeeId = parseInt(req.params.id as string);
        const skillId = parseInt(req.params.skillId as string);
        if (isNaN(employeeId) || isNaN(skillId)) return res.status(400).json({ message: 'Invalid payload' });

        await employeeService.removeSkillFromEmployee(employeeId, skillId);
        res.json({ message: 'Skill removed successfully' });
    } catch (error: any) {
        console.error('Remove Employee Skill Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
