import { Request, Response } from 'express';
import { ITimesheetService } from "../interfaces/ITimesheetService";

export class TimesheetController {
    constructor(private readonly timesheetService: ITimesheetService) {
    }

    submitTimesheet = async (req: Request, res: Response) => {
            try {
                const profileId = (req as any).user.profileId;
                if (!profileId) return res.status(403).json({ message: 'No profile associated with this user' });

                const { week_start_date, entries } = req.body;

                if (!week_start_date || !entries || !Array.isArray(entries) || entries.length === 0) {
                    return res.status(400).json({ message: 'week_start_date and entries are required' });
                }

                const timesheetId = await this.timesheetService.submitTimesheet(profileId, week_start_date, entries);
                return res.status(201).json({ message: 'Timesheet submitted successfully', id: timesheetId });
            } catch (error: any) {
                return res.status(400).json({ message: error.message || 'Error submitting timesheet' });
            }
        };
    getMyTimesheets = async (req: Request, res: Response) => {
            try {
                const profileId = (req as any).user.profileId;
                if (!profileId) return res.status(403).json({ message: 'No profile associated with this user' });

                const timesheets = await this.timesheetService.getProfileTimesheets(profileId);
                return res.status(200).json(timesheets);
            } catch (error) {
                return res.status(500).json({ message: 'Error fetching timesheets' });
            }
        };
    getMyTimesheetDetails = async (req: Request, res: Response) => {
            try {
                const profileId = (req as any).user.profileId;
                if (!profileId) return res.status(403).json({ message: 'No profile associated with this user' });

                const dateStr = req.params.date as string;
                
                const timesheet = await this.timesheetService.getTimesheetDetails(profileId, dateStr);
                if (!timesheet) {
                    return res.status(404).json({ message: 'Timesheet not found' });
                }
                
                return res.status(200).json(timesheet);
            } catch (error) {
                return res.status(500).json({ message: 'Error fetching timesheet details' });
            }
        };
    getTeamTimesheets = async (req: Request, res: Response) => {
            try {
                const profileId = (req as any).user.profileId;
                if (!profileId) return res.status(403).json({ message: 'No profile associated with this user' });

                const dateStr = req.params.date as string;
                
                const timesheets = await this.timesheetService.getTeamTimesheets(profileId, dateStr);
                return res.status(200).json(timesheets);
            } catch (error: any) {
                return res.status(500).json({ message: error.message || 'Error fetching team timesheets' });
            }
        };
}
