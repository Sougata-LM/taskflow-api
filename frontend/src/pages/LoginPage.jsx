import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-logo">
          <div className="brand-icon">⚡</div>
          <span className="brand-name">TaskFlow</span>
        </div>
        <div className="brand-headline">
          Manage work.<br /><span>Ship faster.</span>
        </div>
        <p className="brand-sub">A secure task management platform with JWT auth, role-based access control, and real-time CRUD operations.</p>
        <div className="auth-features">
          <div className="feature-pill"><span className="dot" />JWT Authentication</div>
          <div className="feature-pill"><span className="dot" />Role-Based Access Control</div>
          <div className="feature-pill"><span className="dot" />Secure REST API (v1)</div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="sub">No account? <Link to="/register">Create one →</Link></p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" required />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--surface2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--muted)' }}>
            <strong style={{ color: 'var(--text)' }}>Demo credentials</strong><br />
            Admin: admin@taskflow.dev / Admin1234<br />
            User: user@taskflow.dev / User1234
          </div>
        </div>
      </div>
    </div>
  );
}
