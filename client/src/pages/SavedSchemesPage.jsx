import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons';
import SchemeCard from '../components/SchemeCard';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SCHEMES_DATA } from '../data/schemesData';

export const SavedSchemesPage = () => {
  const { savedSchemes, user } = useAuth();
  const { t } = useLanguage();

  const bookmarked = SCHEMES_DATA.filter(s => savedSchemes.includes(s.id));

  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '20px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
            {t('nav.saved')}
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            Your personal shortlist of bookmarked welfare schemes for quick reference and document preparation.
          </p>
        </div>

        {bookmarked.length > 0 ? (
          <div>
            <div style={{ marginBottom: '16px', fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              You have {bookmarked.length} scheme(s) saved in your profile:
            </div>
            <div className="schemes-grid">
              {bookmarked.map(scheme => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          </div>
        ) : (
          <div style={{ background: 'white', padding: '56px 24px', textAlign: 'center', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <Icon name="Heart" size={48} color="#cbd5e1" style={{ marginBottom: '14px' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '8px' }}>
              No schemes saved yet.
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.95rem', maxWidth: '440px', margin: '0 auto 20px auto' }}>
              Explore schemes across Karnataka, Kerala, Tamil Nadu, AP, Telangana and click the heart icon on any scheme card to save it here.
            </p>
            <Link to="/schemes" className="btn btn-primary">
              <Icon name="Search" size={16} />
              <span>Explore All Schemes</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedSchemesPage;
