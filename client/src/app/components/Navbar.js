
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const navRef = useRef(null);
  const dropdownRef = useRef(null); // Ref for the dropdown container
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Effect to check for avatar on load and listen for updates
  useEffect(() => {
    const updateAvatar = () => {
      const savedAvatar = localStorage.getItem('userAvatar');
      setAvatarUrl(savedAvatar);
    };

    updateAvatar();
    window.addEventListener('avatarUpdated', updateAvatar);

    return () => {
      window.removeEventListener('avatarUpdated', updateAvatar);
    };
  }, []);

  // Effect to close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  // Interactive 3D Tilt Effect
  useEffect(() => {
    const navElement = navRef.current;
    if (!navElement) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;

      const xPercent = clientX / innerWidth;
      const yPercent = clientY / innerHeight;

      const rotateX = (yPercent * -12) + 6;
      const rotateY = (xPercent * 12) - 6;

      navElement.style.setProperty('--rotateX', `${rotateX}deg`);
      navElement.style.setProperty('--rotateY', `${rotateY}deg`);
    };

    const handleMouseLeave = () => {
      navElement.style.setProperty('--rotateX', '0deg');
      navElement.style.setProperty('--rotateY', '0deg');
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Sound and Navigation Logic
  const playClickSound = () => {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, context.currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.3, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.1);
  };

  const handleNavigationClick = (url) => {
    playClickSound();
    router.push(url);
    setIsDropdownOpen(false);
  };

  // Magnetic Button Effect for links
  useEffect(() => {
    const links = document.querySelectorAll('.fancy-link, .dropdown-toggle');

    links.forEach(link => {
      link.addEventListener('mousemove', (e) => {
        const { offsetX, offsetY, target } = e;
        const { clientWidth, clientHeight } = target;
        const x = (offsetX / clientWidth - 0.5) * 30;
        const y = (offsetY / clientHeight - 0.5) * 30;
        target.style.transform = `translate(${x}px, ${y}px) translateZ(50px)`;
      });

      link.addEventListener('mouseleave', (e) => {
        e.target.style.transform = 'translate(0, 0) translateZ(40px)';
      });
    });
  }, [isDropdownOpen]);

  return (
    <>
      <style>{`
        /* --- UPDATED FONT IMPORT --- */
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Exo+2:wght@400;600&display=swap');

        :root {
          --rotateX: 0deg;
          --rotateY: 0deg;
        }

        .navbar-container {
          perspective: 2500px;
          position: sticky;
          top: 1rem;
          z-index: 1000;
          padding: 0 2rem;
        }

        .navbar {
          background: rgba(10, 10, 30, 0.7);
          backdrop-filter: blur(25px);
          border-radius: 25px;
          border: 1px solid rgba(0, 229, 255, 0.4);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7),
                      0 0 30px rgba(0, 229, 255, 0.3) inset;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem 3rem;
          transform-style: preserve-3d;
          transform: rotateX(var(--rotateX)) rotateY(var(--rotateY));
          transition: transform 0.1s ease-out;
          animation: slideIn 1.5s cubic-bezier(0.165, 0.84, 0.44, 1) forwards;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-150px) rotateX(-45deg) scale(0.85); }
          to { opacity: 1; transform: translateY(0) rotateX(0deg) scale(1); }
        }

        /* --- UPDATED LOGO STYLE --- */
        .logo {
          font-family: 'Bebas Neue', sans-serif; /* Netflix-like font */
          font-size: 3.5rem; /* Increased size for impact */
          letter-spacing: 3px; /* Added letter spacing */
          text-transform: uppercase;
          color: #fff; /* Kept original color */
          cursor: pointer;
          transform: translateZ(60px);
          /* Kept original glow effect */
          text-shadow:
            0 0 12px rgba(0, 229, 255, 1),
            0 0 24px rgba(0, 229, 255, 0.8),
            0 0 36px rgba(255, 0, 198, 0.8);
          transition: all 0.3s ease;
          animation: pulseGlow 4s infinite ease-in-out;
        }

        @keyframes pulseGlow {
          0%, 100% { text-shadow: 0 0 12px rgba(0, 229, 255, 0.9), 0 0 24px rgba(0, 229, 255, 0.7), 0 0 36px rgba(255, 0, 198, 0.7); }
          50% { text-shadow: 0 0 18px rgba(0, 229, 255, 1), 0 0 36px rgba(0, 229, 255, 0.9), 0 0 54px rgba(255, 0, 198, 0.9); }
        }

        .logo:hover {
          transform: translateZ(70px) scale(1.08);
        }

        .links {
          display: flex;
          gap: 1.8rem;
          align-items: center;
        }

        .fancy-link {
          font-family: 'Exo 2', sans-serif;
          text-decoration: none;
          font-size: 1.2rem;
          padding: 1rem 2rem;
          border-radius: 18px;
          font-weight: 600;
          cursor: pointer;
          color: rgba(232, 232, 232, 0.7);
          
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0));
          border: 1px solid rgba(0, 229, 255, 0.2);
          
          box-shadow: inset 0 0 15px rgba(0, 229, 255, 0.2),
                      inset 0 2px 3px rgba(0, 0, 0, 0.5);
          
          text-shadow: 0 1px 2px rgba(0,0,0,0.7);

          transform-style: preserve-3d;
          transform: translateZ(40px);
          transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          position: relative;
          overflow: hidden;
        }

        .fancy-link::before,
        .fancy-link::after {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          border-color: rgba(0, 229, 255, 0.5);
          border-style: solid;
          opacity: 0;
          transition: all 0.3s ease-in-out;
        }

        .fancy-link::before {
          top: -5px;
          left: -5px;
          border-width: 2px 0 0 2px;
          transform: translate(10px, 10px);
        }

        .fancy-link::after {
          bottom: -5px;
          right: -5px;
          border-width: 0 2px 2px 0;
          transform: translate(-10px, -10px);
        }
        
        .fancy-link:hover {
          color: #ffffff;
          transform: translateZ(60px) translateY(-5px) !important;
          background: rgba(0, 229, 255, 0.15);
          border-color: rgba(0, 229, 255, 0.8);
          
          box-shadow: 0 10px 25px rgba(0, 229, 255, 0.3);
          text-shadow: 0 0 10px rgba(0, 229, 255, 1);
        }
        
        .fancy-link:hover::before,
        .fancy-link:hover::after {
          opacity: 1;
          transform: translate(0, 0);
        }
        
        .book-ticket-button {
          font-family: 'Exo 2', sans-serif;
          font-size: 1.1rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          
          padding: 0.8rem 1.6rem;
          border-radius: 14px;
          
          color: #e8e8e8;
          background: rgba(0, 229, 255, 0.2);
          border: 1px solid rgba(0, 229, 255, 0.6);
          text-shadow: 0 0 6px rgba(0, 229, 255, 0.6);
          
          transform-style: preserve-3d;
          transform: translateZ(40px);
          transition: all 0.3s ease-out;
        }

        .book-ticket-button .button-content {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .book-ticket-button:hover {
          transform: translateZ(50px) translateY(-4px);
          background: rgba(0, 229, 255, 0.4);
          border-color: rgba(0, 229, 255, 1);
          box-shadow: 0 8px 20px rgba(0, 229, 255, 0.3);
        }

        .account-icon {
          font-size: 2rem;
          color: white;
          background-image: linear-gradient(135deg, #4c00ff, #aa00ff, #4c00ff);
          background-size: 200% 100%;
          transition: background-position 0.5s ease;
        }
        
        .account-icon:hover { background-position: 100% 0; }

        .account-avatar-img {
          object-fit: cover;
          border: 4px solid rgba(0, 229, 255, 0.7);
        }
        
        .dropdown {
          position: relative;
          transform-style: preserve-3d;
          transform: translateZ(40px);
        }

        .dropdown-toggle {
          width: 58px; height: 58px;
          border-radius: 50%;
          cursor: pointer;
          border: none;
          padding: 0;
          background: none;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .dropdown-toggle:hover {
           transform: translateZ(10px) translateY(-5px) scale(1.1) !important;
           filter: brightness(1.2);
        }
        
        .dropdown-toggle .account-icon,
        .dropdown-toggle .account-avatar-img {
            width: 100%; height: 100%;
            border-radius: 50%;
            pointer-events: none;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .dropdown-menu {
          position: absolute;
          top: calc(100% + 15px);
          right: 0;
          width: 240px;
          background: radial-gradient(circle at top, rgba(17, 24, 56, 0.95), rgba(10, 10, 30, 0.95));
          backdrop-filter: blur(15px);
          border-radius: 12px;
          border: 1px solid rgba(0, 190, 255, 0.5);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          padding: 8px 0;
          list-style: none;
          opacity: 0;
          visibility: hidden;
          transform-origin: top right;
          transform: translateY(10px) scale(0.98);
          transition: opacity 0.25s ease-out, visibility 0.25s ease-out, transform 0.25s ease-out;
          z-index: 1001;
        }

        .dropdown-menu.open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0) scale(1);
        }
        
        .dropdown-item {
          font-family: 'Exo 2', sans-serif;
          color: #dbeafe;
          font-size: 1rem;
          font-weight: 500;
          text-decoration: none;
          display: block;
          padding: 12px 20px;
          cursor: pointer;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          transition: background-color 0.2s ease, color 0.2s ease;
        }
        
        .dropdown-item:hover {
          background-color: rgba(0, 190, 255, 0.1);
          color: #ffffff;
        }
        
        .dropdown-separator {
          height: 1px;
          margin: 8px 0;
          background: linear-gradient(90deg, transparent, rgba(0, 190, 255, 0.4), transparent);
        }

        @media (max-width: 900px) {
          .navbar { flex-direction: column; gap: 2rem; }
          .logo { font-size: 2.5rem; }
          .links { flex-wrap: wrap; justify-content: center; gap: 1rem }
        }
      `}</style>

      <div className="navbar-container">
        <nav ref={navRef} className="navbar">
          <h2 className="logo" onClick={() => handleNavigationClick('/')}>MovieMood</h2>
          <div className="links">
            <span className="fancy-link" onClick={() => handleNavigationClick('/')}>Home</span>
            <span className="fancy-link" onClick={() => handleNavigationClick('/Categories')}>Categories</span>
            
            <button 
              className="book-ticket-button" 
              onClick={() => handleNavigationClick('https://www.bookmyshow.com')}
            >
              <div className="button-content">
                <span>🎟️</span>
                <span>Book Tickets</span>
              </div>
            </button>
            
            <span className="fancy-link" onClick={() => handleNavigationClick('/components/Help')}>Help</span>
            
            <div className="dropdown" ref={dropdownRef}>
              <button
                className="dropdown-toggle"
                onClick={() => {
                  playClickSound();
                  setIsDropdownOpen(!isDropdownOpen);
                }}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Account" className="account-avatar-img"/>
                ) : (
                  <span className="account-icon">👤</span>
                )}
              </button>
              <ul className={`dropdown-menu ${isDropdownOpen ? 'open' : ''}`}>
                <li><button className="dropdown-item" onClick={() => handleNavigationClick('/components/login')}>Login</button></li>
                <li><button className="dropdown-item" onClick={() => handleNavigationClick('/components/signup')}>Signup</button></li>
                <li className="dropdown-separator"></li>
                <li><button className="dropdown-item" onClick={() => handleNavigationClick('/components/account')}>My Account</button></li>
              </ul>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}