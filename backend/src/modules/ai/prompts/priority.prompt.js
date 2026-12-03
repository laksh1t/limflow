function buildPriorityPrompt(project, tasks, userInput) {
  const taskList = tasks.map((t) => `ID: ${t.id}, Title: ${t.title}, Current Priority: ${t.priority}`).join('\n');
  return `You are an expert agile project manager.
Analyze the following project tasks and recommend priority adjustments based on dependencies, criticality, and project goals.

Project Name: ${project.name}
Project Type: ${project.projectType}
Workflow Type: ${project.workflowType}
Current Tasks:
${taskList || 'No tasks found'}
Additional Input: ${userInput || 'None'}

Return a JSON object matching this exact schema:
{
  "summary": "Rationale for priority recommendations",
  "recommendations": [
    {
      "taskId": "task-id-here",
      "recommendedPriority": "HIGH", // LOW, MEDIUM, HIGH, or CRITICAL
      "reason": "Explanation for priority change"
    }
  ]
}`;
}

module.exports = buildPriorityPrompt;
