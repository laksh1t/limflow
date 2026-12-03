const aiRepository = require('./ai.repository');
const projectRepository = require('../project/project.repository');
const requirementService = require('./services/requirement.service');
const scopeService = require('./services/scope.service');
const taskBreakdownService = require('./services/taskBreakdown.service');
const priorityService = require('./services/priority.service');
const { canTransitionAISuggestion } = require('../../stateMachines/aiSuggestion.stateMachine');
const AppError = require('../../utils/AppError');
const AISuggestionType = require('../../enums/AISuggestionType');
const ProjectRole = require('../../enums/ProjectRole');
const briefSchema = require('./schemas/brief.schema');

class AIService {
  async generateSuggestion(projectId, type, promptInput, user, briefInput) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    let brief;
    if (type === AISuggestionType.REQUIREMENTS || type === AISuggestionType.SCOPE) {
      brief = await this.resolveBrief(project, briefInput);
    }

    switch (type) {
      case AISuggestionType.REQUIREMENTS:
        return await requirementService.generate(project, user, promptInput, brief);
      case AISuggestionType.SCOPE:
        return await scopeService.generate(project, user, promptInput, brief);
      case AISuggestionType.TASK_BREAKDOWN:
        return await taskBreakdownService.generate(project, user, promptInput);
      case AISuggestionType.PRIORITY:
        return await priorityService.generate(project, user, promptInput);
      default:
        throw new AppError(`Unsupported suggestion type: ${type}`, 400);
    }
  }

  async resolveBrief(project, briefInput) {
    if (briefInput !== undefined && briefInput !== null) {
      const parsed = briefSchema.safeParse(briefInput);
      if (!parsed.success) {
        throw new AppError('Invalid project brief', 400);
      }

      await projectRepository.update(project.id, { brief: parsed.data });
      project.brief = parsed.data;
      return parsed.data;
    }

    if (!project.brief) {
      throw new AppError('A project brief is required before generating requirements or scope.', 400);
    }

    const parsed = briefSchema.safeParse(project.brief);
    if (!parsed.success) {
      throw new AppError('A project brief is required before generating requirements or scope.', 400);
    }

    return parsed.data;
  }

  async getSuggestions(projectId) {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    return await aiRepository.findAllForProject(projectId);
  }

  async reviewSuggestion(projectId, suggestionId, status, memberRole) {
    if (memberRole !== ProjectRole.PROJECT_MANAGER) {
      throw new AppError('Access denied. Only Project Managers may review (approve or reject) AI suggestions.', 403);
    }

    const suggestion = await aiRepository.findById(suggestionId);
    if (!suggestion || suggestion.projectId !== projectId) {
      throw new AppError('AI suggestion not found in this project', 404);
    }

    if (!canTransitionAISuggestion(suggestion.status, status)) {
      throw new AppError(`Cannot transition AI suggestion from status ${suggestion.status} to ${status}`, 400);
    }

    return await aiRepository.updateStatus(suggestionId, status);
  }

  async applySuggestion(projectId, suggestionId, user, memberRole, applyData = {}) {
    if (memberRole !== ProjectRole.PROJECT_MANAGER) {
      throw new AppError('Access denied. Only Project Managers may apply AI suggestions.', 403);
    }

    const suggestion = await aiRepository.findById(suggestionId);
    if (!suggestion || suggestion.projectId !== projectId) {
      throw new AppError('AI suggestion not found in this project', 404);
    }

    const project = await projectRepository.findById(projectId);

    switch (suggestion.type) {
      case AISuggestionType.REQUIREMENTS:
        return await requirementService.apply(project, suggestion, user);
      case AISuggestionType.SCOPE:
        return await scopeService.apply(project, suggestion, user);
      case AISuggestionType.TASK_BREAKDOWN:
        return await taskBreakdownService.apply(project, suggestion, user, applyData);
      case AISuggestionType.PRIORITY:
        return await priorityService.apply(project, suggestion, user);
      default:
        throw new AppError(`Unsupported suggestion type for apply: ${suggestion.type}`, 400);
    }
  }
}

module.exports = new AIService();
