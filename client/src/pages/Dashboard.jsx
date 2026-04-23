import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];
const STATUSES = ['Pending', 'In Review', 'Resolved'];

function getCategoryClass(cat) {
  return `badge badge-${cat?.toLowerCase() || 'other'}`;
}

function getStatusClass(status) {
  const map = { 'Pending': 'badge-pending', 'In Review': 'badge-inreview', 'Resolved': 'badge-resolved' };
  return `badge ${map[status] || 'badge-pending'}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ====== Grievance Form Modal ======
function GrievanceModal({ mode, grievance, onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: grievance?.title || '',
    description: grievance?.description || '',
    category: grievance?.category || 'Academic',
    status: grievance?.status || 'Pending',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'create') {
        await axios.post('/grievances', form);
        toast.success('Grievance submitted!');
      } else {
        await axios.put(`/grievances/${grievance._id}`, form);
        toast.success('Grievance updated!');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700 }}>
            {mode === 'create' ? '📝 Submit New Grievance' : '✏️ Edit Grievance'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: '6px 10px' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              className="form-input"
              placeholder="Brief title of your grievance"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              maxLength={150}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
              {form.title.length}/150
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {mode === 'edit' && (
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Describe your grievance in detail..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={5}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" />{mode === 'create' ? 'Submitting...' : 'Updating...'}</> : (mode === 'create' ? 'Submit Grievance' : 'Update Grievance')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ====== Detail Modal ======
function DetailModal({ grievance, onClose, onEdit, onDelete }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 580 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 10 }}>
              {grievance.title}
            </h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className={getCategoryClass(grievance.category)}>{grievance.category}</span>
              <span className={getStatusClass(grievance.status)}>{grievance.status}</span>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: '6px 10px', marginLeft: 12 }}>✕</button>
        </div>

        <div className="divider" />

        <div style={{ marginBottom: 20 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8, fontFamily: 'var(--font-display)', fontWeight: 600 }}>Description</p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{grievance.description}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {[
            ['Submitted', formatDate(grievance.createdAt)],
            ['Last Updated', formatDate(grievance.updatedAt)],
            ['Grievance ID', `#${grievance._id.slice(-8).toUpperCase()}`],
          ].map(([label, value]) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 600 }}>{value}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={() => { onDelete(grievance._id); onClose(); }} className="btn btn-danger btn-sm">🗑 Delete</button>
          <button onClick={() => { onEdit(grievance); onClose(); }} className="btn btn-primary btn-sm">✏️ Edit</button>
        </div>
      </div>
    </div>
  );
}

// ====== Delete Confirm Modal ======
function DeleteModal({ id, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const handleDelete = async () => {
    setLoading(true);
    try {
      await axios.delete(`/grievances/${id}`);
      toast.success('Grievance deleted');
      onSuccess();
      onClose();
    } catch {
      toast.error('Failed to delete');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 400, textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>🗑️</div>
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 10 }}>Delete Grievance?</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 28 }}>
          This action cannot be undone. The grievance will be permanently removed.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button onClick={handleDelete} className="btn btn-danger" disabled={loading}>
            {loading ? <><span className="spinner" />Deleting...</> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ====== Main Dashboard ======
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null); // { type, data }
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0, inReview: 0 });
  const [activeTab, setActiveTab] = useState('all');

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('title', searchQuery);
      if (filterCategory) params.append('category', filterCategory);
      if (filterStatus) params.append('status', filterStatus);

      const url = (searchQuery || filterCategory || filterStatus)
        ? `/grievances/search?${params}`
        : '/grievances';

      const res = await axios.get(url);
      const data = res.data.grievances || [];
      setGrievances(data);

      // Compute stats from all (no filter)
      if (!searchQuery && !filterCategory && !filterStatus) {
        setStats({
          total: data.length,
          pending: data.filter(g => g.status === 'Pending').length,
          inReview: data.filter(g => g.status === 'In Review').length,
          resolved: data.filter(g => g.status === 'Resolved').length,
        });
      }
    } catch {
      toast.error('Failed to load grievances');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterCategory, filterStatus]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Signed out successfully');
  };

  // Filtered by tab
  const displayed = activeTab === 'all'
    ? grievances
    : grievances.filter(g => g.status.toLowerCase().replace(' ', '') === activeTab);

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.logoMark}>
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--amber-500)" />
              <path d="M8 10h16M8 16h10M8 22h12" stroke="var(--navy-950)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span style={styles.logoText}>GrievancePortal</span>
          </div>
        </div>

        {/* User card */}
        <div style={styles.userCard}>
          <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem' }}>{user?.name}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 2 }}>{user?.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div style={styles.sidebarStats}>
          {[
            { label: 'Total', value: stats.total, color: 'var(--amber-400)' },
            { label: 'Pending', value: stats.pending, color: 'var(--amber-300)' },
            { label: 'In Review', value: stats.inReview, color: 'var(--blue-400)' },
            { label: 'Resolved', value: stats.resolved, color: 'var(--green-400)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={styles.statRow}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{label}</span>
              <span style={{ color, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>{value}</span>
            </div>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <button
          onClick={handleLogout}
          className="btn btn-ghost btn-full"
          style={{ marginTop: 'auto', justifyContent: 'flex-start', color: 'var(--red-400)' }}
        >
          🚪 Sign Out
        </button>
      </aside>

      {/* Main content */}
      <main style={styles.main}>
        {/* Top bar */}
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.pageTitle}>My Grievances</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {formatDate(new Date())} — {displayed.length} record{displayed.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setModal({ type: 'create' })}
          >
            + New Grievance
          </button>
        </div>

        {/* Search & Filters */}
        <div style={styles.filterBar}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              className="form-input"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 40 }}
            />
          </div>
          <select
            className="form-select"
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            style={{ width: 160 }}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            className="form-select"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            style={{ width: 160 }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {(searchQuery || filterCategory || filterStatus) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setSearchQuery(''); setFilterCategory(''); setFilterStatus(''); }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {[
            { key: 'all', label: 'All' },
            { key: 'pending', label: 'Pending' },
            { key: 'inreview', label: 'In Review' },
            { key: 'resolved', label: 'Resolved' },
          ].map(tab => (
            <button
              key={tab.key}
              className="btn"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '7px 18px',
                fontSize: '0.85rem',
                background: activeTab === tab.key ? 'var(--amber-500)' : 'transparent',
                color: activeTab === tab.key ? 'var(--navy-950)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.key ? 600 : 400,
                border: activeTab === tab.key ? 'none' : '1px solid var(--border-color)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Grievance List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>Loading grievances...</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect x="8" y="12" width="48" height="40" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M20 24h24M20 32h16M20 40h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h3>{searchQuery || filterCategory || filterStatus ? 'No results found' : 'No grievances yet'}</h3>
            <p style={{ fontSize: '0.87rem', marginTop: 6 }}>
              {searchQuery ? 'Try a different search term.' : 'Click "New Grievance" to submit your first one.'}
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {displayed.map((g, i) => (
              <div
                key={g._id}
                style={{ ...styles.grievanceCard, animationDelay: `${i * 50}ms` }}
                className="animate-fadeInUp"
                onClick={() => setModal({ type: 'detail', data: g })}
              >
                <div style={styles.cardHeader}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 1 }}>
                    <span className={getCategoryClass(g.category)}>{g.category}</span>
                    <span className={getStatusClass(g.status)}>{g.status}</span>
                  </div>
                  <span style={styles.cardDate}>{formatDate(g.date || g.createdAt)}</span>
                </div>

                <h3 style={styles.cardTitle}>{g.title}</h3>
                <p style={styles.cardDesc}>{g.description}</p>

                <div style={styles.cardActions}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontFamily: 'var(--font-display)' }}>
                    #{g._id.slice(-8).toUpperCase()}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }} onClick={e => e.stopPropagation()}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setModal({ type: 'edit', data: g })}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => setModal({ type: 'delete', data: g._id })}
                      title="Delete"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {modal?.type === 'create' && (
        <GrievanceModal mode="create" onClose={() => setModal(null)} onSuccess={fetchGrievances} />
      )}
      {modal?.type === 'edit' && (
        <GrievanceModal mode="edit" grievance={modal.data} onClose={() => setModal(null)} onSuccess={fetchGrievances} />
      )}
      {modal?.type === 'detail' && (
        <DetailModal
          grievance={modal.data}
          onClose={() => setModal(null)}
          onEdit={g => setModal({ type: 'edit', data: g })}
          onDelete={id => setModal({ type: 'delete', data: id })}
        />
      )}
      {modal?.type === 'delete' && (
        <DeleteModal id={modal.data} onClose={() => setModal(null)} onSuccess={fetchGrievances} />
      )}
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
  },
  sidebar: {
    width: 260,
    flexShrink: 0,
    background: 'var(--navy-900)',
    borderRight: '1px solid var(--border-color)',
    padding: '28px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflowY: 'auto',
  },
  sidebarTop: {
    paddingBottom: 20,
    borderBottom: '1px solid var(--border-color)',
  },
  logoMark: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '0.95rem',
    letterSpacing: '-0.02em',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--amber-500), var(--amber-600))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    color: 'var(--navy-950)',
    fontSize: '1rem',
    flexShrink: 0,
  },
  sidebarStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    padding: '16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
  },
  statRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 0',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
  },
  main: {
    flex: 1,
    padding: '32px 36px',
    overflowY: 'auto',
    maxHeight: '100vh',
  },
  topBar: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  pageTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.8rem',
    fontWeight: 700,
    letterSpacing: '-0.03em',
    marginBottom: 4,
  },
  filterBar: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '0.9rem',
    pointerEvents: 'none',
  },
  tabs: {
    display: 'flex',
    gap: 8,
    marginBottom: 24,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 16,
  },
  grievanceCard: {
    background: 'var(--slate-800)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
    cursor: 'pointer',
    transition: 'var(--transition)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    ':hover': { borderColor: 'var(--amber-500)' },
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardDate: {
    fontSize: '0.72rem',
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap',
    fontFamily: 'var(--font-display)',
  },
  cardTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.98rem',
    fontWeight: 600,
    lineHeight: 1.4,
    color: 'var(--text-primary)',
  },
  cardDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  cardActions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 12,
    borderTop: '1px solid var(--border-color)',
  },
};
