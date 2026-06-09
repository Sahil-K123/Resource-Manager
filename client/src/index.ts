import { input } from '@inquirer/prompts';
import chalk from 'chalk';

async function main() {
    console.clear();
    console.log(chalk.blue.bold('╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue.bold('║    PROJECT & RESOURCE MANAGEMENT TOOL        ║'));
    console.log(chalk.blue.bold('╚══════════════════════════════════════════════╝\n'));

    const answer = await input({ message: 'Welcome! Press enter to continue or type "exit" to quit:' });
    
    if (answer.toLowerCase() === 'exit') {
        console.log('Goodbye!');
        process.exit(0);
    } else {
        console.log('App initialization complete. Flow coming soon...');
    }
}

main().catch(console.error);
