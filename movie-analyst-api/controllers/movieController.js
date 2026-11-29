const movieModel = require('../models/movieModel');

async function listMovies(req, res, next) {
  try {
    const movies = await movieModel.getAllMovies();
    res.status(200).json({
      source: 'mock-or-db',
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    next(error);
  }
}

async function findMovieById(req, res, next) {
  try {
    const movie = await movieModel.getMovieById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        message: `Movie with id ${req.params.id} not found`,
      });
    }

    res.status(200).json({ data: movie });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listMovies,
  findMovieById,
};