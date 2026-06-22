import inquirer from 'inquirer';
import chalk from 'chalk';
import apiClient from '../../utils/apiClient.js';

export const showSystemConfigScreen = async () => {
    while (true) {
        try {
            const { data: settings } = await apiClient.get('/system/config');

            console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    SYSTEM CONFIGURATION                      ║
╚══════════════════════════════════════════════╝
`));
            console.log('Current Settings:');
            console.log(`  LLM Provider        :  ${settings.LLM_PROVIDER}`);
            console.log(`  LLM API Key         :  ${'*'.repeat(20)}`);
            console.log(`  Scheduler Interval  :  ${settings.SCHEDULER_INTERVAL_HOURS} hours`);
            console.log(`  Max Weekly Hours    :  ${settings.MAX_WEEKLY_HOURS}\n`);

            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Select action:',
                    choices: [
                        '1. Update LLM API Key',
                        '2. Change LLM Provider (Gemini / Groq)',
                        '3. Update Scheduler Interval',
                        '4. Update Max Weekly Hours',
                        '5. Back'
                    ]
                }
            ]);

            if (action.includes('Back')) {
                break;
            }

            if (action.includes('Update LLM API Key')) {
                const { newKey } = await inquirer.prompt([{
                    type: 'input',
                    name: 'newKey',
                    message: 'Enter new API Key:'
                }]);
                if (newKey) {
                    await apiClient.put('/system/config', { LLM_API_KEY: newKey });
                    console.log(chalk.green('\nAPI Key updated successfully.'));
                }
            } else if (action.includes('Change LLM Provider')) {
                const { provider } = await inquirer.prompt([{
                    type: 'list',
                    name: 'provider',
                    message: 'Select LLM Provider:',
                    choices: ['groq', 'gemini']
                }]);
                await apiClient.put('/system/config', { LLM_PROVIDER: provider });
                console.log(chalk.green(`\nLLM Provider updated to ${provider}.`));
            } else if (action.includes('Update Scheduler Interval')) {
                const { hours } = await inquirer.prompt([{
                    type: 'input',
                    name: 'hours',
                    message: 'Enter interval in hours (e.g., 4 or 24):',
                    validate: val => !isNaN(parseInt(val)) && parseInt(val) > 0 ? true : 'Please enter a valid positive number'
                }]);
                await apiClient.put('/system/config', { SCHEDULER_INTERVAL_HOURS: hours });
                console.log(chalk.green('\nScheduler interval updated successfully.'));
            } else if (action.includes('Update Max Weekly Hours')) {
                const { hours } = await inquirer.prompt([{
                    type: 'input',
                    name: 'hours',
                    message: 'Enter max weekly hours (e.g., 40):',
                    validate: val => !isNaN(parseInt(val)) && parseInt(val) > 0 ? true : 'Please enter a valid positive number'
                }]);
                await apiClient.put('/system/config', { MAX_WEEKLY_HOURS: hours });
                console.log(chalk.green('\nMax weekly hours updated successfully.'));
            }
        } catch (error: any) {
            console.error(chalk.red('\nFailed to load or update system configuration.'));
            if (error.response?.data?.message) {
                console.error(chalk.red(`Server: ${error.response.data.message}`));
            }
            break;
        }
    }
};
