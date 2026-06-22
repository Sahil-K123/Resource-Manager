import cron from 'node-cron';
import { TimesheetReminderJob } from './TimesheetReminderJob';
import { ProjectHealthJob } from './ProjectHealthJob';
import { employeeService, timesheetService, systemSettingsService } from '../core/DependencyContainer';

let dailyTask: ReturnType<typeof cron.schedule> | null = null;
let weeklyTask: ReturnType<typeof cron.schedule> | null = null;
export const checkAndTriggerTimesheetReminders = TimesheetReminderJob.execute;
export const checkAndTriggerProjectHealthAlerts = ProjectHealthJob.execute;

export const startCronJobs = async () => {
    const settings = await systemSettingsService.getAllSettings();
    const intervalHours = settings['SCHEDULER_INTERVAL_HOURS'] || '4';
    dailyTask = cron.schedule(`0 */${intervalHours} * * *`, async () => {
        console.log(`Running interval tasks (every ${intervalHours} hours)...`);
        try {
            await employeeService.syncEmployeeStatuses();
            await TimesheetReminderJob.execute();
            await ProjectHealthJob.execute();
            console.log('Automated statuses, reminders, and project health checks completed.');
        } catch (error) {
            console.error('Error in interval cron job:', error);
        }
    });
    weeklyTask = cron.schedule('1 0 * * 1', async () => {
        console.log('Running weekly missed timesheet check...');
        try {
            const d = new Date();
            d.setDate(d.getDate() - 7);
            const day = d.getDay();
            const diff = d.getDate() - day + (day === 0 ? -6 : 1);
            const lastMonday = new Date(d.setDate(diff)).toISOString().split('T')[0];

            await timesheetService.flagMissedTimesheets(lastMonday);
            await TimesheetReminderJob.execute();
            await ProjectHealthJob.execute();
            console.log(`Missed timesheets flagged & alerts triggered for week of ${lastMonday}`);
        } catch (error) {
            console.error('Error in weekly cron job:', error);
        }
    });

    console.log('Cron jobs scheduled.');
};

export const restartCronJobs = () => {
    console.log('Restarting cron jobs...');
    if (dailyTask) dailyTask.stop();
    if (weeklyTask) weeklyTask.stop();
    startCronJobs();
};
