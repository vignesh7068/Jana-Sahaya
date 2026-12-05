import React from 'react';
import Icon from './Icons';
import { useLanguage } from '../context/LanguageContext';

export const DisclaimerBanner = () => {
  const { t } = useLanguage();

  return (
    <div className="container banner-disclaimer">
      <div className="public-disclaimer">
        <Icon name="AlertCircle" size={20} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>{t('disclaimer.title')}: </strong>
          <span>{t('disclaimer.text')}</span>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerBanner;
