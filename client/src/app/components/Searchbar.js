'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, Mic, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SearchBar({ searchTerm, setSearchTerm, onSearch }) {
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false); // State to control visibility

  // Auto-focus input when search bar opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100); // Small delay for the animation to start
    }
  }, [isOpen]);

  // Add event listener to close search bar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Voice Search Logic (preserved from your original code)
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        setSearchTerm(transcript);
        if (onSearch) onSearch(transcript);
        setIsOpen(false); // Close after voice search
      };
      recognitionRef.current = recognition;
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
  }, [onSearch, setSearchTerm]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (onSearch) onSearch(searchTerm);
      setIsOpen(false); // Close bar after submitting search
    }
  };

  return (
    <div ref={containerRef} className="search-container">
      <style>{`
        /* Import futuristic fonts */
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700&family=Exo+2:wght@400&display=swap');

        .search-container {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 1rem;
          height: 90px; /* Fixed height to prevent layout shifts */
          position: relative;
        }

        /* --- Search Toggle Button --- */
        .search-toggle-btn {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          
          background: rgba(10, 10, 30, 0.5);
          border: 1px solid rgba(0, 229, 255, 0.2);
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.4), 0 0 15px rgba(0, 229, 255, 0.2) inset;
          
          transition: all 0.4s ease;
        }
        .search-toggle-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 10px 30px rgba(0,0,0,0.4), 0 0 25px rgba(0, 229, 255, 0.5) inset;
        }
        
        /* --- Expanded Search Bar --- */
        .search-wrapper {
          position: relative;
          width: 100%;
          max-width: 500px;
        }
        
        .search-input {
          width: 100%;
          padding: 18px 60px 18px 60px;
          border-radius: 50px;
          font-family: 'Exo 2', sans-serif;
          font-size: 1.1rem;
          color: #fff;
          outline: none;
          
          background: rgba(10, 10, 30, 0.5);
          border: 1px solid rgba(0, 229, 255, 0.2);
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.4), 0 0 15px rgba(0, 229, 255, 0.2) inset;
          
          transition: all 0.4s ease;
        }
        
        .search-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }
        
        .search-input:focus {
          box-shadow: 0 10px 30px rgba(0,0,0,0.4), 0 0 25px rgba(0, 229, 255, 0.5) inset;
          border-color: rgba(0, 229, 255, 0.5);
        }

        /* --- Icon Styles --- */
        .search-icon, .mic-icon, .close-icon {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          color: #00e5ff;
          transition: all 0.3s ease;
        }
        
        .search-icon {
          left: 22px;
          filter: drop-shadow(0 0 8px rgba(0, 229, 255, 0.7));
        }
        
        .mic-icon {
          right: 60px; /* Make space for close icon */
          cursor: pointer;
          filter: drop-shadow(0 0 8px rgba(0, 229, 255, 0.7));
        }
        
        .mic-icon:hover {
          color: #fff;
          transform: translateY(-50%) scale(1.1);
        }
        
        .mic-icon.listening {
          color: #ff1744;
          animation: pulse-glow 1.5s infinite ease-in-out;
        }
        
        .close-icon {
          right: 22px;
          cursor: pointer;
          color: #ff4d4d;
        }
        .close-icon:hover {
          color: #fff;
          transform: translateY(-50%) scale(1.2);
        }
        
        @keyframes pulse-glow {
          0%, 100% { transform: translateY(-50%) scale(1); filter: drop-shadow(0 0 8px rgba(255, 23, 68, 0.5)); }
          50% { transform: translateY(-50%) scale(1.2); filter: drop-shadow(0 0 16px rgba(255, 23, 68, 1)); }
        }
      `}</style>
      
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            key="search-bar"
            className="search-wrapper"
            initial={{ opacity: 0, scale: 0.8, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <Search className="search-icon" size={24} />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search the archive..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              className="search-input"
            />
            <Mic
              size={24}
              className={`mic-icon ${listening ? 'listening' : ''}`}
              onClick={toggleListening}
              title={listening ? 'Stop Listening' : 'Start Voice Search'}
            />
            <X 
              size={24}
              className="close-icon"
              onClick={() => setIsOpen(false)}
              title="Close Search"
            />
          </motion.div>
        ) : (
          <motion.div
            key="search-toggle"
            className="search-toggle-btn"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            whileHover={{ scale: 1.1 }}
            title="Open Search"
          >
            <Search size={28} color="#00e5ff" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

