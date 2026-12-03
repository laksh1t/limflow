const boardRepository = require('./board.repository');
const AppError = require('../../utils/AppError');

class BoardService {
  async getBoard(projectId) {
    const board = await boardRepository.findByProjectId(projectId);
    if (!board) {
      throw new AppError('Board not found for this project', 404);
    }
    return board;
  }
}

module.exports = new BoardService();
