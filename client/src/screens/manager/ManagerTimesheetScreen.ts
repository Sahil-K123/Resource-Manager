import inquirer from 'inquirer';
import chalk from 'chalk';
import { getTeamByManagerId } from '../../services/EmployeeService.js';
import { formatDDMMMYY } from '../../utils/dateHelpers.js';
import { printHeader, createTable, printError, printSuccess } from '../../ui/components.js';

export const handleManagerTimesheets = async (managerId: number) => {
    const { TimesheetService } = await import('../../services/TimesheetService.js');
    
    printHeader('TEAM TIMESHEETS');

    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff)).toISOString().split('T')[0];

    const { weekInput } = await inquirer.prompt([
        { type: 'input', name: 'weekInput', message: `Enter week start date (YYYY-MM-DD) [Default: ${monday}]:`, default: monday }
    ]);

    try {
        const timesheets = await TimesheetService.getTeamTimesheets(weekInput);
        const teamMembers = await getTeamByManagerId(managerId);
        
        if (!timesheets || timesheets.length === 0) {
            console.log(chalk.yellow('No timesheets found for your team this week.'));
            const frozenMembers = teamMembers.filter((m: any) => m.timesheet_frozen);
            if (frozenMembers.length > 0) {
                const { action } = await inquirer.prompt([
                    {
                        type: 'list',
                        name: 'action',
                        message: 'Action:',
                        choices: [
                            { name: '[R] Restore Frozen Employee Timesheet Access', value: 'R' },
                            { name: '[B] Back', value: 'B' }
                        ]
                    }
                ]);
                if (action === 'R') {
                    const choices = frozenMembers.map((m: any) => ({ name: `${m.full_name} (ID: ${m.id})`, value: m.id }));
                    choices.push({ name: 'Cancel', value: -1 });
                    const { empId } = await inquirer.prompt([
                        { type: 'list', name: 'empId', message: 'Select employee to restore access:', choices }
                    ]);
                    if (empId !== -1) {
                        await TimesheetService.restoreTimesheetAccess(empId);
                        printSuccess(`Successfully restored timesheet submission access for ${frozenMembers.find((m: any) => m.id === empId).full_name}.`);
                    }
                }
            } else {
                await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
            }
            return;
        }

        const table = createTable(['ID', 'Employee', 'Project', 'Hrs', 'Status']);

        timesheets.forEach((t: any) => {
            let statusStr = t.status;
            if (statusStr === 'Submitted') statusStr = chalk.green('Submitted');
            if (statusStr === 'Missed') statusStr = chalk.red('Missed');
            if (statusStr === 'Approved') statusStr = chalk.blue('Approved');
            
            const member = teamMembers.find((m: any) => m.full_name === t.employee_name);
            const displayName = member?.timesheet_frozen 
                ? `${t.employee_name} ${chalk.red('[FROZEN]')}` 
                : t.employee_name;
            
            table.push([t.id, displayName, t.project_name || 'N/A', t.hours || 0, statusStr]);
        });

        console.log(table.toString());
        
        while (true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Action:',
                    choices: [
                        { name: '[V] View Details', value: 'V' },
                        { name: '[R] Restore Frozen Employee Timesheet Access', value: 'R' },
                        { name: '[B] Back', value: 'B' }
                    ]
                }
            ]);

            if (action === 'V') {
                const { tsIdStr } = await inquirer.prompt([{ type: 'input', name: 'tsIdStr', message: 'Enter Timesheet ID:' }]);
                const tsId = parseInt(tsIdStr);
                const ts = timesheets.find((t: any) => t.id === tsId);
                if (ts) {
                    console.log(chalk.cyan(`\n── Timesheet Details ─────────────────────────────────`));
                    console.log(`Employee   : ${ts.employee_name}`);
                    console.log(`Week       : ${formatDDMMMYY(ts.week_start_date)}`);
                    console.log(`Status     : ${ts.status}`);
                    console.log(`Total Hrs  : ${ts.total_hours}`);
                    console.log('\nEntries:');
                    console.log(`  Project: ${ts.project_name || 'N/A'}, Hours: ${ts.hours || 0}`);
                    console.log('\n');
                } else {
                    printError('Timesheet not found.');
                }
            } else if (action === 'R') {
                const frozenMembers = teamMembers.filter((m: any) => m.timesheet_frozen);
                if (frozenMembers.length === 0) {
                    console.log(chalk.yellow('\nNo team members currently have frozen timesheet access.'));
                } else {
                    const choices = frozenMembers.map((m: any) => ({ name: `${m.full_name} (ID: ${m.id})`, value: m.id }));
                    choices.push({ name: 'Cancel', value: -1 });
                    const { empId } = await inquirer.prompt([
                        { type: 'list', name: 'empId', message: 'Select employee to restore access:', choices }
                    ]);
                    if (empId !== -1) {
                        await TimesheetService.restoreTimesheetAccess(empId);
                        printSuccess(`Successfully restored timesheet submission access for ${frozenMembers.find((m: any) => m.id === empId).full_name}.`);
                        const target = teamMembers.find((m: any) => m.id === empId);
                        if (target) target.timesheet_frozen = false;
                    }
                }
            } else {
                break;
            }
        }
    } catch (error: any) {
        printError('Failed to load timesheets: ' + error.message);
    }
};
