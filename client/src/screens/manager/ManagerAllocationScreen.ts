import inquirer from 'inquirer';
import chalk from 'chalk';
import { getTeamByManagerId } from '../../services/EmployeeService.js';
import { createAllocation, getAllocationsByProject, endAllocation } from '../../services/AllocationService.js';
import { getAllProjects } from '../../services/ProjectService.js';
import { state } from '../../utils/AppState.js';
import { parseDDMMYYYY, formatDDMMMYY } from '../../utils/dateHelpers.js';
import { printHeader, createTable, printError, printSuccess } from '../../ui/components.js';

export const handleAllocateResource = async (managerId: number) => {
    while(true) {
        printHeader('ALLOCATE RESOURCE');

        const { path } = await inquirer.prompt([
            {
                type: 'list',
                name: 'path',
                message: 'Enter option:',
                choices: [
                    '1. Find resource using AI (recommended)',
                    '2. Allocate directly (I already know who I want)',
                    '3. End an existing allocation',
                    '4. Back'
                ]
            }
        ]);

        if (path.includes('Allocate directly')) {
            try {
                console.log('\nStep 1 — Select Project');
                const projects = await getAllProjects();
                const { projInput } = await inquirer.prompt([{ type: 'input', name: 'projInput', message: 'Enter project ID:' }]);
                const projectId = parseInt(projInput);
                const project = projects.find((p: any) => p.id === projectId);
                if (!project) {
                    printError('Project not found.');
                    continue;
                }

                console.log(`\nStep 2 — Select Employee for ${project.name}`);
                const { empInput } = await inquirer.prompt([{ type: 'input', name: 'empInput', message: 'Enter Resource ID from your team:' }]);
                const employeeId = parseInt(empInput);
                
                const team = await getTeamByManagerId(managerId);
                const employee = team.find((e: any) => e.id === employeeId);
                if (!employee) {
                    printError('Employee not found in your team. You can only allocate your own team members.');
                    continue;
                }

                console.log(`\nStep 3 — Details`);
                const answers = await inquirer.prompt([
                    { type: 'input', name: 'percentage', message: 'Utilisation % (1-100): ', validate: (val) => !isNaN(parseInt(val)) || 'Must be a number' },
                    { type: 'input', name: 'from_date', message: 'From Date (DD-MM-YYYY): ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' },
                    { type: 'input', name: 'to_date', message: 'To Date (DD-MM-YYYY)  : ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' }
                ]);

                await createAllocation({
                    profile_id: employeeId,
                    project_id: projectId,
                    utilisation_percentage: parseInt(answers.percentage),
                    from_date: parseDDMMYYYY(answers.from_date),
                    to_date: parseDDMMYYYY(answers.to_date)
                });

                printSuccess(`Allocation successful. ${employee.full_name} is now allocated to ${project.name} at ${answers.percentage}%.`);

            } catch (error: any) {
                printError('Allocation Failed: ' + (error.response?.data?.message || error.message));
            }
        } else if (path.includes('Find resource using AI')) {
            try {
                console.log('\nStep 1 — Select Project');
                const projects = await getAllProjects();
                const projectChoices = projects.map((p: any) => `${p.name} (${p.id})`);
                const { projInput } = await inquirer.prompt([{
                    type: 'list',
                    name: 'projInput',
                    message: 'Select Project:',
                    choices: [...projectChoices, 'Back']
                }]);
                if (projInput === 'Back') continue;
                const matchProj = projInput.match(/\((\d+)\)$/);
                if (!matchProj) continue;
                const projectId = parseInt(matchProj[1]);
                const project = projects.find((p: any) => p.id === projectId);
                if (!project) {
                    printError('Project not found.');
                    continue;
                }

                let selectedEmployee = null;
                while (true) {
                    console.log('\nStep 2 — Describe your requirement');
                    const { requirement } = await inquirer.prompt([
                        {
                            type: 'input',
                            name: 'requirement',
                            message: 'Type what kind of resource you need:',
                            validate: (val) => val.trim().length > 0 || 'Must enter requirement'
                        }
                    ]);

                    console.log(chalk.yellow('\nSearching... (AI matching in progress)'));

                    const { matchSkills } = await import('../../services/AIService.js');
                    const { recommendation, matches } = await matchSkills(requirement);

                    if (!matches || matches.length === 0) {
                        console.log(chalk.yellow('\nNo AI-matched results found.'));
                        if (recommendation) {
                            console.log(recommendation);
                        }
                        const { retry } = await inquirer.prompt([
                            {
                                type: 'confirm',
                                name: 'retry',
                                message: 'Would you like to search again?',
                                default: true
                            }
                        ]);
                        if (retry) continue;
                        break;
                    }

                    console.log('\n──────────────────────────────────────────────');
                    console.log('AI-MATCHED RESULTS');
                    console.log('──────────────────────────────────────────────');
                    const matchTable = createTable(['#', 'Name', 'Skills Match', 'Availability', 'Recent Activity']);

                    matches.forEach((m: any, idx: number) => {
                        matchTable.push([
                            idx + 1,
                            m.name,
                            m.skillsMatch || 'N/A',
                            m.availability || 'N/A',
                            m.recentActivity || 'N/A'
                        ]);
                    });
                    console.log(matchTable.toString());
                    console.log('\nNote: Suggestions are AI-generated. Verify before confirming.');
                    console.log('──────────────────────────────────────────────');

                    const { selection } = await inquirer.prompt([
                        {
                            type: 'input',
                            name: 'selection',
                            message: `Select employee (enter #, or 0 to search again):`,
                            validate: (val) => {
                                const n = parseInt(val);
                                return (!isNaN(n) && n >= 0 && n <= matches.length) || 'Invalid selection';
                            }
                        }
                    ]);

                    const selIdx = parseInt(selection) - 1;
                    if (selIdx < 0) continue;

                    selectedEmployee = matches[selIdx];
                    break;
                }

                if (!selectedEmployee) continue;

                console.log(`\n── ${selectedEmployee.name} ─────────────────────────────────`);
                console.log(`Current Availability: ${selectedEmployee.availability}`);

                console.log('\nSet Allocation:');
                const answers = await inquirer.prompt([
                    { type: 'input', name: 'percentage', message: 'Utilisation % (1-100): ', validate: (val) => !isNaN(parseInt(val)) || 'Must be a number' },
                    { type: 'input', name: 'from_date', message: 'From Date (DD-MM-YYYY): ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' },
                    { type: 'input', name: 'to_date', message: 'To Date (DD-MM-YYYY)  : ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' }
                ]);

                console.log('\nValidating...');
                const { confirmAlloc } = await inquirer.prompt([
                    {
                        type: 'list',
                        name: 'confirmAlloc',
                        message: 'Action:',
                        choices: [
                            { name: '[C] Confirm Allocation', value: 'C' },
                            { name: '[B] Back', value: 'B' }
                        ]
                    }
                ]);

                if (confirmAlloc === 'C') {
                    await createAllocation({
                        profile_id: selectedEmployee.employeeId,
                        project_id: projectId,
                        utilisation_percentage: parseInt(answers.percentage),
                        from_date: parseDDMMYYYY(answers.from_date),
                        to_date: parseDDMMYYYY(answers.to_date)
                    });
                    printSuccess(`Allocation saved. ${selectedEmployee.name} → ${project.name} (${answers.percentage}%, ${answers.from_date} to ${answers.to_date}) ✓`);
                }

            } catch (error: any) {
                printError('AI Allocation Failed: ' + (error.response?.data?.message || error.message));
            }
        } else if (path.includes('End an existing allocation')) {
            try {
                printHeader('END ALLOCATION');

                const projects = await getAllProjects();
                const projectChoices = projects.map((p: any) => `${p.name} (${p.id})`);
                const { projInput } = await inquirer.prompt([{
                    type: 'list',
                    name: 'projInput',
                    message: 'Select Project:',
                    choices: [...projectChoices, 'Back']
                }]);
                
                if (projInput === 'Back') continue;
                
                const match = projInput.match(/\((\d+)\)$/);
                if (!match) continue;
                const projectId = parseInt(match[1]);
                const project = projects.find((p: any) => p.id === projectId);
                if (!project) {
                    printError('Project not found.');
                    continue;
                }

                if (state.getUser()?.role === 'Manager' && project.manager_id !== managerId) {
                    printError('Only the Manager who owns the project can end allocations on that project.');
                    continue;
                }

                const allAllocations = await getAllocationsByProject(projectId);
                const now = new Date();
                const activeAllocations = allAllocations.filter((a: any) => {
                    const from = new Date(a.from_date);
                    const to = new Date(a.to_date);
                    return now >= from && now <= to;
                });
                
                if (activeAllocations.length === 0) {
                    console.log(chalk.yellow('\nNo active allocations found on this project.'));
                    continue;
                }

                console.log(chalk.cyan('\nActive Allocations on this project:'));
                const table = createTable(['#', 'Employee', '%', 'From', 'To']);
                activeAllocations.forEach((a: any, idx: number) => {
                    table.push([
                        `${idx + 1}.`,
                        a.employee_name,
                        `${a.utilisation_percentage}%`,
                        formatDDMMMYY(a.from_date),
                        formatDDMMMYY(a.to_date)
                    ]);
                });
                console.log(table.toString());
                console.log('──────────────────────────────────────────────');

                const { selection } = await inquirer.prompt([
                    {
                        type: 'input',
                        name: 'selection',
                        message: 'Select allocation to end (number or 0 to back):',
                        validate: val => {
                            const n = parseInt(val);
                            return (!isNaN(n) && n >= 0 && n <= activeAllocations.length) || 'Invalid selection';
                        }
                    }
                ]);
                const selIdx = parseInt(selection) - 1;
                if (selIdx < 0) continue;
                
                const targetAlloc = activeAllocations[selIdx];
                
                console.log(chalk.yellow(`\nEnd ${targetAlloc.employee_name}'s allocation on ${project.name}?`));
                const todayStr = formatDDMMMYY(new Date().toISOString());
                console.log(chalk.yellow(`Set end date to today (${todayStr})?`));
                
                const { confirmEnd } = await inquirer.prompt([
                    {
                        type: 'list',
                        name: 'confirmEnd',
                        message: 'Action:',
                        choices: [
                            { name: '[Y] Yes, End Now', value: 'Y' },
                            { name: '[B] Back', value: 'B' }
                        ]
                    }
                ]);
                
                if (confirmEnd === 'Y') {
                    await endAllocation(targetAlloc.id);
                    printSuccess(`Allocation ended. ${targetAlloc.employee_name} freed from ${project.name} as of today. ✓`);
                }

            } catch (error: any) {
                printError('Failed to end allocation: ' + (error.response?.data?.message || error.message));
            }
        } else {
            break;
        }
    }
};
