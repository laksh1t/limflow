const authService = require('./auth.service');
const { successResponse } = require('../../utils/apiResponse');

class AuthController {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      return successResponse(res, data, 201, 'User registered successfully');
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body);
      return successResponse(res, data, 200, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      // In V1 stateless JWT auth, logout is handled client-side by dropping the token.
      return successResponse(res, null, 200, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id);
      return successResponse(res, user, 200, 'User profile fetched successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
