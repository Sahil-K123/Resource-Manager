import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { 
    getAllEmployees, 
    updateEmployeeDepartment, 
    assignManager, 
    getEmployeeSkills, 
    addEmployeeSkill,
    updateEmployeeSkill,
    removeEmployeeSkill
} from '../services/EmployeeService.js';
import { TimesheetScreen } from './TimesheetScreen.js';

export const showEmployeeMenu = async () => {
    while (true) {
        console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║    MANAGE EMPLOYEES                          ║
╚══════════════════════════════════════════════╝
`));
        console.log('1. View All Employees');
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
            console.log(chalk.yellow('\nFeature coming soon...'));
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
║    ALL EMPLOYEES                             ║
╚══════════════════════════════════════════════╝
`));
    try {
        const employees = await getAllEmployees();
        const table = new Table({
            head: ['ID', 'Name', 'Department', 'Status', 'Manager'],
            style: { head: ['cyan'] }
        });

        let allocatedCount = 0;
        let benchCount = 0;

        employees.forEach((e: any) => {
            // Note: in full implementation, Status would come from allocation math
            table.push([e.id, e.user.full_name, e.department || 'N/A', e.user.status, e.manager_name || 'None']);
            if (e.user.status === 'Active') allocatedCount++;
        });

        console.log(table.toString());
        console.log(`Total: ${employees.length}   |   Active: ${allocatedCount}\n`);
        
        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go back [B]' }]);
    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch employees.'));
    }
};

const handleUpdateEmployee = async () => {
    const { empId, newDept } = await inquirer.prompt([
        { type: 'input', name: 'empId', message: 'Enter Employee ID:' },
        { type: 'input', name: 'newDept', message: 'New Department:' }
    ]);
    try {
        await updateEmployeeDepartment(parseInt(empId), newDept);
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
        { type: 'input', name: 'empId', message: 'Employee ID:' },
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
        { type: 'input', name: 'empId', message: 'Enter Employee ID:' }
    ]);

    try {
        const skills = await getEmployeeSkills(parseInt(empId));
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
            
            await addEmployeeSkill(parseInt(empId), {
                skill_name: answers.skillName,
                category: catMap[answers.cat] || 'Other',
                proficiency: profMap[answers.prof] || 'Beginner'
            });
            console.log(chalk.green('\nSkill added. ✓'));
        } else if (option === '3') {
            const { skillId } = await inquirer.prompt([{ type: 'input', name: 'skillId', message: 'Enter Skill ID to remove:' }]);
            await removeEmployeeSkill(parseInt(empId), parseInt(skillId));
            console.log(chalk.green('\nSkill removed. ✓'));
        }

    } catch (error: any) {
        console.log(chalk.red(`\nFailed: ${error.response?.data?.message || 'Error'}`));
    }
};
