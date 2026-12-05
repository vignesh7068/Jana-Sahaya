import React, { useState, useEffect } from 'react';
import Icon from '../components/Icons';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useAuth } from '../context/AuthContext';
import { SCHEMES_DATA } from '../data/schemesData';

export const AdminDashboardPage = () => {
  const { user, isAdmin, demoLogin } = useAuth();

  const [schemes, setSchemes] = useState(SCHEMES_DATA);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('schemes'); // 'schemes' | 'notifications'

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingScheme, setEditingScheme] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    nativeName: '',
    state: 'Karnataka',
    department: '',
    category: 'Education',
    benefitsAmount: '',
    description: '',
    targetGroup: '',
    officialWebsite: '',
    requiredDocs: 'Aadhaar Card, Ration Card, Bank Passbook',
    criteria: 'Permanent resident of the state'
  });

  const [notifications, setNotifications] = useState([]);
  const [newNotif, setNewNotif] = useState({
    title: '',
    state: 'Karnataka',
    category: 'Employment',
    deadline: '',
    description: ''
  });

  // Fetch schemes from backend
  const fetchSchemes = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/schemes');
      const data = await res.json();
      if (data.success && data.data) {
        setSchemes(data.data);
      }
    } catch (e) {
      // Local fallback
    }
  };

  const fetchNotifs = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications');
      const data = await res.json();
      if (data.success && data.data) {
        setNotifications(data.data);
      }
    } catch (e) {
      // Fallback
    }
  };

  useEffect(() => {
    fetchSchemes();
    fetchNotifs();
  }, []);

  const handleSaveScheme = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.department || !formData.description || !formData.officialWebsite) {
      alert('Please fill out all required fields (Name, Department, Description, Official Website).');
      return;
    }

    const payload = {
      name: formData.name,
      nativeName: formData.nativeName || formData.name,
      state: formData.state,
      department: formData.department,
      category: formData.category,
      description: formData.description,
      targetGroup: formData.targetGroup || `Citizens of ${formData.state}`,
      benefits: {
        amount: formData.benefitsAmount || 'Financial Support',
        type: 'Direct Cash Transfer',
        details: [formData.benefitsAmount || 'Direct financial transfer according to norms.']
      },
      requiredDocuments: formData.requiredDocs.split(',').map(d => d.trim()).filter(Boolean),
      eligibility: {
        minAge: 18,
        maxAge: 65,
        occupations: ['student', 'farmer', 'unemployed', 'employed'],
        gender: 'All',
        maxAnnualIncome: null,
        criteriaList: formData.criteria.split(';').map(c => c.trim()).filter(Boolean)
      },
      applicationProcedure: ['Visit designated official departmental portal', 'Complete online application & verification'],
      officialWebsite: formData.officialWebsite
    };

    if (editingScheme) {
      // Update
      try {
        await fetch(`http://localhost:5000/api/schemes/${editingScheme.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {}

      setSchemes(schemes.map(s => s.id === editingScheme.id ? { ...s, ...payload } : s));
      setEditingScheme(null);
    } else {
      // Create
      const newId = `SCH-${formData.state.substring(0, 2).toUpperCase()}-${String(schemes.length + 1).padStart(3, '0')}`;
      const newObj = {
        id: newId,
        ...payload,
        lastVerifiedDate: new Date().toISOString().split('T')[0],
        status: 'Active'
      };

      try {
        await fetch('http://localhost:5000/api/schemes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {}

      setSchemes([newObj, ...schemes]);
    }

    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      nativeName: '',
      state: 'Karnataka',
      department: '',
      category: 'Education',
      benefitsAmount: '',
      description: '',
      targetGroup: '',
      officialWebsite: '',
      requiredDocs: 'Aadhaar Card, Ration Card, Bank Passbook',
      criteria: 'Permanent resident of the state'
    });
  };

  const handleEditClick = (scheme) => {
    setEditingScheme(scheme);
    setFormData({
      name: scheme.name,
      nativeName: scheme.nativeName || '',
      state: scheme.state,
      department: scheme.department,
      category: scheme.category,
      benefitsAmount: scheme.benefits.amount,
      description: scheme.description,
      targetGroup: scheme.targetGroup || '',
      officialWebsite: scheme.officialWebsite,
      requiredDocs: scheme.requiredDocuments.join(', '),
      criteria: scheme.eligibility?.criteriaList?.join('; ') || ''
    });
    setShowAddModal(true);
  };

  const handleDeleteScheme = async (schemeId) => {
    try {
      await fetch(`http://localhost:5000/api/schemes/${schemeId}`, { method: 'DELETE' });
    } catch (e) {}

    setSchemes(schemes.filter(s => s.id !== schemeId));
    setDeleteConfirmId(null);
  };

  const handleAddNotification = async (e) => {
    e.preventDefault();
    if (!newNotif.title || !newNotif.description) {
      alert('Notification title and description are required.');
      return;
    }

    const payload = {
      ...newNotif,
      date: new Date().toISOString().split('T')[0],
      isNew: true
    };

    try {
      await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}

    const newObj = {
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      ...payload
    };
    setNotifications([newObj, ...notifications]);
    setNewNotif({
      title: '',
      state: 'Karnataka',
      category: 'Employment',
      deadline: '',
      description: ''
    });
  };

  const filteredSchemes = schemes.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistics calculation
  const stateCounts = {
    Karnataka: schemes.filter(s => s.state === 'Karnataka').length,
    Kerala: schemes.filter(s => s.state === 'Kerala').length,
    'Tamil Nadu': schemes.filter(s => s.state === 'Tamil Nadu').length,
    'Andhra Pradesh': schemes.filter(s => s.state === 'Andhra Pradesh').length,
    Telangana: schemes.filter(s => s.state === 'Telangana').length,
    Central: schemes.filter(s => s.state === 'Central').length
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ background: '#0a3d62', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
                ADMIN CONTROL
              </span>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Welfare Database Administration</span>
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
              JanaSahay Administrator Dashboard
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!isAdmin && (
              <button onClick={() => demoLogin('admin')} className="btn btn-outline btn-sm">
                <Icon name="Lock" size={14} />
                <span>Simulate Admin Mode</span>
              </button>
            )}
            <button
              onClick={() => {
                resetForm();
                setEditingScheme(null);
                setShowAddModal(true);
              }}
              className="btn btn-primary"
            >
              <Icon name="Plus" size={16} />
              <span>Add New Scheme</span>
            </button>
          </div>
        </div>

        {/* State Metrics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '28px' }}>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-navy)' }}>{schemes.length}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>TOTAL SCHEMES</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#e67e22' }}>{stateCounts.Karnataka}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>KARNATAKA</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#27ae60' }}>{stateCounts.Kerala}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>KERALA</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2980b9' }}>{stateCounts['Tamil Nadu']}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>TAMIL NADU</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#8e44ad' }}>{stateCounts['Andhra Pradesh']}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>ANDHRA PRADESH</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#d35400' }}>{stateCounts.Telangana}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>TELANGANA</div>
          </div>
          <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0a3d62' }}>{stateCounts.Central}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>CENTRAL GOV</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <button
            onClick={() => setActiveTab('schemes')}
            className={`btn ${activeTab === 'schemes' ? 'btn-primary' : 'btn-outline'}`}
          >
            <span>Manage Schemes Database ({schemes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-outline'}`}
          >
            <span>Manage Announcements ({notifications.length})</span>
          </button>
        </div>

        {/* Tab 1: Schemes Management Table */}
        {activeTab === 'schemes' && (
          <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)', padding: '20px', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '260px', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <Icon name="Search" size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Search by scheme name or state..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                />
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Showing {filteredSchemes.length} of {schemes.length} records
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 14px' }}>Scheme ID</th>
                  <th style={{ padding: '12px 14px' }}>Scheme Name</th>
                  <th style={{ padding: '12px 14px' }}>State</th>
                  <th style={{ padding: '12px 14px' }}>Category</th>
                  <th style={{ padding: '12px 14px' }}>Benefits</th>
                  <th style={{ padding: '12px 14px' }}>Last Verified</th>
                  <th style={{ padding: '12px 14px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchemes.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontWeight: 700, color: '#0a3d62' }}>
                      {s.id}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>
                      <div>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.department}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className="badge-state">{s.state}</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className="badge-category">{s.category}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#16a34a', fontWeight: 700 }}>
                      {s.benefits.amount}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#64748b', fontSize: '0.8rem' }}>
                      {s.lastVerifiedDate}
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleEditClick(s)}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px' }}
                          title="Edit Scheme Details"
                        >
                          <Icon name="Edit" size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(s.id)}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px', color: '#dc2626' }}
                          title="Delete Scheme"
                        >
                          <Icon name="Trash" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Manage Announcements */}
        {activeTab === 'notifications' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {/* Create Announcement Form */}
            <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-navy)', marginBottom: '16px' }}>
                Publish New Notification
              </h3>
              <form onSubmit={handleAddNotification}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Karnataka Yuva Nidhi 2026 Verification Drive"
                    value={newNotif.title}
                    onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>State</label>
                    <select
                      value={newNotif.state}
                      onChange={(e) => setNewNotif({ ...newNotif, state: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    >
                      <option value="Karnataka">Karnataka</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Telangana">Telangana</option>
                      <option value="Central">Central</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Category</label>
                    <select
                      value={newNotif.category}
                      onChange={(e) => setNewNotif({ ...newNotif, category: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    >
                      <option value="Education">Education</option>
                      <option value="Employment">Employment</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Agriculture">Agriculture</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Deadline / Closing Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-12-15 or Open All Year"
                    value={newNotif.deadline}
                    onChange={(e) => setNewNotif({ ...newNotif, deadline: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Description</label>
                  <textarea
                    rows="3"
                    placeholder="Notification content regarding verification or opening of applications..."
                    value={newNotif.description}
                    onChange={(e) => setNewNotif({ ...newNotif, description: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Publish Notification
                </button>
              </form>
            </div>

            {/* List Existing Announcements */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {notifications.map(n => (
                <div key={n.id} style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span className="badge-state">{n.state}</span>
                      <span className="badge-category">{n.category}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{n.date}</span>
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary-navy)' }}>{n.title}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', margin: '6px 0' }}>{n.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Scheme Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '680px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
                {editingScheme ? `Edit Scheme: ${editingScheme.name}` : 'Add New Welfare Scheme'}
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ color: '#64748b' }}>
                <Icon name="X" size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveScheme}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Scheme English Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Karnataka Yuva Nidhi"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Regional Native Title</label>
                  <input
                    type="text"
                    value={formData.nativeName}
                    onChange={(e) => setFormData({ ...formData, nativeName: e.target.value })}
                    placeholder="e.g. ಯುವ ನಿಧಿ ಯೋಜನೆ"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>State *</label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Central">Central</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Education">Education</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Women Empowerment">Women Empowerment</option>
                    <option value="Housing">Housing</option>
                    <option value="Employment">Employment</option>
                    <option value="Social Welfare">Social Welfare</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Department *</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g. Department of Skill Development"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Benefit Amount *</label>
                  <input
                    type="text"
                    value={formData.benefitsAmount}
                    onChange={(e) => setFormData({ ...formData, benefitsAmount: e.target.value })}
                    placeholder="e.g. ₹3,000 / month"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Official Website URL *</label>
                <input
                  type="url"
                  value={formData.officialWebsite}
                  onChange={(e) => setFormData({ ...formData, officialWebsite: e.target.value })}
                  placeholder="https://sevasindhuservices.karnataka.gov.in"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Description *</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief summary of scheme benefits and goals..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Required Documents (comma separated)</label>
                <input
                  type="text"
                  value={formData.requiredDocs}
                  onChange={(e) => setFormData({ ...formData, requiredDocs: e.target.value })}
                  placeholder="Aadhaar Card, Degree Certificate, Bank Passbook"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Eligibility Rules (semicolon separated)</label>
                <input
                  type="text"
                  value={formData.criteria}
                  onChange={(e) => setFormData({ ...formData, criteria: e.target.value })}
                  placeholder="Must be domicile resident; Unemployed for 6 months; Not paying income tax"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingScheme ? 'Update Scheme' : 'Add Scheme to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 220, padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#dc2626', marginBottom: '8px' }}>
              Confirm Record Deletion
            </h3>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '20px' }}>
              Are you sure you want to permanently delete scheme <strong>{deleteConfirmId}</strong> from the database? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-outline btn-sm">
                Cancel
              </button>
              <button onClick={() => handleDeleteScheme(deleteConfirmId)} className="btn btn-sm" style={{ background: '#dc2626', color: 'white' }}>
                Yes, Delete Scheme
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
