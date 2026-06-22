import { Request, Response } from 'express';
import { checkAndTriggerTimesheetReminders, checkAndTriggerProjectHealthAlerts } from '../jobs/cronJobs';
import { IEmailService } from "../interfaces/IEmailService";
import { IEmployeeService } from "../interfaces/IEmployeeService";

export class EmailController {
    constructor(private readonly emailService: IEmailService, private readonly employeeService: IEmployeeService) {
    }

    getNotifications = async (req: Request, res: Response): Promise<void> => {
            try {
                const notifications = await this.emailService.getNotifications();
                res.status(200).json(notifications);
            } catch (error: any) {
                console.error('Error fetching notifications:', error);
                res.status(500).json({ message: 'Failed to fetch notifications', error: error.message });
            }
        };
    simulateCronChecks = async (req: Request, res: Response): Promise<void> => {
            try {
                const { day } = req.body;
                if (!day) {
                    res.status(400).json({ message: 'Day is required for simulation (e.g. Monday, Tuesday, Wednesday, Health)' });
                    return;
                }

                console.log(`[SIMULATION] Triggering cron check for: ${day}`);

                if (day.toLowerCase() === 'health') {
                    await checkAndTriggerProjectHealthAlerts();
                } else {
                    await checkAndTriggerTimesheetReminders(day);
                }

                res.status(200).json({ message: `Simulation for ${day} completed successfully` });
            } catch (error: any) {
                console.error('Error during simulation:', error);
                res.status(500).json({ message: 'Simulation failed', error: error.message });
            }
        };
    restoreTimesheetAccess = async (req: Request, res: Response): Promise<void> => {
            try {
                const managerId = (req as any).user.profileId;
                if (!managerId) {
                    res.status(403).json({ message: 'No profile associated with this user' });
                    return;
                }

                const employeeId = parseInt(req.params.id as string);
                if (isNaN(employeeId)) {
                    res.status(400).json({ message: 'Invalid employee ID' });
                    return;
                }

                const employee = await this.employeeService.getEmployeeById(employeeId);
                if (!employee) {
                    res.status(404).json({ message: 'Employee not found' });
                    return;
                }

                if (employee.manager_id !== managerId) {
                    res.status(403).json({ message: 'Access denied: You are not authorized to restore access for this employee.' });
                    return;
                }

                await this.employeeService.restoreEmployeeTimesheet(employeeId);
                console.log(`[RESTORED] Manager ID ${managerId} restored timesheet access for employee ID ${employeeId}`);

                res.status(200).json({ message: 'Employee timesheet access restored successfully' });
            } catch (error: any) {
                console.error('Error restoring timesheet access:', error);
                res.status(500).json({ message: 'Failed to restore timesheet access', error: error.message });
            }
        };
}
