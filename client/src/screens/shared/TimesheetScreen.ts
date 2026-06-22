import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { TimesheetService } from '../../services/TimesheetService.js';
import { getAllocationsByProfile } from '../../services/AllocationService.js';
import { getProfileByUserId } from '../../services/EmployeeService.js';
import { state } from '../../utils/AppState.js';
import type { Timesheet, TimesheetEntry } from '../../services/TimesheetService.js';

export class TimesheetScreen {
    
    static async showMenu() {
        while (true) {
            console.log('\n' + chalk.blue('=== Employee Portal ==='));
            try {
                const timesheets = await TimesheetService.getMyTimesheets();
                if (timesheets.some((t: any) => t.status === 'Missed')) {
                    console.log(chalk.red('[WARNING] ALERT: You have MISSED timesheets for previous weeks!'));
                }
            } catch (e) {}

            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Select an option:',
                    choices: [
                        '1. Submit Weekly Timesheet',
                        '2. View My Timesheets',
                        '3. View My Allocations',
                        '4. Back'
                    ]
                }
            ]);

            if (action.startsWith('1')) {
                await this.submitTimesheetFlow();
            } else if (action.startsWith('2')) {
                await this.viewTimesheetsFlow();
            } else if (action.startsWith('3')) {
                await this.viewAllocationsFlow();
            } else {
                break;
            }
        }
    }

    static async viewAllocationsFlow() {
        console.log('\n' + chalk.yellow('--- My Allocations ---'));
        try {
            const user = state.getUser();
            if (!user) return;
            const employee = await getProfileByUserId(user.id);
            const allocations = await getAllocationsByProfile(employee.id);

            if (allocations.length === 0) {
                console.log(chalk.gray('No allocations found.'));
                return;
            }

            const table = new Table({
                head: [chalk.cyan('Project'), chalk.cyan('%'), chalk.cyan('From'), chalk.cyan('To'), chalk.cyan('Status')],
                colWidths: [25, 10, 15, 15, 15]
            });

            let totalActiveUtilisation = 0;
            const now = new Date();

            allocations.forEach((a: any) => {
                const from = new Date(a.from_date);
                const to = new Date(a.to_date);
                const isActive = now >= from && now <= to;
                
                const status = isActive ? chalk.green('ACTIVE') : chalk.gray('INACTIVE');
                if (isActive) totalActiveUtilisation += a.utilisation_percentage;

                table.push([
                    a.project_name,
                    `${a.utilisation_percentage}%`,
                    from.toISOString().split('T')[0],
                    a.to_date ? to.toISOString().split('T')[0] : 'Open',
                    status
                ]);
            });

            console.log(table.toString());
            console.log(chalk.yellow(`Total Active Utilisation: ${totalActiveUtilisation}%`));
            
            await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
        } catch (error: any) {
            console.log(chalk.red(`\nError fetching allocations.`));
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

    private static formatDDMMMYYYY(dateStr: string): string {
        const d = new Date(dateStr);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${d.getDate().toString().padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear()}`;
    }

    static async submitTimesheetFlow() {
        console.log('\n' + chalk.yellow('--- Submit Weekly Timesheet ---'));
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
        try {
            const user = state.getUser();
            if (!user) return;
            const employee = await getProfileByUserId(user.id);
            const allocations = await getAllocationsByProfile(employee.id);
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
            console.log(chalk.gray('Expected: Max 40 hrs | Current Total: 0 hrs'));

            for (let i = 0; i < activeProjects.length; i++) {
                const alloc = activeProjects[i];
                console.log(`\nPROJECT ${i + 1} OF ${activeProjects.length}: ${chalk.bold(alloc.project_name)}`);
                const { hours } = await inquirer.prompt([
                    {
                        type: 'number',
                        name: 'hours',
                        message: `Hours worked (0-40):`,
                        validate: val => (val >= 0 && val <= 40) || 'Hours must be between 0 and 40'
                    }
                ]);

                if (hours > 0) {
                    console.log('Select Activity Tags:');
                    console.log('1. Development');
                    console.log('2. Testing');
                    console.log('3. Documentation');
                    console.log('4. Meetings');
                    
                    const { tagChoices } = await inquirer.prompt([
                        {
                            type: 'input',
                            name: 'tagChoices',
                            message: `Enter choices (comma-separated):`
                        }
                    ]);

                    const tagMap: any = { '1': 'Development', '2': 'Testing', '3': 'Documentation', '4': 'Meetings' };
                    const tagsStr = tagChoices.split(',').map((t: string) => tagMap[t.trim()] || 'Other').join(', ');

                    entries.push({
                        project_id: alloc.project_id,
                        hours: hours,
                        activity_tags: tagsStr
                    });
                    totalHoursLogged += hours;
                    console.log(chalk.gray(`Expected: Max 40 hrs | Current Total: ${totalHoursLogged} hrs`));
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
                let statusStr: string = ts.status;
                if (statusStr === 'Submitted') statusStr = chalk.blue('Submitted');
                else if (statusStr === 'Approved') statusStr = chalk.green('Approved');
                else if (statusStr === 'Rejected') statusStr = chalk.red('Rejected');
                else if (statusStr === 'Missed') statusStr = chalk.red('[WARNING] MISSED');

                table.push([
                    ts.id,
                    this.formatDDMMMYYYY(ts.week_start_date as any),
                    statusStr,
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
