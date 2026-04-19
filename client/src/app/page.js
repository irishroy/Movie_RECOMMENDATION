
'use client';

import Navbar from './components/Navbar';
import SearchBar from './components/Searchbar';
import Footer from './components/Footer';
import { useState, useEffect } from 'react';
import { getPopularMovies, searchMovies } from './utils/tmdb';
import MoodFeature from './components/MoodFeature'; // <-- 1. ADD THIS IMPORT

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [currentTrendingIndex, setCurrentTrendingIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [darkMode, setDarkMode] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initial data fetching
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      const popular = await getPopularMovies();
      // Using 5 for a balanced carousel
      setTrendingMovies(popular.slice(0, 5)); 
      setMovies(popular);
      setLoading(false);
    };
    fetchInitialData();
  }, []);

  // Effect for handling search
  useEffect(() => {
    const handleSearch = async () => {
      if (searchTerm) {
        setLoading(true);
        const results = await searchMovies(searchTerm);
        setMovies(results);
        setLoading(false);
      } else {
        const popular = await getPopularMovies();
        setMovies(popular);
      }
    };
    const debounceTimer = setTimeout(() => handleSearch(), 500);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  // Effect for the trending movies carousel transition
  useEffect(() => {
    if (trendingMovies.length > 1) {
      const intervalId = setInterval(() => {
        setCurrentTrendingIndex(prevIndex => (prevIndex + 1) % trendingMovies.length);
      }, 4000); // Change movie every 4 seconds
      return () => clearInterval(intervalId);
    }
  }, [trendingMovies]);

  // Dark mode and favorites from localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    const storedFavorites = localStorage.getItem('favorites');
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites));
    }
  }, [darkMode]);

  // Listen for favorite updates
  useEffect(() => {
    const handleFavoritesUpdate = () => {
      const storedFavorites = localStorage.getItem('favorites');
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    };
    window.addEventListener('favoritesUpdated', handleFavoritesUpdate);
    return () => window.removeEventListener('favoritesUpdated', handleFavoritesUpdate);
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
  };
  
  const handleCardClick = (movie) => {
    if (movie && movie.id) {
      const tmdbUrl = `https://www.themoviedb.org/movie/${movie.id}`;
      window.open(tmdbUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const isFavorite = (movieId) => {
    return favorites.some(fav => fav.id === movieId);
  };

  const toggleFavorite = (e, movie) => {
    e.stopPropagation();
    const currentFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    let updatedFavorites;

    if (isFavorite(movie.id)) {
      updatedFavorites = currentFavorites.filter(fav => fav.id !== movie.id);
    } else {
      const movieToAdd = {
        id: movie.id, title: movie.title, poster: movie.poster, rating: movie.rating,
        year: movie.year, duration: movie.duration, description: movie.description
      };
      updatedFavorites = [...currentFavorites, movieToAdd];
    }
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    setFavorites(updatedFavorites);
    window.dispatchEvent(new CustomEvent('favoritesUpdated'));
  };

  return (
    <div style={styles.wrapper}>
      <video autoPlay loop muted playsInline style={styles.backgroundVideo}>
        <source src="/images/animation3.mp4" type="video/mp4" />
      </video>

      <style>
        {`
          /* --- Existing Styles (unchanged) --- */
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@600&family=Poppins:wght@400;600&display=swap');
          html[data-theme='dark'] { --bg: rgba(0, 0, 0, 0.6); --text: #ffffff; --highlight: #ffc107; --cardBack: rgba(0,0,0,0.85); }
          html[data-theme='light'] { --bg: #ffffff; --text: #111111; --highlight: #d63384; --cardBack: #f5f5f5; }
          body { font-family: 'Poppins', sans-serif; background: var(--bg); color: var(--text); transition: all 0.3s ease; }
          .fade-up { animation: fadeUp 1s ease-in-out; }
          @keyframes fadeUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          
          .movie-card { position: relative; transition: all 0.3s ease; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.3); cursor: pointer; }
          .movie-card:hover { transform: translateY(-10px) scale(1.05); box-shadow: 0 8px 25px rgba(0,0,0,0.5); }
          .movie-image { width: 100%; height: 100%; object-fit: cover; transition: all 0.3s ease; }
          .movie-card:hover .movie-image { filter: brightness(0.8); }
          .movie-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.8)); color: white; padding: 1rem 0.5rem 0.5rem; transform: translateY(0); transition: all 0.3s ease; }
          .movie-card:hover .movie-overlay { background: linear-gradient(transparent, rgba(0,0,0,0.9)); }
          .movie-title { font-size: 1rem; font-weight: 600; margin: 0; text-align: center; }
          .movie-description { font-size: 0.8rem; margin-top: 0.3rem; opacity: 0; transform: translateY(10px); transition: all 0.3s ease; text-align: center; line-height: 1.3; max-height: 50px; overflow: hidden; }
          .movie-card:hover .movie-description { opacity: 1; transform: translateY(0); }
          .favorite-btn { position: absolute; top: 10px; right: 10px; background: rgba(0, 0, 0, 0.6); border: none; border-radius: 50%; width: 35px; height: 35px; font-size: 18px; cursor: pointer; z-index: 10; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
          .favorite-btn:hover { transform: scale(1.1); background: rgba(0, 0, 0, 0.8); }
          .favorite-btn.favorited { background: rgba(255, 107, 107, 0.9); transform: scale(1.1); }
          .favorite-btn.favorited:hover { background: rgba(255, 87, 87, 1); }

          /* --- New Styles for 3D Coverflow Carousel --- */
          .trending-scene {
            width: 100%;
            height: 300px;
            display: flex;
            justify-content: center;
            align-items: center;
            perspective: 1200px;
          }
          .trending-carousel {
            width: 180px;
            height: 270px;
            position: relative;
            transform-style: preserve-3d;
            transition: transform 1s cubic-bezier(0.77, 0, 0.175, 1);
          }
          .carousel-card {
            position: absolute;
            width: 180px;
            height: 270px;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 5px 20px rgba(0,0,0,0.4);
            transition: all 1s cubic-bezier(0.77, 0, 0.175, 1);
          }
        `}
      </style>

      <div style={{
        position: 'fixed', top: '1rem', right: '1rem', zIndex: 9999,
        background: 'rgba(0,0,0,0.6)', padding: '8px 12px', borderRadius: '20px',
        color: '#fff', cursor: 'pointer', fontSize: '0.9rem',
      }} onClick={handleThemeToggle}>
        {darkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}
      </div>

      <div style={styles.page}>
        <Navbar />
        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        
        <MoodFeature /> {/* <-- 2. ADD THIS COMPONENT */}

        <h2 className="text-center mt-4 text-2xl">Welcome to Movie World</h2>

        {/* --- MODIFIED TRENDING MOVIES SECTION FOR COVERFLOW --- */}
        <div className="fade-up" style={styles.section}>
          <h2 style={styles.sectionHeader}>🔥 Trending Movies</h2>
          {trendingMovies.length > 0 ? (
            <div className="trending-scene">
              <div 
                className="trending-carousel"
                style={{
                  transform: `rotateY(-${currentTrendingIndex * (360 / trendingMovies.length)}deg)`
                }}
              >
                {trendingMovies.map((movie, index) => {
                  const isActive = index === currentTrendingIndex;
                  const angle = index * (360 / trendingMovies.length);

                  return (
                    <div
                      key={movie.id}
                      className="carousel-card"
                      style={{
                        transform: `rotateY(${angle}deg) translateZ(280px)`,
                        cursor: isActive ? 'pointer' : 'default',
                        filter: isActive ? 'blur(0)' : 'blur(2px)',
                        opacity: isActive ? 1 : 0.5,
                      }}
                      onClick={() => isActive && handleCardClick(movie)}
                    >
                      <button 
                        className={`favorite-btn ${isFavorite(movie.id) ? 'favorited' : ''}`}
                        onClick={(e) => toggleFavorite(e, movie)}
                        title={isFavorite(movie.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        {isFavorite(movie.id) ? '❤️' : '🤍'}
                      </button>
                      <img src={movie.poster} alt={movie.title} className="movie-image" />
                      <div className="movie-overlay">
                        <h3 className="movie-title">{movie.title}</h3>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : <p>Loading trending movies...</p>}
        </div>
        {/* --- END OF MODIFIED SECTION --- */}
        
        <div className="fade-up" style={styles.section}>
          <h2 style={styles.sectionHeader}>🎬 All Movies</h2>
          <div style={styles.trendingContainer}>
            {loading ? <p>Loading movies...</p> : movies.length > 0 ? (
              movies.map((movie, index) => (
                <div key={movie.id || index} className="movie-card" style={styles.trendingCard} onClick={() => handleCardClick(movie)}>
                  <button className={`favorite-btn ${isFavorite(movie.id) ? 'favorited' : ''}`} onClick={(e) => toggleFavorite(e, movie)} title={isFavorite(movie.id) ? 'Remove from favorites' : 'Add to favorites'}>
                    {isFavorite(movie.id) ? '❤️' : '🤍'}
                  </button>
                  <img src={movie.poster} alt={movie.title} className="movie-image" style={styles.trendingImage} />
                  <div className="movie-overlay">
                    <h3 className="movie-title">{movie.title}</h3>
                    <p className="movie-description">{movie.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <p style={styles.noResults}>No movies found</p>
            )}
          </div>
        </div>

        <div className="fade-up" style={styles.section}>
          <h2 style={styles.sectionHeader}>❓ Frequently Asked Questions</h2>
          <div style={styles.faqContainer}>
            {[{
              question: 'What is MovieMood?',
              answer: 'MovieMood helps you discover trending movies using the TMDB API.'
            }, {
              question: 'Can I stream movies?',
              answer: 'This site provides recommendations and trailers. Full movie streaming is not supported.'
            }, {
              question: 'Is this service free?',
              answer: 'Yes, all recommendations are completely free.'
            }, {
              question: 'How do I find movies?',
              answer: 'Use the search bar at the top to find movies by title.'
            }].map((faq, index) => (
              <div key={index} style={styles.faqItem}>
                <div style={styles.faqQuestion} onClick={() => toggleFaq(index)}>
                  {faq.question}
                  <span style={styles.arrow}>{openFaq === index ? '▲' : '▼'}</span>
                </div>
                {openFaq === index && <div style={styles.faqAnswer}>{faq.answer}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

const styles = {
  wrapper: { display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'relative', zIndex: 1, },
  page: { flex: 1, padding: '2rem', },
  backgroundVideo: { position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', objectFit: 'cover', zIndex: 0, },
  section: { backgroundColor: 'var(--bg)', borderRadius: '12px', padding: '1rem 1.5rem', margin: '2rem auto', maxWidth: '960px', backdropFilter: 'blur(3px)', },
  sectionHeader: { textAlign: 'center', color: 'var(--highlight)', fontSize: '1.6rem', fontWeight: '600', marginBottom: '1.5rem', textShadow: '1px 1px 3px #000', },
  trendingContainer: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', },
  trendingCard: { width: '180px', height: '270px', borderRadius: '12px', },
  trendingImage: { width: '100%', height: '100%', objectFit: 'cover', },
  noResults: { fontSize: '1.2rem', color: '#ff4444', textAlign: 'center', },
  faqContainer: { maxWidth: '800px', margin: '0 auto', borderRadius: '10px', },
  faqItem: { marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.3)', },
  faqQuestion: { fontWeight: '600', fontSize: '0.95rem', padding: '0.5rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', },
  faqAnswer: { padding: '0.5rem 1rem', fontSize: '0.9rem', },
  arrow: { fontSize: '1rem', },
};


