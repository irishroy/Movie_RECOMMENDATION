'use client';
import { useState, useRef, useEffect } from 'react';
import Script from 'next/script';
import { getMoviesByGenre } from '../utils/tmdb';

// The problematic line that caused the error has been REMOVED from here.

export default function MoodFeature() {
  // --- FIX ---
  // We define SpeechRecognition here, inside the component.
  // We also check if `window` is defined to prevent errors during server-side rendering.
  const SpeechRecognition = typeof window !== 'undefined' 
    ? window.SpeechRecognition || window.webkitSpeechRecognition 
    : null;
  
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);
  
  // Expanded state to manage the multi-step interaction process
  const [step, setStep] = useState('start'); // 'start', 'askingName', 'listeningForName', 'askingAge', 'listeningForAge', 'detecting', 'results'
  const [status, setStatus] = useState('');
  const [movies, setMovies] = useState([]);
  const [userName, setUserName] = useState('');
  const [userAge, setUserAge] = useState(null);

  const videoRef = useRef(null);
  const intervalRef = useRef(null);
  const recognitionRef = useRef(null); // To hold the speech recognition instance

  // Load face-api models once the script is ready
  useEffect(() => {
    async function loadModels() {
      if (isScriptLoaded) {
        await Promise.all([
          window.faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          window.faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        setIsApiReady(true);
      }
    }
    loadModels();
  }, [isScriptLoaded]);
  
  // This is the core effect that drives the conversation and interaction flow
  useEffect(() => {
    if (!isApiReady) return;

    if (step === 'askingName') {
      speak("Hello! What is your name?").then(() => setStep('listeningForName'));
    } else if (step === 'listeningForName') {
      setStatus('Listening for your name...');
      listen(handleNameResponse);
    } else if (step === 'askingAge') {
      speak(`Nice to meet you, ${userName}. How old are you?`).then(() => setStep('listeningForAge'));
    } else if (step === 'listeningForAge') {
      setStatus('Listening for your age...');
      listen(handleAgeResponse);
    } else if (step === 'detecting') {
      startCamera();
    }
  }, [step, isApiReady, userName]); // Reruns when the step, api readiness, or name changes

  // Cleanup effect to stop camera and recognition on component unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // --- Voice Interaction Functions ---

  const speak = (text) => {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = resolve;
      window.speechSynthesis.speak(utterance);
    });
  };

  const listen = (onResultCallback) => {
    if (!SpeechRecognition) {
      setStatus("Sorry, your browser doesn't support voice recognition.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition; // Store the instance
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResultCallback(transcript);
    };
    recognition.start();
  };

  const handleNameResponse = (transcript) => {
    setUserName(transcript.replace('.', '')); // Remove trailing period if present
    setStep('askingAge');
  };

  const handleAgeResponse = (transcript) => {
    const age = parseInt(transcript);
    if (!isNaN(age)) {
      setUserAge(age);
      speak(`Thank you. Now, let's find a movie for you.`).then(() => setStep('detecting'));
    } else {
      speak("I didn't catch that. Please tell me your age again.").then(() => setStep('listeningForAge'));
    }
  };

  // --- Face Detection & Movie Logic ---

  const startInteraction = () => {
    // This now kicks off the voice conversation instead of going straight to the camera
    setStep('askingName');
  };

  const startCamera = async () => {
    setStatus('Starting webcam...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setStatus('Camera permission denied.');
      setStep('start');
    }
  };

  const handleVideoPlay = () => {
    setStatus('Scanning for your mood...');
    intervalRef.current = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        const detections = await window.faceapi.detectSingleFace(videoRef.current, new window.faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
        if (detections) {
          const mood = Object.keys(detections.expressions).reduce((a, b) => detections.expressions[a] > detections.expressions[b] ? a : b);
          findMoviesForMood(mood);
          clearInterval(intervalRef.current);
          if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
          }
        }
      }
    }, 500);
  };

  const findMoviesForMood = async (mood) => {
    setStatus(`You seem ${mood}, ${userName}! Finding movies for someone who is ${userAge}...`);
    const moodToGenreMap = { happy: 35, sad: 18, surprised: 53, angry: 28, neutral: 99, fearful: 27, disgusted: 10749 };
    const genreId = moodToGenreMap[mood];
    if (genreId) {
      // Pass the user's age to the movie fetching function
      const results = await getMoviesByGenre(genreId, userAge);
      setMovies(results);
      setStep('results');
    }
  };
  
  const handleCardClick = (movie) => {
    window.open(`https://www.themoviedb.org/movie/${movie.id}`, '_blank');
  };

  const resetState = () => {
    setStep('start');
    setMovies([]);
    setUserName('');
    setUserAge(null);
    setStatus('');
  };

  // --- Render Logic ---

  return (
    <>
      <Script 
        src="/face-api.min.js" 
        onLoad={() => setIsScriptLoaded(true)}
      />

      <div style={styles.container}>
        {step === 'start' && (
          <>
            <h2 style={styles.header}>Feeling Unsure What to Watch?</h2>
            <button onClick={startInteraction} style={styles.button} disabled={!isApiReady}>
              {isApiReady ? '✨ Use AI To Find Movies By Mood' : 'Loading AI... Please Wait'}
            </button>
          </>
        )}

        {(step === 'askingName' || step === 'listeningForName' || step === 'askingAge' || step === 'listeningForAge') && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={styles.header}>AI Interaction In Progress...</h2>
            <p style={styles.statusText}>{status}</p>
            {/* Optional: Add a visualizer for listening state */}
          </div>
        )}

        {step === 'detecting' && (
          <div style={{ textAlign: 'center' }}>
            <video ref={videoRef} onPlay={handleVideoPlay} autoPlay muted playsInline style={styles.video} />
            <p style={styles.statusText}>{status}</p>
          </div>
        )}

        {step === 'results' && (
          <div>
            <h2 style={styles.header}>{status}</h2>
            <div style={styles.movieGrid}>
              {movies.slice(0, 5).map(movie => (
                <div key={movie.id} style={styles.movieCard} onClick={() => handleCardClick(movie)}>
                  <img src={movie.poster} alt={movie.title} style={styles.movieImage} />
                  <p style={styles.movieTitle}>{movie.title}</p>
                </div>
              ))}
            </div>
            <button onClick={resetState} style={{...styles.button, marginTop: '2rem'}}>Try Again</button>
          </div>
        )}
      </div>
    </>
  );
}

// --- STYLES ---
const styles = {
  container: { backgroundColor: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(8px)', borderRadius: '20px', padding: '2rem', margin: '2rem auto', maxWidth: '960px', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.2)' },
  header: { color: '#ffc107', textShadow: '0 0 5px #ffc107' },
  button: { padding: '12px 24px', fontSize: '1.1rem', fontWeight: 'bold', color: '#111', background: 'linear-gradient(45deg, #ffc107, #f9d423)', border: 'none', borderRadius: '50px', cursor: 'pointer', transition: 'all 0.2s ease', opacity: 1 },
  'button:disabled': { opacity: 0.5, cursor: 'wait' },
  video: { borderRadius: '12px', transform: 'scaleX(-1)', width: '480px', height: '360px' },
  statusText: { color: '#fff', fontSize: '1.2rem', marginTop: '1rem', minHeight: '2rem' },
  movieGrid: { display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1.5rem' },
  movieCard: { width: '160px', cursor: 'pointer', transition: 'transform 0.2s ease' },
  movieImage: { width: '100%', borderRadius: '8px' },
  movieTitle: { color: '#fff', marginTop: '0.5rem', fontSize: '0.9rem' },
};