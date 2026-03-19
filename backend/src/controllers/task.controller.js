const TaskModel = require('../models/task.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

// POST /api/v1/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, due_date } = req.body;
    const task = await TaskModel.create({
      title, description, status, priority, due_date,
      owner_id: req.user.id,
    });
    return sendSuccess(res, { task }, 'Task created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/tasks
const listTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, priority } = req.query;
    let result;

    if (req.user.role === 'admin') {
      // Admins see all tasks
      result = await TaskModel.findAll({ page, limit, status, priority });
    } else {
      // Users see only their own
      result = await TaskModel.findByOwner(req.user.id, { page, limit, status, priority });
    }

    return sendPaginated(res, result.tasks, result.total, page, limit);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id);
    if (!task) return sendError(res, 'Task not found', 404);

    // Non-admins can only access their own tasks
    if (req.user.role !== 'admin' && task.owner_id !== req.user.id) {
      return sendError(res, 'Access denied', 403);
    }

    return sendSuccess(res, { task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id);
    if (!task) return sendError(res, 'Task not found', 404);

    if (req.user.role !== 'admin' && task.owner_id !== req.user.id) {
      return sendError(res, 'Access denied', 403);
    }

    const { title, description, status, priority, due_date } = req.body;
    const updated = await TaskModel.update(req.params.id, {
      title, description, status, priority, due_date,
    });

    return sendSuccess(res, { task: updated }, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
};

// DELETE /api/v1/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id);
    if (!task) return sendError(res, 'Task not found', 404);

    if (req.user.role !== 'admin' && task.owner_id !== req.user.id) {
      return sendError(res, 'Access denied', 403);
    }

    await TaskModel.delete(req.params.id);
    return sendSuccess(res, {}, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
