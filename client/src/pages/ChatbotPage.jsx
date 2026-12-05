import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';
import { SCHEMES_DATA } from '../data/schemesData';

export const ChatbotPage = () => {
  const { t } = useLanguage();

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Namaste! I am **SahayBot**, your intelligent government welfare assistant. I can help you discover schemes, verify eligibility criteria, and find exact documents needed across Karnataka, Kerala, Tamil Nadu, Andhra Pradesh, Telangana, and Central Government.",
      schemes: []
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const samplePrompts = [
    "What schemes are available for students in Karnataka?",
    "What benefits are available for farmers in Telangana?",
    "Which schemes support women in Tamil Nadu?",
    "What documents are required for Yuva Nidhi?",
    "Tell me about Karunya health insurance in Kerala",
    "What are Central Government housing subsidies?"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (queryText) => {
    const q = (queryText || input).trim();
    if (!q) return;

    const userMsg = { id: Date.now(), sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/chatbot/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'bot',
            text: data.answer,
            schemes: data.schemes || [],
            officialLink: data.officialLink,
            suggestions: data.suggestions
          }
        ]);
        setLoading(false);
        return;
      }
    } catch (e) {
      // Offline local matching fallback
    }

    setTimeout(() => {
      const qLower = q.toLowerCase();
      let matchedSchemes = [];

      let state = null;
      if (qLower.includes('karnataka')) state = 'Karnataka';
      else if (qLower.includes('kerala')) state = 'Kerala';
      else if (qLower.includes('tamil')) state = 'Tamil Nadu';
      else if (qLower.includes('andhra')) state = 'Andhra Pradesh';
      else if (qLower.includes('telangana')) state = 'Telangana';

      matchedSchemes = SCHEMES_DATA.filter(s => {
        const stateMatch = !state || s.state.toLowerCase() === state.toLowerCase() || s.state === 'Central';
        const keywordMatch =
          s.name.toLowerCase().includes(qLower) ||
          s.description.toLowerCase().includes(qLower) ||
          (qLower.includes('student') && s.category === 'Education') ||
          (qLower.includes('farmer') && s.category === 'Agriculture') ||
          ((qLower.includes('women') || qLower.includes('girl')) && s.category === 'Women Empowerment') ||
          (qLower.includes('health') && s.category === 'Healthcare');
        return stateMatch && keywordMatch;
      });

      let botReply = '';
      if (matchedSchemes.length > 0) {
        botReply = `Found **${matchedSchemes.length} verified scheme(s)** matching your query:`;
      } else {
        botReply = `I could not locate a specific local record matching "${q}". For official guidance, please consult the official portal directly.`;
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: botReply,
          schemes: matchedSchemes.slice(0, 4),
          officialLink: matchedSchemes.length === 0 ? 'https://www.myscheme.gov.in' : null
        }
      ]);
      setLoading(false);
    }, 450);
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      <DisclaimerBanner />

      <div className="container" style={{ marginTop: '20px' }}>
        <div style={{ maxWidth: '880px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#ff9933', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto' }}>
              <Icon name="MessageSquare" size={26} color="#0a3d62" />
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-navy)' }}>
              SahayBot – Welfare AI Assistant
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Local intelligence engine trained on 36+ verified welfare schemes across South India.
            </p>
          </div>

          {/* Suggested Chips */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '20px' }}>
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="btn btn-outline btn-sm"
                style={{ background: 'white', fontSize: '0.82rem', borderColor: '#cbd5e1' }}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Main Chat Box */}
          <div
            style={{
              background: 'white',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              flexDirection: 'column',
              height: '600px',
              overflow: 'hidden'
            }}
          >
            {/* Messages Body */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {messages.map(m => (
                <div
                  key={m.id}
                  className={`chat-bubble ${m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}`}
                  style={{ maxWidth: '80%', padding: '14px 18px', fontSize: '0.95rem' }}
                >
                  <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

                  {/* Schemes list */}
                  {m.schemes && m.schemes.length > 0 && (
                    <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {m.schemes.map(s => (
                        <div
                          key={s.id}
                          style={{
                            background: 'white',
                            border: '1px solid #cbd5e1',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            color: '#1e293b'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <div style={{ fontWeight: 800, color: 'var(--primary-navy)', fontSize: '0.95rem' }}>
                                {s.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                {s.state} • {s.department}
                              </div>
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#16a34a' }}>
                              {s.benefits.amount}
                            </span>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                            <Link to={`/scheme/${s.id}`} style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0284c7' }}>
                              View Checklist & Eligibility →
                            </Link>
                            <a
                              href={s.officialWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontSize: '0.82rem', fontWeight: 700, color: '#e67e22' }}
                            >
                              Official Portal ↗
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* External fallback portal */}
                  {m.officialLink && (
                    <div style={{ marginTop: '12px' }}>
                      <a
                        href={m.officialLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        Visit Official National Portal ↗
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="chat-bubble chat-bubble-bot" style={{ fontStyle: 'italic', color: '#64748b' }}>
                  SahayBot is searching welfare database...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '16px 20px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc'
              }}
            >
              <input
                type="text"
                placeholder="Ask about schemes in Karnataka, Tamil Nadu, Kerala, AP, Telangana..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  borderRadius: '99px',
                  border: '1.5px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                  background: 'white'
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0 24px', borderRadius: '99px' }}>
                <Icon name="ArrowRight" size={18} />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
