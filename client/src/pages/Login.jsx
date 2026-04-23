import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Left panel */}
      <div style={styles.leftPanel}>
        <div style={styles.leftContent}>
          <div style={styles.logoMark}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--amber-500)" />
              <path d="M8 10h16M8 16h10M8 22h12" stroke="var(--navy-950)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span style={styles.logoText}>GrievancePortal</span>
          </div>
          <div style={{ marginTop: 'auto' }}>
            <h1 style={styles.heroTitle}>Your voice<br /><span style={{ color: 'var(--amber-400)' }}>deserves</span><br />to be heard.</h1>
            <p style={styles.heroSub}>A transparent system for students to report, track, and resolve institutional grievances.</p>
          </div>
          <div style={styles.stats}>
            {[['24h', 'Response Time'], ['100%', 'Confidential'], ['Live', 'Tracking']].map(([val, lbl]) => (
              <div key={lbl} style={styles.statItem}>
                <span style={styles.statVal}>{val}</span>
                <span style={styles.statLbl}>{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={styles.rightPanel}>
        <div style={styles.formCard}>
          <div style={{ marginBottom: 32 }}>
            <h2 style={styles.formTitle}>Sign In</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 6 }}>
              Access your grievance dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                name="email"
                type="email"
                className="form-input"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={styles.eyeBtn}
                  tabIndex={-1}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 4 }}
            >
              {loading ? <><span className="spinner" />Signing in...</> : 'Sign In →'}
            </button>
          </form>

          <div style={styles.dividerRow}>
            <div style={styles.dividerLine} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
              New student?
            </span>
            <div style={styles.dividerLine} />
          </div>

          <Link to="/register" className="btn btn-outline btn-full">
            Create Account
          </Link>

          <p style={styles.hint}>
            🔒 Your credentials are encrypted and secured with industry-standard protocols.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
  },
  leftPanel: {
    flex: '0 0 45%',
    background: 'linear-gradient(135deg, var(--navy-900) 0%, var(--navy-800) 100%)',
    borderRight: '1px solid var(--border-color)',
    padding: '48px',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  leftContent: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    gap: 32,
    position: 'relative',
    zIndex: 1,
  },
  logoMark: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  heroTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(2rem, 3.5vw, 3rem)',
    fontWeight: 800,
    lineHeight: 1.15,
    color: 'var(--text-primary)',
    letterSpacing: '-0.03em',
    marginBottom: 20,
  },
  heroSub: {
    color: 'var(--text-secondary)',
    fontSize: '1rem',
    lineHeight: 1.7,
    maxWidth: 380,
  },
  stats: {
    display: 'flex',
    gap: 24,
    padding: '24px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  statVal: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.4rem',
    fontWeight: 700,
    color: 'var(--amber-400)',
  },
  statLbl: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  rightPanel: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 40px',
  },
  formCard: {
    width: '100%',
    maxWidth: '420px',
    animation: 'fadeInUp 0.5s ease',
  },
  formTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.8rem',
    fontWeight: 700,
    letterSpacing: '-0.03em',
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    lineHeight: 1,
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '24px 0',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: 'var(--border-color)',
  },
  hint: {
    marginTop: 20,
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    lineHeight: 1.6,
  },
};
