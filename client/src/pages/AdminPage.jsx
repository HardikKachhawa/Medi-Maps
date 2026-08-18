import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  BarChart2, MapPin, Route, FileText, Users, Home,
  Trash2, RotateCcw, CheckCircle, XCircle, ChevronDown
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore.js';
import apiClient from '../api/client.js';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { id: 'overview',  label: 'Overview',    icon: BarChart2 },
  { id: 'locations', label: 'Locations',   icon: MapPin },
  { id: 'routes',    label: 'Route Graph', icon: Route },
  { id: 'reports',   label: 'Reports',     icon: FileText },
  { id: 'users',     label: 'Users',       icon: Users },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, clearUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="admin-page">
      {/* Top navbar */}
      <nav className="navbar">
        <span className="navbar-logo">🗺️ Medi Maps Admin</span>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'center' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>{user?.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            <Home size={14} /> Site
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => { clearUser(); navigate('/'); }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div className="admin-sidebar-logo">Admin Panel</div>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`admin-nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </aside>

        {/* Main content */}
        <main className="admin-main">
          {activeTab === 'overview'  && <OverviewTab />}
          {activeTab === 'locations' && <LocationsTab />}
          {activeTab === 'routes'    && <RouteGraphTab />}
          {activeTab === 'reports'   && <ReportsTab />}
          {activeTab === 'users'     && <UsersTab />}
        </main>
      </div>
    </div>
  );
}

/* ── Overview Stats ─────────────────────────────────────────────── */
function OverviewTab() {
  const { data } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiClient.get('/admin/stats'),
    refetchInterval: 30000,
  });
  const stats = data?.data?.data;

  const STAT_CARDS = [
    { label: 'Locations', value: stats?.locations, emoji: '📍' },
    { label: 'Route Nodes', value: stats?.routeNodes, emoji: '🔵' },
    { label: 'Route Edges', value: stats?.routeEdges, emoji: '〰️' },
    { label: 'Pending Reports', value: stats?.pendingReports, emoji: '📋' },
    { label: 'Users', value: stats?.users, emoji: '👤' },
  ];

  return (
    <>
      <h1 className="admin-title">Overview</h1>
      <div className="stats-grid">
        {STAT_CARDS.map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ fontSize: '2rem', marginBottom: 'var(--sp-2)' }}>{s.emoji}</div>
            <div className="stat-card-value">{s.value ?? '—'}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ── Locations ──────────────────────────────────────────────────── */
function LocationsTab() {
  const qc = useQueryClient();
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-locations', includeDeleted],
    queryFn: () => apiClient.get(`/admin/locations?includeDeleted=${includeDeleted}&limit=100`),
  });
  const locations = data?.data?.data?.locations || [];

  const deleteMut = useMutation({
    mutationFn: (id) => apiClient.delete(`/locations/${id}`),
    onSuccess: () => { qc.invalidateQueries(['admin-locations']); toast.success('Location deleted'); },
  });
  const restoreMut = useMutation({
    mutationFn: (id) => apiClient.patch(`/locations/${id}/restore`),
    onSuccess: () => { qc.invalidateQueries(['admin-locations']); toast.success('Location restored'); },
  });

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-5)' }}>
        <h1 className="admin-title" style={{ margin: 0 }}>Locations</h1>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
          <input type="checkbox" checked={includeDeleted} onChange={(e) => setIncludeDeleted(e.target.checked)} />
          Show deleted
        </label>
      </div>
      {isLoading ? (
        <div className="loading-overlay"><span className="spinner spinner-lg spinner-primary" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Status</th>
                <th>Coords</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc._id} style={{ opacity: loc.isDeleted ? 0.5 : 1 }}>
                  <td style={{ fontWeight: 600 }}>
                    {loc.emoji} {loc.name}
                    {loc.isDeleted && <span className="badge badge-error" style={{ marginLeft: 8 }}>Deleted</span>}
                  </td>
                  <td><span className="badge badge-primary">{loc.category?.name || '—'}</span></td>
                  <td><span className={`badge badge-${loc.status === 'active' ? 'active' : 'neutral'}`}>{loc.status}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                    ({loc.coords?.x}, {loc.coords?.y})
                  </td>
                  <td>
                    {loc.isDeleted ? (
                      <button className="btn btn-accent btn-sm" onClick={() => restoreMut.mutate(loc._id)}>
                        <RotateCcw size={13} /> Restore
                      </button>
                    ) : (
                      <button className="btn btn-danger btn-sm" onClick={() => {
                        if (confirm(`Delete "${loc.name}"?`)) deleteMut.mutate(loc._id);
                      }}>
                        <Trash2 size={13} /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ── Route Graph ────────────────────────────────────────────────── */
function RouteGraphTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-route-graph'],
    queryFn: () => apiClient.get('/admin/route-graph'),
  });
  const edges = data?.data?.data?.edges || [];
  const nodes = data?.data?.data?.nodes || [];

  const toggleEdge = useMutation({
    mutationFn: ({ id, status }) => apiClient.patch(`/admin/route-edges/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries(['admin-route-graph']); },
  });

  return (
    <>
      <h1 className="admin-title">Route Graph</h1>
      <div style={{ display: 'flex', gap: 'var(--sp-4)', marginBottom: 'var(--sp-5)' }}>
        <div className="stat-card" style={{ padding: 'var(--sp-4)' }}>
          <div className="stat-card-value" style={{ fontSize: 'var(--text-2xl)' }}>{nodes.length}</div>
          <div className="stat-card-label">Nodes</div>
        </div>
        <div className="stat-card" style={{ padding: 'var(--sp-4)' }}>
          <div className="stat-card-value" style={{ fontSize: 'var(--text-2xl)' }}>{edges.length}</div>
          <div className="stat-card-label">Edges</div>
        </div>
        <div className="stat-card" style={{ padding: 'var(--sp-4)' }}>
          <div className="stat-card-value" style={{ fontSize: 'var(--text-2xl)' }}>
            {edges.filter(e => e.status === 'active').length}
          </div>
          <div className="stat-card-label">Active Edges</div>
        </div>
      </div>
      {isLoading ? (
        <div className="loading-overlay"><span className="spinner spinner-lg spinner-primary" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Edge ID</th>
                <th>Distance (px)</th>
                <th>Type</th>
                <th>Status</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {edges.map((edge) => (
                <tr key={edge._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)' }}>{edge._id.slice(-8)}</td>
                  <td>{edge.distance?.toFixed(1)}</td>
                  <td><span className="badge badge-neutral">{edge.pathType || 'path'}</span></td>
                  <td>
                    <span className={`badge ${edge.status === 'active' ? 'badge-active' : 'badge-error'}`}>
                      {edge.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${edge.status === 'active' ? 'btn-danger' : 'btn-accent'}`}
                      onClick={() => toggleEdge.mutate({
                        id: edge._id,
                        status: edge.status === 'active' ? 'inactive' : 'active',
                      })}
                    >
                      {edge.status === 'active' ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ── Reports ────────────────────────────────────────────────────── */
function ReportsTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => apiClient.get('/reports/admin?limit=50'),
  });
  const reports = data?.data?.data?.reports || [];

  const updateMut = useMutation({
    mutationFn: ({ id, status }) => apiClient.patch(`/reports/admin/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries(['admin-reports']); toast.success('Report updated'); },
  });

  const STATUS_COLORS = {
    submitted: 'badge-warning',
    under_review: 'badge-primary',
    resolved: 'badge-active',
    rejected: 'badge-error',
  };

  return (
    <>
      <h1 className="admin-title">Reports</h1>
      {isLoading ? (
        <div className="loading-overlay"><span className="spinner spinner-lg spinner-primary" /></div>
      ) : reports.length === 0 ? (
        <p style={{ color: 'var(--neutral-500)' }}>No reports submitted yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Description</th>
                <th>Location</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id}>
                  <td><span className="badge badge-neutral">{r.type}</span></td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.description}</td>
                  <td>{r.location?.name || '—'}</td>
                  <td><span className={`badge ${STATUS_COLORS[r.status] || 'badge-neutral'}`}>{r.status}</span></td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    {r.status === 'submitted' && (
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-accent btn-sm" onClick={() => updateMut.mutate({ id: r._id, status: 'resolved' })}>
                          <CheckCircle size={12} /> Resolve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => updateMut.mutate({ id: r._id, status: 'rejected' })}>
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ── Users ──────────────────────────────────────────────────────── */
function UsersTab() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.get('/admin/users?limit=50'),
  });
  const users = data?.data?.data?.users || [];

  return (
    <>
      <h1 className="admin-title">Users</h1>
      {isLoading ? (
        <div className="loading-overlay"><span className="spinner spinner-lg spinner-primary" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Last Login</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-error' : 'badge-primary'}`}>{u.role}</span>
                  </td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
