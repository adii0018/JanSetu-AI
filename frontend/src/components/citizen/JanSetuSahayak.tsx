import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, Loader2, FileText } from 'lucide-react';
import { getComplaintByTrackingId } from '../../services/api';
import type { Complaint } from '../../services/types';
import { playClick, playSuccess, playTick } from '../../utils/sounds';
import { GrievanceReceiptModal } from './GrievanceReceiptModal';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  complaintData?: Complaint;
  actions?: { label: string; action: () => void }[];
}

const FAQ_KNOWLEDGE: { keywords: string[]; answer: string }[] = [
  {
    keywords: ['emergency', 'helpline', 'phone', 'contact', 'number', 'sos', 'number', 'police', 'ambulance'],
    answer: '🚨 **Important National & Civic Helplines:**\n• **National Emergency / Police:** 112\n• **Ambulance:** 108\n• **Fire Control:** 101\n• **Women Helpline:** 1091\n• **Childline:** 1098\n• **WhatsApp JanSetu Bot:** +91 88000 01915\n\nAap "🚨 Emergency Civic SOS" tab se bhi 1-tap fast hazard report kar sakte hain!',
  },
  {
    keywords: ['paani', 'water', 'pipe', 'pipeline', 'leakage', 'jal'],
    answer: '💧 **Paani / Jal Board Samasya:**\nAap "Water Supply" category select karke pipeline burst, dirty water, ya supply timing ki complaint darj karein. AI system automatically Municipal Jal Board Division ko ticket forward karta hai aur high-urgency issues par immediate field crew alert hoti hai.',
  },
  {
    keywords: ['bijli', 'electricity', 'light', 'streetlight', 'wire', 'transformer', 'power'],
    answer: '⚡ **Electricity / Streetlight Grievance:**\nAap street pole number ya locality likhkar photo/voice ke through darj karein. Agar live wire sparking ho rahi hai, toh kripya turant **Emergency Civic SOS** button dabayein taki urgency 99 dispatch ho sake!',
  },
  {
    keywords: ['road', 'sadak', 'pothole', 'gaddha', 'traffic'],
    answer: '🛣️ **Road / Pothole Repair:**\nPublic Works Department (PWD) road repair tickets 24-72 ghante me audit karta hai. Agar manhole open ho ya road cave-in ho, toh hamara AI automatically urgency score 95+ set karta hai.',
  },
  {
    keywords: ['priority', 'ranking', 'score', 'kaise', 'how', 'work', 'ai'],
    answer: '🤖 **JanSetu AI Priority Engine Kaise Kaam Karta Hai?**\nJanSetu har complaint ka **Urgency Score (0-100)** calculate karta hai NLP ke zariye. Isme ward ka Infra Gap + Budget Gap + Citizens ke Upvotes combine karke final Priority Ranking banai jaati hai, jisse sachhe public issues sabse pehle resolve hote hain!',
  },
  {
    keywords: ['kura', 'kachra', 'garbage', 'safai', 'sanitation', 'clean'],
    answer: '🧹 **Swachhata / Sanitation Complaint:**\nGarbage dumping ya choked drain report karne par Swachh Bharat ward team ko dispatch hota hai. Citizen Portal me photo attach karke ya voice note bhej kar report karein.',
  },
];

export function JanSetuSahayak() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [receiptComplaint, setReceiptComplaint] = useState<Complaint | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Namaste! 🙏 Mai **JanSetu Sahayak** hoon — aapka AI Civic Assistant. Mai aapki complaint track karne, ward details batane, aur samasya darj karne me sahayata kar sakta hoon.\n\nType your question, or enter your Tracking ID (e.g., `JS-12345`):',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    playTick();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    // Check if query contains a Tracking ID like JS-XXXXX
    const trackingMatch = query.match(/JS-[A-Z0-9-]+/i);

    if (trackingMatch) {
      const trackingId = trackingMatch[0].toUpperCase();
      try {
        const comp = await getComplaintByTrackingId(trackingId);
        playSuccess();
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: `✅ **Complaint Found!**\n\n• **Tracking ID:** ${comp.tracking_id}\n• **Category:** ${comp.category}\n• **Status:** ${comp.status.toUpperCase()} 🚀\n• **Urgency:** ${comp.urgency}/100\n• **Description:** "${comp.raw_text}"`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          complaintData: comp,
        };
        setMessages((prev) => [...prev, botMsg]);
      } catch (err) {
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: `❌ Tracking ID **${trackingId}** ka record nahi mila. Kripya check karein ki ID sahi hai ya nahi.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, botMsg]);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Match FAQ Knowledge
    const lowerQuery = query.toLowerCase();
    const matchedFaq = FAQ_KNOWLEDGE.find((faq) =>
      faq.keywords.some((kw) => lowerQuery.includes(kw))
    );

    setTimeout(() => {
      let replyText = '';
      if (matchedFaq) {
        replyText = matchedFaq.answer;
      } else {
        replyText =
          `Aapki query samajh li gayi hai. JanSetu AI portal par aap voice dictation ya text me grievance submit kar sakte hain.\n\nAgar aap kisi grievance ka status janna chahte hain, toh apna Tracking ID (e.g. \`JS-12345\`) yahan likhein!`;
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
      setLoading(false);
    }, 600);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div
        style={{
          position: 'fixed',
          bottom: 'max(1rem, env(safe-area-inset-bottom))',
          right: 'max(1rem, env(safe-area-inset-right))',
          zIndex: 9990,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '0.5rem',
        }}
      >
        {!isOpen && (
          <div
            style={{
              background: 'var(--aura-cream)',
              color: 'var(--aura-ink)',
              padding: '0.45rem 0.9rem',
              borderRadius: 100,
              fontSize: '0.76rem',
              fontWeight: 600,
              boxShadow: 'var(--shadow-aura)',
              border: '1px solid var(--aura-line)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Sparkles size={13} style={{ color: 'var(--aura-accent)' }} /> Ask JanSetu Sahayak
          </div>
        )}

        <button
          onClick={() => {
            playClick();
            setIsOpen((prev) => !prev);
          }}
          aria-label="Open JanSetu Sahayak Chatbot"
          style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: 'var(--aura-accent)',
            border: '2px solid var(--aura-paper)',
            color: 'var(--aura-paper)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(26, 24, 22, 0.22)',
            transition: 'transform 200ms ease',
            position: 'relative',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)')}
        >
          {isOpen ? <X size={24} /> : <Bot size={26} />}
          <span
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: '#4ADE80',
              border: '2px solid var(--aura-paper)',
              boxShadow: '0 0 8px rgba(74, 222, 128, 0.7)',
            }}
          />
        </button>
      </div>

      {/* Floating Chat Modal / Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="JanSetu AI Civic Assistant"
          style={{
            position: 'fixed',
            bottom: '5.25rem',
            right: 'max(1rem, env(safe-area-inset-right))',
            width: 'min(420px, calc(100vw - 2rem))',
            height: 'min(540px, calc(100dvh - 6.75rem))',
            background: 'var(--aura-paper)',
            color: 'var(--aura-ink)',
            borderRadius: 26,
            border: '1px solid var(--aura-line)',
            boxShadow: '0 24px 60px rgba(26, 24, 22, 0.2)',
            zIndex: 9991,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Editorial Pastel Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--aura-cream) 0%, var(--aura-blush) 55%, var(--pastel-lavender, var(--aura-mist)) 100%)',
              padding: '1rem 1.2rem',
              color: 'var(--aura-ink)',
              borderBottom: '1px solid var(--aura-line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: 'var(--aura-accent)',
                  color: 'var(--aura-paper)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(201, 72, 44, 0.22)',
                }}
              >
                <Bot size={20} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: '1.22rem', letterSpacing: '-0.02em', lineHeight: 1.05 }}>
                  JanSetu Sahayak{' '}
                  <span className="aura-mono" style={{ fontSize: '0.66rem', color: 'var(--aura-accent)', fontWeight: 600 }}>
                    AI
                  </span>
                </div>
                <div className="aura-mono" style={{ fontSize: '0.68rem', color: 'var(--aura-muted)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} /> Online Citizen Copilot
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close JanSetu Sahayak"
              style={{
                background: 'var(--aura-paper)',
                border: '1px solid var(--aura-line)',
                color: 'var(--aura-ink)',
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Quick Prompts Chips */}
          <div
            style={{
              background: 'var(--aura-cream)',
              padding: '0.6rem 0.85rem',
              borderBottom: '1px solid var(--aura-line)',
              display: 'flex',
              gap: '0.45rem',
              overflowX: 'auto',
            }}
          >
            {[
              '🚨 Emergency Numbers',
              '🔍 Track JS-12345',
              '💧 Paani ki Samasya',
              '🤖 AI Priority Score',
            ].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip)}
                style={{
                  background: 'var(--aura-paper)',
                  border: '1px solid var(--aura-line)',
                  borderRadius: 100,
                  padding: '0.3rem 0.72rem',
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  color: 'var(--aura-ink)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Messages Stream */}
          <div
            style={{
              flex: 1,
              padding: '1rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
              background: 'var(--aura-paper)',
            }}
          >
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  style={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      background: isUser ? 'var(--aura-ink)' : 'var(--aura-cream)',
                      color: isUser ? 'var(--aura-paper)' : 'var(--aura-ink)',
                      border: isUser ? 'none' : '1px solid var(--aura-line)',
                      padding: '0.75rem 1rem',
                      borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      fontSize: '0.85rem',
                      lineHeight: 1.55,
                      whiteSpace: 'pre-wrap',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                    }}
                  >
                    {m.text}

                    {/* If message has a complaint, show button to view official slip */}
                    {m.complaintData && (
                      <div style={{ marginTop: '0.75rem' }}>
                        <button
                          onClick={() => {
                            playClick();
                            setReceiptComplaint(m.complaintData!);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.42rem 0.88rem',
                            borderRadius: 100,
                            background: 'var(--aura-accent)',
                            color: 'var(--aura-paper)',
                            border: 'none',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <FileText size={13} /> View Official Slip
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="aura-mono" style={{ fontSize: '0.64rem', color: 'var(--aura-muted)', marginTop: 4, marginInline: 4 }}>
                    {m.timestamp}
                  </span>
                </div>
              );
            })}

            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  background: 'var(--aura-sage)',
                  border: '1px solid var(--aura-line)',
                  padding: '0.65rem 0.95rem',
                  borderRadius: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  color: 'var(--aura-ink)',
                }}
              >
                <Loader2 size={14} className="spin-anim" /> JanSetu Sahayak is searching…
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
              padding: '0.75rem',
              borderTop: '1px solid var(--aura-line)',
              background: 'var(--aura-cream)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything or enter Tracking ID…"
              style={{
                flex: 1,
                padding: '0.65rem 0.95rem',
                borderRadius: 100,
                border: '1px solid var(--aura-line)',
                fontSize: '0.84rem',
                fontFamily: 'var(--font-body)',
                color: 'var(--aura-ink)',
                outline: 'none',
                background: 'var(--aura-paper)',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: input.trim() ? 'var(--aura-accent)' : 'var(--aura-sage)',
                color: input.trim() ? 'var(--aura-paper)' : 'var(--aura-muted)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: input.trim() ? 'pointer' : 'default',
                transition: 'all 150ms ease',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Official Grievance Receipt Modal */}
      {receiptComplaint && (
        <GrievanceReceiptModal
          complaint={receiptComplaint}
          isOpen={!!receiptComplaint}
          onClose={() => setReceiptComplaint(null)}
        />
      )}
    </>
  );
}
