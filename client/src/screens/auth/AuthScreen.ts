import inquirer from 'inquirer';
import chalk from 'chalk';
import apiClient from '../../utils/apiClient.js';
import { state } from '../../utils/AppState.js';

export const showLoginScreen = async (): Promise<boolean> => {
    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'username',
            message: 'Username:',
            validate: (input: string) => input ? true : 'Username cannot be empty'
        },
        {
            type: 'password',
            name: 'password',
            message: 'Password:',
            mask: '*',
            validate: (input: string) => input ? true : 'Password cannot be empty'
        }
    ]);

    try {
        const response = await apiClient.post('/auth/login', {
            username: answers.username,
            password: answers.password
        });

        const { token, user } = response.data;
        state.setAuth(token, user);
        
        console.log(chalk.green(`\nLogin successful! Welcome, ${user.role} (${user.username})`));
        return true;
    } catch (error: any) {
        console.log(chalk.red(`\nLogin failed: ${error.response?.data?.message || 'Server error'}`));
        return false;
    }
};
