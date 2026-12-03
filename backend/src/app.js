const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/error.middleware');
const { successResponse } = require('./utils/apiResponse');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  return successResponse(res, { status: 'OK', timestamp: new Date().toISOString() }, 200, 'LimFlow V1 Backend is running');
});

// Module Routes
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/projects', require('./modules/project/project.routes'));
app.use('/api/projects/:projectId/board', require('./modules/board/board.routes'));
app.use('/api/projects/:projectId/tasks', require('./modules/task/task.routes'));
app.use('/api/projects/:projectId/tasks/:taskId/subtasks', require('./modules/subtask/subtask.routes'));
app.use('/api/projects/:projectId/tasks/:taskId/comments', require('./modules/comment/comment.routes'));
app.use('/api/projects/:projectId/sprints', require('./modules/sprint/sprint.routes'));
app.use('/api/projects/:projectId/ai', require('./modules/ai/ai.routes'));

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
