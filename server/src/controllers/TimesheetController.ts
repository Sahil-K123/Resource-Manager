import { Request, Response } from 'express';
import { TimesheetService } from '../services/TimesheetService';

const timesheetService = new TimesheetService();

export const submitTimesheet = async (req: Request, res: Response) => {
    try {
        const employeeId = (req as any).user.id;
        const { week_start_date, entries } = req.body;

        if (!week_start_date || !entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({ message: 'week_start_date and entries are required' });
        }

        const timesheetId = await timesheetService.submitTimesheet(employeeId, week_start_date, entries);
        return res.status(201).json({ message: 'Timesheet submitted successfully', id: timesheetId });
    } catch (error: any) {
        return res.status(400).json({ message: error.message || 'Error submitting timesheet' });
    }
};

export const getMyTimesheets = async (req: Request, res: Response) => {
    try {
        const employeeId = (req as any).user.id;
        const timesheets = await timesheetService.getEmployeeTimesheets(employeeId);
        return res.status(200).json(timesheets);
    } catch (error) {
        return res.status(500).json({ message: 'Error fetching timesheets' });
    }
};

export const getMyTimesheetDetails = async (req: Request, res: Response) => {
    try {
        const employeeId = (req as any).user.id;
        const dateStr = req.params.date as string;
        
        const timesheet = await timesheetService.getTimesheetDetails(employeeId, dateStr);
        if (!timesheet) {
            return res.status(404).json({ message: 'Timesheet not found' });
        }
        
        return res.status(200).json(timesheet);
    } catch (error) {
        return res.status(500).json({ message: 'Error fetching timesheet details' });
    }
};
