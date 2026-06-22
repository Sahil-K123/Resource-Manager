import inquirer from 'inquirer';
import chalk from 'chalk';
// @ts-ignore
import Table from 'cli-table3';
import { matchSkills, getRiskSummary, teamBuilder } from '../../services/AIService.js';
import { getAllProjects } from '../../services/ProjectService.js';
import { createAllocation } from '../../services/AllocationService.js';

export const showAIScreen = async () => {
    while (true) {
        console.log(chalk.magenta('\n╔══════════════════════════════════════════════╗'));
        console.log(chalk.magenta('║     AI ASSISTANT                         ║'));
        console.log(chalk.magenta('╚══════════════════════════════════════════════╝\n'));

        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'How can I help you today?',
                choices: [
                    '1. Find the best employee for a role (Skill Matcher)',
                    '2. Analyze project risks from timesheets (Risk Summary)',
                    '3. Staff a project team (Team Builder)',
                    '4. Back'
                ]
            }
        ]);

        if (action.includes('Skill Matcher')) {
            await handleSkillMatcher();
        } else if (action.includes('Risk Summary')) {
            await handleRiskSummary();
        } else if (action.includes('Team Builder')) {
            await handleTeamBuilder();
        } else {
            break;
        }
    }
};

const handleSkillMatcher = async () => {
    console.log(chalk.cyan('\n── Skill Matcher ──────────────────────────────'));
    console.log('Describe the role or skills you are looking for in natural language.');
    console.log('Example: "I need a Senior frontend developer who knows React and TypeScript"');

    const { prompt } = await inquirer.prompt([
        {
            type: 'input',
            name: 'prompt',
            message: 'Your requirement:',
            validate: (input) => input.trim().length > 0 ? true : 'Please enter a requirement.'
        }
    ]);

    console.log(chalk.yellow('\n AI is searching the bench and analyzing skills...'));

    try {
        const { recommendation } = await matchSkills(prompt);
        console.log(chalk.green('\n✅ AI Recommendation:'));
        console.log('──────────────────────────────────────────────');
        console.log(recommendation);
        console.log('──────────────────────────────────────────────');
        console.log(chalk.yellow('[WARNING]  Disclaimer: This is an AI-generated suggestion and requires human validation.'));
        console.log('');
    } catch (error: any) {
        const detail = error.response?.data?.error || error.response?.data?.message || error.message;
        console.log(chalk.red('\nFailed to get AI recommendation:'), detail);
        if (detail?.includes('429') || detail?.includes('quota')) {
            console.log(chalk.yellow('[WARNING]  Rate limit hit. Please wait 60 seconds and try again.'));
        }
    }
};

const handleRiskSummary = async () => {
    console.log(chalk.cyan('\n── Project Risk Summary ───────────────────────'));

    try {
        const projects = await getAllProjects();
        if (projects.length === 0) {
            console.log(chalk.yellow('No projects available in the system.'));
            return;
        }

        const choices = projects.map((p: any) => ({ name: `${p.name} (ID: ${p.id})`, value: p.id }));
        choices.push({ name: 'Cancel', value: -1 });

        const { projectId } = await inquirer.prompt([
            {
                type: 'list',
                name: 'projectId',
                message: 'Select a project to analyze:',
                choices
            }
        ]);

        if (projectId === -1) return;

        const project = projects.find((p: any) => p.id === projectId);

        console.log(chalk.yellow(`\n AI is reading recent timesheet tags for ${project.name}...`));

        const { summary } = await getRiskSummary(projectId);

        console.log(chalk.green(`\n✅ AI Risk Summary for ${project.name}:`));
        console.log('──────────────────────────────────────────────');
        console.log(summary);
        console.log('──────────────────────────────────────────────');
        console.log(chalk.yellow('[WARNING]  Disclaimer: This is an AI-generated summary and requires human validation.'));
        console.log('');

    } catch (error: any) {
        const detail = error.response?.data?.error || error.response?.data?.message || error.message;
        console.log(chalk.red('\nFailed to get AI risk summary:'), detail);
        if (detail?.includes('429') || detail?.includes('quota')) {
            console.log(chalk.yellow('[WARNING]  Rate limit hit. Please wait 60 seconds and try again.'));
        }
    }
};

const handleTeamBuilder = async () => {
    console.log(chalk.cyan('\n── Team Builder ───────────────────────────────'));

    try {
        const projects = await getAllProjects();
        if (projects.length === 0) {
            console.log(chalk.yellow('No projects available in the system.'));
            return;
        }

        const projectChoices = projects.map((p: any) => ({ name: `${p.name} (ID: ${p.id})`, value: p.id }));
        projectChoices.push({ name: 'Cancel', value: -1 });

        const { projectId } = await inquirer.prompt([
            {
                type: 'list',
                name: 'projectId',
                message: 'Select a project to staff:',
                choices: projectChoices
            }
        ]);

        if (projectId === -1) return;

        const project = projects.find((p: any) => p.id === projectId);

        const { rolesCountStr } = await inquirer.prompt([
            {
                type: 'input',
                name: 'rolesCountStr',
                message: 'How many roles do you want to define for the team (1-5)?',
                validate: (val) => {
                    const n = parseInt(val);
                    return (!isNaN(n) && n >= 1 && n <= 5) || 'Enter a number between 1 and 5';
                }
            }
        ]);
        const rolesCount = parseInt(rolesCountStr);

        const roles: any[] = [];
        for (let i = 0; i < rolesCount; i++) {
            console.log(chalk.cyan(`\nDefine Role #${i + 1}:`));
            const answers = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'roleName',
                    message: 'Role Name (e.g. Frontend Developer):',
                    validate: (val) => val.trim().length > 0 || 'Must enter role name'
                },
                {
                    type: 'input',
                    name: 'requiredSkills',
                    message: 'Required Skills (comma-separated, e.g. React, TypeScript):',
                    validate: (val) => val.trim().length > 0 || 'Must enter required skills'
                }
            ]);

            roles.push({
                roleName: answers.roleName.trim(),
                requiredSkills: answers.requiredSkills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
            });
        }

        console.log(chalk.yellow('\n AI is matching resources and resolving constraints...'));

        const result = await teamBuilder(roles);
        const assignments = result.assignments || [];
        const gaps = result.gaps || [];

        console.log(chalk.green(`\n✅ Proposed Staffing Sheet for ${project.name}:`));
        console.log('──────────────────────────────────────────────────────');

        const staffingTable = new Table({
            head: ['Role', 'Resource Assigned', 'Status / Match Details'],
            chars: {
                'top': '', 'top-mid': '', 'top-left': '', 'top-right': '',
                'bottom': '', 'bottom-mid': '', 'bottom-left': '', 'bottom-right': '',
                'left': '', 'left-mid': '', 'mid': '', 'mid-mid': '',
                'right': '', 'right-mid': '', 'middle': '   '
            }
        });

        assignments.forEach((a: any) => {
            staffingTable.push([
                chalk.cyan(a.roleName),
                chalk.white(`${a.name} (ID: ${a.employeeId})`),
                chalk.green(a.matchReason || 'Match found')
            ]);
        });

        gaps.forEach((g: any) => {
            staffingTable.push([
                chalk.red(g.roleName),
                chalk.red(`[UNSTAFFED - ${g.gapType}]`),
                chalk.yellow(g.details || 'No matching resources found')
            ]);
        });

        console.log(staffingTable.toString());
        console.log('──────────────────────────────────────────────────────');
        console.log(chalk.yellow('[WARNING]  Disclaimer: Suggestions are AI-generated. Verify details before confirming.\n'));

        if (assignments.length > 0) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Staffing Actions:',
                    choices: [
                        { name: '[S] Save and Allocate Proposed Team', value: 'S' },
                        { name: '[B] Back to Menu', value: 'B' }
                    ]
                }
            ]);

            if (action === 'S') {
                console.log(chalk.cyan('\nSetting up allocations...'));

                const dateAnswers = await inquirer.prompt([
                    {
                        type: 'input',
                        name: 'from_date',
                        message: 'Allocation Start Date (DD-MM-YYYY):',
                        validate: (val) => {
                            const parts = val.split('-');
                            return (parts.length === 3) || 'Invalid date';
                        }
                    },
                    {
                        type: 'input',
                        name: 'to_date',
                        message: 'Allocation End Date (DD-MM-YYYY):',
                        validate: (val) => {
                            const parts = val.split('-');
                            return (parts.length === 3) || 'Invalid date';
                        }
                    }
                ]);

                const parseDDMMYYYY = (dateStr: string) => {
                    const parts = dateStr.split('-');
                    return `${parts[2]}-${parts[1]}-${parts[0]}`;
                };

                const fromDate = parseDDMMYYYY(dateAnswers.from_date);
                const toDate = parseDDMMYYYY(dateAnswers.to_date);

                let successCount = 0;
                for (const assign of assignments) {
                    try {
                        await createAllocation({
                            profile_id: assign.employeeId,
                            project_id: projectId,
                            utilisation_percentage: 100, // Default to 100% or we could prompt
                            from_date: fromDate,
                            to_date: toDate
                        });
                        console.log(chalk.green(`✓ Allocated ${assign.name} to ${project.name} (100%)`));
                        successCount++;
                    } catch (e: any) {
                        console.log(chalk.red(`✗ Failed to allocate ${assign.name}:`), e.response?.data?.message || e.message);
                    }
                }
                console.log(chalk.green(`\nFinished! Successfully allocated ${successCount} of ${assignments.length} employees.`));
                await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to continue [B]' }]);
            }
        } else {
            await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
        }

    } catch (error: any) {
        console.log(chalk.red('\nFailed to run Team Builder:'), error.response?.data?.message || error.message);
        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
    }
};
