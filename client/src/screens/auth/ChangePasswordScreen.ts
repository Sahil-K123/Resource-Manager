import inquirer from 'inquirer';
import chalk from 'chalk';
import apiClient from '../../utils/apiClient.js';
import { state } from '../../utils/AppState.js';

export const showChangePasswordScreen = async (): Promise<void> => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    CHANGE PASSWORD                           ║
║    You must set a new password to continue.  ║
╚══════════════════════════════════════════════╝
`));

    const answers = await inquirer.prompt([
        {
            type: 'password',
            name: 'newPassword',
            message: 'Enter new password:',
            mask: '*',
            validate: (input: string) => input.length >= 6 ? true : 'Password must be at least 6 characters'
        },
        {
            type: 'password',
            name: 'confirmPassword',
            message: 'Confirm new password:',
            mask: '*',
            validate: (input: string, hash: any) => input === hash.newPassword ? true : 'Passwords do not match'
        }
    ]);

    try {
        const response = await apiClient.post('/auth/change-password', {
            newPassword: answers.newPassword
        });

        state.setForcePasswordChange(false);
        console.log(chalk.green(`\nPassword updated. Welcome! ✓`));
    } catch (error: any) {
        console.log(chalk.red(`\nChange password failed: ${error.response?.data?.message || 'Server error'}`));
    }
};
