const { query } = require('../config/db');

const UserModel = {
  findByEmail: async (email) => {
    const res = await query('SELECT * FROM users WHERE email = $1', [email]);
    return res.rows[0] || null;
  },

  findById: async (id) => {
    const res = await query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  },

  create: async ({ name, email, passwordHash, role = 'user' }) => {
    const res = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, is_active, created_at`,
      [name, email, passwordHash, role]
    );
    return res.rows[0];
  },

  findAll: async ({ page = 1, limit = 20 } = {}) => {
    const offset = (page - 1) * limit;
    const data = await query(
      `SELECT id, name, email, role, is_active, created_at FROM users
       ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const count = await query('SELECT COUNT(*) FROM users');
    return { users: data.rows, total: parseInt(count.rows[0].count) };
  },

  updateStatus: async (id, is_active) => {
    const res = await query(
      'UPDATE users SET is_active = $1 WHERE id = $2 RETURNING id, name, email, role, is_active',
      [is_active, id]
    );
    return res.rows[0] || null;
  },

  updateRole: async (id, role) => {
    const res = await query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role, is_active',
      [role, id]
    );
    return res.rows[0] || null;
  },

  delete: async (id) => {
    await query('DELETE FROM users WHERE id = $1', [id]);
  },
};

module.exports = UserModel;
