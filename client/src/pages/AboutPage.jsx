import React from 'react';
import Icon from '../components/Icons';
import DisclaimerBanner from '../components/DisclaimerBanner';

export const AboutPage = () => {
  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '24px', maxWidth: '920px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #0a3d62 0%, #1e3799 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#ff9933' }}>
            <Icon name="Landmark" size={30} />
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
            About JanaSahay
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b', maxWidth: '640px', margin: '0 auto' }}>
            One Portal, Every Government Benefit. A Centralized Welfare Schemes Discovery Platform for South India.
          </p>
        </div>

        {/* Platform Mission Card */}
        <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '16px', padding: '24px 28px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ background: '#0a3d62', color: 'white', fontWeight: 800, fontSize: '0.75rem', padding: '4px 10px', borderRadius: '4px' }}>
              PUBLIC WELFARE GATEWAY
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>South India Citizen Information Initiative</span>
          </div>
          <p style={{ color: '#334155', fontSize: '0.95rem', lineHeight: 1.6 }}>
            <strong>JanaSahay</strong> is an independent digital public information gateway designed to simplify and democratize access to welfare schemes across Karnataka, Kerala, Tamil Nadu, Andhra Pradesh, Telangana, and the Central Government. The platform features intelligent eligibility filtering, natural language keyword matching, multi-criteria comparison matrices, and responsive citizen service tools.
          </p>
        </div>

        {/* Core Sections */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '36px', boxShadow: 'var(--shadow-sm)', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-navy)', marginBottom: '14px' }}>
            1. Problem Statement & Motivation
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '16px' }}>
            Across South India, state governments (Karnataka, Kerala, Tamil Nadu, Andhra Pradesh, Telangana) and the Central Government spend thousands of crores of rupees every year on citizen welfare, scholarships, and farmer support. However, citizens face significant discoverability challenges:
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
            <li style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: '#475569' }}>
              <Icon name="XCircle" size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span><strong>Information Fragmentation:</strong> Information is scattered across hundreds of separate departmental subdomains.</span>
            </li>
            <li style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: '#475569' }}>
              <Icon name="XCircle" size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span><strong>Complex Eligibility Rules:</strong> Legalistic gazettes make it hard for students, women, and farmers to understand whether they qualify.</span>
            </li>
            <li style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: '#475569' }}>
              <Icon name="XCircle" size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span><strong>Language & Format Barriers:</strong> Lack of multi-state comparison matrices and document preparation checklists leads to rejected applications.</span>
            </li>
          </ul>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-navy)', marginBottom: '14px' }}>
            2. The JanaSahay Solution
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '16px' }}>
            JanaSahay bridges this gap by offering a transparent, zero-cost, single window for South Indian citizens with:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '4px' }}>Smart Scheme Finder</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Interactive questionnaire recommending matching schemes with % scores.</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '4px' }}>Side-by-Side Comparison</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Compare 2-3 welfare schemes across income limits, age, and benefits.</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '4px' }}>Document Checklist</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Printable document checklist to avoid application rejections.</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '4px' }}>Multilingual Support</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Full dictionary translation across English, Kannada, Tamil, Telugu, and Malayalam.</div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-navy)', marginBottom: '14px' }}>
            3. Technology Stack & Architecture
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', fontSize: '0.88rem' }}>
            <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <strong>Frontend: </strong> React.js, Vite, HTML5, CSS3
            </div>
            <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <strong>Backend: </strong> Node.js, Express.js REST APIs
            </div>
            <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <strong>Data Persistence: </strong> JSON Database & localStorage
            </div>
            <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <strong>Dev Environment: </strong> Visual Studio Code & Git
            </div>
          </div>
        </div>

        {/* Ethical Standards & Privacy */}
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Icon name="Shield" size={20} color="#16a34a" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#166534' }}>
              Citizen Privacy & Verification Ethics
            </h3>
          </div>
          <p style={{ color: '#14532d', fontSize: '0.9rem', lineHeight: 1.6 }}>
            JanaSahay respects data privacy and does NOT collect, upload, or persist personal identity documents (Aadhaar, income certificates, caste papers). All official scheme links direct citizens strictly to authenticated government portals (e.g. <code>.gov.in</code> / <code>.nic.in</code>).
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
