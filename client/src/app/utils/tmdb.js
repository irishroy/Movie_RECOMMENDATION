// const API_KEY = 'ae25daac38ecda740e99a5ba99b86318';
// const BASE_URL = 'https://api.themoviedb.org/3';
// const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// /**
//  * Fetches popular movies from TMDB.
//  * @returns {Promise<Array>} A promise that resolves to an array of movie objects.
//  */
// export const getPopularMovies = async () => {
//   try {
//     const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
//     if (!response.ok) {
//       throw new Error('Failed to fetch popular movies');
//     }
//     const data = await response.json();
//     return data.results.map(movie => ({
//       ...movie,
//       poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/images/placeholder.png',
//       year: movie.release_date ? movie.release_date.substring(0, 4) : 'N/A',
//       rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
//       description: movie.overview,
//       duration: 'N/A', 
//     }));
//   } catch (error) {
//     console.error("Error fetching popular movies:", error);
//     return [];
//   }
// };

// /**
//  * Searches for movies on TMDB.
//  * @param {string} query The search term.
//  * @returns {Promise<Array>} A promise that resolves to an array of movie objects.
//  */
// export const searchMovies = async (query) => {
//   if (!query) return [];
//   try {
//     const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`);
//     if (!response.ok) {
//       throw new Error('Failed to search movies');
//     }
//     const data = await response.json();
//     return data.results.map(movie => ({
//       ...movie,
//       poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/images/placeholder.png',
//       year: movie.release_date ? movie.release_date.substring(0, 4) : 'N/A',
//       rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
//       description: movie.overview,
//       duration: 'N/A',
//     }));
//   } catch (error) {
//     console.error("Error searching movies:", error);
//     return [];
//   }
// };

// /**
//  * Fetches video data for a movie and returns the key for the first official trailer.
//  * @param {number} movieId The ID of the movie.
//  * @returns {Promise<string|null>} A promise that resolves to the YouTube key of the trailer or null.
//  */
// export const getMovieTrailerKey = async (movieId) => {
//   if (!movieId) return null;
//   try {
//     const response = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=en-US`);
//     if (!response.ok) {
//       throw new Error('Failed to fetch movie videos');
//     }
//     const data = await response.json();
//     const trailer = data.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');
//     return trailer ? trailer.key : null;
//   } catch (error) {
//     console.error("Error fetching movie trailer:", error);
//     return null;
//   }
// };
const API_KEY = 'ae25daac38ecda740e99a5ba99b86318';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

/**
 * Fetches popular movies from TMDB.
 * @returns {Promise<Array>} A promise that resolves to an array of movie objects.
 */
export const getPopularMovies = async () => {
  try {
    const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
    if (!response.ok) {
      throw new Error('Failed to fetch popular movies');
    }
    const data = await response.json();
    return data.results.map(movie => ({
      ...movie,
      poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/images/placeholder.png',
      year: movie.release_date ? movie.release_date.substring(0, 4) : 'N/A',
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
      description: movie.overview,
      duration: 'N/A',
    }));
  } catch (error) {
    console.error("Error fetching popular movies:", error);
    return [];
  }
};

/**
 * Searches for movies on TMDB.
 * @param {string} query The search term.
 * @returns {Promise<Array>} A promise that resolves to an array of movie objects.
 */
export const searchMovies = async (query) => {
  if (!query) return [];
  try {
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`);
    if (!response.ok) {
      throw new Error('Failed to search movies');
    }
    const data = await response.json();
    return data.results.map(movie => ({
      ...movie,
      poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/images/placeholder.png',
      year: movie.release_date ? movie.release_date.substring(0, 4) : 'N/A',
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
      description: movie.overview,
      duration: 'N/A',
    }));
  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
};

/**
 * Fetches video data for a movie and returns the key for the first official trailer.
 * @param {number} movieId The ID of the movie.
 * @returns {Promise<string|null>} A promise that resolves to the YouTube key of the trailer or null.
 */
export const getMovieTrailerKey = async (movieId) => {
  if (!movieId) return null;
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=en-US`);
    if (!response.ok) {
      throw new Error('Failed to fetch movie videos');
    }
    const data = await response.json();
    const trailer = data.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');
    return trailer ? trailer.key : null;
  } catch (error) {
    console.error("Error fetching movie trailer:", error);
    return null;
  }
};

// --- UPDATED FUNCTION ---
/**
 * Fetches movies by genre, with an added age-based content rating filter.
 * @param {number} genreId The ID of the genre.
 * @param {number} age The age of the user.
 * @returns {Promise<Array>} A promise that resolves to an array of movie objects.
 */
export const getMoviesByGenre = async (genreId, age) => {
  try {
    let certificationFilter = '';
    // Determine the appropriate content rating based on age (using US ratings).
    if (age > 0 && age < 13) {
      // Allows movies with ratings G and PG
      certificationFilter = '&certification_country=US&certification.lte=PG';
    } else if (age >= 13 && age < 17) {
      // Allows movies with ratings G, PG, and PG-13
      certificationFilter = '&certification_country=US&certification.lte=PG-13';
    } else if (age >= 17) {
      // Allows movies with ratings up to R
      certificationFilter = '&certification_country=US&certification.lte=R';
    }

    const apiUrl = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}${certificationFilter}`;
    const response = await fetch(apiUrl);
    const data = await response.json();

    // Simplified the returned object to match what MoodFeature needs
    return data.results.map(movie => ({
        id: movie.id,
        title: movie.title,
        poster: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/images/placeholder.png'
    }));
  } catch (error) {
    console.error("Error fetching movies by genre:", error);
    return [];
  }
};