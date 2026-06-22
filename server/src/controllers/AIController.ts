import { Request, Response } from 'express';
import { LLMService } from '../services/LLMService';
import { ITimesheetRepository } from '../interfaces/ITimesheetRepository';
import { IEmployeeService } from "../interfaces/IEmployeeService";
import { IAllocationService } from "../interfaces/IAllocationService";

export class AIController {
    constructor(private readonly employeeService: IEmployeeService, private readonly allocationService: IAllocationService, private readonly timesheetRepository: ITimesheetRepository) {
    }

    matchSkills = async (req: Request, res: Response): Promise<void> => {
                try {
                    const { prompt } = req.body;
                    if (!prompt) {
                        res.status(400).json({ message: 'Prompt is required' });
                        return;
                    }

                    const employees = await this.employeeService.getAllEmployees();
                    const availableEmployees = [];

                    for (const emp of employees) {
                        const skills = await this.employeeService.getEmployeeSkills(emp.id);
                        const allocations = await this.allocationService.getAllocationsByProfile(emp.id);

                        let activePercentage = 0;
                        const now = new Date();
                        allocations.forEach((a: any) => {
                            const from = new Date(a.from_date);
                            const to = new Date(a.to_date || '9999-12-31');
                            if (now >= from && now <= to) {
                                activePercentage += a.utilisation_percentage;
                            }
                        });

                        if (activePercentage < 100) {
                            availableEmployees.push({
                                id: emp.id,
                                employee_name: (emp as any).full_name || emp.id.toString(),
                                department: emp.department,
                                skills: skills,
                                activePercentage: activePercentage
                            });
                        }
                    }

                    const { recommendation, matches } = await LLMService.matchSkills(prompt, availableEmployees);
                    res.status(200).json({ recommendation, matches });
                } catch (error: any) {
                    console.error('Skill Match Error:', error.message);
                    res.status(500).json({ message: 'Failed to match skills using AI', error: error.message });
                }
            };
    getRiskSummary = async (req: Request, res: Response): Promise<void> => {
                try {
                    const projectId = parseInt(req.params.projectId as string, 10);
                    if (isNaN(projectId)) {
                        res.status(400).json({ message: 'Invalid project ID' });
                        return;
                    }

                    const timesheets = await this.timesheetRepository.findByProjectId(projectId);

            const tags = timesheets
                .filter((t: any) => t.activity_tags && t.activity_tags.trim() !== '')
                .map((t: any) => t.activity_tags as string);

                    const projectName = `Project ${projectId}`;

                    const summary = await LLMService.analyzeRisk(projectName, tags);
                    res.status(200).json({ summary });
                } catch (error: any) {
                    console.error('Risk Summary Error:', error.message);
                    res.status(500).json({ message: 'Failed to generate risk summary using AI', error: error.message });
                }
            };
    teamBuilder = async (req: Request, res: Response): Promise<void> => {
                try {
                    const { roles } = req.body;
                    if (!roles || !Array.isArray(roles) || roles.length === 0) {
                        res.status(400).json({ message: 'Roles array is required' });
                        return;
                    }

                    const employees = await this.employeeService.getAllEmployees();
                    const availableEmployees = [];

                    for (const emp of employees) {
                        const skills = await this.employeeService.getEmployeeSkills(emp.id);
                        const allocations = await this.allocationService.getAllocationsByProfile(emp.id);

                        let activePercentage = 0;
                        const now = new Date();
                        const activeAllocations: any[] = [];

                        allocations.forEach((a: any) => {
                            const from = new Date(a.from_date);
                            const to = new Date(a.to_date || '9999-12-31');
                            if (now >= from && now <= to) {
                                activePercentage += a.utilisation_percentage;
                                activeAllocations.push({
                                    projectName: a.project_name || `Project ${a.project_id}`,
                                    utilisation: a.utilisation_percentage,
                                    toDate: a.to_date
                                });
                            }
                        });

                        if (emp.is_active !== false && (emp as any).status !== 'Inactive') {
                            availableEmployees.push({
                                id: emp.id,
                                employee_name: (emp as any).full_name || emp.id.toString(),
                                department: emp.department,
                                skills: skills,
                                currentUtilization: activePercentage,
                                activeAllocations: activeAllocations
                            });
                        }
                    }

                    const result = await LLMService.teamBuilder(roles, availableEmployees);
                    res.status(200).json(result);
                } catch (error: any) {
                    console.error('Team Builder Error:', error.message);
                    res.status(500).json({ message: 'Failed to build team using AI', error: error.message });
                }
            };
}
