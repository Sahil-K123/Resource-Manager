import cron from 'node-cron';
import { TimesheetService } from '../services/TimesheetService';

const timesheetService = new TimesheetService();

export const startCronJobs = () => {
    // Run every Monday at 12:01 AM
    cron.schedule('1 0 * * 1', async () => {
        console.log('Running weekly missed timesheet check...');
        try {
            // Check for previous week's timesheets
            const d = new Date();
            d.setDate(d.getDate() - 7);
            const day = d.getDay();
            const diff = d.getDate() - day + (day === 0 ? -6 : 1);
            const lastMonday = new Date(d.setDate(diff)).toISOString().split('T')[0];

            const count = await timesheetService.flagMissedTimesheets(lastMonday);
            console.log(`Flagged ${count} missed timesheets for week of ${lastMonday}`);
        } catch (error) {
            console.error('Error running cron job:', error);
        }
    });

    console.log('Cron jobs scheduled.');
};
