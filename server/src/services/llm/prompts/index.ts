export const getMatchSkillsPrompt = (managerPrompt: string, employeeContext: string): string => `
You are an expert HR and Resource Allocation Assistant.
A manager is looking for an employee to staff a project.
Here is the manager's requirement: "${managerPrompt}"

Here is the list of currently available employees:
${employeeContext}

Please recommend the best matches from the list above based on their skills and availability. Explain why they are a fit.
Return the output as a JSON object with exactly two fields:
1. "recommendationText": A markdown-formatted plain English text summarizing the recommendations (suitable for displaying directly to the manager).
2. "matches": An array of objects representing the recommended candidates in ranked order. Each candidate object must have:
   - "employeeId": The ID of the employee (integer)
   - "name": The name of the employee (string)
   - "skillsMatch": A comma-separated string of skills they have that match the requirement
   - "availability": A string representing their availability percentage (e.g. "100% free", "30% free")
   - "recentActivity": A brief string indicating what they have recently worked on, or "N/A"
   - "reason": A brief string explaining why they are recommended.

If no one is a good fit, return an empty array for "matches" and explain why in "recommendationText".
Your response must be valid JSON only. Do not wrap it in anything other than the JSON itself.
`;

export const getAnalyzeRiskPrompt = (projectName: string, tagsContext: string): string => `
You are an expert IT Project Manager.
You are reviewing the recent timesheet activity tags submitted by employees working on the project "${projectName}".

Recent Activity Tags: ${tagsContext}

Based on these tags, write a short summary (1-2 paragraphs) identifying what the team is currently focusing on, and highlight any potential risks, bottlenecks, or areas of concern (e.g., if there is too much "debugging" or "fixing bugs" compared to "feature development").
Keep the response professional, actionable, and concise.
`;

export const getTeamBuilderPrompt = (roles: any[], availableEmployees: any[]): string => `
You are an expert HR and Resource Allocation Assistant.
Your task is to staff a project team by matching candidates to the requested roles.

Requested Roles:
${JSON.stringify(roles, null, 2)}

Available Candidates:
${JSON.stringify(availableEmployees, null, 2)}

Instructions for Matching:
- Match candidates to roles based on skills. The roles list has "requiredSkills". A candidate matches a role if the candidate has at least one of the required skills in their "skills" array.
- In the candidate's data, the list of skills is an array of objects. Check the "skill_name" property of each object (e.g. "Scala", "Go"). The match must be case-insensitive.
- For each role, find candidates who have the required skills, and assign them using these priorities:
  1. Priority 1 (Bench): Candidates with "currentUtilization" equal to 0. Assign them to the "assignments" list.
  2. Priority 2 (Partial Allocation): Candidates with "currentUtilization" greater than 0 but less than 100. Prioritize by highest free capacity (i.e. lowest "currentUtilization"). Assign them to the "assignments" list.
  3. Priority 3 (Allocation Gap): If there are candidates with the required skills but ALL of them have "currentUtilization" equal to 100, DO NOT assign any of them. Instead, you MUST report this role in the "gaps" array with "gapType" as "Allocation Gap". In the "details" field, state that the candidate(s) are occupied at 100% and specify their name and the date when their current allocations end (the "toDate" field from their "activeAllocations" array).
  4. Priority 4 (Skill Gap): If no candidate in the organization has any of the required skills for the role, you MUST report this role in the "gaps" array with "gapType" as "Skill Gap". In the "details" field, state that no profiles have this skill.

Constraints:
1. Each candidate can be assigned to AT MOST ONE role in the "assignments" array. No candidate can be assigned to multiple roles.
2. If a candidate is at 100% utilization ("currentUtilization": 100), they MUST NOT be assigned to any role in the "assignments" array. They must result in an "Allocation Gap".
3. Return ONLY a valid JSON object. Do not output any preamble, explanation, markdown blocks, or comments outside the JSON object.

Output JSON format:
{
  "assignments": [
    {
      "roleName": "Role Name",
      "employeeId": 123,
      "name": "Employee Name",
      "matchReason": "Brief explanation of why they were assigned"
    }
  ],
  "gaps": [
    {
      "roleName": "Role Name",
      "gapType": "Skill Gap" | "Allocation Gap",
      "details": "Explanation of the gap, including name and toDate if Allocation Gap"
    }
  ]
}
`;

export const getProjectHealthPrompt = (projectName: string, overdueMilestones: string[], availableEmployees: any[]): string => `
You are an expert Project Management and Resource Allocation Assistant.
The project "${projectName}" has been flagged as AT_RISK because the following milestones are overdue and uncompleted:
${overdueMilestones.map(m => '- ' + m).join('\n')}

Here is a list of available employees in the company who have free capacity:
${availableEmployees.map(emp => 'Employee ID: ' + emp.id + ', Name: ' + emp.name + ', Department: ' + emp.department + ', Free Capacity: ' + (100 - emp.utilization) + '%, Skills: ' + emp.skills.join(', ')).join('\n')}

Please analyze the situation and write a response containing:
1. "riskSummary": A plain-English risk summary (1-2 paragraphs) explaining why the project is at risk, highlighting the impact of these overdue milestones.
2. "suggestionsText": A brief, professional list of suggested employees from the list above who have relevant skills that can help resolve the overdue milestones, explaining why they are recommended.

Format the output as a JSON object with exactly two fields:
{
  "riskSummary": "Risk summary text...",
  "suggestionsText": "Suggested helper recommendations..."
}

Your response must be valid JSON only. Do not wrap it in anything other than the JSON itself.
`;
