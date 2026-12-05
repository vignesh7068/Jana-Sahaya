import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icons';
import { SCHEMES_DATA } from '../data/schemesData';

export const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Namaste! I am **SahayBot**, your AI welfare schemes guide. Ask me about student scholarships, farmer subsidies, women's welfare, or document requirements across South India.",
      schemes: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    "Student schemes in Karnataka?",
    "Farmer benefits in Telangana?",
    "Women welfare in Tamil Nadu?",
    "Karunya health scheme in Kerala?"
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (queryText) => {
    const q = (queryText || input).trim();
    if (!q) return;

    // Add user message
    const userMsg = { id: Date.now(), sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Try backend chatbot endpoint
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
      // Offline client fallback
      console.log('Using offline local chatbot matching:', e.message);
    }

    // Local client-side intelligence fallback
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
        botReply = `I couldn't locate a specific local record matching "${q}". For official guidance, please consult the official portal directly.`;
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: botReply,
          schemes: matchedSchemes.slice(0, 3),
          officialLink: matchedSchemes.length === 0 ? 'https://www.myscheme.gov.in' : null
        }
      ]);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="no-print">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          className="chat-fab"
          onClick={() => setIsOpen(true)}
          title="Open JanaSahay AI Chatbot"
          aria-label="Open Chatbot"
        >
          <Icon name="MessageSquare" size={26} color="white" />
          <span
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              width: '12px',
              height: '12px',
              backgroundColor: '#ff9933',
              borderRadius: '50%',
              border: '2px solid white'
            }}
          />
        </button>
      )}

      {/* Chat Drawer Window */}
      {isOpen && (
        <div className="chat-drawer">
          {/* Header */}
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ff9933', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="Sparkles" size={16} color="#0a3d62" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>SahayBot AI Guide</h4>
                <div style={{ fontSize: '0.72rem', color: '#93c5fd' }}>Verified South India Welfare Knowledge</div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ color: 'white', padding: '4px' }}>
              <Icon name="X" size={20} />
            </button>
          </div>

          {/* Messages body */}
          <div className="chat-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`chat-bubble ${m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}`}
              >
                <div>{m.text}</div>

                {/* Scheme Cards snippet */}
                {m.schemes && m.schemes.length > 0 && (
                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {m.schemes.map(s => (
                      <div
                        key={s.id}
                        style={{
                          background: 'white',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          padding: '8px 10px',
                          color: '#1e293b'
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary-navy)' }}>
                          {s.name} ({s.state})
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#16a34a', fontWeight: 600 }}>
                          {s.benefits.amount}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                          <Link
                            to={`/scheme/${s.id}`}
                            onClick={() => setIsOpen(false)}
                            style={{ fontSize: '0.75rem', color: '#0284c7', fontWeight: 600 }}
                          >
                            View Details →
                          </Link>
                          <a
                            href={s.officialWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: '0.75rem', color: '#e67e22', fontWeight: 600 }}
                          >
                            Official Site ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* External link if fallback */}
                {m.officialLink && (
                  <div style={{ marginTop: '8px' }}>
                    <a
                      href={m.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                    >
                      Visit Official Portal ↗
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

          {/* Quick Suggestions Chips */}
          <div className="chat-suggestions">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                className="suggestion-chip"
                onClick={() => handleSend(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            className="chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about schemes, eligibility, documents..."
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '8px 12px' }}>
              <Icon name="ArrowRight" size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatbotWidget;
