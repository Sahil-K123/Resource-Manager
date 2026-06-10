import inquirer from 'inquirer';
import chalk from 'chalk';
// @ts-ignore
import Table from 'cli-table3';
import { 
    getAllProjects, 
    getProjectById,
    createProject, 
    updateProject, 
    getMilestones, 
    addMilestone,
    updateMilestone
} from '../services/ProjectService.js';

// Date helpers
const parseDDMMYYYY = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    return `${parts[2]}-${parts[1]}-${parts[0]}`; // returns YYYY-MM-DD
};

const formatDDMMMYY = (dateStr: string) => {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate().toString().padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear().toString().substring(2)}`;
};

export const showProjectMenu = async () => {
    while (true) {
        console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
        console.log(chalk.blue('║    MANAGE PROJECTS                           ║'));
        console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'Enter option:',
                choices: [
                    '1. Create Project',
                    '2. View All Projects',
                    '3. Update Project Details',
                    '4. Manage Milestones',
                    '5. Back'
                ]
            }
        ]);

        if (action.includes('Create Project')) {
            await handleCreateProject();
        } else if (action.includes('View All Projects')) {
            await handleViewProjects();
        } else if (action.includes('Update Project')) {
            await handleUpdateProject();
        } else if (action.includes('Manage Milestones')) {
            await handleManageMilestones();
        } else if (action.includes('Back')) {
            break;
        }
    }
};

const handleCreateProject = async () => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    CREATE PROJECT                            ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const answers = await inquirer.prompt([
            { type: 'input', name: 'name', message: 'Project Name        :' },
            { type: 'input', name: 'description', message: 'Description         :' },
            { 
                type: 'input', 
                name: 'start_date', 
                message: 'Start Date          : (DD-MM-YYYY)',
                validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date format'
            },
            { 
                type: 'input', 
                name: 'end_date', 
                message: 'End Date            : (DD-MM-YYYY)',
                validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date format'
            },
            { 
                type: 'list', 
                name: 'status', 
                message: 'Status              :',
                choices: [
                    { name: '(1) PLANNED', value: 'PLANNED' },
                    { name: '(2) ACTIVE', value: 'ACTIVE' },
                    { name: '(3) ON_HOLD', value: 'ON_HOLD' }
                ]
            },
            { 
                type: 'input', 
                name: 'manager_id', 
                message: 'Assign Manager      : (Enter Manager ID)',
                validate: (val) => !isNaN(parseInt(val)) || 'Must be a number' 
            },
            { 
                type: 'input', 
                name: 'total_story_points', 
                message: 'Total Story Points  :',
                validate: (val) => !isNaN(parseInt(val)) || 'Must be a number' 
            }
        ]);

        console.log('──────────────────────────────────────────────');
        const { confirm } = await inquirer.prompt([
            {
                type: 'list',
                name: 'confirm',
                message: 'Action:',
                choices: [
                    { name: '[S] Save', value: 'Save' },
                    { name: '[B] Back', value: 'Back' }
                ]
            }
        ]);

        if (confirm === 'Save') {
            await createProject({
                name: answers.name,
                description: answers.description,
                start_date: parseDDMMYYYY(answers.start_date),
                end_date: parseDDMMYYYY(answers.end_date),
                status: answers.status,
                manager_id: parseInt(answers.manager_id),
                total_story_points: parseInt(answers.total_story_points)
            });
            console.log(chalk.green('\nProject created successfully!'));
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to create project:'), error.response?.data?.message || error.message);
    }
};

const handleViewProjects = async () => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    ALL PROJECTS                              ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const projects = await getAllProjects();
        const table = new Table({
            head: ['ID', 'Name', 'Manager', 'End Date', 'Status', 'SP Done/Total'],
            style: { head: ['cyan'] },
            chars: { 'top': '─', 'top-mid': '─', 'top-left': '─', 'top-right': '─',
                     'bottom': '─', 'bottom-mid': '─', 'bottom-left': '─', 'bottom-right': '─',
                     'left': '', 'left-mid': '', 'mid': '─', 'mid-mid': '─',
                     'right': '', 'right-mid': '', 'middle': '   ' }
        });

        projects.forEach((p: any) => {
            table.push([
                p.id, 
                p.name, 
                p.manager_name || 'Unassigned', 
                formatDDMMMYY(p.end_date), 
                p.status, 
                `${p.completed_story_points || 0} / ${p.total_story_points}`
            ]);
        });

        console.log(table.toString());
        console.log('──────────────────────────────────────────────────────────────────────────────');
        
        await inquirer.prompt([{ type: 'input', name: 'back', message: 'Press Enter to go [B] Back' }]);
    } catch (error: any) {
        console.log(chalk.red('\nFailed to fetch projects:'), error.response?.data?.message || error.message);
    }
};

const handleUpdateProject = async () => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    UPDATE PROJECT DETAILS                    ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const { idStr } = await inquirer.prompt([
            { type: 'input', name: 'idStr', message: 'Enter Project ID:' }
        ]);
        const id = parseInt(idStr);

        // Fetch existing
        const project = await getProjectById(id);
        if (!project) {
            console.log(chalk.red('Project not found.'));
            return;
        }

        console.log(chalk.cyan(`\n── ${project.name} ───────────────────────────────`));

        const startDefault = `${project.start_date.substring(8, 10)}-${project.start_date.substring(5, 7)}-${project.start_date.substring(0, 4)}`;
        const endDefault = `${project.end_date.substring(8, 10)}-${project.end_date.substring(5, 7)}-${project.end_date.substring(0, 4)}`;

        const answers = await inquirer.prompt([
            { type: 'input', name: 'name', message: 'Project Name         : ', default: project.name },
            { type: 'input', name: 'description', message: 'Description          : ', default: project.description },
            { type: 'input', name: 'start_date', message: 'Start Date           : ', default: startDefault, validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date format' },
            { type: 'input', name: 'end_date', message: 'End Date             : ', default: endDefault, validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date format' },
            { 
                type: 'list', 
                name: 'status', 
                message: 'Status               :',
                default: project.status,
                choices: [
                    { name: '(1) PLANNED', value: 'PLANNED' },
                    { name: '(2) ACTIVE', value: 'ACTIVE' },
                    { name: '(3) ON_HOLD', value: 'ON_HOLD' },
                    { name: '(4) COMPLETED', value: 'COMPLETED' }
                ]
            },
            { type: 'input', name: 'manager_id', message: 'Assign Manager       : ', default: project.manager_id.toString() },
            { type: 'input', name: 'total_story_points', message: 'Total Story Points   : ', default: project.total_story_points.toString() }
        ]);

        console.log('──────────────────────────────────────────────');
        const { confirm } = await inquirer.prompt([
            {
                type: 'list',
                name: 'confirm',
                message: 'Action:',
                choices: [
                    { name: '[S] Save', value: 'Save' },
                    { name: '[B] Back', value: 'Back' }
                ]
            }
        ]);

        if (confirm === 'Save') {
            await updateProject(id, {
                name: answers.name,
                description: answers.description,
                start_date: parseDDMMYYYY(answers.start_date),
                end_date: parseDDMMYYYY(answers.end_date),
                status: answers.status,
                manager_id: parseInt(answers.manager_id),
                total_story_points: parseInt(answers.total_story_points)
            });
            console.log(chalk.green('\nProject updated successfully!'));
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to update project:'), error.response?.data?.message || error.message);
    }
};

const handleManageMilestones = async () => {
    console.log(chalk.blue('\n╔══════════════════════════════════════════════╗'));
    console.log(chalk.blue('║    MILESTONES                                ║'));
    console.log(chalk.blue('╚══════════════════════════════════════════════╝\n'));

    try {
        const { idStr } = await inquirer.prompt([
            { type: 'input', name: 'idStr', message: 'Enter Project ID:' }
        ]);
        const projectId = parseInt(idStr);

        const project = await getProjectById(projectId);
        if (!project) {
            console.log(chalk.red('Project not found.'));
            return;
        }

        while (true) {
            const milestones = await getMilestones(projectId);
            
            console.log(chalk.cyan(`\n── ${project.name} ───────────────────────────────`));
            
            const table = new Table({
                head: ['#', 'Title', 'Due Date', 'Story Pts', 'Status'],
                style: { head: ['cyan'] },
                chars: { 'top': '─', 'top-mid': '─', 'top-left': '─', 'top-right': '─',
                         'bottom': '─', 'bottom-mid': '─', 'bottom-left': '─', 'bottom-right': '─',
                         'left': '', 'left-mid': '', 'mid': '─', 'mid-mid': '─',
                         'right': '', 'right-mid': '', 'middle': '   ' }
            });

            let completedSP = 0;
            milestones.forEach((m: any, index: number) => {
                table.push([
                    index + 1 + '.', 
                    m.title, 
                    formatDDMMMYY(m.due_date), 
                    m.story_points, 
                    m.status
                ]);
                if (m.status === 'DONE') {
                    completedSP += m.story_points;
                }
            });

            console.log(table.toString());
            const remainingSP = project.total_story_points - completedSP;
            console.log(`Total: ${project.total_story_points} SP   |   Completed: ${completedSP} SP   |   Remaining: ${remainingSP} SP\n`);

            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'Enter option:',
                    choices: [
                        '1. Add Milestone',
                        '2. Update Milestone Status',
                        '3. Back'
                    ]
                }
            ]);

            if (action.includes('Add Milestone')) {
                console.log('\n--- Add Milestone ---');
                const answers = await inquirer.prompt([
                    { type: 'input', name: 'title', message: 'Milestone Title  : ' },
                    { type: 'input', name: 'due_date', message: 'Due Date         : (DD-MM-YYYY) ', validate: (val) => !!parseDDMMYYYY(val) || 'Invalid date' },
                    { type: 'input', name: 'story_points', message: 'Story Points     : ', validate: (val) => !isNaN(parseInt(val)) || 'Must be number' }
                ]);

                try {
                    await addMilestone(projectId, {
                        title: answers.title,
                        due_date: parseDDMMYYYY(answers.due_date),
                        story_points: parseInt(answers.story_points),
                        status: 'NOT_STARTED'
                    });
                    console.log(chalk.green('Milestone added. ✓'));
                } catch (e: any) {
                    console.log(chalk.red('\nError:'), e.response?.data?.message || e.message);
                }
            } else if (action.includes('Update Milestone Status')) {
                const { msIndex } = await inquirer.prompt([
                    { type: 'input', name: 'msIndex', message: 'Enter Milestone # : ' }
                ]);
                const idx = parseInt(msIndex) - 1;
                if (idx >= 0 && idx < milestones.length) {
                    const mId = milestones[idx].id;
                    const { newStatus } = await inquirer.prompt([
                        { 
                            type: 'list', 
                            name: 'newStatus', 
                            message: 'New Status        :',
                            choices: [
                                { name: '(1) NOT_STARTED', value: 'NOT_STARTED' },
                                { name: '(2) IN_PROGRESS', value: 'IN_PROGRESS' },
                                { name: '(3) DONE', value: 'DONE' }
                            ]
                        }
                    ]);

                    try {
                        await updateMilestone(projectId, mId, {
                            ...milestones[idx], // send everything required
                            status: newStatus 
                        });
                        console.log(chalk.green('Milestone updated. ✓'));
                    } catch (e: any) {
                        console.log(chalk.red('\nError:'), e.response?.data?.message || e.message);
                    }
                } else {
                    console.log(chalk.red('Invalid Milestone #.'));
                }
            } else {
                break; // Back
            }
        }
    } catch (error: any) {
        console.log(chalk.red('\nFailed to manage milestones:'), error.response?.data?.message || error.message);
    }
};
