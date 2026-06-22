import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { 
    getAllProfiles, 
    updateProfileDepartment, 
    assignManager, 
    getProfileSkills, 
    addProfileSkill,
    updateProfileSkill,
    removeProfileSkill
} from '../../services/EmployeeService.js';
import { TimesheetScreen } from '../shared/TimesheetScreen.js';

export const showEmployeeMenu = async () => {
    while (true) {
        console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    MANAGE RESOURCES                          ║
╚══════════════════════════════════════════════╝
`));
        console.log('1. View ALL RESOURCES');
        console.log('2. Update Employee');
        console.log('3. Deactivate Employee');
        console.log('4. Manage Employee Skills');
        console.log('5. Assign Manager');
        console.log('6. Back\n');

        const { actionIndex } = await inquirer.prompt([{
            type: 'input',
            name: 'actionIndex',
            message: 'Enter option:'
        }]);

        if (actionIndex === '1') {
            await viewAllEmployees();
        } else if (actionIndex === '2') {
            await handleUpdateEmployee();
        } else if (actionIndex === '3') {
            await handleDeactivateEmployee();
        } else if (actionIndex === '4') {
            await handleManageSkills();
        } else if (actionIndex === '5') {
            await handleAssignManager();
        } else if (actionIndex === '6') {
            break;
        } else {
            console.log(chalk.red('\nInvalid option.'));
        }
    }
};

const viewAllEmployees = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    ALL RESOURCES                             ║
╚══════════════════════════════════════════════╝
`));
    try {
        const employees = await getAllProfiles();
        const table = new Table({
            head: ['ID', 'Name', 'Department', 'Status', 'Manager'],
            style: { head: ['cyan'] }
        });

        let allocatedCount = 0;
        let benchCount = 0;
        let inactiveCount = 0;

        employees.forEach((e: any) => {
            let displayStatus = 'BENCH';
            if (e.is_active === false || e.is_active === 0) {
                displayStatus = 'INACTIVE';
                inactiveCount++;
            } else {
                const rawStatus = e.status || 'Bench';
                displayStatus = rawStatus.toUpperCase(); // normalise to BRD format
                if (displayStatus === 'ALLOCATED') allocatedCount++;
                else benchCount++;
            }

            table.push([e.id, e.full_name, e.department || 'N/A', displayStatus, e.manager_name || 'None']);
        });

        console.log(table.toString());
        console.log(`Total: ${employees.length}   |   Allocated: ${allocatedCount}   |   Bench: ${benchCount}   |   Inactive: ${inactiveCount}\n`);
        
        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch employees.'));
    }
};

const handleDeactivateEmployee = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    DEACTIVATE EMPLOYEE                       ║
╚══════════════════════════════════════════════╝
`));
    const { empId } = await inquirer.prompt([
        { type: 'input', name: 'empId', message: 'Enter Resource ID:' }
    ]);

    try {
        const employees = await getAllProfiles();
        const employee = employees.find((e: any) => e.id.toString() === empId);

        if (!employee) {
            console.log(chalk.red('\nEmployee not found.'));
            return;
        }

        console.log(chalk.blue(`\nEmployee Details:`));
        console.log(`Name: ${employee.full_name}`);
        console.log(`Department: ${employee.department || 'N/A'}`);
        console.log(chalk.yellow(`\nWARNING: Deactivating will end all active allocations today and block their login access.`));

        const { confirm } = await inquirer.prompt([
            { type: 'input', name: 'confirm', message: 'Confirm deactivation? [Y/B]' }
        ]);

        if (confirm.toUpperCase() === 'Y') {
            const { deactivateUser } = await import('../../services/UserService.js');
            await deactivateUser(employee.user_id);
            console.log(chalk.green('\nResource deactivated successfully. ✓'));
        } else {
            console.log(chalk.yellow('\nDeactivation cancelled.'));
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to deactivate employee.'));
    }
};

const handleUpdateEmployee = async () => {
    const { empId, newDept } = await inquirer.prompt([
        { type: 'input', name: 'empId', message: 'Enter Resource ID:' },
        { type: 'input', name: 'newDept', message: 'New Department:' }
    ]);
    try {
        await updateProfileDepartment(parseInt(empId), newDept);
        console.log(chalk.green('\nEmployee updated. ✓'));
    } catch (error) {
        console.log(chalk.red('\nFailed to update employee.'));
    }
};

const handleAssignManager = async () => {
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    ASSIGN MANAGER                            ║
╚══════════════════════════════════════════════╝
`));
    const { empId, mgrId } = await inquirer.prompt([
        { type: 'input', name: 'empId', message: 'Resource ID:' },
        { type: 'input', name: 'mgrId', message: 'Manager ID:' }
    ]);
    try {
        await assignManager(parseInt(empId), parseInt(mgrId));
        console.log(chalk.green('\nManager assigned. ✓'));
    } catch (error) {
        console.log(chalk.red('\nFailed to assign manager.'));
    }
};

const handleManageSkills = async () => {
    const { empId } = await inquirer.prompt([
        { type: 'input', name: 'empId', message: 'Enter Resource ID:' }
    ]);

    try {
        const skills = await getProfileSkills(parseInt(empId));
        console.log(chalk.cyan(`\nCurrent Skills:`));
        skills.forEach((s: any, idx: number) => {
            console.log(`  ${idx + 1}.  ${s.skill_name.padEnd(18)} ${s.proficiency}`);
        });

        console.log('\n1. Add Skill\n2. Update Proficiency\n3. Remove Skill\n4. Back\n');
        const { option } = await inquirer.prompt([{ type: 'input', name: 'option', message: 'Enter option:' }]);

        if (option === '1') {
            const answers = await inquirer.prompt([
                { type: 'input', name: 'skillName', message: 'Skill Name:' },
                { type: 'input', name: 'cat', message: 'Category: (1) Backend (2) Frontend (3) DevOps (4) QA (5) Other\nEnter choice:' },
                { type: 'input', name: 'prof', message: 'Proficiency Level: (1) Beginner (2) Intermediate (3) Advanced\nEnter choice:' }
            ]);
            
            const catMap: any = { '1': 'Backend', '2': 'Frontend', '3': 'DevOps', '4': 'QA', '5': 'Other' };
            const profMap: any = { '1': 'Beginner', '2': 'Intermediate', '3': 'Advanced' };
            
            await addProfileSkill(parseInt(empId), {
                skill_name: answers.skillName,
                category: catMap[answers.cat] || 'Other',
                proficiency: profMap[answers.prof] || 'Beginner'
            });
            console.log(chalk.green('\nSkill added. ✓'));
        } else if (option === '3') {
            const { skillId } = await inquirer.prompt([{ type: 'input', name: 'skillId', message: 'Enter Skill ID to remove:' }]);
            await removeProfileSkill(parseInt(empId), parseInt(skillId));
            console.log(chalk.green('\nSkill removed. ✓'));
        }

    } catch (error: any) {
        console.log(chalk.red(`\nFailed: ${error.response?.data?.message || 'Error'}`));
    }
};
