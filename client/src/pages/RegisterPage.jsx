import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/auth.js';
import useAuthStore from '../store/useAuthStore.js';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setIsLoading(true);
    try {
      const res = await register(form.name, form.email, form.password, form.role);
      const { user, accessToken } = res.data || res;
      setUser(user);
      setToken(accessToken);
      toast.success(`Welcome to Medi Maps, ${user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-text">🗺️ Medi Maps</div>
        </div>

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Save favorites, recent places, and more.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full name</label>
            <input id="name" type="text" className="form-input" value={form.name} onChange={set('name')} placeholder="Your Name" required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email address</label>
            <input id="reg-email" type="email" className="form-input" value={form.email} onChange={set('email')} placeholder="you@example.com" required autoComplete="email" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" className="form-input" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" required autoComplete="new-password" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="role">I am a...</label>
            <select id="role" className="form-input" value={form.role} onChange={set('role')}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="staff">Staff</option>
              <option value="visitor">Visitor</option>
            </select>
          </div>

          {error && <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>{error}</p>}

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={isLoading}>
            {isLoading ? <><span className="spinner spinner-sm" /> Creating account...</> : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 'var(--sp-5)', fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 'var(--sp-3)', fontSize: 'var(--text-sm)' }}>
          <Link to="/" style={{ color: 'var(--neutral-500)' }}>← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
