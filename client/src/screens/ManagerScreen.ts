import inquirer from 'inquirer';
import chalk from 'chalk';
// @ts-ignore
import Table from 'cli-table3';
import { getEmployeeByUserId, getTeamByManagerId } from '../services/EmployeeService.js';
import { getAllocationsByEmployee, createAllocation } from '../services/AllocationService.js';
import { getAllProjects } from '../services/ProjectService.js';
import { state } from '../utils/AppState.js';

// Helps calculate active status and percentage
const calculateActiveAllocations = (allocations: any[]) => {
    let totalPercentage = 0;
    const now = new Date();
    const active = allocations.filter(a => {
        const from = new Date(a.from_date);
        const to = new Date(a.to_date);
        return now >= from && now <= to;
    });

    active.forEach(a => {
        totalPercentage += a.utilisation_percentage;
    });

    return { active, totalPercentage };
};

const formatDDMMMYY = (dateStr: string) => {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate().toString().padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear().toString().substring(2)}`;
};

const parseDDMMYYYY = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

export const showManagerMenu = async () => {
    const user = state.getUser();
    if (!user) return;

    // Fetch the manager's employee record
    let managerEmployee;
    try {
        managerEmployee = await getEmployeeByUserId(user.id);
    } catch (e) {
        console.log(chalk.red('Error fetching manager profile.'));
        return;
    }

    if (!managerEmployee) {
        console.log(chalk.red('Manager profile not found. Please ask an Admin to create your Employee record.'));
        return;
    }

    while (true) {
        const nowStr = `${new Date().getDate()}-${new Date().toLocaleString('en-us', { month: 'short' })}-${new Date().getFullYear()} ${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`;
        console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
        console.log(chalk.blue(`║    Welcome, ${user.username}!  |  ${nowStr}║`));
        console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'Enter option:',
                choices: [
                    '1. Resource Dashboard',
                    '2. Allocate Resource',
                    '3. My Projects',
                    '4. Timesheets',
                    '5. AI Assistant',
                    '6. Back'
                ]
            }
        ]);

        if (action.includes('Resource Dashboard')) {
            await handleResourceDashboard(managerEmployee.id);
        } else if (action.includes('Allocate Resource')) {
            await handleAllocateResource(managerEmployee.id);
        } else if (action.includes('Back')) {
            break;
        } else {
            console.log(chalk.yellow('\nThis feature is scheduled for a later phase (Not Implemented).'));
        }
    }
};

const handleResourceDashboard = async (managerId: number) => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    RESOURCE DASHBOARD                        ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const team = await getTeamByManagerId(managerId);
        
        // Fetch allocations for all team members
        for (const member of team) {
            member.allocations = await getAllocationsByEmployee(member.id);
            const { totalPercentage } = calculateActiveAllocations(member.allocations);
            member.activePercentage = totalPercentage;
        }

        const benchTeam = team.filter((m: any) => m.activePercentage === 0);
        const activeTeam = team.filter((m: any) => m.activePercentage > 0);

        console.log(`ON BENCH  (${benchTeam.length} employees available)`);
        console.log('──────────────────────────────────────────────');
        const benchTable = new Table({
            head: ['ID', 'Name', 'Department', 'Skills'],
            chars: { 'top': '', 'top-mid': '', 'top-left': '', 'top-right': '',
                     'bottom': '', 'bottom-mid': '', 'bottom-left': '', 'bottom-right': '',
                     'left': '', 'left-mid': '', 'mid': '', 'mid-mid': '',
                     'right': '', 'right-mid': '', 'middle': '   ' }
        });
        benchTeam.forEach((m: any) => {
            const skillsStr = m.skills?.map((s: any) => s.name).join(', ') || 'None';
            benchTable.push([m.id, m.user.full_name, m.department || 'N/A', skillsStr]);
        });
        console.log(benchTable.toString());

        console.log('\nACTIVE EMPLOYEES');
        console.log('──────────────────────────────────────────────');
        const activeTable = new Table({
            head: ['ID', 'Name', 'Alloc %', 'Availability'],
            chars: { 'top': '', 'top-mid': '', 'top-left': '', 'top-right': '',
                     'bottom': '', 'bottom-mid': '', 'bottom-left': '', 'bottom-right': '',
                     'left': '', 'left-mid': '', 'mid': '', 'mid-mid': '',
                     'right': '', 'right-mid': '', 'middle': '   ' }
        });
        let partialCount = 0;
        activeTeam.forEach((m: any) => {
            if (m.activePercentage < 100) partialCount++;
            const availStr = m.activePercentage >= 100 ? 'FULL' : `${100 - m.activePercentage}% free`;
            activeTable.push([m.id, m.user.full_name, `${m.activePercentage}%`, availStr]);
        });
        console.log(activeTable.toString());

        console.log('\n──────────────────────────────────────────────');
        console.log(`Bench: ${benchTeam.length}   |   Partial: ${partialCount}\n`);

        while (true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Action:',
                    choices: [
                        { name: '[D] Drill into employee details', value: 'D' },
                        { name: '[B] Back', value: 'B' }
                    ]
                }
            ]);

            if (action === 'D') {
                const { empIdStr } = await inquirer.prompt([{ type: 'input', name: 'empIdStr', message: 'Enter Employee ID:' }]);
                const empId = parseInt(empIdStr);
                const emp = team.find((m: any) => m.id === empId);
                if (emp) {
                    console.log(chalk.cyan(`\n── ${emp.user.full_name} ─────────────────────────────────`));
                    console.log(`Department     : ${emp.department}`);
                    console.log(`Current Status : ${emp.activePercentage > 0 ? `ALLOCATED (${emp.activePercentage}%)` : 'BENCH'}`);
                    const skillsStr = emp.skills?.map((s: any) => s.name).join(', ') || 'None';
                    console.log(`Profile Skills : ${skillsStr}`);
                    
                    console.log('\nActive Allocations:');
                    if (emp.allocations && emp.allocations.length > 0) {
                        const { active } = calculateActiveAllocations(emp.allocations);
                        console.log('  Project          %     From         To');
                        active.forEach(a => {
                            console.log(`  ${(a.project_name || '').padEnd(15)}  ${a.utilisation_percentage}%   ${formatDDMMMYY(a.from_date)}    ${formatDDMMMYY(a.to_date)}`);
                        });
                    } else {
                        console.log('  None');
                    }
                    console.log('\nRecent Activity Tags (last 4 weeks):');
                    console.log('  (Timesheets not implemented yet)');
                    console.log('');
                } else {
                    console.log(chalk.red('Employee not found in your team.'));
                }
            } else {
                break;
            }
        }

    } catch (error: any) {
        console.log(chalk.red('\nFailed to load dashboard:'), error.response?.data?.message || error.message);
    }
};

const handleAllocateResource = async (managerId: number) => {
    while(true) {
        console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
        console.log(chalk.blue('║    ALLOCATE RESOURCE                         ║'));
        console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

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
                // Step 1 - Select Project
                console.log('\nStep 1 — Select Project');
                const projects = await getAllProjects();
                // Manager can only allocate to their own projects according to BRD Screen 4.2? Wait, actually they can allocate their team to ANY project.
                // Let's just ask for Project ID as BRD says "Enter project name or ID: Alpha Portal (201)"
                const { projInput } = await inquirer.prompt([{ type: 'input', name: 'projInput', message: 'Enter project ID:' }]);
                const projectId = parseInt(projInput);
                const project = projects.find((p: any) => p.id === projectId);
                if (!project) {
                    console.log(chalk.red('Project not found.'));
                    continue;
                }

                // Step 2 - Select Employee
                console.log(`\nStep 2 — Select Employee for ${project.name}`);
                const { empInput } = await inquirer.prompt([{ type: 'input', name: 'empInput', message: 'Enter employee ID from your team:' }]);
                const employeeId = parseInt(empInput);
                
                // Verify employee belongs to manager
                const team = await getTeamByManagerId(managerId);
                const employee = team.find((e: any) => e.id === employeeId);
                if (!employee) {
                    console.log(chalk.red('Employee not found in your team. You can only allocate your own team members.'));
                    continue;
                }

                // Step 3 - Allocation details
                console.log(`\nStep 3 — Details`);
                const answers = await inquirer.prompt([
                    { type: 'input', name: 'percentage', message: 'Utilisation % (1-100): ', validate: (val) => !isNaN(parseInt(val)) || 'Must be a number' },
                    { type: 'input', name: 'from_date', message: 'From Date (DD-MM-YYYY): ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' },
                    { type: 'input', name: 'to_date', message: 'To Date (DD-MM-YYYY)  : ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' }
                ]);

                await createAllocation({
                    employee_id: employeeId,
                    project_id: projectId,
                    utilisation_percentage: parseInt(answers.percentage),
                    from_date: parseDDMMYYYY(answers.from_date),
                    to_date: parseDDMMYYYY(answers.to_date)
                });

                console.log(chalk.green(`\nAllocation successful. ${employee.user.full_name} is now allocated to ${project.name} at ${answers.percentage}%.`));

            } catch (error: any) {
                console.log(chalk.red('\nAllocation Failed:'), error.response?.data?.message || error.message);
            }
        } else if (path.includes('Find resource using AI')) {
            console.log(chalk.yellow('\nAI Assistant integration is scheduled for Phase 8.'));
        } else if (path.includes('End an existing allocation')) {
            console.log(chalk.yellow('\nTo be implemented...'));
        } else {
            break;
        }
    }
};
