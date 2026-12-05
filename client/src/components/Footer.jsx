import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icons';
import { useLanguage } from '../context/LanguageContext';

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="footer no-print">
      <div className="container">
        <div className="footer-grid">
          {/* Col 1: Brand & Mission Statement */}
          <div className="footer-col" style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ff9933', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="Landmark" size={20} color="#0a3d62" />
              </div>
              <div>
                <h3 style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800 }}>JanaSahay</h3>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{t('tagline')}</p>
              </div>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '16px' }}>
              A centralized welfare schemes discovery initiative focusing on South India: Karnataka, Kerala, Tamil Nadu, Andhra Pradesh, Telangana & Central Government schemes.
            </p>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', background: 'rgba(255,255,255,0.06)', padding: '10px', borderRadius: '8px' }}>
              <strong>🏛️ Citizen Welfare Gateway:</strong><br />
              Empowering citizens across South India with direct access to verified welfare programs and eligibility guidance.
            </div>
          </div>

          {/* Col 2: South Indian State Portals */}
          <div className="footer-col">
            <h4>Official State Portals</h4>
            <ul className="footer-links">
              <li>
                <a href="https://sevasindhu.karnataka.gov.in" target="_blank" rel="noopener noreferrer">
                  Karnataka – Seva Sindhu ↗
                </a>
              </li>
              <li>
                <a href="https://kerala.gov.in" target="_blank" rel="noopener noreferrer">
                  Kerala – e-Sevanam ↗
                </a>
              </li>
              <li>
                <a href="https://www.tnesevai.tn.gov.in" target="_blank" rel="noopener noreferrer">
                  Tamil Nadu – e-Sevai ↗
                </a>
              </li>
              <li>
                <a href="https://navasakam.ap.gov.in" target="_blank" rel="noopener noreferrer">
                  Andhra Pradesh – Navasakam ↗
                </a>
              </li>
              <li>
                <a href="https://prajapalana.telangana.gov.in" target="_blank" rel="noopener noreferrer">
                  Telangana – Praja Palana ↗
                </a>
              </li>
              <li>
                <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer">
                  Central – myScheme National Portal ↗
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Portal Features */}
          <div className="footer-col">
            <h4>Quick Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/schemes">Explore All 36+ Schemes</Link></li>
              <li><Link to="/finder">Smart Scheme Finder Questionnaire</Link></li>
              <li><Link to="/compare">Compare Schemes Side-by-Side</Link></li>
              <li><Link to="/tracker">Citizen Application Tracker</Link></li>
              <li><Link to="/notifications">Announcements & Deadlines</Link></li>
              <li><Link to="/chatbot">SahayBot Welfare Assistant</Link></li>
              <li><Link to="/admin">Admin Scheme Management</Link></li>
              <li><Link to="/about">About Project & Tech Stack</Link></li>
            </ul>
          </div>

          {/* Col 4: Citizen Helplines */}
          <div className="footer-col">
            <h4>Public Helplines</h4>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' }}>
              Direct government emergency and public assistance helplines:
            </p>
            <div className="footer-helpline-box">
              <div className="helpline-item">
                <span>National Emergency</span>
                <span className="helpline-num">112</span>
              </div>
              <div className="helpline-item">
                <span>Women Helpline</span>
                <span className="helpline-num">181</span>
              </div>
              <div className="helpline-item">
                <span>Kisan Call Centre</span>
                <span className="helpline-num">1800-180-1551</span>
              </div>
              <div className="helpline-item">
                <span>Ayushman Bharat (PM-JAY)</span>
                <span className="helpline-num">14555</span>
              </div>
              <div className="helpline-item">
                <span>Cyber Crime Help</span>
                <span className="helpline-num">1930</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Ethics Disclaimer */}
        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} <strong>JanaSahay</strong> – One Portal, Every Government Benefit. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link to="/about">About JanaSahay</Link>
            <Link to="/contact">Grievance & Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
