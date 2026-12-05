import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';
import { SCHEMES_DATA } from '../data/schemesData';

export const SmartFinderPage = () => {
  const { t } = useLanguage();

  // Multi-step questionnaire state
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState({
    state: 'Karnataka',
    ageGroup: '18-25',
    gender: 'Female',
    occupation: 'student',
    income: 'below-1lakh',
    category: 'Education'
  });

  const [results, setResults] = useState(null);

  const handleOptionChange = (field, value) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const calculateMatches = () => {
    // Scoring algorithm
    const scored = SCHEMES_DATA.map(scheme => {
      let score = 0;
      let reasons = [];

      // State matching (40 points)
      if (answers.state === 'Central' || scheme.state === 'Central') {
        score += 35;
        reasons.push(`Available nationwide across India (Central Scheme)`);
      } else if (scheme.state.toLowerCase() === answers.state.toLowerCase()) {
        score += 40;
        reasons.push(`Tailored specifically for residents of ${scheme.state}`);
      }

      // Occupation matching (25 points)
      if (scheme.eligibility.occupations && scheme.eligibility.occupations.includes(answers.occupation.toLowerCase())) {
        score += 25;
        reasons.push(`Directly targets your occupation profile: ${answers.occupation}`);
      }

      // Gender matching (15 points)
      if (scheme.eligibility.gender === 'All' || scheme.eligibility.gender.toLowerCase() === answers.gender.toLowerCase()) {
        score += 15;
        reasons.push(`Eligible for ${answers.gender} beneficiaries`);
      }

      // Income limit matching (10 points)
      let numericIncome = 100000;
      if (answers.income === 'below-1lakh') numericIncome = 90000;
      else if (answers.income === '1-2.5lakh') numericIncome = 200000;
      else if (answers.income === '2.5-5lakh') numericIncome = 350000;
      else numericIncome = 600000;

      if (!scheme.eligibility.maxAnnualIncome || scheme.eligibility.maxAnnualIncome >= numericIncome) {
        score += 10;
        reasons.push(`Meets family income criteria (Limit: ${scheme.eligibility.maxAnnualIncome ? '₹' + scheme.eligibility.maxAnnualIncome.toLocaleString() : 'No Limit'})`);
      }

      // Category preference bonus (10 points)
      if (scheme.category.toLowerCase() === answers.category.toLowerCase()) {
        score += 10;
        reasons.push(`Matches your requested benefit area: ${scheme.category}`);
      }

      const matchPercent = Math.min(100, Math.round((score / 100) * 100));

      return {
        ...scheme,
        matchScore: matchPercent,
        qualificationReasons: reasons
      };
    });

    // Filter schemes with at least 50% match, sorted by highest match score
    const filteredResults = scored
      .filter(s => s.matchScore >= 50)
      .sort((a, b) => b.matchScore - a.matchScore);

    setResults(filteredResults);
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      calculateMatches();
      setCurrentStep(6); // Results view
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setResults(null);
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '20px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fef3c7', color: '#b45309', padding: '4px 14px', borderRadius: '99px', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
            <Icon name="Sparkles" size={15} color="#b45309" />
            <span>Interactive Eligibility Assessment</span>
          </div>
          <h1 style={{ fontSize: '2.3rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
            Smart Scheme Finder
          </h1>
          <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
            Answer 5 quick questions about your residence and background to get instant personalized welfare scheme recommendations.
          </p>
        </div>

        {/* Wizard Card Container */}
        {currentStep <= 5 && (
          <div className="finder-card">
            {/* Step Indicators */}
            <div className="finder-steps-nav">
              {[1, 2, 3, 4, 5].map((st) => (
                <div
                  key={st}
                  className={`finder-step-dot ${currentStep === st ? 'active' : currentStep > st ? 'done' : ''}`}
                >
                  {currentStep > st ? '✓' : st}
                </div>
              ))}
            </div>

            {/* Question 1: State */}
            {currentStep === 1 && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e67e22', textTransform: 'uppercase' }}>Step 1 of 5</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)', marginTop: '4px', marginBottom: '16px' }}>
                  Which state do you currently live in?
                </h2>
                <div className="finder-options-grid">
                  {[
                    { id: 'Karnataka', name: 'Karnataka (ಕರ್ನಾಟಕ)' },
                    { id: 'Kerala', name: 'Kerala (കേരളം)' },
                    { id: 'Tamil Nadu', name: 'Tamil Nadu (தமிழ்நாடு)' },
                    { id: 'Andhra Pradesh', name: 'Andhra Pradesh (ఆంధ్రప్రదేశ్)' },
                    { id: 'Telangana', name: 'Telangana (తెలంగాణ)' },
                    { id: 'Central', name: 'Looking for Central Schemes only' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`finder-option-btn ${answers.state === item.id ? 'selected' : ''}`}
                      onClick={() => handleOptionChange('state', item.id)}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--primary-navy)' }}>{item.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 2: Demographics (Age Group & Gender) */}
            {currentStep === 2 && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e67e22', textTransform: 'uppercase' }}>Step 2 of 5</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)', marginTop: '4px', marginBottom: '16px' }}>
                  What is your age group and gender?
                </h2>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                    Select Age Group:
                  </label>
                  <div className="finder-options-grid">
                    {[
                      { id: 'under-18', label: 'Below 18 Years (Child / School Student)' },
                      { id: '18-25', label: '18 to 25 Years (College / Youth)' },
                      { id: '26-45', label: '26 to 45 Years (Working / Family Head)' },
                      { id: '46-59', label: '46 to 59 Years (Middle Age / Pre-retirement)' },
                      { id: '60-plus', label: '60+ Years (Senior Citizen)' }
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        className={`finder-option-btn ${answers.ageGroup === item.id ? 'selected' : ''}`}
                        onClick={() => handleOptionChange('ageGroup', item.id)}
                      >
                        <div style={{ fontWeight: 600 }}>{item.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                    Select Gender:
                  </label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {['Female', 'Male', 'Transgender'].map(g => (
                      <button
                        key={g}
                        type="button"
                        className={`btn ${answers.gender === g ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => handleOptionChange('gender', g)}
                        style={{ flex: 1, padding: '12px' }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Question 3: Occupation */}
            {currentStep === 3 && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e67e22', textTransform: 'uppercase' }}>Step 3 of 5</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)', marginTop: '4px', marginBottom: '16px' }}>
                  What is your primary occupation or status?
                </h2>
                <div className="finder-options-grid">
                  {[
                    { id: 'student', title: 'Student', desc: 'School, Polytechnic, Degree, or Professional student' },
                    { id: 'farmer', title: 'Farmer / Agri-Worker', desc: 'Landowner, tenant cultivator, or agricultural labourer' },
                    { id: 'unemployed', title: 'Unemployed Youth / Jobseeker', desc: 'Fresh graduate, diploma holder, or searching for jobs' },
                    { id: 'employed', title: 'Salaried / Daily Wage Worker', desc: 'Private job, factory worker, or informal worker' },
                    { id: 'business', title: 'Street Vendor / Business Owner', desc: 'Micro-entrepreneur, vendor, or self-employed' },
                    { id: 'senior', title: 'Homemaker / Retired Senior', desc: 'Managing household or retired senior citizen' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`finder-option-btn ${answers.occupation === item.id ? 'selected' : ''}`}
                      onClick={() => handleOptionChange('occupation', item.id)}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--primary-navy)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 4: Income */}
            {currentStep === 4 && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e67e22', textTransform: 'uppercase' }}>Step 4 of 5</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)', marginTop: '4px', marginBottom: '16px' }}>
                  What is your approximate annual family income?
                </h2>
                <div className="finder-options-grid">
                  {[
                    { id: 'below-1lakh', title: 'Below ₹1,00,000 / year', desc: 'Antyodaya Anna Yojana (AAY) or extreme BPL' },
                    { id: '1-2.5lakh', title: '₹1,00,000 to ₹2,50,000 / year', desc: 'Below Poverty Line (BPL) ration card holder' },
                    { id: '2.5-5lakh', title: '₹2,50,000 to ₹5,00,000 / year', desc: 'Lower-middle income (APL / non-priority subsidy)' },
                    { id: 'above-5lakh', title: 'Above ₹5,00,000 / year', desc: 'Middle / upper-income or universal eligible categories' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`finder-option-btn ${answers.income === item.id ? 'selected' : ''}`}
                      onClick={() => handleOptionChange('income', item.id)}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--primary-navy)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Question 5: Category Preference */}
            {currentStep === 5 && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e67e22', textTransform: 'uppercase' }}>Step 5 of 5</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-navy)', marginTop: '4px', marginBottom: '16px' }}>
                  Which category of benefits are you primarily seeking?
                </h2>
                <div className="finder-options-grid">
                  {[
                    { id: 'Education', title: 'Education & Scholarships', desc: 'Fee reimbursement, student stipends, free laptops' },
                    { id: 'Agriculture', title: 'Agriculture & Crop Subsidies', desc: 'Input grants, farmer pension, crop insurance' },
                    { id: 'Healthcare', title: 'Cashless Healthcare & Insurance', desc: 'Free surgeries, hospital cover up to ₹5 - 25 Lakhs' },
                    { id: 'Women Empowerment', title: 'Women Empowerment & Cash Aid', desc: 'Monthly ₹1,000-₹2,000 cash grants, free bus travel' },
                    { id: 'Housing', title: 'Housing & Home Construction', desc: 'Financial grants of ₹1.2 - 4 Lakhs for pucca house' },
                    { id: 'Employment', title: 'Employment, Loans & Skilling', desc: 'Unemployment stipend, street vendor collateral-free loans' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`finder-option-btn ${answers.category === item.id ? 'selected' : ''}`}
                      onClick={() => handleOptionChange('category', item.id)}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--primary-navy)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
              <button
                type="button"
                onClick={handleBack}
                disabled={currentStep === 1}
                className="btn btn-outline"
                style={{ opacity: currentStep === 1 ? 0.4 : 1 }}
              >
                <Icon name="ArrowLeft" size={16} />
                <span>Previous Step</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="btn btn-primary"
                style={{ padding: '12px 28px' }}
              >
                <span>{currentStep === 5 ? 'Find My Matching Schemes' : 'Continue'}</span>
                <Icon name="ArrowRight" size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Questionnaire Results View */}
        {currentStep === 6 && results && (
          <div>
            {/* Results Summary Bar */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: 'var(--shadow-sm)', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#16a34a' }}>
                  ✓ Questionnaire Completed
                </span>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
                  Found {results.length} Eligible Welfare Schemes For You
                </h2>
                <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  Profile: Resident of <strong>{answers.state}</strong> | <strong>{answers.occupation}</strong> | <strong>{answers.gender}</strong>
                </p>
              </div>

              <button onClick={handleReset} className="btn btn-outline btn-sm">
                <Icon name="RefreshCw" size={14} />
                <span>Retake Questionnaire</span>
              </button>
            </div>

            {/* Legal / Evaluation Disclaimer */}
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '14px 18px', fontSize: '0.85rem', color: '#92400e', marginBottom: '24px', display: 'flex', gap: '10px' }}>
              <Icon name="Info" size={18} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Preliminary Advisory: </strong>
                These recommendations are algorithmic estimations based on the answers you submitted. Final sanction, document verification, and allotment are subject to departmental scrutiny by the competent state/central authority.
              </div>
            </div>

            {/* Matching Schemes List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {results.map((scheme) => (
                <div
                  key={scheme.id}
                  style={{
                    background: 'white',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '24px',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span className="badge-state">{scheme.state}</span>
                        <span className="badge-category">{scheme.category}</span>
                        <span style={{ background: '#dcfce7', color: '#15803d', fontWeight: 800, fontSize: '0.8rem', padding: '3px 10px', borderRadius: '99px' }}>
                          ★ {scheme.matchScore}% Match
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
                        <Link to={`/scheme/${scheme.id}`} style={{ color: 'inherit' }}>
                          {scheme.name}
                        </Link>
                      </h3>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{scheme.department}</div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Sanctioned Benefit</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#16a34a' }}>{scheme.benefits.amount}</div>
                    </div>
                  </div>

                  {/* Why You Qualify Box */}
                  <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '12px 16px', margin: '16px 0', borderLeft: '3px solid #0a3d62' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '6px' }}>
                      {t('labels.whyQualify')}:
                    </div>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {scheme.qualificationReasons.map((reason, idx) => (
                        <li key={idx} style={{ fontSize: '0.85rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Icon name="Check" size={13} color="#16a34a" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Required Documents snippet */}
                  <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '16px' }}>
                    <strong>Required Documents: </strong>
                    <span>{scheme.requiredDocuments.join(', ')}</span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                    <Link to={`/scheme/${scheme.id}`} className="btn btn-outline btn-sm">
                      <span>View Checklist & Procedure</span>
                      <Icon name="ArrowRight" size={14} />
                    </Link>

                    <a
                      href={scheme.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <span>Apply on Official Portal</span>
                      <Icon name="ExternalLink" size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartFinderPage;
