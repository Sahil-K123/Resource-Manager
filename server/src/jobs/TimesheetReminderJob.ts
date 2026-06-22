import { sql, poolPromise } from '../core/database';
import { emailService, employeeService, timesheetService } from '../core/DependencyContainer';
import { TimesheetStatus } from '../core/constants';

export class TimesheetReminderJob {
    /**
     * Triggers timesheet detection, reminders, and freeze flows based on day of week
     */
    static async execute(dayOverride?: string): Promise<void> {
        console.log('Checking timesheet reminders...');
        const pool = await poolPromise;
        const d = new Date();
        d.setDate(d.getDate() - 7);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const lastMonday = new Date(d.setDate(diff)).toISOString().split('T')[0];
        let dayOfWeek = new Date().getDay();
        if (dayOverride) {
            if (dayOverride.toLowerCase() === 'monday') dayOfWeek = 1;
            else if (dayOverride.toLowerCase() === 'tuesday') dayOfWeek = 2;
            else if (dayOverride.toLowerCase() === 'wednesday') dayOfWeek = 3;
        }

        if (dayOfWeek !== 1 && dayOfWeek !== 2 && dayOfWeek !== 3) {
            console.log(`Today is day ${dayOfWeek}. Reminders/Freeze only execute on Monday, Tuesday, and Wednesday.`);
            return;
        }
        if (dayOfWeek === 1) {
            console.log(`Monday detected: Flagging missed timesheets for week of ${lastMonday}`);
            await timesheetService.flagMissedTimesheets(lastMonday);
        }
        const missedTimesheetsResult = await pool.request()
            .input('WeekStart', sql.Date, lastMonday)
            .query(`
                SELECT t.profile_id, u.full_name, u.email, emp.manager_id, mgr_u.full_name as manager_name, mgr_u.email as manager_email
                FROM timesheets t
                JOIN employee_profiles emp ON t.profile_id = emp.id
                JOIN users u ON emp.user_id = u.id
                LEFT JOIN employee_profiles mgr ON emp.manager_id = mgr.id
                LEFT JOIN users mgr_u ON mgr.user_id = mgr_u.id
                WHERE t.week_start_date = @WeekStart AND t.status = '${TimesheetStatus.MISSED}'
            `);

        const missedEmployees = missedTimesheetsResult.recordset;
        console.log(`Found ${missedEmployees.length} employees with missed timesheets for week ${lastMonday}`);

        for (const emp of missedEmployees) {
            if (dayOfWeek === 1) {
                const subj = `Timesheet Reminder 1 - Week of ${lastMonday}`;
                const sent = await pool.request()
                    .input('Email', sql.NVarChar, emp.email)
                    .input('Subj', sql.NVarChar, subj)
                    .query(`SELECT 1 FROM notifications WHERE recipient_email = @Email AND subject = @Subj`);
                
                if (sent.recordset.length === 0) {
                    const body = `Hi ${emp.full_name},\n\nThis is Reminder 1. Our records show that you did not submit your timesheet for last week (week starting ${lastMonday}).\nPlease submit it as soon as possible via the console dashboard.\n\nBest regards,\nPRM Tool System`;
                    await emailService.sendEmail(emp.email, subj, body);
                }
            } else if (dayOfWeek === 2) {
                const subj = `Timesheet Reminder 2 - Week of ${lastMonday}`;
                const sent = await pool.request()
                    .input('Email', sql.NVarChar, emp.email)
                    .input('Subj', sql.NVarChar, subj)
                    .query(`SELECT 1 FROM notifications WHERE recipient_email = @Email AND subject = @Subj`);
                
                if (sent.recordset.length === 0) {
                    const body = `Hi ${emp.full_name},\n\nThis is Reminder 2. Your timesheet for the week starting ${lastMonday} remains unsubmitted.\nIf not submitted by tomorrow, your timesheet submission access will be restricted/frozen.\n\nBest regards,\nPRM Tool System`;
                    await emailService.sendEmail(emp.email, subj, body);
                }
            } else if (dayOfWeek === 3) {
                const subj = `Timesheet Access Frozen - Week of ${lastMonday}`;
                const sent = await pool.request()
                    .input('Email', sql.NVarChar, emp.email)
                    .input('Subj', sql.NVarChar, subj)
                    .query(`SELECT 1 FROM notifications WHERE recipient_email = @Email AND subject = @Subj`);
                
                if (sent.recordset.length === 0) {
                    console.log(`Freezing timesheet submission for ${emp.full_name} (ID: ${emp.profile_id})`);
                    await employeeService.freezeEmployeeTimesheet(emp.profile_id);
                    const employeeBody = `Hi ${emp.full_name},\n\nBecause you have not submitted your timesheet for the week of ${lastMonday} after two reminders, your timesheet submission access has been frozen.\nYou can still view past timesheets, but you cannot submit new entries. Please contact your reporting manager, ${emp.manager_name || 'N/A'}, to restore your access.\n\nBest regards,\nPRM Tool System`;
                    await emailService.sendEmail(emp.email, subj, employeeBody);
                    if (emp.manager_email) {
                        const managerSubj = `Action Required: Timesheet Access Frozen for ${emp.full_name}`;
                        const managerBody = `Hi ${emp.manager_name},\n\nThis is to notify you that the timesheet submission access for ${emp.full_name} has been frozen because they failed to submit their timesheet for the week of ${lastMonday} after two reminders.\n\nOnce you have reviewed the issue, you can restore their access through the Manager console under Timesheets.\n\nBest regards,\nPRM Tool System`;
                        await emailService.sendEmail(emp.manager_email, managerSubj, managerBody);
                    }
                }
            }
        }
    }
}
