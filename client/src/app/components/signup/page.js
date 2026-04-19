'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

// A lightweight, CSS-only animated background component
const AnimatedBackground = ({ theme }) => (
  <div style={{
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh',
    background: theme === 'dark' ? 'linear-gradient(145deg, #0d0d0d, #1a0000)' : 'linear-gradient(145deg, #eef, #f8f8f8)',
    zIndex: -1, overflow: 'hidden', transition: 'background 0.5s ease'
  }}>
    {theme === 'dark' && <div className="aurora-bg"></div>}
  </div>
);

export default function SignupPage() {
  const router = useRouter();
  const formRef = useRef(null);

  // All state and logic from your previous code is preserved
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('dark');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // --- 3D Tilt Effect Logic ---
  useEffect(() => {
    const formElement = formRef.current;
    if (!formElement) return;
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { width, height, left, top } = formElement.getBoundingClientRect();
      const xPercent = (clientX - left) / width;
      const yPercent = (clientY - top) / height;
      const rotateX = (yPercent * -8) + 4;
      const rotateY = (xPercent * 8) - 4;
      formElement.style.setProperty('--rotateX', `${rotateX}deg`);
      formElement.style.setProperty('--rotateY', `${rotateY}deg`);
    };
    const handleMouseLeave = () => {
      formElement.style.setProperty('--rotateX', '0deg');
      formElement.style.setProperty('--rotateY', '0deg');
    };
    window.addEventListener('mousemove', handleMouseMove);
    formElement.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      formElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);
  
  // All handler functions are preserved
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved) setTheme(saved);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
  };
  
  const texts = {
    en: { title: 'Create Account', name: 'Username', email: 'Email Address', password: 'Password', confirm: 'Confirm Password', register: 'Register Account', loginHere: 'Login here', weak: 'Weak', medium: 'Medium', strong: 'Strong' },
    hi: { title: 'खाता बनाएं', name: 'उपयोगकर्ता नाम', email: 'ईमेल पता', password: 'पासवर्ड', confirm: 'पासवर्ड की पुष्टि करें', register: 'खाता पंजीकृत करें', loginHere: 'यहाँ लॉगिन करें', weak: 'कमज़ोर', medium: 'मध्यम', strong: 'मजबूत' },
    bn: { title: 'অ্যাকাউন্ট তৈরি করুন', name: 'ব্যবহারকারীর নাম', email: 'ইমেল ঠিকানা', password: 'পাসওয়ার্ড', confirm: 'পাসওয়ার্ড নিশ্চিত করুন', register: 'অ্যাকাউন্ট নিবন্ধন করুন', loginHere: 'এখানে লগইন করুন', weak: 'দুর্বল', medium: 'মধ্যবিত্ত', strong: 'শক্তিশালী' },
  };

  const getPasswordStrength = (pw) => {
    if (pw.length < 6) return 'weak';
    if (/[A-Z]/.test(pw) && /\d/.test(pw) && pw.length >= 8) return 'strong';
    return 'medium';
  };
  
  const handleRegister = async () => {
    if (loading) return;
    if (!name || !email || !password || !confirmPassword) {
      toast.error('All fields are required'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Invalid email format'); return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    if (getPasswordStrength(password) === 'weak') {
      toast.error('Password is too weak'); return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/signup`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name.trim(), email: email.trim(), password, c_pass: confirmPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success('Signup successful! Redirecting...');
        localStorage.setItem('user', JSON.stringify({ username: name.trim(), email: email.trim() }));
        localStorage.setItem('token', 'jwt-token-placeholder');
        setTimeout(() => router.push('/'), 1500);
      } else {
        throw new Error(data.message || 'Signup failed');
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = name && email && password && confirmPassword && password === confirmPassword;
  const cycleLang = () => {
    const options = ['en', 'hi', 'bn'];
    setLang(options[(options.indexOf(lang) + 1) % options.length]);
  };
  const passwordStrengthKey = getPasswordStrength(password);

  return (
    <div className={`page-wrapper ${theme}`}>
      <Toaster position="top-center" toastOptions={{ style: { background: '#333', color: '#fff' } }} />
      <AnimatedBackground theme={theme} />

      <motion.div
        ref={formRef}
        className="form-container"
        initial={{ y: 80, opacity: 0, rotateX: -20 }}
        animate={{ y: 0, opacity: 1, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 15 }}
      >
        <div className="top-buttons">
          <button className="top-button" onClick={cycleLang}>{lang.toUpperCase()}</button>
          <button className="top-button" onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
        </div>

        <h2 className="title">🔐 {texts[lang].title}</h2>

        <div className="input-group">
          {/* FIXED INPUT AND LABEL STRUCTURE */}
          <div className="input-wrapper">
            <input id="name" placeholder=" " className="input-field" type="text" value={name} onChange={e => setName(e.target.value)} />
            <label htmlFor="name" className="input-label">{texts[lang].name}</label>
          </div>
          <div className="input-wrapper">
            <input id="email" placeholder=" " className="input-field" type="email" value={email} onChange={e => setEmail(e.target.value)} />
            <label htmlFor="email" className="input-label">{texts[lang].email}</label>
          </div>
          <div className="input-wrapper">
            <input id="password" placeholder=" " className="input-field" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} />
            <label htmlFor="password" className="input-label">{texts[lang].password}</label>
            <span onClick={() => setShowPassword(!showPassword)} className="eye-icon">{showPassword ? '🙈' : '👁️'}</span>
          </div>
          
          <AnimatePresence>
            {password && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="strength-indicator">
                <div className="strength-bar" style={{ width: passwordStrengthKey === 'weak' ? '33%' : passwordStrengthKey === 'medium' ? '66%' : '100%', background: passwordStrengthKey === 'weak' ? '#ff4d4d' : passwordStrengthKey === 'medium' ? '#ffa500' : '#28a745' }} />
                <span className="strength-text" style={{ color: passwordStrengthKey === 'weak' ? '#ff4d4d' : passwordStrengthKey === 'medium' ? '#ffa500' : '#28a745' }}>{texts[lang][passwordStrengthKey]}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="input-wrapper">
            <input id="confirmPassword" placeholder=" " className="input-field" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            <label htmlFor="confirmPassword" className="input-label">{texts[lang].confirm}</label>
            <span onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="eye-icon">{showConfirmPassword ? '🙈' : '👁️'}</span>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.98, y: 2 }}
          whileHover={{ scale: 1.02, y: -3 }}
          className="register-button"
          onClick={handleRegister}
          disabled={!isFormValid || loading}
        >
          {loading ? texts[lang].register + '...' : texts[lang].register}
        </motion.button>

        <p className="login-prompt">
          {'Already have an account? '}
          <span className="login-link" onClick={() => router.push('/login')}>
            {texts[lang].loginHere}
          </span>
        </p>
      </motion.div>

      {/* --- Global Styles Block --- */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Exo+2:wght@400;600&display=swap');

        .page-wrapper {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          padding: 20px; perspective: 1500px;
        }
        
        /* --- 3D Form Container --- */
        .form-container {
          border-radius: 24px; padding: 40px; width: 100%; max-width: 450px;
          position: relative; transform-style: preserve-3d;
          transition: transform 0.2s ease-out, background 0.5s ease, border 0.5s ease, box-shadow 0.5s ease;
          --rotateX: 0deg; --rotateY: 0deg;
          transform: rotateX(var(--rotateX)) rotateY(var(--rotateY));
        }
        .dark .form-container {
          background: rgba(10, 0, 10, 0.4);
          border: 1px solid rgba(255, 0, 0, 0.2);
          box-shadow: 0 25px 50px rgba(0,0,0,0.5), 0 0 30px rgba(255,0,0,0.4) inset;
          backdrop-filter: blur(15px);
          color: #fff;
        }
        .light .form-container {
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(0,0,0,0.1);
          box-shadow: 0 25px 50px rgba(0,0,0,0.1), 0 0 30px rgba(0,0,0,0.1) inset;
          backdrop-filter: blur(15px);
          color: #111;
        }

        .top-buttons { position: absolute; top: 20px; right: 20px; display: flex; gap: 10px; transform: translateZ(60px); }
        .top-button {
          background: rgba(0,0,0,0.3); border-radius: 8px;
          padding: 6px 12px; cursor: pointer; backdrop-filter: blur(5px);
        }
        .dark .top-button { border: 1px solid rgba(255,0,0,0.3); color: #ffcccc; }
        .light .top-button { border: 1px solid rgba(0,0,0,0.2); color: #333; }
        
        .title {
          text-align: center; margin-bottom: 30px; font-size: 2.2rem;
          font-family: 'Orbitron', sans-serif; transform: translateZ(50px);
        }
        .dark .title { text-shadow: 0 0 5px rgba(255,0,0,0.8), 1px 1px 1px #ff00c1, 2px 2px 1px #00e5ff; }

        /* --- FIXED INPUT STYLES --- */
        .input-group { transform: translateZ(30px); }
        .input-wrapper { position: relative; margin-bottom: 24px; }
        .input-field {
          width: 100%; padding: 16px; border-radius: 12px;
          font-size: 1rem; outline: none; transition: all 0.3s ease;
        }
        .dark .input-field { background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.2); color: #fff; }
        .light .input-field { background: rgba(255,255,255,0.8); border: 1px solid rgba(0,0,0,0.2); color: #111; }
        
        .input-label {
          position: absolute; left: 16px; top: 16px;
          font-size: 1rem; transition: all 0.2s ease-out;
          pointer-events: none; transform-origin: left top;
        }
        .dark .input-label { color: #999; }
        .light .input-label { color: #555; }
        
        /* This is the magic part that fixes the bug */
        .input-field:focus + .input-label,
        .input-field:not(:placeholder-shown) + .input-label {
          transform: translateY(-10px) scale(0.75);
          top: 8px;
          color: #ff4d4d;
        }

        .eye-icon { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); cursor: pointer; font-size: 1.2rem; }
        .dark .eye-icon { color: #999; }
        .light .eye-icon { color: #555; }

        /* --- Other Styles --- */
        .strength-indicator { width: 100%; height: 8px; border-radius: 4px; margin-top: -16px; margin-bottom: 16px; overflow: hidden; display: flex; align-items: center; transform: translateZ(20px); }
        .dark .strength-indicator { background: rgba(0,0,0,0.3); }
        .light .strength-indicator { background: rgba(0,0,0,0.1); }
        .strength-bar { height: 100%; border-radius: 4px; transition: all 0.4s ease; }
        .strength-text { margin-left: 10px; font-size: 0.8rem; }
        
        .register-button {
          padding: 16px; width: 100%; border-radius: 12px; color: #fff;
          font-weight: bold; font-size: 1rem; border: none; margin-top: 16px; cursor: pointer;
          transform: translateZ(40px);
        }
        .dark .register-button { background: linear-gradient(135deg, #ff1a1a, #b30000); box-shadow: 0 10px 25px rgba(255, 26, 26, 0.3); }
        .light .register-button { background: linear-gradient(135deg, #ff4d4d, #cc0000); box-shadow: 0 10px 25px rgba(204, 0, 0, 0.4); }
        .register-button:disabled { opacity: 0.6; cursor: not-allowed; }

        .login-prompt { text-align: center; margin-top: 24px; transform: translateZ(20px); }
        .dark .login-prompt { color: #aaa; }
        .light .login-prompt { color: #555; }
        .login-link { color: #ff4d4d; cursor: pointer; font-weight: bold; }
      `}</style>
    </div>
  );
}