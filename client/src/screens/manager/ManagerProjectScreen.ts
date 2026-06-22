import inquirer from 'inquirer';
import chalk from 'chalk';
import { getAllProjects } from '../../services/ProjectService.js';
import { formatDDMMMYY } from '../../utils/dateHelpers.js';
import { printHeader, createTable, printError } from '../../ui/components.js';

export const handleMyProjects = async (managerId: number) => {
    printHeader('MY PROJECTS');

    try {
        const projects = await getAllProjects(managerId);
        
        if (!projects || projects.length === 0) {
            console.log(chalk.yellow('You have no projects assigned as manager.'));
            await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
            return;
        }

        const table = createTable(['ID', 'Project', 'End Date', 'Health']);

        projects.forEach((p: any) => {
            let health = '[GOOD]';
            if (p.status === 'ON_HOLD') health = '[HOLD]';
            else if (p.status === 'COMPLETED') health = '[DONE]';
            
            table.push([p.id, p.name, formatDDMMMYY(p.end_date), health]);
        });

        console.log(table.toString());
        
        while(true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Action:',
                    choices: [
                        { name: '[V] View Project Details', value: 'V' },
                        { name: '[B] Back', value: 'B' }
                    ]
                }
            ]);

            if (action === 'V') {
                const { projIdStr } = await inquirer.prompt([{ type: 'input', name: 'projIdStr', message: 'Enter Project ID:' }]);
                const projId = parseInt(projIdStr);
                const proj = projects.find((p: any) => p.id === projId);
                if (proj) {
                    console.log(chalk.cyan(`\n── ${proj.name} ─────────────────────────────────`));
                    console.log(`Status     : ${proj.status}`);
                    console.log(`Start Date : ${formatDDMMMYY(proj.start_date)}`);
                    console.log(`End Date   : ${formatDDMMMYY(proj.end_date)}`);
                    console.log(`Client     : ${proj.client_name}`);
                    
                    console.log('\nMilestones:');
                    console.log('  Milestone          Due Date       Status');
                    console.log('  (No milestones defined)');
                    
                    console.log('\n');
                    const { drillAction } = await inquirer.prompt([
                        {
                            type: 'list',
                            name: 'drillAction',
                            message: 'Action:',
                            choices: [
                                { name: '[A] Get AI Risk Summary', value: 'A' },
                                { name: '[B] Back', value: 'B' }
                            ]
                        }
                    ]);
                    if (drillAction === 'A') {
                        console.log(chalk.yellow(`\n AI is analyzing project risks for ${proj.name}...`));
                        try {
                            const { getRiskSummary } = await import('../../services/AIService.js');
                            const { summary } = await getRiskSummary(proj.id);
                            console.log(chalk.cyan(`\n── AI Risk Summary — ${proj.name} ────────────────────`));
                            console.log(`\n"${summary}"\n`);
                            console.log(chalk.yellow('  Note: This summary is AI-generated from milestone and timesheet data.\n'));
                        } catch (error: any) {
                            printError('Failed to get AI Risk Summary: ' + (error.response?.data?.message || error.message));
                        }
                        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
                    }
                } else {
                    printError('Project not found in your list.');
                }
            } else {
                break;
            }
        }
    } catch (error: any) {
        printError('Failed to load projects: ' + error.message);
    }
};
