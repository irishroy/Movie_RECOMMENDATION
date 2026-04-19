'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Login({ onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState('en');
  const [showPassword, setShowPassword] = useState(false);
  // --- NEW: State for forgot password feedback ---
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState('');

  const router = useRouter();
  const emailRef = useRef(null);
  const passRef = useRef(null);

  const translations = {
    en: {
      email: 'Email',
      password: 'Password',
      forgot: 'Forgot Password?',
      login: 'Login',
      success: 'Login successful!',
      error: 'Invalid email or password',
      signupPrompt: "Don't have an account?",
      signupLink: 'Sign up',
      close: 'Close',
      clickToLogin: '🎬 Click Angry Bird to Login',
      title: '🎬 MovieMood Login',
      // --- NEW TRANSLATIONS ---
      forgotSuccess: 'Reset link sent! Please check your email inbox (and spam folder).',
      forgotError: 'Could not send email. Please try again later.',
      forgotSending: 'Sending email...',
      enterEmailPrompt: 'Please enter your email in the field above first.',
    },
    hi: {
      email: 'ईमेल',
      password: 'पासवर्ड',
      forgot: 'पासवर्ड भूल गए?',
      login: 'लॉगिन करें',
      success: 'सफलतापूर्वक लॉगिन!',
      error: 'अमान्य ईमेल या पासवर्ड',
      signupPrompt: 'क्या आपके पास खाता नहीं है?',
      signupLink: 'साइन अप करें',
      close: 'बंद करें',
      clickToLogin: '🎬 लॉगिन के लिए Angry Bird पर क्लिक करें',
      title: '🎬 मूवीमूड लॉगिन',
      forgotSuccess: 'रीसेट लिंक भेजा गया! कृपया अपना ईमेल देखें।',
      forgotError: 'ईमेल नहीं भेजा जा सका। कृपया पुनः प्रयास करें।',
      forgotSending: 'ईमेल भेजा जा रहा है...',
      enterEmailPrompt: 'कृपया पहले अपना ईमेल पता दर्ज करें।',
    },
    bn: {
      email: 'ইমেল',
      password: 'পাসওয়ার্ড',
      forgot: 'পাসওয়ার্ড ভুলে গেছেন?',
      login: 'লগইন করুন',
      success: 'সফলভাবে লগইন হয়েছে!',
      error: 'অবৈধ ইমেল বা পাসওয়ার্ড',
      signupPrompt: 'আপনার কি অ্যাকাউন্ট নেই?',
      signupLink: 'সাইন আপ করুন',
      close: 'বন্ধ করুন',
      clickToLogin: '🎬 লগইনের জন্য Angry Bird এ ক্লিক করুন',
      title: '🎬 মুভিমুড লগইন',
      forgotSuccess: 'রিসেট লিঙ্ক পাঠানো হয়েছে! আপনার ইমেল চেক করুন.',
      forgotError: 'ইমেল পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
      forgotSending: 'ইমেল পাঠানো হচ্ছে...',
      enterEmailPrompt: 'অনুগ্রহ করে প্রথমে আপনার ইমেল ঠিকানা দিন।',
    },
  };

  const t = translations[language];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setForgotPasswordMsg('');
    
    if (emailRef.current && passRef.current) {
      const email = emailRef.current.value;
      const password = passRef.current.value;
      
      try {
        const response = await fetch(`http://localhost:3001/login?email=${email}&password=${password}`);
        const data = await response.json();
        
        if (response.ok) {
          setSuccess(t.success);
          
          const userData = {
            email: data.user.email,
            username: data.user.username,
            token: 'jwt-token-placeholder'
          };
          
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.setItem('token', userData.token);
          
          setTimeout(() => {
            router.push('/');
          }, 1500);
          
        } else {
          setError(data.message || t.error);
        }
      } catch (error) {
        console.error('Login error:', error);
        setError(t.error);
      }
    }
  };

  // --- UPDATED: Handle Forgot Password ---
  const handleForgotPassword = async () => {
    const userEmail = emailRef.current.value;
    if (!userEmail) {
      setForgotPasswordMsg(t.enterEmailPrompt);
      return;
    }

    setForgotPasswordMsg(t.forgotSending);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:3001/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setForgotPasswordMsg(t.forgotSuccess);
      } else {
        setForgotPasswordMsg(data.message || t.forgotError);
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setForgotPasswordMsg(t.forgotError);
    }
  };


  const toggleMode = () => setDarkMode(!darkMode);

  const styles = getStyles(darkMode);

  return (
    <div style={styles.modal}>
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 1001, display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={() => setLanguage('en')} style={styles.toggleMode}>EN</button>
        <button onClick={() => setLanguage('hi')} style={styles.toggleMode}>HI</button>
        <button onClick={() => setLanguage('bn')} style={styles.toggleMode}>BN</button>
        <button onClick={toggleMode} style={styles.toggleMode}>
          {darkMode ? '☀️ ' : '🌙 '}
        </button>
      </div>

      {!showLoginForm ? (
        <div style={styles.videoBox} onClick={() => setShowLoginForm(true)}>
          <video
            src="/images/angrybird.mp4"
            autoPlay
            loop
            muted
            style={styles.video}
          />
          <p style={styles.clickText}>{t.clickToLogin}</p>
        </div>
      ) : (
        <div style={styles.formBox}>
          <h2 style={styles.title}>{t.title}</h2>

          <input
            placeholder={t.email}
            ref={emailRef}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <div style={{ position: 'relative' }}>
            <input
              placeholder={t.password}
              ref={passRef}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              style={styles.showPasswordToggle}
            >
              {showPassword ? '🙈' : '🐵'}
            </span>
          </div>

          <button onClick={handleForgotPassword} style={styles.forgotLink}>{t.forgot}</button>
          
          {/* --- NEW: Display feedback message for all states --- */}
          {forgotPasswordMsg && <p style={styles.infoMessage}>{forgotPasswordMsg}</p>}
          {error && <p style={styles.errorMessage}>{error}</p>}
          {success && <p style={styles.successMessage}>{success}</p>}

          <button onClick={handleLogin} style={styles.loginButton}>{t.login}</button>

          <p style={styles.signUpPrompt}>
            {t.signupPrompt}{' '}
            <Link href="/components/signup" style={styles.signupLink}>{t.signupLink}</Link>
          </p>

          <button onClick={onClose || (() => router.push('/'))} style={styles.closeButton}>{t.close}</button>
        </div>
      )}
    </div>
  );
}

function getStyles(darkMode) {
  return {
    modal: {
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      background: darkMode ? 'radial-gradient(ellipse at center, #100000 0%, #000000 100%)' : 'linear-gradient(to bottom right, #f1f1f1, #d4d4d4)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: `'Poppins', sans-serif`, zIndex: 1000,
    },
    toggleMode: {
      background: darkMode ? '#222' : '#eee', color: darkMode ? '#0ff' : '#333',
      border: '1px solid', borderColor: darkMode ? '#0ff' : '#333', borderRadius: '10px', padding: '9px 10px', cursor: 'pointer', fontSize: '13px',
    },
    videoBox: { textAlign: 'center', cursor: 'pointer' },
    video: {
      width: '300px', height: '300px', borderRadius: '20px', boxShadow: darkMode ? '0 0 30px red' : '0 0 30px #7f1d1d', objectFit: 'cover',
    },
    clickText: {
      marginTop: '15px', color: darkMode ? '#fca5a5' : '#7f1d1d', fontSize: '1.1rem', fontWeight: '500',
      textShadow: darkMode ? '0 0 5px red' : '0 0 5px #999',
    },
    formBox: {
      backdropFilter: 'blur(20px)', background: darkMode ? 'linear-gradient(145deg, rgba(50,0,0,0.6), rgba(20,0,0,0.7))' : 'linear-gradient(to right, #ffffffcc, #eeeeeecc)',
      border: `1px solid ${darkMode ? 'rgba(255, 0, 0, 0.25)' : '#ccc'}`,
      boxShadow: darkMode ? '0 0 20px rgba(255, 0, 0, 0.3), 0 0 40px rgba(255, 0, 0, 0.15), inset 0 0 10px rgba(255, 255, 255, 0.02)' : '0 4px 20px rgba(0,0,0,0.1)',
      padding: '2.5rem', borderRadius: '20px', width: '360px', display: 'flex', flexDirection: 'column', gap: '1.2rem', color: darkMode ? '#fca5a5' : '#333',
    },
    title: {
      textAlign: 'center', fontSize: '1.9rem', color: darkMode ? '#f87171' : '#7f1d1d',
      textShadow: darkMode ? '0 0 10px #ef4444, 0 0 20px rgba(239, 68, 68, 0.3)' : '0 0 4px #aaa', marginBottom: '1rem',
    },
    input: {
      width: '100%', padding: '12px', borderRadius: '12px', border: darkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #ccc',
      backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.05)' : '#fff', color: darkMode ? '#fecaca' : '#333',
      fontSize: '15px', boxShadow: darkMode ? 'inset 0 0 8px rgba(255, 0, 0, 0.1)' : 'inset 0 0 4px rgba(0,0,0,0.05)', outline: 'none',
    },
    forgotLink: {
      background: 'none', border: 'none', color: darkMode ? '#6275e4ff' : '#1e3a8a', textAlign: 'right', cursor: 'pointer', fontSize: '14px',
      marginTop: '-10px', marginBottom: '0px', padding: 0, textDecoration: 'underline',
    },
    loginButton: {
      padding: '12px', background: darkMode ? 'linear-gradient(135deg, #dc2626, #7f1d1d)' : 'linear-gradient(135deg, #ef4444, #f87171)',
      color: '#fff', fontWeight: '600', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px',
      boxShadow: darkMode ? '0 0 10px #dc2626, 0 0 20px #7f1d1d' : '0 0 10px #f87171, 0 0 20px #ef4444', transition: 'all 0.3s ease',
    },
    errorMessage: { color: '#f87171', fontSize: '13px', textAlign: 'center', margin: '0' },
    successMessage: { color: '#4ade80', fontSize: '13px', textAlign: 'center', margin: '0' },
    infoMessage: { color: darkMode ? '#93c5fd' : '#2563eb', fontSize: '13px', textAlign: 'center', margin: '5px 0' },
    showPasswordToggle: { position: 'absolute', right: 15, top: 12, cursor: 'pointer' },
    signUpPrompt: { textAlign: 'center', fontSize: '14px', marginTop: '10px', color: darkMode ? '#fca5a5' : '#222' },
    signupLink: { color: darkMode ? '#93c5fd' : '#2563eb', fontWeight: 'bold', textDecoration: 'underline', cursor: 'pointer' },
    closeButton: {
      backgroundColor: 'transparent', color: darkMode ? '#fca5a5' : '#333', border: `1px solid ${darkMode ? '#7f1d1d' : '#aaa'}`,
      borderRadius: '10px', padding: '10px', fontSize: '14px', cursor: 'pointer',
    },
  };
}