'use client';

import { useState, useRef } from 'react';
import { getMovieTrailerKey } from '../utils/tmdb'; // Ensure this utility function exists

export default function MovieCard({ movie, isFavorite, onToggleFavorite }) {
  const [hovered, setHovered] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [isLoadingTrailer, setIsLoadingTrailer] = useState(false);

  // This function runs when the mouse enters the card area
  const handleMouseEnter = async () => {
    setHovered(true);
    // Fetch the trailer only if we haven't already fetched it
    if (!trailerKey && movie.id) { 
      setIsLoadingTrailer(true);
      const key = await getMovieTrailerKey(movie.id);
      if (key) {
        setTrailerKey(key);
      }
      setIsLoadingTrailer(false);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };
  
  // This function runs when the card itself is clicked
  const handleCardClick = () => {
    if (movie && movie.id) {
      window.open(`https://www.themoviedb.org/movie/${movie.id}`, '_blank', 'noopener,noreferrer');
    }
  };
  
  // This function runs only when the favorite button is clicked
  const handleFavoriteClick = (e) => {
    e.stopPropagation(); // Prevents the main card click from running
    onToggleFavorite(movie);
  };

  const showVideo = hovered && trailerKey && !isLoadingTrailer;

  return (
    <div
      style={styles.card}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
    >
      {/* Favorite Button */}
      <button
        onClick={handleFavoriteClick}
        className={`favorite-btn ${isFavorite ? 'favorited' : ''}`}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        style={styles.favoriteBtn}
      >
        {isFavorite ? '❤️' : '🤍'}
      </button>

      {/* Media Container: Shows Poster, a Loading message, or the Video Trailer */}
      <div style={styles.mediaContainer}>
        {showVideo ? (
          <iframe
            style={styles.video}
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=0&controls=0&loop=1&playlist=${trailerKey}`}
            title="Movie Trailer"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        ) : (
          <img
            src={movie.poster}
            alt={movie.title}
            style={{ ...styles.image, opacity: hovered ? 0.5 : 1 }}
          />
        )}
        {hovered && isLoadingTrailer && (
          <div style={styles.loadingOverlay}>Loading Trailer...</div>
        )}
        {hovered && !trailerKey && !isLoadingTrailer && (
           <div style={styles.loadingOverlay}>No Trailer Available</div>
        )}
      </div>

      {/* Movie Info */}
      <div style={styles.infoContainer}>
        <h2 style={styles.title}>{movie.title}</h2>
        <p style={styles.meta}>
          {movie.year || 'N/A'} • {movie.rating ? `${movie.rating} ⭐` : 'N/A'}
        </p>
        <p style={styles.description}>{movie.description}</p>
      </div>
    </div>
  );
}

const styles = {
  card: {
    width: '280px', height: '500px', margin: '1rem', borderRadius: '20px',
    overflow: 'hidden', background: 'rgba(20, 20, 20, 0.8)',
    backdropFilter: 'blur(10px)', color: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
    transition: 'transform 0.3s ease', cursor: 'pointer', display: 'flex',
    flexDirection: 'column', position: 'relative',
  },
  favoriteBtn: {
    position: 'absolute', top: '15px', right: '15px', background: 'rgba(0, 0, 0, 0.6)',
    border: 'none', borderRadius: '50%', width: '40px', height: '40px',
    fontSize: '20px', cursor: 'pointer', zIndex: 10, display: 'flex',
    alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  mediaContainer: {
    height: '60%', position: 'relative', backgroundColor: '#000',
    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  image: { width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s ease-in-out' },
  video: { width: '100%', height: '100%', border: 'none' },
  loadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', backgroundColor: 'rgba(0, 0, 0, 0.7)', fontSize: '1rem',
  },
  infoContainer: {
    padding: '1rem', height: '40%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
  },
  title: {
    fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#00D1FF',
    fontFamily: '"Segoe UI", sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  meta: { fontSize: '0.9rem', color: '#d1d1d1', marginBottom: '0.6rem', fontStyle: 'italic' },
  description: {
    fontSize: '0.85rem', lineHeight: '1.3', color: '#f0f0f0', flexGrow: 1,
    overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box',
    WebkitLineClamp: 4, WebkitBoxOrient: 'vertical',
  }
};