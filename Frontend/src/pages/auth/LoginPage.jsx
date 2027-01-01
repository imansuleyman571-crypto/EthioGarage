import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setForm({ email, password: 'Password123!' });
  };

  return (
    <div className="auth-card">
      <div className="auth-logo">
        <div className="auth-logo-badge">
          <Wrench size={20} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>EthioGarage</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Sign in to manage vehicles and bookings
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            className="form-control"
            placeholder="owner@autocare.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p style={{ marginTop: 16, fontSize: '0.88rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        New vehicle owner or mechanic?{' '}
        <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Create an account
        </Link>
      </p>

      <div className="demo-box">
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Quick Demo Accounts (Password: Password123!)</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('owner@autocare.com')}>
            Owner
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('mechanic@autocare.com')}>
            Mechanic
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('admin@autocare.com')}>
            Admin
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
