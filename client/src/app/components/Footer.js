'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link'; // Import the Link component for navigation

export default function Footer() {
  const [visible, setVisible] = useState(false);
  const [showGoTop, setShowGoTop] = useState(false);
  const footerRef = useRef(null);

  // --- Interactive 3D Tilt Effect ---
  useEffect(() => {
    const footerElement = footerRef.current;
    if (!footerElement) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { width, height, left, top } = footerElement.getBoundingClientRect();

      const xPercent = (clientX - left) / width;
      const yPercent = (clientY - top) / height;

      const rotateX = (yPercent * 6) - 3; // Rotate between -3 and 3 deg
      const rotateY = (xPercent * -6) + 3; // Rotate between -3 and 3 deg

      footerElement.style.setProperty('--rotateX', `${rotateX}deg`);
      footerElement.style.setProperty('--rotateY', `${rotateY}deg`);
    };

    const handleMouseLeave = () => {
      footerElement.style.setProperty('--rotateX', '0deg');
      footerElement.style.setProperty('--rotateY', '0deg');
    };

    footerElement.addEventListener('mousemove', handleMouseMove);
    footerElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      footerElement.removeEventListener('mousemove', handleMouseMove);
      footerElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Effect for the main footer fade-in animation
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // --- Effect to show/hide the "Back to Top" button ---
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowGoTop(true);
      } else {
        setShowGoTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- Function to scroll to the top of the page ---
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <>
      <style>{`
        /* Define CSS variables for the 3D transforms */
        :root {
          --rotateX: 0deg;
          --rotateY: 0deg;
        }

        .footer-container {
          perspective: 1500px;
          padding: 4rem 2rem 1rem; /* Add padding to see the 3D effect */
          margin-top: auto; /* Pushes footer to the bottom */
        }

        .footer {
          background: rgba(10, 10, 30, 0.6);
          backdrop-filter: blur(15px);
          color: #fff;
          text-align: center;
          padding: 2.5rem 1.5rem 2rem;
          border-radius: 20px;
          border-top: 1px solid rgba(0, 229, 255, 0.3);
          box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.5);
          opacity: 0;
          transform: translateY(50px) rotateX(20deg);
          transition: opacity 1.2s ease, transform 1.2s cubic-bezier(0.19, 1, 0.22, 1);
          transform-style: preserve-3d;
        }

        .footer.visible {
          opacity: 1;
          transform: translateY(0) rotateX(var(--rotateX)) rotateY(var(--rotateY));
        }

        .content {
          max-width: 960px;
          margin: 0 auto;
          transform: translateZ(30px); /* Lift content in 3D space */
        }

        /* --- STYLES FOR THE NEW "ABOUT US" LINK --- */
        .footer-links {
          margin-bottom: 1rem;
        }
        
        .footer-links a {
            color: #00e5ff;
            text-decoration: none;
            font-weight: 500;
            margin: 0 1rem;
            transition: color 0.3s ease, text-shadow 0.3s ease;
        }

        .footer-links a:hover {
            color: #ff00c1;
            text-shadow: 0 0 10px rgba(255, 0, 193, 0.7);
        }

        .text {
          margin-bottom: 0.5rem;
          font-weight: 500;
          font-size: 1rem;
          color: #e0e0e0;
        }

        .brand {
          font-weight: 700;
          background: linear-gradient(90deg, #00e5ff, #ff00c1, #00e5ff);
          background-size: 200% auto;
          color: #fff;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 4s linear infinite;
        }

        @keyframes shine {
          to {
            background-position: 200% center;
          }
        }

        .smallText {
          font-size: 0.8rem;
          color: #aaa;
          margin-top: 0.5rem;
        }
        
        /* --- "Back to Top" Button --- */
        .go-top-button {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #00e5ff, #007bff);
          color: white;
          border: none;
          border-radius: 50%;
          font-size: 1.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 5px 20px rgba(0, 123, 255, 0.4);
          opacity: 0;
          transform: scale(0.8) translateY(20px);
          visibility: hidden;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 1000;
        }

        .go-top-button.show {
          opacity: 1;
          transform: scale(1) translateY(0);
          visibility: visible;
        }

        .go-top-button:hover {
          transform: scale(1.1) translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 123, 255, 0.6);
        }
      `}</style>
      
      <div className="footer-container">
        <footer ref={footerRef} className={`footer ${visible ? 'visible' : ''}`}>
          <div className="content">
            {/* --- "ABOUT US" LINK ADDED HERE --- */}
            <div className="footer-links">
              <Link href="/about">
                About Us
              </Link>
            </div>

            <p className="text">© 2025 <span className="brand">MovieMood</span>. All rights reserved.</p>
            <p className="smallText">Crafted for the ultimate cinematic experience.</p>
          </div>
        </footer>
      </div>

      {/* --- "Back to Top" button rendered here --- */}
      <button 
        className={`go-top-button ${showGoTop ? 'show' : ''}`} 
        onClick={scrollToTop}
        aria-label="Go to top"
      >
        ↑
      </button>
    </>
  );
}