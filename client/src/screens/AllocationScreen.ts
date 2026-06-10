import inquirer from 'inquirer';
import chalk from 'chalk';
// @ts-ignore
import Table from 'cli-table3';
import { getAllAllocations } from '../services/AllocationService.js';

const formatDDMMMYY = (dateStr: string) => {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate().toString().padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear().toString().substring(2)}`;
};

export const showAdminAllocations = async () => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    ALL ALLOCATIONS                           ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const allocations = await getAllAllocations();
        
        const table = new Table({
            head: ['Employee', 'Project', '%', 'From', 'To'],
            style: { head: ['cyan'] },
            chars: { 'top': '─', 'top-mid': '─', 'top-left': '─', 'top-right': '─',
                     'bottom': '─', 'bottom-mid': '─', 'bottom-left': '─', 'bottom-right': '─',
                     'left': '', 'left-mid': '', 'mid': '─', 'mid-mid': '─',
                     'right': '', 'right-mid': '', 'middle': '   ' }
        });

        allocations.forEach((a: any) => {
            table.push([
                a.employee_name,
                a.project_name,
                `${a.utilisation_percentage}%`,
                formatDDMMMYY(a.from_date),
                formatDDMMMYY(a.to_date)
            ]);
        });

        console.log(table.toString());
        console.log(`──────────────────────────────────────────────────────────────`);
        console.log(`Total Active Allocations: ${allocations.length}\n`);

        while (true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Action:',
                    choices: [
                        { name: '[B] Back', value: 'Back' }
                    ]
                }
            ]);

            if (action === 'Back') break;
        }

    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch allocations:'), error.response?.data?.message || error.message);
    }
};
