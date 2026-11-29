const { pool, useMockDb } = require('../config/db');

const mockMovies = [
  {
    id: 1,
    title: 'Inception',
    release_year: 2010,
    genre: 'Sci-Fi',
    rating: 8.8,
    reviewer: 'Elena Vance',
    review: 'Compleja, visualmente impecable y con un ritmo que no suelta.',
  },
  {
    id: 2,
    title: 'The Dark Knight',
    release_year: 2008,
    genre: 'Action / Crime',
    rating: 9.0,
    reviewer: 'Marcus Sterling',
    review: 'Un thriller urbano con actuaciones memorables y tensión constante.',
  },
  {
    id: 3,
    title: 'Dune: Part Two',
    release_year: 2024,
    genre: 'Sci-Fi / Adventure',
    rating: 8.6,
    reviewer: 'Sofía Morales',
    review: 'Escala épica, diseño sonoro sobresaliente y dirección sólida.',
  },
];

async function getAllMovies() {
  if (useMockDb) {
    return mockMovies;
  }

  const [rows] = await pool.query(
    'SELECT id, title, release_year, genre, rating, reviewer, review FROM movies'
  );
  return rows;
}

async function getMovieById(id) {
  if (useMockDb) {
    return mockMovies.find((movie) => movie.id === Number(id)) || null;
  }

  const [rows] = await pool.query(
    'SELECT id, title, release_year, genre, rating, reviewer, review FROM movies WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  getAllMovies,
  getMovieById,
};