const { query } = require('../config/db');

const TaskModel = {
  create: async ({ title, description, status, priority, due_date, owner_id }) => {
    const res = await query(
      `INSERT INTO tasks (title, description, status, priority, due_date, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description || null, status || 'pending', priority || 'medium', due_date || null, owner_id]
    );
    return res.rows[0];
  },

  findByOwner: async (owner_id, { page = 1, limit = 20, status, priority } = {}) => {
    const offset = (page - 1) * limit;
    const conditions = ['owner_id = $1'];
    const params = [owner_id];
    let idx = 2;

    if (status) { conditions.push(`status = $${idx++}`); params.push(status); }
    if (priority) { conditions.push(`priority = $${idx++}`); params.push(priority); }

    const whereClause = conditions.join(' AND ');

    const data = await query(
      `SELECT * FROM tasks WHERE ${whereClause} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, limit, offset]
    );
    const count = await query(`SELECT COUNT(*) FROM tasks WHERE ${whereClause}`, params);
    return { tasks: data.rows, total: parseInt(count.rows[0].count) };
  },

  findAll: async ({ page = 1, limit = 20, status, priority } = {}) => {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (status) { conditions.push(`status = $${idx++}`); params.push(status); }
    if (priority) { conditions.push(`priority = $${idx++}`); params.push(priority); }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const data = await query(
      `SELECT t.*, u.name AS owner_name, u.email AS owner_email
       FROM tasks t JOIN users u ON t.owner_id = u.id
       ${whereClause} ORDER BY t.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, limit, (page - 1) * limit]
    );
    const count = await query(`SELECT COUNT(*) FROM tasks ${whereClause}`, params);
    return { tasks: data.rows, total: parseInt(count.rows[0].count) };
  },

  findById: async (id) => {
    const res = await query('SELECT * FROM tasks WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  update: async (id, { title, description, status, priority, due_date }) => {
    const updates = [];
    const params = [];
    let idx = 1;

    if (title !== undefined) { updates.push(`title = $${idx++}`); params.push(title); }
    if (description !== undefined) { updates.push(`description = $${idx++}`); params.push(description); }
    if (status !== undefined) { updates.push(`status = $${idx++}`); params.push(status); }
    if (priority !== undefined) { updates.push(`priority = $${idx++}`); params.push(priority); }
    if (due_date !== undefined) { updates.push(`due_date = $${idx++}`); params.push(due_date); }

    if (!updates.length) return null;

    params.push(id);
    const res = await query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    return res.rows[0] || null;
  },

  delete: async (id) => {
    await query('DELETE FROM tasks WHERE id = $1', [id]);
  },
};

module.exports = TaskModel;
