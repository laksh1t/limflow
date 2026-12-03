const boardService = require('./board.service');
const { successResponse } = require('../../utils/apiResponse');

class BoardController {
  async getBoard(req, res, next) {
    try {
      const data = await boardService.getBoard(req.params.projectId);
      return successResponse(res, data, 200, 'Board fetched successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BoardController();
