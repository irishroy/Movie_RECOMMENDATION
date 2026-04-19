'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar';
import SearchBar from '../components/Searchbar';
import MovieCard from '../components/MovieCard';
import Footer from '../components/Footer';
import { getPopularMovies, searchMovies } from '../utils/tmdb';

// Particle background
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

// ** REMOVED: No longer need any 3D library imports **

const tmdbGenres = [
  { id: 28, name: 'Action' }, { id: 12, name: 'Adventure' }, { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' }, { id: 80, name: 'Crime' }, { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' }, { id: 10751, name: 'Family' }, { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' }, { id: 27, name: 'Horror' }, { id: 10402, 'name': 'Music' },
  { id: 9648, name: 'Mystery' }, { id: 10749, name: 'Romance' }, { id: 878, name: 'Science Fiction' },
  { id: 10770, name: 'TV Movie' }, { id: 53, name: 'Thriller' }, { id: 10752, name: 'War' },
  { id: 37, name: 'Western' }
];

// ** REMOVED: The 3D scene component is no longer needed. **

export default function Categories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [allMovies, setAllMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);

  // --- Particle Background Logic ---
  const particlesInit = useCallback(async engine => {
    await loadSlim(engine);
  }, []);

  const particleOptions = {
    background: {
      color: { value: darkMode ? '#02001a' : '#eaf7ff' },
    },
    fpsLimit: 120,
    interactivity: {
      events: {
        onHover: { enable: true, mode: 'grab' },
      },
      modes: {
        grab: { distance: 150, line_linked: { opacity: 0.5 } },
      },
    },
    particles: {
      color: { value: darkMode ? '#ffffff' : '#007bff' },
      links: {
        color: darkMode ? '#ffffff' : '#007bff',
        distance: 150, enable: true, opacity: 0.1, width: 1
      },
      move: { direction: 'none', enable: true, outModes: { default: 'bounce' }, random: true, speed: 0.5, straight: false },
      number: { density: { enable: true, area: 800 }, value: 80 },
      opacity: { value: 0.2 },
      shape: { type: 'circle' },
      size: { value: { min: 1, max: 3 } },
    },
    detectRetina: true,
  };


  // --- All other existing logic remains the same ---
  useEffect(() => {
    const storedFavorites = localStorage.getItem('favorites');
    if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
  }, []);
  
  useEffect(() => {
    const handleFavoritesUpdate = () => {
      const storedFavorites = localStorage.getItem('favorites');
      if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    };
    window.addEventListener('favoritesUpdated', handleFavoritesUpdate);
    return () => window.removeEventListener('favoritesUpdated', handleFavoritesUpdate);
  }, []);

  useEffect(() => {
    const fetchInitialMovies = async () => {
      setLoading(true);
      const movies = await getPopularMovies();
      setAllMovies(movies);
      setFilteredMovies(movies);
      // Using a timeout to ensure the loader is visible for a moment
      setTimeout(() => setLoading(false), 1000); 
    };
    fetchInitialMovies();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) return;
    const handleSearch = async () => {
      setLoading(true);
      const results = await searchMovies(searchTerm);
      setAllMovies(results);
      setFilteredMovies(results);
      setSelectedCategory('all');
      setLoading(false);
    };
    const debounceTimer = setTimeout(handleSearch, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredMovies(allMovies);
    } else {
      const categoryId = tmdbGenres.find(g => g.name.toLowerCase() === selectedCategory.toLowerCase())?.id;
      if (categoryId) {
        setFilteredMovies(allMovies.filter(movie => movie.genre_ids?.includes(categoryId)));
      }
    }
  }, [selectedCategory, allMovies]);
  
  const isFavorite = (movieId) => favorites.some(fav => fav.id === movieId);
  const toggleFavorite = (movie) => {
    let updatedFavorites;
    const currentFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (isFavorite(movie.id)) {
      updatedFavorites = currentFavorites.filter(fav => fav.id !== movie.id);
    } else {
      updatedFavorites = [...currentFavorites, { id: movie.id, title: movie.title, poster: movie.poster, rating: movie.rating, year: movie.year, description: movie.description }];
    }
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    setFavorites(updatedFavorites);
    window.dispatchEvent(new CustomEvent('favoritesUpdated'));
  };

  const toggleMode = () => setDarkMode(!darkMode);
  const categories = ['all', ...tmdbGenres.map(g => g.name.toLowerCase())];

  return (
    <div style={{
      color: darkMode ? '#fff' : '#111', minHeight: '100vh', 
      fontFamily: 'Poppins, sans-serif'
    }}>
      <Particles id="tsparticles" init={particlesInit} options={particleOptions} />

      <div style={{ position: 'relative', zIndex: 2, padding: '2rem', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <style>{`
          .favorite-btn.favorited { background: rgba(255, 107, 107, 0.9); }
          .favorite-btn.favorited:hover { background: rgba(255, 87, 87, 1); }
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@600&display=swap');
          @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          .fade-in { animation: fadeIn 0.6s ease-in-out; }
          .category-button { text-transform: capitalize; transition: all 0.3s ease; border: none; border-radius: 30px; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); padding: 10px 20px; font-weight: bold; color: ${darkMode ? '#fff' : '#111'}; cursor: pointer; box-shadow: 0 0 10px rgba(0,123,255,0.3); }
          .category-button:hover { background: #007bff; color: #fff; box-shadow: 0 0 20px rgba(0,123,255,0.6); transform: scale(1.05); }
          .category-button.active { background: #007bff; color: white; }
          .glass-card { background: ${darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}; border-radius: 16px; padding: 1rem; box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.2); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.1); transition: transform 0.3s ease, box-shadow 0.3s ease; color: ${darkMode ? '#fff' : '#000'}; }
          .glass-card:hover { transform: translateY(-10px); box-shadow: 0 16px 32px rgba(0,123,255,0.3); }
          .toggle-button { position: fixed; top: 20px; right: 30px; padding: 8px 16px; background: ${darkMode ? 'rgba(34,34,34,0.5)' : 'rgba(221,221,221,0.5)'}; border: 1px solid ${darkMode ? '#0ff' : '#333'}; border-radius: 10px; color: ${darkMode ? '#0ff' : '#111'}; font-weight: bold; cursor: pointer; z-index: 1001; backdrop-filter: blur(5px); }
          
          /* --- NEW: Standard Loader Styles --- */
          .loader {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh; /* Full screen coverage */
            width: 100%;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 999;
          }
          
          .kinetic-loader {
            position: relative;
            width: 80px;
            height: 80px;
          }

          .kinetic-loader::before,
          .kinetic-loader::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 0;
            height: 0;
            border: 40px solid transparent;
            /* Use dynamic colors based on dark mode */
            border-bottom-color: ${darkMode ? '#00d9ff' : '#007bff'};
            animation: rotateA 2s linear infinite 0.5s;
          }

          .kinetic-loader::before {
            transform: rotate(90deg);
            animation-name: rotateB;
            animation-delay: 0s;
          }

          @keyframes rotateA {
            0%, 25% { transform: rotate(0deg); }
            50%, 75% { transform: rotate(180deg); }
            100% { transform: rotate(360deg); }
          }

          @keyframes rotateB {
            0%, 25% { transform: rotate(90deg); }
            50%, 75% { transform: rotate(270deg); }
            100% { transform: rotate(450deg); }
          }
        `}</style>

        <button onClick={toggleMode} className="toggle-button">{darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
        
        {/* UPDATED: Render the new standard CSS loader */}
        {loading ? (
          <div className="loader">
            <div className="kinetic-loader"></div>
          </div>
        ) : (
          <>
            <div style={{flex: 1}}>
              <Navbar />
              <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
              <div style={{ display: 'flex', justifyContent: 'center', margin: '1.5rem 0', gap: '1rem', flexWrap: 'wrap' }}>
                {categories.map((category, index) => (
                  <button key={index} onClick={() => setSelectedCategory(category)} className={`category-button ${selectedCategory === category ? 'active' : ''}`}>
                    {category}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', paddingBottom: '2rem' }}>
                {filteredMovies.length > 0 ? (
                  filteredMovies.map((movie) => (
                    <div className="fade-in glass-card" key={movie.id}>
                      <MovieCard movie={movie} isFavorite={isFavorite(movie.id)} onToggleFavorite={toggleFavorite} />
                    </div>
                  ))
                ) : (
                  <p style={{ color: darkMode ? '#fff' : '#000', fontSize: '1.2rem' }}>No movies found.</p>
                )}
              </div>
            </div>
            <Footer />
          </>
        )}
      </div>
    </div>
  );
}