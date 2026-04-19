// app/about/page.js

'use client'; // This is required to use hooks

import Image from 'next/image';
import { useRouter } from 'next/navigation'; // Import the useRouter hook
import { useEffect, useState, useRef } from 'react'; // Import useState, useEffect, and useRef

// --- Team Member Data ---
const teamMembers = [
  {
    name: 'Rajdeep Chatterjee',
    role: 'Lead Developer',
    photoUrl: '/images/Rajdeep.jpg',
  },
  {
    name: 'Irish Roy',
    role: 'Frontend Specialist',
    photoUrl: '/images/irish.jpg',
  },
  {
    name: 'Sharmistha Ghosh',
    role: 'UI/UX Designer',
    photoUrl: '/images/Sharmistha.jpg',
  },
  {
    name: 'Supriti Ghosh',
    role: 'Backend Engineer',
    photoUrl: '/images/supriti.jpg',
  },
];

export default function AboutUs() {
  const router = useRouter();
  const [theme, setTheme] = useState('dark');
  const statsContainerRef = useRef(null);
  const pageContainerRef = useRef(null);
  const [isSpeaking, setIsSpeaking] = useState(false); // State for voice feature

  // --- Text content to be read by the voice ---
  const pageTextToSpeak = `
    About MovieMood.
    Our Story.
    MovieMood was born from a shared passion for cinema. We were tired of endlessly scrolling through streaming services, struggling to find a movie that matched our mood. We envisioned a smarter, more intuitive way to discover films—a platform that understands the feeling you're chasing. What started as a late-night project among friends has grown into a vibrant community for movie lovers everywhere.
    Next. Our Mission.
    Our mission is to connect people with movies that resonate. We believe the perfect film can transform an evening, spark a conversation, or even change a perspective. We're dedicated to building the most personalized and enjoyable movie discovery experience in the world.
    Meet the Cast. Our team consists of Rajdeep Chatterjee, Irish Roy, Sharmistha Ghosh, and Supriti Ghosh.
    Ready to Find Your Next Favorite Movie? Explore Recommendations.
  `;
  
  // --- Voice Synthesis Functionality ---
  const handleVoiceToggle = () => {
    if (!window.speechSynthesis) {
      alert("Sorry, your browser does not support text-to-speech.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel(); // Stop speaking
      setIsSpeaking(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(pageTextToSpeak);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    // --- Counter Animation ---
    const counters = document.querySelectorAll('.statistic-value');
    const speed = 200;
    const animateCounters = () => {
      counters.forEach(counter => {
        const updateCount = () => {
          const target = +counter.getAttribute('data-target');
          const count = +counter.innerText.replace(/,/g, '');
          const inc = target / speed;
          if (count < target) {
            counter.innerText = Math.ceil(count + inc).toLocaleString();
            setTimeout(updateCount, 1);
          } else {
            counter.innerText = target.toLocaleString();
          }
        };
        updateCount();
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.statistics-section');
    if (statsSection) {
      observer.observe(statsSection);
    }

    // --- 3D Mouse Move Effect for Stats Container ---
    const handleStatsMouseMove = (e) => {
      if (!statsContainerRef.current) return;
      const { left, top, width, height } = statsContainerRef.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;
      const rotateX = y * -12;
      const rotateY = x * 12;
      statsContainerRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    const handleStatsMouseLeave = () => {
      if (statsContainerRef.current) {
        statsContainerRef.current.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
      }
    };
    
    // --- Parallax Background Effect ---
    const handlePageMouseMove = (e) => {
        if (!pageContainerRef.current) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        pageContainerRef.current.style.backgroundPosition = `${50 + x * 5}% ${50 + y * 5}%`;
    }

    const statsEl = statsContainerRef.current;
    const pageEl = pageContainerRef.current;

    if (statsEl) {
      statsEl.addEventListener('mousemove', handleStatsMouseMove);
      statsEl.addEventListener('mouseleave', handleStatsMouseLeave);
    }
    
    if (pageEl) {
        window.addEventListener('mousemove', handlePageMouseMove);
    }

    // Cleanup function runs when component unmounts
    return () => {
      if (statsSection) observer.unobserve(statsSection);
      if (statsEl) {
        statsEl.removeEventListener('mousemove', handleStatsMouseMove);
        statsEl.removeEventListener('mouseleave', handleStatsMouseLeave);
      }
      if (pageEl) {
        window.removeEventListener('mousemove', handlePageMouseMove);
      }
      // Stop speech synthesis if the page is closed
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <>
      <style>{`
        :root {
          --gradient-start: #00e5ff;
          --gradient-end: #ff00c1;
        }

        .theme-dark {
          --bg-color: #0a0a1a;
          --text-color-primary: #fff;
          --text-color-secondary: #e0e0e0;
          --text-color-tertiary: #aaa;
          --section-bg-color: rgba(20, 20, 40, 0.7);
          --section-bg-color-hover: rgba(30, 30, 60, 0.9);
          --border-color: rgba(0, 229, 255, 0.2);
          --cta-bg-gradient: linear-gradient(90deg, rgba(0, 229, 255, 0.1), rgba(255, 0, 193, 0.1));
          --shadow-color-primary: rgba(0, 123, 255, 0.3);
          --shadow-color-secondary: rgba(255, 0, 193, 0.4);
          --highlight-color: #00e5ff;
          --bg-image: radial-gradient(circle at 20% 20%, rgba(0, 229, 255, 0.1), transparent 30%),
                       radial-gradient(circle at 80% 70%, rgba(255, 0, 193, 0.1), transparent 30%);
        }
        
        .theme-light {
          --bg-color: #f0f2f5;
          --text-color-primary: #1c1e21;
          --text-color-secondary: #333;
          --text-color-tertiary: #555;
          --section-bg-color: #ffffff;
          --section-bg-color-hover: #f8f9fa;
          --border-color: #ddd;
          --cta-bg-gradient: linear-gradient(90deg, rgba(0, 229, 255, 0.1), rgba(255, 0, 193, 0.1));
          --shadow-color-primary: rgba(0, 123, 255, 0.2);
          --shadow-color-secondary: rgba(255, 0, 193, 0.3);
          --highlight-color: #007bff;
          --bg-image: radial-gradient(circle at 20% 20%, rgba(0, 123, 255, 0.05), transparent 30%),
                       radial-gradient(circle at 80% 70%, rgba(220, 53, 69, 0.05), transparent 30%);
        }
        
        .about-us-container {
          min-height: 100vh;
          padding: 6rem 2rem 4rem;
          text-align: center;
          background-color: var(--bg-color);
          color: var(--text-color-primary);
          position: relative;
          overflow-x: hidden;
          transition: background-color 0.4s ease, color 0.4s ease;
          background-image: var(--bg-image);
          background-size: 110% 110%;
          background-position: center center;
          transition: background-position 0.1s linear;
        }

        .title {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 3rem;
          background: linear-gradient(90deg, var(--gradient-start), var(--gradient-end));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 15px var(--shadow-color-secondary);
        }

        .section {
          max-width: 900px;
          margin: 0 auto 4rem;
          opacity: 0;
          transform: translateY(20px);
          animation: fadeInUp 0.8s ease-out forwards;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          transform-style: preserve-3d;
          perspective: 800px;
        }

        .section-tiltable {
            padding: 2rem;
            background: var(--section-bg-color);
            border: 1px solid var(--border-color);
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.1);
        }
        
        .section-tiltable:hover {
            transform: rotateX(5deg) rotateY(-5deg) scale(1.02);
            box-shadow: 0 15px 35px var(--shadow-color-primary);
            background: var(--section-bg-color-hover);
        }

        @keyframes fadeInUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .section-title {
          font-size: 2.5rem;
          margin-bottom: 1.5rem;
          color: var(--highlight-color);
        }

        .section-content {
          font-size: 1.1rem;
          line-height: 1.7;
          color: var(--text-color-secondary);
        }

        .statistics-container-3d {
          perspective: 1000px;
        }
        
        .statistics-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 2rem;
          margin-bottom: 4rem;
          transform-style: preserve-3d;
          transition: transform 0.2s ease-out;
        }
        
        .statistic-item {
          background: var(--section-bg-color);
          padding: 1.5rem;
          border-radius: 10px;
          border: 1px solid var(--border-color);
          transition: background-color 0.4s ease, border-color 0.4s ease, transform 0.3s ease, box-shadow 0.3s ease;
          transform: translateZ(0);
        }

        .statistic-item:hover {
            transform: translateZ(30px) scale(1.05);
            box-shadow: 0 10px 30px var(--shadow-color-secondary);
        }

        .statistic-value {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--highlight-color);
        }

        .statistic-label {
          font-size: 1rem;
          color: var(--text-color-tertiary);
        }

        /* --- START: UNIQUE TRANSITION CODE (CUBE ROTATE) --- */
        .team-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 3.5rem;
          max-width: 1200px;
          margin: 0 auto;
          perspective: 2000px; /* Deeper perspective for the 3D effect */
        }

        .team-member-flipper {
          width: 100%;
          height: 350px;
          position: relative;
        }
        
        .team-member {
          position: absolute;
          width: 100%;
          height: 100%;
          transition: transform 1s cubic-bezier(0.68, -0.55, 0.265, 1.55); /* Bouncy effect */
          transform-style: preserve-3d;
          cursor: pointer;
          transform: translateZ(-175px); /* Half of the card's height */
        }

        .team-member-flipper:hover .team-member {
          transform: translateZ(-175px) rotateY(180deg);
        }

        .team-member-front, .team-member-back {
          position: absolute;
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          border-radius: 15px;
          border: 1px solid var(--border-color);
          overflow: hidden;
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
          transition: box-shadow 0.4s ease;
        }
        
        .team-member-flipper:hover .team-member-front, 
        .team-member-flipper:hover .team-member-back {
          box-shadow: 0 12px 40px var(--shadow-color-secondary);
        }

        .team-member-front {
          background: var(--section-bg-color);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          transform: rotateY(0deg) translateZ(175px);
        }
        
        .team-member-back {
          background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
          transform: rotateY(180deg) translateZ(175px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 1.5rem;
          color: #fff;
        }
        /* --- END: UNIQUE TRANSITION CODE --- */

        .photo-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        
        .member-info {
          background: linear-gradient(to top, rgba(0,0,0,0.9) 20%, transparent);
          padding: 3rem 1rem 1.5rem;
          width: 100%;
          z-index: 2;
        }

        .member-name {
          font-size: 1.5rem;
          font-weight: 600;
          color: #e0e0e0;
          margin: 0;
        }
        .theme-light .team-member-back .member-name {
          color: #fff;
        }

        .member-role {
          font-size: 1rem;
          font-weight: 400;
          color: var(--highlight-color);
        }
        .theme-light .team-member-front .member-role {
          color: var(--gradient-start);
        }

        .cta-section {
          padding: 3rem;
          background: var(--cta-bg-gradient);
          border-radius: 15px;
        }
        
        .cta-button {
          padding: 1rem 2.5rem;
          background: linear-gradient(90deg, var(--gradient-start), var(--gradient-end));
          color: #fff;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          box-shadow: 0 5px 0px 0px #00aacc, 0 8px 15px var(--shadow-color-primary);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: none;
          cursor: pointer;
          font-size: 1.1rem;
          transform: translateY(0);
        }
        
        .cta-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 9px 0px 0px #00aacc, 0 12px 25px var(--shadow-color-secondary);
        }

        .cta-button:active {
          transform: translateY(2px);
          box-shadow: 0 3px 0px 0px #00aacc, 0 5px 15px var(--shadow-color-secondary);
        }

        .back-button {
          position: fixed;
          top: 2rem;
          right: 2rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(90deg, var(--gradient-start), var(--gradient-end));
          color: #fff;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          box-shadow: 0 5px 15px var(--shadow-color-primary);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          z-index: 1000;
          border: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 1rem;
        }

        .back-button:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 25px var(--shadow-color-secondary);
        }
        
        .theme-switch-wrapper {
          position: fixed;
          top: 2.25rem;
          left: 2rem;
          z-index: 1000;
          display: flex;
          align-items: center;
        }
        
        .theme-switch {
          display: inline-block;
          height: 34px;
          position: relative;
          width: 60px;
        }

        .theme-switch input {
          display:none;
        }

        .slider {
          background-color: #ccc;
          bottom: 0;
          cursor: pointer;
          left: 0;
          position: absolute;
          right: 0;
          top: 0;
          transition: .4s;
          border-radius: 34px;
        }

        .slider:before {
          background-color: #fff;
          bottom: 4px;
          content: "";
          height: 26px;
          left: 4px;
          position: absolute;
          transition: .4s;
          width: 26px;
          border-radius: 50%;
        }

        input:checked + .slider {
          background: linear-gradient(90deg, var(--gradient-start), var(--gradient-end));
        }

        input:checked + .slider:before {
          transform: translateX(26px);
        }

        /* --- Voice Button Styles --- */
        .voice-button {
            position: fixed;
            bottom: 2rem;
            left: 2rem;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
            cursor: pointer;
            z-index: 1000;
            border: none;
            box-shadow: 0 5px 15px var(--shadow-color-secondary);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .voice-button:hover {
            transform: scale(1.1);
            box-shadow: 0 8px 25px var(--shadow-color-secondary);
        }

        .voice-button.speaking {
            animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
            0% { box-shadow: 0 0 0 0 var(--highlight-color); }
            70% { box-shadow: 0 0 0 15px rgba(0, 229, 255, 0); }
            100% { box-shadow: 0 0 0 0 rgba(0, 229, 255, 0); }
        }
      `}</style>

      <div ref={pageContainerRef} className={`about-us-container ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
        
        <div className="theme-switch-wrapper">
          <label className="theme-switch" htmlFor="checkbox">
            <input type="checkbox" id="checkbox" onChange={toggleTheme} checked={theme === 'dark'} />
            <div className="slider round"></div>
          </label>
        </div>

        <button onClick={() => router.back()} className="back-button">
          Back
        </button>
        
        <button 
          onClick={handleVoiceToggle} 
          className={`voice-button ${isSpeaking ? 'speaking' : ''}`}
          title={isSpeaking ? "Stop Reading" : "Read Page Aloud"}
        >
          {isSpeaking ? '⏹️' : '🔊'}
        </button>

        <h1 className="title">About MovieMood</h1>

        {/* --- Our Story Section --- */}
        <div className="section" style={{ animationDelay: '0.2s' }}>
          <div className="section-tiltable">
            <h2 className="section-title">Our Story</h2>
            <p className="section-content">
              MovieMood was born from a shared passion for cinema. We were tired of endlessly scrolling through streaming services, struggling to find a movie that matched our mood. We envisioned a smarter, more intuitive way to discover films—a platform that understands the feeling you're chasing. What started as a late-night project among friends has grown into a vibrant community for movie lovers everywhere.
            </p>
          </div>
        </div>

        {/* --- Our Mission Section --- */}
        <div className="section" style={{ animationDelay: '0.4s' }}>
          <div className="section-tiltable">
            <h2 className="section-title">Our Mission</h2>
            <p className="section-content">
              Our mission is to connect people with movies that resonate. We believe the perfect film can transform an evening, spark a conversation, or even change a perspective. We're dedicated to building the most personalized and enjoyable movie discovery experience in the world.
            </p>
          </div>
        </div>

        {/* --- 3D Statistics Section --- */}
        <div className="section statistics-container-3d" style={{ animationDelay: '0.6s' }}>
            <div className="statistics-section" ref={statsContainerRef}>
                <div className="statistic-item">
                    <div className="statistic-value" data-target="100000">0</div>
                    <div className="statistic-label">Movies Indexed</div>
                </div>
                <div className="statistic-item">
                    <div className="statistic-value" data-target="50000">0</div>
                    <div className="statistic-label">Happy Users</div>
                </div>
                <div className="statistic-item">
                    <div className="statistic-value" data-target="250000">0</div>
                    <div className="statistic-label">Recommendations Served</div>
                </div>
            </div>
        </div>
        
        {/* --- Our Team Section --- */}
        <div className="section" style={{ animationDelay: '0.8s' }}>
          <h2 className="section-title">Meet the Cast</h2>
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-member-flipper">
                <div className="team-member">
                  <div className="team-member-front">
                    <div className="photo-container">
                      <Image
                        src={member.photoUrl}
                        alt={`Photo of ${member.name}`}
                        layout="fill"
                        objectFit="cover"
                      />
                    </div>
                    <div className="member-info">
                      <h3 className="member-name">{member.name}</h3>
                      <p className="member-role">{member.role}</p>
                    </div>
                  </div>
                  <div className="team-member-back">
                    <h3 className="member-name">{member.name}</h3>
                    <p className="section-content" style={{fontSize: '0.9rem', marginTop: '1rem', color: '#fff'}}>
                      Responsible for bringing the vision of MovieMood to life.
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- Call to Action Section --- */}
        <div className="section cta-section" style={{ animationDelay: '1s' }}>
          <h2 className="section-title">Ready to Find Your Next Favorite Movie?</h2>
          <button onClick={() => router.push('/')} className="cta-button">
            Explore Recommendations
          </button>
        </div>
      </div>
    </>
  );
}