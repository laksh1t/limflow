const commentRepository = require('./comment.repository');
const taskService = require('../task/task.service');
const AppError = require('../../utils/AppError');
const ProjectRole = require('../../enums/ProjectRole');

class CommentService {
  async getComments(projectId, taskId) {
    // No redundant task ownership check: requireMember already verified project access.
    return await commentRepository.findAllForTask(taskId);
  }

  async createComment(projectId, taskId, authorId, { content }) {
    await taskService.getTaskById(projectId, taskId);
    return await commentRepository.create(taskId, authorId, content);
  }

  async deleteComment(projectId, taskId, commentId, user, memberRole) {
    const comment = await commentRepository.findById(commentId);
    if (!comment || comment.task.id !== taskId || comment.task.column.board.projectId !== projectId) {
      throw new AppError('Comment not found for this task in this project', 404);
    }

    const isPM = memberRole === ProjectRole.PROJECT_MANAGER;
    const isAuthor = comment.authorId === user.id;

    if (!isPM && !isAuthor) {
      throw new AppError('Access denied. You can only delete comments if you are Project Manager or the original author.', 403);
    }

    return await commentRepository.delete(commentId);
  }
}

module.exports = new CommentService();
