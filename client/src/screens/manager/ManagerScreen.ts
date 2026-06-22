import inquirer from 'inquirer';
import chalk from 'chalk';
import { getProfileByUserId } from '../../services/EmployeeService.js';
import { state } from '../../utils/AppState.js';
import { showAIScreen } from '../ai/AIScreen.js';

import { handleResourceDashboard } from './ManagerDashboardScreen.js';
import { handleAllocateResource } from './ManagerAllocationScreen.js';
import { handleMyProjects } from './ManagerProjectScreen.js';
import { handleManagerTimesheets } from './ManagerTimesheetScreen.js';

export const showManagerMenu = async () => {
    const user = state.getUser();
    if (!user) return;

    let managerEmployee;
    try {
        managerEmployee = await getProfileByUserId(user.id);
    } catch (e) {
        console.log(chalk.red('Error fetching manager profile.'));
        return;
    }

    if (!managerEmployee) {
        console.log(chalk.red('Manager profile not found. Please ask an Admin to create your Employee record.'));
        return;
    }

    while (true) {
        const nowStr = `${new Date().getDate()}-${new Date().toLocaleString('en-us', { month: 'short' })}-${new Date().getFullYear()} ${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`;
        console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
        console.log(chalk.blue(`║    Welcome, ${user.username}!  |  ${nowStr}║`));
        console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'Enter option:',
                choices: [
                    '1. Resource Dashboard',
                    '2. Allocate Resource',
                    '3. My Projects',
                    '4. Timesheets',
                    '5. AI Assistant',
                    '6. Back'
                ]
            }
        ]);

        if (action.includes('Resource Dashboard')) {
            await handleResourceDashboard(managerEmployee.id);
        } else if (action.includes('Allocate Resource')) {
            await handleAllocateResource(managerEmployee.id);
        } else if (action.includes('My Projects')) {
            await handleMyProjects(managerEmployee.id);
        } else if (action.includes('Timesheets')) {
            await handleManagerTimesheets(managerEmployee.id);
        } else if (action.includes('Back')) {
            break;
        } else if (action.includes('AI Assistant')) {
            await showAIScreen();
        } else {
            console.log(chalk.yellow('\nThis feature is scheduled for a later phase (Not Implemented).'));
        }
    }
};
