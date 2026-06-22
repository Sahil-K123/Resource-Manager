import { ILLMProvider } from './llm/ILLMProvider';
import { GeminiProvider } from './llm/GeminiProvider';
import { GroqProvider } from './llm/GroqProvider';
import { SystemSettingsRepository } from '../repositories/SystemSettingsRepository';
import { getMatchSkillsPrompt, getAnalyzeRiskPrompt, getTeamBuilderPrompt, getProjectHealthPrompt } from './llm/prompts';

const settingsRepo = new SystemSettingsRepository();

/**
 * LLMService - Context class in the Strategy Pattern.
 * 
 * The active provider is selected via the LLM_PROVIDER environment variable:
 *   LLM_PROVIDER=gemini  -> Uses GeminiProvider (requires GEMINI_API_KEY)
 *   LLM_PROVIDER=groq    -> Uses GroqProvider   (requires GROQ_API_KEY)
 * 
 * Defaults to 'groq' if LLM_PROVIDER is not set.
 */
export class LLMService {
    private static async getProvider(): Promise<ILLMProvider> {
        const providerSetting = await settingsRepo.getSetting('LLM_PROVIDER');
        const providerName = (providerSetting || 'groq').toLowerCase();
        
        const apiKey = await settingsRepo.getSetting('LLM_API_KEY');
        if (!apiKey) {
            throw new Error('LLM_API_KEY is not defined in system settings.');
        }

        switch (providerName) {
            case 'gemini':
                return new GeminiProvider(apiKey);
            case 'groq':
                return new GroqProvider(apiKey);
            default:
                console.warn(`Unknown LLM_PROVIDER "${providerName}". Falling back to Groq.`);
                return new GroqProvider(apiKey);
        }
    }

    static async matchSkills(managerPrompt: string, availableEmployees: any[]): Promise<{ recommendation: string; matches: any[] }> {
        if (availableEmployees.length === 0) {
            return {
                recommendation: 'No employees are currently available on the bench or partially allocated.',
                matches: []
            };
        }

        const employeeContext = availableEmployees.map(emp => {
            const skills = emp.skills?.map((s: any) => `${s.name} (${s.proficiency})`).join(', ') || 'No specific skills listed';
            return `Employee ID: ${emp.id}, Name: ${emp.employee_name}, Department: ${emp.department}, Availability: ${100 - emp.activePercentage}%, Skills: ${skills}`;
        }).join('\n');

        const systemPrompt = getMatchSkillsPrompt(managerPrompt, employeeContext);
        const provider = await this.getProvider();
        const responseText = await provider.generateContent(systemPrompt, { jsonMode: true });

        try {
            let cleaned = responseText.trim();
            const firstBrace = cleaned.indexOf('{');
            const lastBrace = cleaned.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                cleaned = cleaned.substring(firstBrace, lastBrace + 1);
            }
            const parsed = JSON.parse(cleaned);
            return {
                recommendation: parsed.recommendationText || '',
                matches: parsed.matches || []
            };
        } catch (e) {
            console.error('Failed to parse JSON response from LLM, using fallback:', responseText);
            return {
                recommendation: responseText,
                matches: []
            };
        }
    }

    static async analyzeRisk(projectName: string, activityTags: string[]): Promise<string> {
        if (activityTags.length === 0) {
            return `No recent activity tags found for project '${projectName}'. Insufficient data to analyze risk.`;
        }

        const tagsContext = activityTags.join(', ');
        const systemPrompt = getAnalyzeRiskPrompt(projectName, tagsContext);
        
        const provider = await this.getProvider();
        return await provider.generateContent(systemPrompt);
    }

    static async teamBuilder(roles: any[], availableEmployees: any[]): Promise<{ assignments: any[]; gaps: any[] }> {
        if (roles.length === 0) {
            return { assignments: [], gaps: [] };
        }

        const systemPrompt = getTeamBuilderPrompt(roles, availableEmployees);
        const provider = await this.getProvider();
        const responseText = await provider.generateContent(systemPrompt, { jsonMode: true });

        try {
            let cleaned = responseText.trim();
            const firstBrace = cleaned.indexOf('{');
            const lastBrace = cleaned.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                cleaned = cleaned.substring(firstBrace, lastBrace + 1);
            }
            const parsed = JSON.parse(cleaned);
            return {
                assignments: parsed.assignments || [],
                gaps: parsed.gaps || []
            };
        } catch (e) {
            console.error('Failed to parse JSON response from LLM, using fallback:', responseText);
            return {
                assignments: [],
                gaps: roles.map(r => ({
                    roleName: r.roleName,
                    gapType: 'Parsing Error',
                    details: 'Failed to generate match due to parsing error. Details: ' + responseText
                }))
            };
        }
    }

    static async generateProjectHealthAlertReport(
        projectName: string, 
        overdueMilestones: string[], 
        availableEmployees: any[]
    ): Promise<{ riskSummary: string; suggestionsText: string }> {
        
        const systemPrompt = getProjectHealthPrompt(projectName, overdueMilestones, availableEmployees);
        const provider = await this.getProvider();
        const responseText = await provider.generateContent(systemPrompt, { jsonMode: true });

        try {
            let cleaned = responseText.trim();
            const firstBrace = cleaned.indexOf('{');
            const lastBrace = cleaned.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                cleaned = cleaned.substring(firstBrace, lastBrace + 1);
            }
            const parsed = JSON.parse(cleaned);
            return {
                riskSummary: parsed.riskSummary || 'Project is experiencing milestone delays.',
                suggestionsText: parsed.suggestionsText || 'No helper suggestions found.'
            };
        } catch (e) {
            console.error('Failed to parse health alert report JSON:', responseText);
            return {
                riskSummary: responseText,
                suggestionsText: 'Parsing error occurred.'
            };
        }
    }
}
