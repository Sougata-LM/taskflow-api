const UserModel = require('../models/user.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

// GET /api/v1/admin/users
const listUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { users, total } = await UserModel.findAll({ page, limit });
    return sendPaginated(res, users, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/users/:id/status
const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return sendError(res, 'Cannot change your own status', 400);
    }
    const { is_active } = req.body;
    if (typeof is_active !== 'boolean') {
      return sendError(res, 'is_active must be a boolean', 400);
    }
    const user = await UserModel.updateStatus(req.params.id, is_active);
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'User status updated');
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/users/:id/role
const updateUserRole = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return sendError(res, 'Cannot change your own role', 400);
    }
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return sendError(res, 'Role must be user or admin', 400);
    }
    const user = await UserModel.updateRole(req.params.id, role);
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, { user }, 'User role updated');
  } catch (err) {
    next(err);
  }
};

// DELETE /api/v1/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return sendError(res, 'Cannot delete your own account', 400);
    }
    const user = await UserModel.findById(req.params.id);
    if (!user) return sendError(res, 'User not found', 404);
    await UserModel.delete(req.params.id);
    return sendSuccess(res, {}, 'User deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers, toggleUserStatus, updateUserRole, deleteUser };
