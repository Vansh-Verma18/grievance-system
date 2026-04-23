import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { score, label: 'Weak', color: 'var(--red-400)' };
    if (score <= 3) return { score, label: 'Fair', color: 'var(--amber-400)' };
    return { score, label: 'Strong', color: 'var(--green-400)' };
  };

  const strength = getPasswordStrength(form.password);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome aboard.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoMark}>
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--amber-500)" />
              <path d="M8 10h16M8 16h10M8 22h12" stroke="var(--navy-950)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span style={styles.logoText}>GrievancePortal</span>
          </div>
        </div>

        <div style={styles.twoCol}>
          {/* Left info */}
          <div style={styles.infoPanel}>
            <h1 style={styles.heroTitle}>
              Join the<br />
              <span style={{ color: 'var(--amber-400)' }}>student</span><br />
              community.
            </h1>
            <p style={styles.heroSub}>
              Register once. Submit grievances. Track resolutions. Stay informed.
            </p>
            <div style={styles.features}>
              {[
                ['📋', 'Submit grievances in 60 seconds'],
                ['🔍', 'Track status in real-time'],
                ['🔒', 'Fully encrypted & private'],
                ['📬', 'Get updates on resolution'],
              ].map(([icon, text]) => (
                <div key={text} style={styles.featureItem}>
                  <span style={{ fontSize: '1.1rem' }}>{icon}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div style={styles.formCard}>
            <div style={{ marginBottom: 28 }}>
              <h2 style={styles.formTitle}>Create Account</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem', marginTop: 6 }}>
                Free registration for all students
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">College Email</label>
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
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={handleChange}
                    style={{ paddingRight: 44 }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn} tabIndex={-1}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
                {form.password && (
                  <div style={styles.strengthBar}>
                    <div style={styles.strengthTrack}>
                      {[1,2,3,4,5].map(i => (
                        <div key={i} style={{
                          ...styles.strengthSegment,
                          background: i <= strength.score ? strength.color : 'var(--border-color)'
                        }} />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  name="confirmPassword"
                  type="password"
                  className="form-input"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  style={{
                    borderColor: form.confirmPassword && form.password !== form.confirmPassword
                      ? 'var(--red-400)' : undefined
                  }}
                />
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <span style={{ color: 'var(--red-400)', fontSize: '0.78rem' }}>Passwords don't match</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full btn-lg"
                disabled={loading}
                style={{ marginTop: 4 }}
              >
                {loading ? <><span className="spinner" />Creating account...</> : 'Create Account →'}
              </button>
            </form>

            <p style={styles.loginLink}>
              Already registered?{' '}
              <Link to="/login" style={{ color: 'var(--amber-400)', textDecoration: 'none', fontWeight: 500 }}>
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '40px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    width: '100%',
    maxWidth: '900px',
  },
  header: {
    marginBottom: 40,
  },
  logoMark: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '1rem',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
    alignItems: 'start',
  },
  infoPanel: {
    paddingTop: 16,
  },
  heroTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(2rem, 3vw, 2.8rem)',
    fontWeight: 800,
    lineHeight: 1.15,
    letterSpacing: '-0.03em',
    marginBottom: 20,
  },
  heroSub: {
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
    marginBottom: 32,
    fontSize: '0.95rem',
  },
  features: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
  },
  formCard: {
    background: 'var(--slate-800)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-xl)',
    padding: '32px',
    boxShadow: 'var(--shadow-card)',
    animation: 'fadeInUp 0.5s ease',
  },
  formTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.6rem',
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
  },
  strengthBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  strengthTrack: {
    display: 'flex',
    gap: 4,
    flex: 1,
  },
  strengthSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    transition: 'background 0.3s ease',
  },
  loginLink: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: '0.87rem',
    color: 'var(--text-muted)',
  },
};
