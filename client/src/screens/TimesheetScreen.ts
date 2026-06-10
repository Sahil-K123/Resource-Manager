import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { TimesheetService } from '../services/TimesheetService.js';
import { getAllocationsByEmployee } from '../services/AllocationService.js';
import { getEmployeeByUserId } from '../services/EmployeeService.js';
import { state } from '../utils/AppState.js';
import type { TimesheetEntry } from '../../../server/src/models/Timesheet.js';

export class TimesheetScreen {
    
    static async showMenu() {
        while (true) {
            console.log('\n' + chalk.blue('=== Timesheet Portal ==='));
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Select an option:',
                    choices: [
                        '1. Submit Weekly Timesheet',
                        '2. View My Past Timesheets',
                        '3. Back to Dashboard'
                    ]
                }
            ]);

            if (action.startsWith('1')) {
                await this.submitTimesheetFlow();
            } else if (action.startsWith('2')) {
                await this.viewTimesheetsFlow();
            } else {
                break;
            }
        }
    }

    private static getMonday(dateStr: string): string {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '';
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().split('T')[0] as string;
    }

    static async submitTimesheetFlow() {
        console.log('\n' + chalk.yellow('--- Submit Weekly Timesheet ---'));

        // 1. Ask for week
        const { dateInput } = await inquirer.prompt([
            {
                type: 'input',
                name: 'dateInput',
                message: 'Enter any date in the week you want to log hours for (YYYY-MM-DD):',
                validate: (input) => !isNaN(new Date(input).getTime()) || 'Invalid date format'
            }
        ]);

        const weekStartDate = this.getMonday(dateInput);
        console.log(chalk.cyan(`\nLogging hours for the week starting: ${weekStartDate}\n`));

        // 2. Fetch employee allocations
        try {
            const user = state.getUser();
            if (!user) return;
            const employee = await getEmployeeByUserId(user.id);
            const allocations = await getAllocationsByEmployee(employee.id);
            
            // Filter allocations to only those active during this week
            const activeProjects = allocations.filter((a: any) => {
                const start = new Date(a.from_date).toISOString().split('T')[0] as string;
                const end = a.to_date ? new Date(a.to_date).toISOString().split('T')[0] as string : '9999-12-31';
                return start <= weekStartDate && end >= weekStartDate;
            });

            if (activeProjects.length === 0) {
                console.log(chalk.red('You have no active project allocations for this week.'));
                return;
            }

            const entries: TimesheetEntry[] = [];
            let totalHoursLogged = 0;

            console.log(chalk.green(`You are allocated to ${activeProjects.length} projects this week.`));

            for (const alloc of activeProjects) {
                console.log(`\nProject: ${chalk.bold(alloc.project_name)}`);
                const { hours, tags } = await inquirer.prompt([
                    {
                        type: 'number',
                        name: 'hours',
                        message: `How many hours did you work on this project? (0-40)`,
                        validate: val => (val >= 0 && val <= 40) || 'Hours must be between 0 and 40'
                    },
                    {
                        type: 'input',
                        name: 'tags',
                        message: `Enter activity tags (comma separated, optional):`,
                        when: (answers) => answers.hours > 0
                    }
                ]);

                if (hours > 0) {
                    entries.push({
                        project_id: alloc.project_id,
                        hours: hours,
                        activity_tags: tags || ''
                    });
                    totalHoursLogged += hours;
                }
            }

            if (entries.length === 0) {
                console.log(chalk.yellow('\nNo hours logged. Cancelling submission.'));
                return;
            }

            if (totalHoursLogged > 40) {
                console.log(chalk.red(`\nError: You logged ${totalHoursLogged} hours. Total cannot exceed 40 hours per week.`));
                return;
            }

            // Confirm
            console.log(`\nTotal Hours: ${chalk.bold(totalHoursLogged)}`);
            const { confirm } = await inquirer.prompt([
                { type: 'confirm', name: 'confirm', message: 'Submit this timesheet?' }
            ]);

            if (confirm) {
                const response = await TimesheetService.submitTimesheet(weekStartDate, entries);
                console.log(chalk.green(`\nSuccess: ${response.message}`));
            }

        } catch (error: any) {
            console.log(chalk.red(`\nError: ${error.response?.data?.message || error.message}`));
        }
    }

    static async viewTimesheetsFlow() {
        console.log('\n' + chalk.yellow('--- My Past Timesheets ---'));
        try {
            const timesheets = await TimesheetService.getMyTimesheets();
            
            if (timesheets.length === 0) {
                console.log(chalk.gray('No timesheets found.'));
                return;
            }

            const table = new Table({
                head: [chalk.cyan('ID'), chalk.cyan('Week Start Date'), chalk.cyan('Status'), chalk.cyan('Total Hours')],
                colWidths: [10, 20, 15, 15]
            });

            timesheets.forEach(ts => {
                let statusColor = chalk.white;
                if (ts.status === 'Submitted') statusColor = chalk.blue;
                if (ts.status === 'Approved') statusColor = chalk.green;
                if (ts.status === 'Rejected') statusColor = chalk.red;
                if (ts.status === 'Missed') statusColor = chalk.magenta;

                table.push([
                    ts.id,
                    new Date(ts.week_start_date).toISOString().split('T')[0],
                    statusColor(ts.status),
                    ts.total_hours
                ]);
            });

            console.log(table.toString());

            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Select an option:',
                    choices: [
                        '1. View details of a specific timesheet',
                        '2. Back'
                    ]
                }
            ]);

            if (action.startsWith('1')) {
                const { dateStr } = await inquirer.prompt([
                    { type: 'input', name: 'dateStr', message: 'Enter the Week Start Date (YYYY-MM-DD):' }
                ]);
                await this.viewTimesheetDetails(dateStr);
            }

        } catch (error: any) {
             console.log(chalk.red(`\nError: ${error.response?.data?.message || error.message}`));
        }
    }

    static async viewTimesheetDetails(dateStr: string) {
        try {
            const ts = await TimesheetService.getMyTimesheetDetails(dateStr);
            console.log('\n' + chalk.blue(`=== Timesheet Details: Week of ${new Date(ts.week_start_date).toISOString().split('T')[0]} ===`));
            console.log(`Status: ${ts.status} | Total Hours: ${ts.total_hours}`);
            
            if (ts.entries && ts.entries.length > 0) {
                 const table = new Table({
                    head: [chalk.cyan('Project'), chalk.cyan('Hours'), chalk.cyan('Tags')],
                    colWidths: [25, 10, 40]
                });

                ts.entries.forEach((entry: any) => {
                    table.push([entry.project_name, entry.hours, entry.activity_tags || '-']);
                });
                console.log(table.toString());
            } else {
                 console.log(chalk.gray('No entries found for this timesheet (Missed).'));
            }
        } catch (error: any) {
             console.log(chalk.red(`\nError: ${error.response?.data?.message || error.message}`));
        }
    }
}
