'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  
  // --- NEW: State for managing the 3 design themes ---
  const [design, setDesign] = useState('crystal'); // 'crystal', 'aurora', or 'minimalist'
  
  const [avatar, setAvatar] = useState('/images/avtar.png');
  
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Load user data and saved settings on component mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      const storedFavs = localStorage.getItem('favorites');
      if (storedFavs) setFavorites(JSON.parse(storedFavs));
      const savedAvatar = localStorage.getItem('userAvatar');
      if (savedAvatar) setAvatar(savedAvatar);
      
      // Load the last used design theme
      const savedDesign = localStorage.getItem('userDesign');
      if (savedDesign) setDesign(savedDesign);

    } else {
      router.push('/components/login');
    }
  }, [router]);

  // Save the selected design theme to localStorage
  useEffect(() => {
    localStorage.setItem('userDesign', design);
  }, [design]);

  // 3D Tilt and Interactive Sheen effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const { clientX, clientY, currentTarget } = e;
      const { left, top, width, height } = currentTarget.getBoundingClientRect();
      const x = (clientX - left) / width;
      const y = (clientY - top) / height;
      const rotateY = (x - 0.5) * 15; // Reduced rotation for a subtler effect
      const rotateX = (0.5 - y) * 15;
      currentTarget.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      currentTarget.style.setProperty('--mouse-x', `${x * 100}%`);
      currentTarget.style.setProperty('--mouse-y', `${y * 100}%`);
    };
    const handleMouseLeave = (e) => {
      if(e.currentTarget) {
         e.currentTarget.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
      }
    };
    const currentRef = containerRef.current;
    if (currentRef) {
      currentRef.addEventListener('mousemove', handleMouseMove);
      currentRef.addEventListener('mouseleave', handleMouseLeave);
    }
    return () => {
      if (currentRef) {
        currentRef.removeEventListener('mousemove', handleMouseMove);
        currentRef.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  const handleLogout = () => {
    localStorage.clear(); // Clear all user data on logout
    // Fire an event to notify the navbar that the avatar has been removed
    window.dispatchEvent(new CustomEvent('avatarUpdated'));
    router.push('/components/login');
  };

  const removeFavorite = (title) => {
    const updated = favorites.filter(m => m.title !== title);
    setFavorites(updated);
    localStorage.setItem('favorites', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('favoritesUpdated'));
  };

  const handleAvatarClick = () => fileInputRef.current.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAvatarUrl = reader.result;
        setAvatar(newAvatarUrl);
        localStorage.setItem('userAvatar', newAvatarUrl);
        // Fire an event to notify the navbar of the new avatar
        window.dispatchEvent(new CustomEvent('avatarUpdated'));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      <style>{`
        /* --- Base & Global Styles --- */
        :root {
            --ease-1: cubic-bezier(0.25, 1, 0.5, 1);
        }
        body {
          background: #111;
          transition: background 0.5s var(--ease-1);
          overflow-x: hidden;
        }
        .account-page-wrapper {
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;
          min-height: 100vh; padding: 2rem;
          perspective: 1500px;
        }
        .account-container {
          width: 100%; max-width: 850px;
          color: #fff;
          border-radius: 16px; padding: 2.5rem;
          transform-style: preserve-3d;
          transition: transform 0.2s var(--ease-1), background 0.4s var(--ease-1), border 0.4s var(--ease-1);
        }
        .profile { text-align: center; margin-bottom: 2.5rem; transform: translateZ(50px); }
        .avatar-container { position: relative; width: 140px; height: 140px; border-radius: 50%; margin: 0 auto 1.5rem; cursor: pointer; transform-style: preserve-3d; }
        .avatar { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; transition: all 0.4s var(--ease-1); }
        .avatar-overlay { position: absolute; top:0;left:0;width:100%;height:100%;border-radius:50%;background:rgba(0,0,0,0.5);color:white;display:flex;justify-content:center;align-items:center;opacity:0;transition:opacity 0.3s ease;font-size:2rem; }
        .avatar-container:hover .avatar-overlay { opacity: 1; }
        .name { font-size: 2.5rem; font-weight: 700; text-shadow: 0 2px 10px rgba(0,0,0,0.5); }
        .email { font-size: 1.1rem; color: #ccc; }
        .favorites-section { margin-top: 2rem; transform: translateZ(30px); text-align: center; }
        .favorites-title { font-size: 2rem; margin-bottom: 1.5rem; font-weight: 600; }
        .favorites { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1.5rem; }
        .movie-card { position: relative; text-align: left; border-radius: 12px; overflow: hidden; transition: all 0.4s var(--ease-1); }
        .movie-card:hover { transform: translateY(-10px) scale(1.03); }
        .poster { display: block; width: 100%; height: 260px; object-fit: cover; }
        .info { padding: 1rem; }
        .logout-btn { margin: 3rem auto 0; display: block; padding: 1rem 2.5rem; border: none; border-radius: 12px; color: #fff; font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: all 0.3s var(--ease-1); }

        /* --- Theme Switcher --- */
        .theme-switcher {
            display: flex; gap: 1rem; margin-bottom: 2rem;
            padding: 0.5rem; background: rgba(0,0,0,0.2); border-radius: 12px;
            transform: translateZ(60px);
        }
        .theme-switcher button {
            padding: 0.5rem 1rem; font-size: 0.9rem; font-weight: 600;
            background: transparent; color: #aaa; border: 2px solid transparent;
            border-radius: 8px; cursor: pointer; transition: all 0.3s;
        }
        .theme-switcher button.active {
            color: #fff; border-color: #00aaff;
            background: rgba(0, 170, 255, 0.2);
        }

        /* --- Theme 1: Crystal Glass --- */
        .theme-crystal {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0));
            backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.18);
            box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
        }
        .theme-crystal .avatar { border: 4px solid rgba(0, 190, 255, 0.8); }
        .theme-crystal .favorites-title { color: #00d9ff; }
        .theme-crystal .movie-card { backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.1); }
        .theme-crystal .info { background: rgba(0,0,0,0.2); }
        .theme-crystal .logout-btn { background: linear-gradient(45deg, #0077ff, #00d9ff); }
        .theme-crystal .logout-btn:hover { box-shadow: 0 0 20px #00d9ff; }

        /* --- Theme 2: Aurora Soft Glass --- */
        @keyframes aurora-bg { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        body.theme-aurora-bg { background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab); background-size: 400% 400%; animation: aurora-bg 15s ease infinite; }
        .theme-aurora {
            background: rgba(20, 20, 30, 0.7);
            backdrop-filter: blur(25px) saturate(150%); -webkit-backdrop-filter: blur(25px) saturate(150%);
            border-radius: 24px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        }
        .theme-aurora .avatar { border: 4px solid #ff6b6b; box-shadow: 0 0 30px #ff6b6b; }
        .theme-aurora .favorites-title { color: #ff8ab4; }
        .theme-aurora .movie-card { background: rgba(255,255,255,0.05); border-radius: 16px; border: 1px solid rgba(255,255,255,0.1);}
        .theme-aurora .logout-btn { border-radius: 30px; background: #e73c7e; }
        .theme-aurora .logout-btn:hover { box-shadow: 0 0 20px #e73c7e; }
        
        /* --- Theme 3: Minimalist Float --- */
        body.theme-minimalist-bg { background: #1a1d24; }
        .theme-minimalist {
            background: #242831;
            box-shadow: 0 20px 50px rgba(0,0,0,0.5);
            border-radius: 12px;
        }
        .theme-minimalist .avatar { border: 4px solid #4d5361; }
        .theme-minimalist .favorites-title { color: #eee; }
        .theme-minimalist .movie-card { background: #303540; box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
        .theme-minimalist .logout-btn { background: #4a505c; }
        .theme-minimalist .logout-btn:hover { background: #fff; color: #111; }
      `}</style>
      
      <div className="account-page-wrapper">
        <div className="theme-switcher">
          <button onClick={() => setDesign('crystal')} className={design === 'crystal' ? 'active' : ''}>Crystal</button>
          <button onClick={() => setDesign('aurora')} className={design === 'aurora' ? 'active' : ''}>Aurora</button>
          <button onClick={() => setDesign('minimalist')} className={design === 'minimalist' ? 'active' : ''}>Minimalist</button>
        </div>

        <div className={`account-container ${'theme-' + design}`} ref={containerRef}>
          {user ? (
            <>
              <div className="profile">
                <input
                  type="file" ref={fileInputRef} onChange={handleFileChange}
                  style={{ display: 'none' }} accept="image/*"
                />
                <div className="avatar-container" onClick={handleAvatarClick} title="Change Avatar">
                  <img src={avatar} alt="User Avatar" className="avatar" />
                  <div className="avatar-overlay">📷</div>
                </div>
                <div className="name">{user.username}</div>
                <div className="email">{user.email}</div>
              </div>

              <div className="favorites-section">
                <div className="favorites-title">
                  Your Favorites ({favorites.length})
                </div>
                {favorites.length > 0 ? (
                  <div className="favorites">
                    {favorites.map((movie, idx) => (
                      <div className="movie-card" key={idx}>
                         <img src={movie.poster} alt={movie.title} className="poster" />
                         <div className="info">
                           <h4>{movie.title}</h4>
                           <p>⭐ {movie.rating}</p>
                         </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No favorite movies yet!</p>
                )}
              </div>

              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="no-user">Loading your profile...</div>
          )}
        </div>
      </div>
    </>
  );
}