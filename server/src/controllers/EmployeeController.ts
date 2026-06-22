import { Request, Response } from 'express';
import { IEmployeeService } from "../interfaces/IEmployeeService";

export class EmployeeController {
    constructor(private readonly employeeService: IEmployeeService) {
    }

    getAllEmployees = async (req: Request, res: Response) => {
            try {
                const employees = await this.employeeService.getAllEmployees();
                res.json(employees);
            } catch (error: any) {
                console.error('Get All Employees Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getEmployeeByUserId = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.userId as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

                const employee = await this.employeeService.getEmployeeByUserId(id);
                if (!employee) return res.status(404).json({ message: 'Employee not found for this user' });

                res.json(employee);
            } catch (error: any) {
                console.error('Get Employee By User Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getTeamByManagerId = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.managerId as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

                const team = await this.employeeService.getTeamByManagerId(id);
                res.json(team);
            } catch (error: any) {
                console.error('Get Team Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    updateDepartment = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                const { department } = req.body;
                if (isNaN(id) || !department || typeof department !== 'string' || department.trim().length === 0 || department.length > 50) {
                    return res.status(400).json({ message: 'Invalid payload: department must be a non-empty string under 50 characters' });
                }

                await this.employeeService.updateDepartment(id, department);
                res.json({ message: 'Department updated successfully' });
            } catch (error: any) {
                console.error('Update Department Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    assignManager = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                const { manager_id } = req.body;
                if (isNaN(id) || isNaN(manager_id)) return res.status(400).json({ message: 'Invalid payload' });

                if (id === manager_id) {
                    return res.status(400).json({ message: 'Employee cannot be assigned as their own manager' });
                }

                await this.employeeService.assignManager(id, manager_id);
                res.json({ message: 'Manager assigned successfully' });
            } catch (error: any) {
                console.error('Assign Manager Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getEmployeeSkills = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

                const skills = await this.employeeService.getEmployeeSkills(id);
                res.json(skills);
            } catch (error: any) {
                console.error('Get Employee Skills Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    addSkillToEmployee = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                const { skill_name, category, proficiency } = req.body;
                if (isNaN(id) || !skill_name || !category || !proficiency) return res.status(400).json({ message: 'Invalid payload' });

                const validCategories = ['Backend', 'Frontend', 'DevOps', 'QA', 'Other'];
                const validProficiencies = ['Beginner', 'Intermediate', 'Advanced'];

                if (!validCategories.includes(category)) {
                    return res.status(400).json({ message: 'Invalid skill category' });
                }

                if (!validProficiencies.includes(proficiency)) {
                    return res.status(400).json({ message: 'Invalid skill proficiency' });
                }

                await this.employeeService.addSkillToEmployee(id, skill_name, category, proficiency);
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
    updateEmployeeSkillProficiency = async (req: Request, res: Response) => {
            try {
                const employeeId = parseInt(req.params.id as string);
                const skillId = parseInt(req.params.skillId as string);
                const { proficiency } = req.body;

                if (isNaN(employeeId) || isNaN(skillId) || !proficiency) return res.status(400).json({ message: 'Invalid payload' });

                const validProficiencies = ['Beginner', 'Intermediate', 'Advanced'];
                if (!validProficiencies.includes(proficiency)) {
                    return res.status(400).json({ message: 'Invalid skill proficiency' });
                }

                await this.employeeService.updateEmployeeSkillProficiency(employeeId, skillId, proficiency);
                res.json({ message: 'Skill updated successfully' });
            } catch (error: any) {
                console.error('Update Employee Skill Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    removeSkillFromEmployee = async (req: Request, res: Response) => {
            try {
                const employeeId = parseInt(req.params.id as string);
                const skillId = parseInt(req.params.skillId as string);
                if (isNaN(employeeId) || isNaN(skillId)) return res.status(400).json({ message: 'Invalid payload' });

                await this.employeeService.removeSkillFromEmployee(employeeId, skillId);
                res.json({ message: 'Skill removed successfully' });
            } catch (error: any) {
                console.error('Remove Employee Skill Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getRecentActivityTags = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid payload' });

                const tags = await this.employeeService.getEmployeeRecentActivityTags(id);
                res.json(tags);
            } catch (error: any) {
                console.error('Get Recent Activity Tags Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
}
