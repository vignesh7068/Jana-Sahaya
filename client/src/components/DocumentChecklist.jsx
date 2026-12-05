import React, { useState } from 'react';
import Icon from './Icons';
import { useLanguage } from '../context/LanguageContext';

export const DocumentChecklist = ({ schemeName, documents = [] }) => {
  const { t } = useLanguage();
  const [checkedDocs, setCheckedDocs] = useState({});

  const toggleDoc = (doc) => {
    setCheckedDocs(prev => ({
      ...prev,
      [doc]: !prev[doc]
    }));
  };

  const completedCount = documents.filter(doc => checkedDocs[doc]).length;
  const progressPercent = documents.length > 0 ? Math.round((completedCount / documents.length) * 100) : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="checklist-card printable-checklist">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
            {t('labels.documents')} Checklist
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Check off documents as you gather them before starting your online application.
          </p>
        </div>

        <button onClick={handlePrint} className="btn btn-outline btn-sm no-print" title="Print this checklist">
          <Icon name="Printer" size={15} />
          <span>{t('labels.printChecklist')}</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="no-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginTop: '12px' }}>
          <span>Preparation Progress</span>
          <span>{completedCount} of {documents.length} Ready ({progressPercent}%)</span>
        </div>
        <div className="checklist-progress-bar">
          <div className="checklist-progress-fill" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      {/* Checklist items */}
      <div style={{ marginTop: '14px' }}>
        {documents.map((doc, idx) => {
          const isChecked = !!checkedDocs[doc];
          return (
            <div
              key={idx}
              className={`checklist-item ${isChecked ? 'checked' : ''}`}
              onClick={() => toggleDoc(doc)}
            >
              <div className="checklist-checkbox">
                {isChecked && <Icon name="Check" size={14} color="white" />}
              </div>
              <span style={{ fontSize: '0.92rem', fontWeight: isChecked ? 600 : 500, color: isChecked ? '#166534' : 'var(--text-main)' }}>
                {doc}
              </span>
            </div>
          );
        })}
      </div>

      {/* Privacy Notice */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: '#64748b', marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
        <Icon name="Shield" size={14} color="#138808" />
        <span>Privacy Notice: JanaSahay does not upload or collect any citizen documents. This checklist operates locally in your browser.</span>
      </div>
    </div>
  );
};

export default DocumentChecklist;
