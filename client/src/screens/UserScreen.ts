import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { createUser, getAllUsers, deactivateUser } from '../services/UserService.js';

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
            console.log(chalk.yellow('\nFeature coming soon...'));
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
        const table = new Table({
            head: ['ID', 'Name', 'Username', 'Role', 'Status'],
            style: { head: ['cyan'] }
        });

        users.forEach((u: any) => {
            table.push([u.id, u.full_name, u.username, u.role, u.status]);
        });

        console.log(table.toString());
        
        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch users.'));
    }
};

const handleDeactivateUser = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    DEACTIVATE USER                           ║
╚══════════════════════════════════════════════╝
`));
    const { userId } = await inquirer.prompt([
        { type: 'input', name: 'userId', message: 'Enter User ID:' }
    ]);

    try {
        await deactivateUser(parseInt(userId));
        console.log(chalk.green('\nUser deactivated. ✓'));
    } catch (error: any) {
        console.log(chalk.red('\nFailed to deactivate user.'));
    }
};
