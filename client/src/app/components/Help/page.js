'use client';
import { useState, useEffect, useRef } from 'react';

// Typing indicator component
function TypingDots() {
  return (
    <span>
      <span className="dot">.</span>
      <span className="dot">.</span>
      <span className="dot">.</span>
      <style jsx>{`
        .dot {
          animation: blink 1.4s infinite;
          font-weight: bold;
          margin-left: 2px;
        }
        @keyframes blink {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </span>
  );
}

export default function HelpPage() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [typing, setTyping] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [historyOpened, setHistoryOpened] = useState(false);
  const inputRef = useRef(null);
  const chatEndRef = useRef(null);
  const hasSpokenRef = useRef(false);
  const voicesRef = useRef([]);

  // Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Load available speechSynthesis voices
  const loadVoices = () =>
    new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        voicesRef.current = [];
        return resolve([]);
      }
      const synth = window.speechSynthesis;
      let voices = synth.getVoices();
      if (voices.length) {
        voicesRef.current = voices;
        return resolve(voices);
      }
      const handler = () => {
        voices = synth.getVoices();
        voicesRef.current = voices;
        synth.removeEventListener('voiceschanged', handler);
        resolve(voices);
      };
      synth.addEventListener('voiceschanged', handler);
      setTimeout(() => {
        voices = synth.getVoices();
        voicesRef.current = voices;
        try { synth.removeEventListener('voiceschanged', handler); } catch {}
        resolve(voices);
      }, 1500);
    });

  // Choose a female-sounding voice if available
  const findFemaleVoice = (voices = []) => {
    if (!voices.length) return null;
    const patterns = [
      /google.*female/i, /zira/i, /samantha/i,
      /karen/i, /victoria/i, /tessa/i, /moira/i,
      /female/i
    ];
    for (const p of patterns) {
      const match = voices.find(v => p.test(v.name) || p.test(v.voiceURI));
      if (match) return match;
    }
    return voices.find(v => /^en(-|_)?/i.test(v.lang)) || voices[0];
  };

  // On mount: load voices, greet user, and focus input
  useEffect(() => {
    loadVoices();
    if (hasSpokenRef.current) return;
    const welcomeMsg = `${getGreeting()}! I’m Irish, your MovieMood assistant. How can I help you today?`;
    setMessages([{ text: welcomeMsg, sender: 'bot' }]);
    if (voiceEnabled) speak(welcomeMsg);
    hasSpokenRef.current = true;
    inputRef.current?.focus();
  }, []);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Text-to-speech
  const speak = async (text) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    try {
      const voices = await loadVoices();
      const female = findFemaleVoice(voices);
      if (female) utterance.voice = female;
    } catch {}
    utterance.rate = 0.95;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    try { synth.cancel(); } catch {}
    synth.speak(utterance);
  };

  // Toggle UI settings
  const toggleDarkMode = () => setDarkMode(!darkMode);
  const toggleVoice = ()  => setVoiceEnabled(v => !v);

  // Clear chat
  const clearChat = () => setMessages([]);

  // Save chat history to localStorage
  const saveHistory = () => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
    alert('Chat history saved!');
  };

  // Load chat history from localStorage
  const loadHistory = () => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      alert('No saved history found.');
    }
  };

  // Toggle history panel
  const toggleHistoryPanel = () => setHistoryOpened(o => !o);

  // Simulated bot reply logic
  const getBotReply = (text) => {
    const msg = text.toLowerCase();
    if (msg.includes('movie'))   return 'Check the homepage for trending movies!';
    if (msg.includes('account')) return 'Manage your profile and saved movies in your account section.';
    if (msg.includes('hi') || msg.includes('hello')) return 'Hi there! I’m Irish 👋';
    if (msg.includes('thank'))   return "You're welcome! 🎬";
    if (msg.includes('help'))    return "Ask about movies, accounts, or using the platform!";
    return "Hmm, try asking about 'movie', 'account', or 'help'.";
  };

  // Handle submitting user message
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMsgs = [...messages, { text: input, sender: 'user' }];
    setMessages(newMsgs);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = getBotReply(input);
      setMessages([...newMsgs, { text: reply, sender: 'bot' }]);
      speak(reply);
      setTyping(false);
    }, 800);
  };

  // Styles
  const styles = {
    page: {
      background: darkMode
        ? 'radial-gradient(ellipse at top, #111, #000)'
        : 'linear-gradient(to right, #d6f0ff, #eaf7ff)',
      minHeight: '100vh',
      padding: '2rem',
      fontFamily: 'Poppins, sans-serif',
      transition: '0.5s ease',
    },
    chatCard: {
      maxWidth: '700px',
      margin: '0 auto',
      background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)',
      borderRadius: '1.5rem',
      padding: '2rem',
      backdropFilter: 'blur(15px)',
      boxShadow: '0 15px 30px rgba(0, 170, 255, 0.3)',
      animation: 'popUp 0.8s ease forwards',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: darkMode ? '#0ff' : '#007acc',
      fontSize: '1.5rem',
      fontWeight: 'bold',
    },
    iconBtn: {
      marginLeft: '0.5rem',
      padding: '0.4rem 0.6rem',
      borderRadius: '8px',
      background: 'transparent',
      border: `1px solid ${darkMode ? '#0ff' : '#007acc'}`,
      color: darkMode ? '#0ff' : '#007acc',
      cursor: 'pointer',
    },
    bubbleContainer: (sender) => ({
      display: 'flex',
      justifyContent: sender === 'user' ? 'flex-end' : 'flex-start',
      marginBottom: '1rem',
    }),
    bubble: (sender) => ({
      background: sender === 'user' ? '#00d5ff' : darkMode ? '#222' : '#e0f7ff',
      color: sender === 'user' ? '#fff' : darkMode ? '#0ff' : '#005f87',
      padding: '1rem 1.4rem',
      borderRadius: '1.2rem',
      maxWidth: '70%',
      fontSize: '1rem',
    }),
    form: {
      marginTop: '2rem',
      display: 'flex',
    },
    input: {
      flex: 1,
      padding: '1rem',
      borderRadius: '2rem',
      border: 'none',
      outline: 'none',
      background: darkMode ? '#222' : '#f0fbff',
      color: darkMode ? '#0ff' : '#333',
      fontSize: '1rem',
    },
    sendBtn: {
      marginLeft: '1rem',
      padding: '1rem 1.5rem',
      borderRadius: '2rem',
      background: '#00cfff',
      color: '#fff',
      fontWeight: 'bold',
      border: 'none',
      cursor: 'pointer',
    },
    contact: {
      marginTop: '2.5rem',
      padding: '1.5rem',
      textAlign: 'center',
      background: darkMode ? '#1a1a1a' : '#e0f5ff',
      borderRadius: '1rem',
      color: darkMode ? '#0ff' : '#005f87',
    },
    link: {
      color: darkMode ? '#0ff' : '#0077cc',
      textDecoration: 'underline',
    },
    historyPanel: {
      position: 'fixed',
      top: '1rem',
      right: historyOpened ? '1rem' : '-320px',
      width: '300px',
      maxHeight: '80vh',
      background: darkMode ? '#111' : '#fff',
      color: darkMode ? '#0ff' : '#333',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      borderRadius: '0.8rem',
      padding: '1rem',
      transition: 'right 0.3s ease',
      overflowY: 'auto',
      zIndex: 10,
    },
    historyItem: {
      marginBottom: '0.8rem',
      padding: '0.5rem',
      borderRadius: '0.5rem',
      background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
      fontSize: '0.9rem',
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.historyPanel}>
        <h4>Chat History</h4>
        {messages.map((m, i) => (
          <div key={i} style={styles.historyItem}>
            <strong>{m.sender === 'user' ? 'You:' : 'Bot:'}</strong> {m.text}
          </div>
        ))}
      </div>

      <div style={styles.chatCard}>
        <div style={styles.header}>
          🎥 Irish Assistant
          <div>
            <button onClick={toggleDarkMode} style={styles.iconBtn}>
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button onClick={toggleVoice} style={styles.iconBtn}>
              {voiceEnabled ? '🔊' : '🔇'}
            </button>
            <button onClick={clearChat} style={styles.iconBtn}>
              🗑️
            </button>
            <button onClick={toggleHistoryPanel} style={styles.iconBtn}>
              📜
            </button>
            <button onClick={saveHistory} style={styles.iconBtn}>
              💾
            </button>
            <button onClick={loadHistory} style={styles.iconBtn}>
              🔄
            </button>
          </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={styles.bubbleContainer(msg.sender)}>
              <div style={styles.bubble(msg.sender)}>{msg.text}</div>
            </div>
          ))}
          {typing && (
            <div style={styles.bubbleContainer('bot')}>
              <div style={styles.bubble('bot')}>
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            ref={inputRef}
            style={styles.input}
            placeholder="Ask Irish something..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button style={styles.sendBtn} type="submit">
            Send
          </button>
        </form>

        <div style={styles.contact}>
          <h3>📬 Contact Us</h3>
          <p>
            Email:{' '}
            <a
              href="mailto:chatterjeer477@gmail.com"
              style={styles.link}
            >
              chatterjeer477@gmail.com
            </a>
          </p>
          <p>Phone: +91 7044137385</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes popUp {
          from { opacity: 0; transform: scale(0.96); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}


