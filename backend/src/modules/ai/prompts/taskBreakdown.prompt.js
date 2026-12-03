function buildTaskBreakdownPrompt(project, userInput) {
  return `You are an expert scrum master and engineering manager.
Break down the project work into actionable tasks with recommended priority levels.

Project Name: ${project.name}
Project Type: ${project.projectType}
Workflow Type: ${project.workflowType}
Current Description: ${project.description || 'N/A'}
Additional Input: ${userInput || 'None'}

Return a JSON object matching this exact schema:
{
  "summary": "Overview of the task breakdown strategy",
  "tasks": [
    {
      "title": "Task title",
      "description": "Task description",
      "priority": "HIGH" // LOW, MEDIUM, HIGH, or CRITICAL
    }
  ]
}`;
}

module.exports = buildTaskBreakdownPrompt;
