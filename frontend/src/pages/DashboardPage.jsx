import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const STATUS_OPTS = ['pending', 'in_progress', 'completed', 'cancelled'];
const PRIORITY_OPTS = ['low', 'medium', 'high'];

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'pending',
    priority: task?.priority || 'medium',
    due_date: task?.due_date ? task.due_date.split('T')[0] : '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, due_date: form.due_date || undefined };
      if (task) {
        const { data } = await api.put(`/tasks/${task.id}`, payload);
        onSave(data.data.task, false);
      } else {
        const { data } = await api.post('/tasks', payload);
        onSave(data.data.task, true);
      }
      onClose();
    } catch (err) {
      const msgs = err.response?.data?.errors?.map(e => e.msg).join(', ');
      setError(msgs || err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>{task ? 'Edit Task' : 'New Task'}</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label>Title *</label>
            <input name="title" value={form.title} onChange={handle} placeholder="Task title" required />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} placeholder="Optional details…" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handle}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handle}>
                {PRIORITY_OPTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Due Date</label>
            <input name="due_date" type="date" value={form.due_date} onChange={handle} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={loading}>
              {loading ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState('tasks');
  const [modal, setModal] = useState(null); // null | 'create' | task object
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (filter) params.set('status', filter);
      const { data } = await api.get(`/tasks?${params}`);
      setTasks(data.data);
      setTotal(data.pagination.total);
    } catch { showToast('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [page, filter]);

  const fetchUsers = useCallback(async () => {
    if (user?.role !== 'admin') return;
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data);
    } catch {}
  }, [user]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { if (tab === 'users') fetchUsers(); }, [tab, fetchUsers]);

  const handleSave = (task, isNew) => {
    if (isNew) setTasks(t => [task, ...t]);
    else setTasks(t => t.map(x => x.id === task.id ? task : x));
    showToast(isNew ? 'Task created!' : 'Task updated!');
  };

  const deleteTask = async id => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(t => t.filter(x => x.id !== id));
      showToast('Task deleted');
    } catch { showToast('Failed to delete'); }
  };

  const toggleUserStatus = async (uid, is_active) => {
    try {
      await api.patch(`/admin/users/${uid}/status`, { is_active });
      setUsers(u => u.map(x => x.id === uid ? { ...x, is_active } : x));
      showToast(`User ${is_active ? 'activated' : 'deactivated'}`);
    } catch { showToast('Action failed'); }
  };

  // Stats
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div className="dashboard">
      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-left">
          <div className="topbar-logo">Task<span>Flow</span></div>
        </div>
        <div className="topbar-right">
          <div className="user-chip">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <span style={{ fontSize: '0.88rem' }}>{user?.name}</span>
            <span className={`role-badge ${user?.role}`}>{user?.role}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </header>

      <main className="main-content">
        {/* Toast */}
        {toast && <div className="alert alert-success" style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 9999, width: 'auto' }}>{toast}</div>}

        {/* Tabs */}
        {user?.role === 'admin' && (
          <div className="tab-bar">
            <button className={`tab${tab === 'tasks' ? ' active' : ''}`} onClick={() => setTab('tasks')}>My Tasks</button>
            <button className={`tab${tab === 'users' ? ' active' : ''}`} onClick={() => setTab('users')}>User Management</button>
          </div>
        )}

        {tab === 'tasks' && (
          <>
            {/* Stats */}
            <div className="stats-row">
              <div className="stat-card" data-emoji="📋"><div className="stat-label">Total</div><div className="stat-value">{total}</div></div>
              <div className="stat-card" data-emoji="⏳"><div className="stat-label">Pending</div><div className="stat-value warn">{stats.pending}</div></div>
              <div className="stat-card" data-emoji="🔄"><div className="stat-label">In Progress</div><div className="stat-value blue">{stats.in_progress}</div></div>
              <div className="stat-card" data-emoji="✅"><div className="stat-label">Completed</div><div className="stat-value accent">{stats.completed}</div></div>
            </div>

            {/* Tasks */}
            <div>
              <div className="section-header">
                <h2>Tasks</h2>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div className="filters">
                    {['', ...STATUS_OPTS].map(s => (
                      <button key={s} className={`filter-chip${filter === s ? ' active' : ''}`} onClick={() => { setFilter(s); setPage(1); }}>
                        {s || 'All'}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setModal('create')}>+ New task</button>
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  <div className="icon">📭</div>
                  <p>No tasks yet. Create your first one!</p>
                  <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setModal('create')}>Create task</button>
                </div>
              ) : (
                <div className="tasks-grid">
                  {tasks.map(task => (
                    <div key={task.id} className="task-card">
                      <div className="task-left">
                        <div className="task-title">{task.title}</div>
                        {task.description && <div className="task-desc">{task.description}</div>}
                        <div className="task-meta">
                          <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                          {task.due_date && <span className="badge badge-date">📅 {new Date(task.due_date).toLocaleDateString()}</span>}
                          {task.owner_name && <span className="badge badge-date">👤 {task.owner_name}</span>}
                        </div>
                      </div>
                      <div className="task-actions">
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setModal(task)} title="Edit">✏️</button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteTask(task.id)} title="Delete">🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {total > 10 && (
                <div className="page-nav">
                  <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                  <span>Page {page} of {Math.ceil(total / 10)}</span>
                  <button className="btn btn-ghost btn-sm" disabled={page >= Math.ceil(total / 10)} onClick={() => setPage(p => p + 1)}>Next →</button>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'users' && user?.role === 'admin' && (
          <div>
            <div className="section-header"><h2>All Users</h2></div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 500 }}>{u.name}</td>
                      <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                      <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                      <td>
                        <span className={`badge ${u.is_active ? 'badge-completed' : 'badge-cancelled'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        {u.id !== user.id && (
                          <button
                            className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-ghost'}`}
                            onClick={() => toggleUserStatus(u.id, !u.is_active)}
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <div className="empty-state"><p>No users found</p></div>}
            </div>
          </div>
        )}
      </main>

      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
