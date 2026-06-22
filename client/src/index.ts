import inquirer from 'inquirer';
import chalk from 'chalk';
import { showLoginScreen } from './screens/auth/AuthScreen.js';
import { showChangePasswordScreen } from './screens/auth/ChangePasswordScreen.js';
import { showUserMenu } from './screens/admin/UserScreen.js';
import { showEmployeeMenu } from './screens/admin/EmployeeScreen.js';
import { showProjectMenu } from './screens/manager/ProjectScreen.js';
import { showAdminAllocations } from './screens/admin/AllocationScreen.js';
import { showManagerMenu } from './screens/manager/ManagerScreen.js';
import { TimesheetScreen } from './screens/shared/TimesheetScreen.js';
import { showAIScreen } from './screens/ai/AIScreen.js';
import { showSystemConfigScreen } from './screens/admin/SystemConfigScreen.js';
import { state } from './utils/AppState.js';

const showMainMenu = async () => {
    while (true) {
        const user = state.getUser();
        
        let title = '';
        if (user?.role === 'Admin') title = 'ADMIN PANEL';
        else if (user?.role === 'Manager') title = 'MANAGER DASHBOARD';
        else title = 'RESOURCE PORTAL';

        const now = new Date();
        const dateStr = `${now.getDate().toString().padStart(2, '0')}-${now.toLocaleString('default', { month: 'short' })}-${now.getFullYear()}  ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    ${title.padEnd(42)}║
║    Welcome, ${(user?.username + '!  |  ' + dateStr).padEnd(31)}║
╚══════════════════════════════════════════════╝
`));
        
        let choices: string[] = [];
        if (user?.role === 'Admin') {
            choices = [
                '1. MANAGE RESOURCES',
                '2. Manage Projects',
                '3. View All Allocations',
                '4. Manage Users',
                '5. System Configuration',
                '6. Logout'
            ];
        } else if (user?.role === 'Manager') {
            choices = [
                '1. Resource Dashboard',
                '2. Allocate Resource',
                '3. My Projects',
                '4. Timesheets',
                '5. AI Assistant',
                '6. Logout'
            ];
        } else {
            choices = [
                '1. My Dashboard',
                '2. My Projects',
                '3. Submit Timesheet',
                '4. View My Profile',
                '5. Logout'
            ];
        }

        console.log(choices.join('\n'));
        console.log(''); // empty line before prompt

        const { actionIndex } = await inquirer.prompt([
            {
                type: 'input',
                name: 'actionIndex',
                message: 'Enter option:'
            }
        ]);

        const action = choices.find(c => c.startsWith(actionIndex + '.'));

        if (!action) {
            console.log(chalk.red('\nInvalid option.'));
            continue;
        }

        if (action.includes('Manage Users')) {
            await showUserMenu();
        } else if (action.includes('Manage Resources')) {
            await showEmployeeMenu();
        } else if (action.includes('Manage Projects')) {
            await showProjectMenu();
        } else if (action.includes('View All Allocations')) {
            await showAdminAllocations();
        } else if (action.includes('Resource Dashboard') || action.includes('Allocate Resource')) {
            await showManagerMenu();
        } else if (action.includes('Timesheet')) {
            await TimesheetScreen.showMenu();
        } else if (action.includes('AI Assistant')) {
            await showAIScreen();
        } else if (action.includes('System Configuration')) {
            await showSystemConfigScreen();
        } else if (action.includes('Logout')) {
            state.clearAuth();
            console.log(chalk.green('\nLogged out successfully.'));
            break;
        } else {
            console.log(chalk.yellow('\nFeature not implemented yet.'));
        }
    }
};

const main = async () => {
    while (true) {
        if (!state.isAuthenticated()) {
            console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    PROJECT & RESOURCE MANAGEMENT TOOL        ║
║    Learn & Code — Final Project              ║
╚══════════════════════════════════════════════╝
`));
            console.log('1. Login');
            console.log('2. Exit');
            console.log('');

            const { startActionIndex } = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'startActionIndex',
                    message: 'Enter option:'
                }
            ]);

            if (startActionIndex === '2') {
                console.log(chalk.blue('\nGoodbye!'));
                process.exit(0);
            }

            if (startActionIndex === '1') {
                const success = await showLoginScreen();
                if (success) {
                    while (state.getUser()?.force_password_change) {
                        await showChangePasswordScreen();
                    }
                    await showMainMenu();
                }
            }
        }
    }
};

main();
