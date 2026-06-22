import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { createUser, getAllUsers, deactivateUser } from '../../services/UserService.js';

export const showUserMenu = async () => {
    while (true) {
        console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    MANAGE USERS                              ║
╚══════════════════════════════════════════════╝
`));
        console.log('1. Create User Account');
        console.log('2. View All Users');
        console.log('3. Reset User Password');
        console.log('4. Deactivate User Account');
        console.log('5. Back\n');

        const { actionIndex } = await inquirer.prompt([{
            type: 'input',
            name: 'actionIndex',
            message: 'Enter option:'
        }]);

        if (actionIndex === '1') {
            await createNewUser();
        } else if (actionIndex === '2') {
            await viewAllUsers();
        } else if (actionIndex === '3') {
            await resetUserPassword();
        } else if (actionIndex === '4') {
            await handleDeactivateUser();
        } else if (actionIndex === '5') {
            break;
        } else {
            console.log(chalk.red('\nInvalid option.'));
        }
    }
};

const createNewUser = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    CREATE USER ACCOUNT                       ║
╚══════════════════════════════════════════════╝
`));
    const answers = await inquirer.prompt([
        { type: 'input', name: 'full_name', message: 'Full Name:' },
        { type: 'input', name: 'email', message: 'Email:' },
        { type: 'input', name: 'username', message: 'Username:' },
        { type: 'password', name: 'password', message: 'Temporary Password:' },
        { type: 'input', name: 'roleChoice', message: 'Role: (1) Admin  (2) Manager  (3) Employee\nEnter choice:' }
    ]);

    let role = '';
    if (answers.roleChoice === '1') role = 'Admin';
    else if (answers.roleChoice === '2') role = 'Manager';
    else if (answers.roleChoice === '3') role = 'Employee';
    else {
        console.log(chalk.red('\nInvalid role choice.'));
        return;
    }

    try {
        await createUser({
            full_name: answers.full_name,
            email: answers.email,
            username: answers.username,
            password: answers.password,
            role: role
        });
        console.log(chalk.green('\nUser account created successfully. ✓'));
    } catch (error: any) {
        console.log(chalk.red(`\nFailed to create user: ${error.response?.data?.message || error.message}`));
    }
};

const viewAllUsers = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    ALL USERS                                 ║
╚══════════════════════════════════════════════╝
`));
    try {
        const users = await getAllUsers();
        const { getAllProfiles } = await import('../../services/EmployeeService.js');
        const profiles = await getAllProfiles().catch(() => []);

        const table = new Table({
            head: ['ID', 'Username', 'Role', 'Status'],
            style: { head: ['cyan'] }
        });

        let activeCount = 0;
        let inactiveCount = 0;
        let benchCount = 0;

        users.forEach((u: any) => {
            let statusStr = '';
            
            if (!u.is_active) {
                statusStr = chalk.red('INACTIVE');
                inactiveCount++;
            } else {
                if (u.role?.toUpperCase() === 'EMPLOYEE') {
                    const profile = profiles.find((p: any) => p.user_id === u.id);
                    if (profile) {
                        const rawStatus = profile.status || 'Bench';
                        const displayStatus = rawStatus.toUpperCase();
                        if (displayStatus === 'ALLOCATED') {
                            statusStr = chalk.green('ALLOCATED');
                            activeCount++; // count allocated as active
                        } else {
                            statusStr = chalk.yellow('BENCH');
                            benchCount++;
                        }
                    } else {
                        statusStr = chalk.yellow('BENCH');
                        benchCount++;
                    }
                } else {
                    statusStr = chalk.green('ACTIVE');
                    activeCount++;
                }
            }

            table.push([u.id, u.username, u.role ? u.role.toUpperCase() : 'UNKNOWN', statusStr]);
        });

        console.log(table.toString());
        console.log(chalk.yellow(`Summary - Total: ${users.length} | Allocated/Active: ${activeCount} | Bench: ${benchCount} | Inactive: ${inactiveCount}`));
        
        const { action } = await inquirer.prompt([{ 
            type: 'input', 
            name: 'action', 
            message: 'Enter R to Reactivate a user, or press Enter to go back [B]:' 
        }]);

        if (action.toUpperCase() === 'R') {
            const { userId } = await inquirer.prompt([{ type: 'input', name: 'userId', message: 'Enter User ID to reactivate:' }]);
            const { reactivateUser } = await import('../../services/UserService.js');
            try {
                await reactivateUser(parseInt(userId));
                console.log(chalk.green('\nUser reactivated successfully. ✓'));
            } catch (err) {
                console.log(chalk.red('\nFailed to reactivate user.'));
            }
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch users.'));
    }
};

const resetUserPassword = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    RESET USER PASSWORD                       ║
╚══════════════════════════════════════════════╝
`));
    const { identifier } = await inquirer.prompt([
        { type: 'input', name: 'identifier', message: 'Enter Username or ID:' }
    ]);
    try {
        const users = await getAllUsers();
        const user = users.find((u: any) => u.username === identifier || u.id.toString() === identifier);
        
        if (!user) {
            console.log(chalk.red('\nUser not found.'));
            return;
        }

        console.log(chalk.blue(`\nUser Details:`));
        console.log(`Name: ${user.full_name}`);
        console.log(`Role: ${user.role}`);
        console.log(`Status: ${user.is_active ? 'ACTIVE' : 'INACTIVE'}\n`);

        const { tempPassword } = await inquirer.prompt([
            { type: 'password', name: 'tempPassword', message: 'Enter New Temporary Password:' }
        ]);

        const { resetPassword } = await import('../../services/UserService.js');
        await resetPassword(identifier, tempPassword);
        console.log(chalk.green('\nPassword reset successfully. User will be forced to change it on next login. ✓'));
    } catch (error: any) {
        console.log(chalk.red(`\nFailed to reset password: ${error.response?.data?.message || error.message}`));
    }
};

const handleDeactivateUser = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    DEACTIVATE USER                           ║
╚══════════════════════════════════════════════╝
`));
    const { identifier } = await inquirer.prompt([
        { type: 'input', name: 'identifier', message: 'Enter Username or ID:' }
    ]);

    try {
        const users = await getAllUsers();
        const user = users.find((u: any) => u.username === identifier || u.id.toString() === identifier);
        
        if (!user) {
            console.log(chalk.red('\nUser not found.'));
            return;
        }

        console.log(chalk.blue(`\nUser Details:`));
        console.log(`Name: ${user.full_name}`);
        console.log(`Role: ${user.role}`);
        console.log(`Status: ${user.is_active ? 'ACTIVE' : 'INACTIVE'}\n`);

        const { confirm } = await inquirer.prompt([
            { type: 'confirm', name: 'confirm', message: 'Are you sure you want to deactivate this user?', default: false }
        ]);

        if (confirm) {
            await deactivateUser(identifier);
            console.log(chalk.green('\nUser account deactivated. They can no longer log in. ✓'));
        } else {
            console.log(chalk.yellow('\nDeactivation cancelled.'));
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to deactivate user.'));
    }
};
