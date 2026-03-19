import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
      if (err.response?.data?.errors) {
        const msgs = err.response.data.errors.map(e => e.msg).join(', ');
        setError(msgs);
      }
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
          Start organizing.<br /><span>Today.</span>
        </div>
        <p className="brand-sub">Set up your secure account in seconds. Full CRUD task management with JWT-protected APIs.</p>
        <div className="auth-features">
          <div className="feature-pill"><span className="dot" />Password hashing (bcrypt)</div>
          <div className="feature-pill"><span className="dot" />Token rotation on login</div>
          <div className="feature-pill"><span className="dot" />Input validation & sanitization</div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Create account</h2>
          <p className="sub">Already have one? <Link to="/login">Sign in →</Link></p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit}>
            <div className="field">
              <label>Full Name</label>
              <input name="name" type="text" value={form.name} onChange={handle} placeholder="John Doe" required />
            </div>
            <div className="field">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="Min 8 chars, 1 uppercase, 1 number" required />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating account…' : 'Get started →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
