import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SCHEMES_DATA } from '../data/schemesData';

export const ApplicationTrackerPage = () => {
  const { user, demoLogin, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingApp, setEditingApp] = useState(null);

  // Form state for adding/editing
  const [formData, setFormData] = useState({
    schemeId: 'SCH-KA-001',
    schemeName: 'Yuva Nidhi Scheme',
    state: 'Karnataka',
    referenceNumber: '',
    appliedDate: new Date().toISOString().split('T')[0],
    status: 'Interested',
    notes: ''
  });

  // Fetch applications for user
  const fetchApplications = async () => {
    setLoading(true);
    const userId = user ? user.id : 'USR-001';
    try {
      const res = await fetch(`http://localhost:5000/api/applications?userId=${userId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setApplications(data.data);
        setLoading(false);
        return;
      }
    } catch (e) {
      // Fallback local storage
    }

    const savedLocal = localStorage.getItem('janasahay_demo_apps');
    if (savedLocal) {
      setApplications(JSON.parse(savedLocal));
    } else {
      const defaultApps = [
        {
          id: 'APP-101',
          userId: 'USR-001',
          schemeId: 'SCH-KA-001',
          schemeName: 'Yuva Nidhi Scheme',
          state: 'Karnataka',
          referenceNumber: 'KA-YN-2026-98124',
          appliedDate: '2026-10-14',
          status: 'Under Review',
          notes: 'Uploaded BE Degree certificate and Karnataka domicile affidavit at Seva Sindhu Bangalore One counter.',
          lastUpdated: '2026-10-25'
        },
        {
          id: 'APP-102',
          userId: 'USR-001',
          schemeId: 'SCH-CEN-006',
          schemeName: 'National Scholarship Portal (Central Sector Schemes)',
          state: 'Central',
          referenceNumber: 'NSP-2026-AP8712',
          appliedDate: '2026-09-20',
          status: 'Approved',
          notes: 'Verified by college Nodal Officer. First semester maintenance grant sanctioned.',
          lastUpdated: '2026-10-18'
        },
        {
          id: 'APP-103',
          userId: 'USR-001',
          schemeId: 'SCH-KA-006',
          schemeName: 'Raitha Vidya Nidhi Scheme',
          state: 'Karnataka',
          referenceNumber: 'SSP-RVN-2026-4431',
          appliedDate: '2026-11-02',
          status: 'Applied',
          notes: 'Application submitted via SSP Karnataka with parent FRUITS Farmer ID. Pending taluk verification.',
          lastUpdated: '2026-11-02'
        }
      ];
      setApplications(defaultApps);
      localStorage.setItem('janasahay_demo_apps', JSON.stringify(defaultApps));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const handleStatusChange = async (appId, newStatus) => {
    const updated = applications.map(a =>
      a.id === appId ? { ...a, status: newStatus, lastUpdated: new Date().toISOString().split('T')[0] } : a
    );
    setApplications(updated);
    localStorage.setItem('janasahay_demo_apps', JSON.stringify(updated));

    try {
      await fetch(`http://localhost:5000/api/applications/${appId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (e) {
      // Local state already updated
    }
  };

  const handleDelete = async (appId) => {
    if (!window.confirm('Are you sure you want to delete this tracked application record?')) return;
    const updated = applications.filter(a => a.id !== appId);
    setApplications(updated);
    localStorage.setItem('janasahay_demo_apps', JSON.stringify(updated));

    try {
      await fetch(`http://localhost:5000/api/applications/${appId}`, {
        method: 'DELETE'
      });
    } catch (e) {
      // Local deleted
    }
  };

  const handleSaveApp = async (e) => {
    e.preventDefault();
    if (!formData.schemeName) {
      alert('Scheme name is required.');
      return;
    }

    const userId = user ? user.id : 'USR-001';
    const newRecord = {
      id: `APP-${Date.now().toString().slice(-5)}`,
      userId,
      schemeId: formData.schemeId,
      schemeName: formData.schemeName,
      state: formData.state,
      referenceNumber: formData.referenceNumber || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      appliedDate: formData.appliedDate,
      status: formData.status,
      notes: formData.notes,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    const updated = [newRecord, ...applications];
    setApplications(updated);
    localStorage.setItem('janasahay_demo_apps', JSON.stringify(updated));

    try {
      await fetch('http://localhost:5000/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord)
      });
    } catch (e) {
      // Local state saved
    }

    setShowAddModal(false);
    setFormData({
      schemeId: 'SCH-KA-001',
      schemeName: 'Yuva Nidhi Scheme',
      state: 'Karnataka',
      referenceNumber: '',
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'Interested',
      notes: ''
    });
  };

  const filteredApps = statusFilter === 'All'
    ? applications
    : applications.filter(a => a.status.toLowerCase() === statusFilter.toLowerCase());

  const statusCounts = {
    total: applications.length,
    interested: applications.filter(a => a.status === 'Interested').length,
    applied: applications.filter(a => a.status === 'Applied').length,
    review: applications.filter(a => a.status === 'Under Review').length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '20px' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
              {t('nav.tracker')}
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Citizen workspace to record, monitor, and update your government scheme application reference numbers.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!isAuthenticated && (
              <button onClick={() => demoLogin('citizen')} className="btn btn-outline btn-sm">
                <Icon name="Users" size={14} />
                <span>Quick Login (Citizen)</span>
              </button>
            )}
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
              <Icon name="Plus" size={16} />
              <span>Track New Application</span>
            </button>
          </div>
        </div>

        {/* Citizen Tracker Notice */}
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', fontSize: '0.85rem', color: '#1e40af', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <Icon name="Info" size={18} color="#1d4ed8" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Citizen Application Tracker: </strong>
            These records are maintained directly by you to help you track your submissions and reference numbers in one place. Official application approvals and disbursements must be verified through the respective Government portals (Seva Sindhu, e-Sevai, Akshaya, MeeSeva, etc.).
          </div>
        </div>

        {/* Status Metrics Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '24px' }}>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-navy)' }}>{statusCounts.total}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Total Tracked</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0284c7' }}>{statusCounts.applied}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0284c7' }}>Applied</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#d97706' }}>{statusCounts.review}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#d97706' }}>Under Review</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#16a34a' }}>{statusCounts.approved}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#16a34a' }}>Approved (DBT)</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#64748b' }}>{statusCounts.interested}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Interested</div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {['All', 'Interested', 'Applied', 'Under Review', 'Approved', 'Rejected'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Applications List */}
        {filteredApps.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredApps.map(app => (
              <div
                key={app.id}
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '20px 24px',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge-state">{app.state}</span>
                    <span className={`status-pill status-${app.status.replace(/\s+/g, '')}`}>
                      ● {app.status}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      ID: {app.id}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
                    {app.schemeName}
                  </h3>

                  <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '0.85rem', color: '#475569', flexWrap: 'wrap' }}>
                    <div>
                      Ref No: <strong style={{ color: '#0a3d62', fontFamily: 'monospace', fontSize: '0.9rem' }}>{app.referenceNumber}</strong>
                    </div>
                    <div>
                      Applied Date: <strong>{app.appliedDate}</strong>
                    </div>
                    <div>
                      Updated: <strong>{app.lastUpdated}</strong>
                    </div>
                  </div>

                  {app.notes && (
                    <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#64748b', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px' }}>
                      <strong>Notes: </strong>{app.notes}
                    </div>
                  )}
                </div>

                {/* Right Action Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Status Dropdown */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '2px' }}>
                      UPDATE STATUS
                    </label>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 600 }}
                    >
                      <option value="Interested">Interested</option>
                      <option value="Applied">Applied</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="btn btn-outline btn-sm"
                    style={{ color: '#e11d48', marginTop: '16px' }}
                    title="Delete record"
                  >
                    <Icon name="Trash" size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ background: 'white', padding: '48px 24px', textAlign: 'center', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <Icon name="FileText" size={48} color="#94a3b8" style={{ marginBottom: '14px' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '6px' }}>
              No application records in this category.
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px' }}>
              Add an application reference number or browse schemes to save your first application record.
            </p>
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
              <Icon name="Plus" size={15} />
              <span>Track an Application Now</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Application Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '560px', width: '100%', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
                Track New Application Record
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ color: '#64748b' }}>
                <Icon name="X" size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveApp}>
              {/* Scheme Picker */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Select Welfare Scheme:
                </label>
                <select
                  value={formData.schemeId}
                  onChange={(e) => {
                    const sel = SCHEMES_DATA.find(s => s.id === e.target.value);
                    if (sel) {
                      setFormData({
                        ...formData,
                        schemeId: sel.id,
                        schemeName: sel.name,
                        state: sel.state
                      });
                    }
                  }}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                >
                  {SCHEMES_DATA.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.state}: {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reference Number */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Application Reference / Acknowledgment Number:
                </label>
                <input
                  type="text"
                  placeholder="e.g. KA-YN-2026-98124 or MeeSeva App ID"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  required
                />
              </div>

              {/* Date & Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Date Applied:
                  </label>
                  <input
                    type="date"
                    value={formData.appliedDate}
                    onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Initial Status:
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  >
                    <option value="Interested">Interested</option>
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Personal Notes */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Personal Notes / Center Details:
                </label>
                <textarea
                  rows="3"
                  placeholder="e.g. Submitted at Seva Sindhu / e-Sevai kiosk; officer promised verification by end of month."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationTrackerPage;
