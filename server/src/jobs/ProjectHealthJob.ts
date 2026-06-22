import { sql, poolPromise } from '../core/database';
import { emailService, employeeService, allocationService } from '../core/DependencyContainer';
import { LLMService } from '../services/LLMService';
import { EmployeeStatus, ProjectStatus, ProjectHealth, MilestoneStatus } from '../core/constants';

export class ProjectHealthJob {
    /**
     * Triggers project health transition check and project manager alerts
     */
    static async execute(): Promise<void> {
        console.log('Checking for new AT_RISK projects...');
        const pool = await poolPromise;
        const transitioningProjects = await pool.request().query(`
            SELECT p.id, p.name, p.manager_id, u.full_name as manager_name, u.email as manager_email, p.total_story_points
            FROM projects p
            JOIN employee_profiles emp ON p.manager_id = emp.id
            JOIN users u ON emp.user_id = u.id
            WHERE p.id IN (
                SELECT DISTINCT project_id
                FROM milestones
                WHERE status != '${MilestoneStatus.DONE}' AND due_date < CAST(GETDATE() AS DATE)
            )
            AND p.status = '${ProjectStatus.ACTIVE}'
            AND (p.health_status IS NULL OR p.health_status != '${ProjectHealth.AT_RISK}')
        `);

        const projects = transitioningProjects.recordset;
        if (projects.length === 0) {
            console.log('No new projects transitioning to AT_RISK.');
            return;
        }

        console.log(`Found ${projects.length} projects transitioning to AT_RISK. Processing alerts...`);
        const rawEmployees = await employeeService.getAllEmployees();
        const availableEmployees: any[] = [];
        
        for (const emp of rawEmployees) {
            if (emp.is_active !== false && emp.status !== EmployeeStatus.INACTIVE) {
                const skills = await employeeService.getEmployeeSkills(emp.id);
                const allocations = await allocationService.getAllocationsByProfile(emp.id);
                
                let activePercentage = 0;
                const now = new Date();
                allocations.forEach((a: any) => {
                    const from = new Date(a.from_date);
                    const to = new Date(a.to_date || '9999-12-31');
                    if (now >= from && now <= to) {
                        activePercentage += a.utilisation_percentage;
                    }
                });

                if (activePercentage < 100) {
                    availableEmployees.push({
                        id: emp.id,
                        name: emp.full_name || emp.id.toString(),
                        department: emp.department,
                        skills: skills.map((s: any) => s.skill_name),
                        utilization: activePercentage
                    });
                }
            }
        }

        for (const proj of projects) {
            const milestoneResult = await pool.request()
                .input('ProjId', sql.Int, proj.id)
                .query(`
                    SELECT title, due_date, story_points 
                    FROM milestones 
                    WHERE project_id = @ProjId AND status != '${MilestoneStatus.DONE}' AND due_date < CAST(GETDATE() AS DATE)
                `);
            const overdueMilestones = milestoneResult.recordset.map((m: any) => `${m.title} (Due: ${m.due_date.toISOString().split('T')[0]}, SP: ${m.story_points})`);

            console.log(`Generating AI Health Alert Report for project "${proj.name}"...`);
            const report = await LLMService.generateProjectHealthAlertReport(proj.name, overdueMilestones, availableEmployees);
            const emailBody = `Hi ${proj.manager_name},\n\nThis is an automated system notification regarding the health of your project "${proj.name}" (ID: ${proj.id}).\n\n` +
                `Health Status: AT_RISK (Red)\n\n` +
                `Key Overdue Milestones:\n` +
                `${overdueMilestones.map(m => `- ${m}`).join('\n')}\n\n` +
                `── AI RISK SUMMARY ──────────────────────────────────────────\n` +
                `${report.riskSummary}\n\n` +
                `── SUGGESTED HELP ───────────────────────────────────────────\n` +
                `${report.suggestionsText}\n\n` +
                `Please review these suggestions and take action as needed.\n\n` +
                `Best regards,\nPRM Tool System`;
            await emailService.sendEmail(proj.manager_email, `Project Alert: "${proj.name}" is AT_RISK`, emailBody);
            await pool.request()
                .input('ProjId', sql.Int, proj.id)
                .query(`UPDATE projects SET health_status = '${ProjectHealth.AT_RISK}', updated_at = GETDATE() WHERE id = @ProjId`);
            console.log(`Project ID ${proj.id} health_status updated to AT_RISK.`);
        }
    }
}
