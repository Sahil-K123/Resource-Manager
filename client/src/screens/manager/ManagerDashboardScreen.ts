import inquirer from 'inquirer';
import chalk from 'chalk';
import { getTeamByManagerId, getRecentActivityTags } from '../../services/EmployeeService.js';
import { getAllocationsByProfile } from '../../services/AllocationService.js';
import { formatDDMMMYY } from '../../utils/dateHelpers.js';
import { printHeader, createTable, printError } from '../../ui/components.js';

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

export const handleResourceDashboard = async (managerId: number) => {
    printHeader('RESOURCE DASHBOARD');

    try {
        const team = await getTeamByManagerId(managerId);
        
        for (const member of team) {
            member.allocations = await getAllocationsByProfile(member.id);
            const { totalPercentage } = calculateActiveAllocations(member.allocations);
            member.activePercentage = totalPercentage;
        }

        const inactiveTeam = team.filter((m: any) => m.is_active === false || m.is_active === 0);
        const benchTeam = team.filter((m: any) => m.activePercentage === 0 && m.is_active !== false && m.is_active !== 0);
        const activeTeam = team.filter((m: any) => m.activePercentage > 0 && m.is_active !== false && m.is_active !== 0);

        console.log(`ON BENCH  (${benchTeam.length} employees available)`);
        console.log('──────────────────────────────────────────────');
        const benchTable = createTable(['ID', 'Name', 'Department', 'Skills']);
        benchTeam.forEach((m: any) => {
            const skillsStr = m.skills?.map((s: any) => s.name).join(', ') || 'None';
            benchTable.push([m.id, m.full_name, m.department || 'N/A', skillsStr]);
        });
        console.log(benchTable.toString());

        console.log('\nALLOCATED EMPLOYEES');
        console.log('──────────────────────────────────────────────');
        const activeTable = createTable(['ID', 'Name', 'Alloc %', 'Availability']);
        let partialCount = 0;
        activeTeam.forEach((m: any) => {
            if (m.activePercentage < 100) partialCount++;
            const availStr = m.activePercentage >= 100 ? 'FULL' : `${100 - m.activePercentage}% free`;
            activeTable.push([m.id, m.full_name, `${m.activePercentage}%`, availStr]);
        });
        console.log(activeTable.toString());

        if (inactiveTeam.length > 0) {
            console.log(`\nINACTIVE EMPLOYEES (${inactiveTeam.length})`);
            console.log('──────────────────────────────────────────────');
            inactiveTeam.forEach((m: any) => {
                console.log(`  ${m.id.toString().padEnd(5)} ${m.full_name.padEnd(20)} [Deactivated]`);
            });
        }

        console.log('\n──────────────────────────────────────────────');
        console.log(`Bench: ${benchTeam.length}   |   Allocated: ${activeTeam.length} (Partial: ${partialCount})   |   Inactive: ${inactiveTeam.length}\n`);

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
                const { empIdStr } = await inquirer.prompt([{ type: 'input', name: 'empIdStr', message: 'Enter Resource ID:' }]);
                const empId = parseInt(empIdStr);
                const emp = team.find((m: any) => m.id === empId);
                if (emp) {
                    console.log(chalk.cyan(`\n── ${emp.full_name} ─────────────────────────────────`));
                    console.log(`Department     : ${emp.department}`);
                    console.log(`Current Status : ${emp.activePercentage > 0 ? 'ALLOCATED (' + emp.activePercentage + '%)' : 'BENCH'}`);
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
                    try {
                        const tags = await getRecentActivityTags(emp.id);
                        if (tags && tags.length > 0) {
                            console.log(`  ${tags.join(', ')}`);
                        } else {
                            console.log('  None');
                        }
                    } catch (err) {
                        console.log('  Failed to load activity tags');
                    }
                    console.log('');
                } else {
                    printError('Employee not found in your team.');
                }
            } else {
                break;
            }
        }

    } catch (error: any) {
        printError('Failed to load dashboard: ' + (error.response?.data?.message || error.message));
    }
};
