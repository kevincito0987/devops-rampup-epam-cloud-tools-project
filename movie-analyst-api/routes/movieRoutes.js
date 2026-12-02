const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

/**
 * @openapi
 * /api/movies:
 *   get:
 *     summary: Obtiene el catálogo de películas normalizado (3FN) con métricas de reseñas
 *     tags:
 *       - Movies
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 */
router.get('/', movieController.listMovies);

/**
 * @openapi
 * /api/movies/{id}:
 *   get:
 *     summary: Obtiene una película por su ID junto con fuentes de visualización y reseñas
 *     tags:
 *       - Movies
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Película encontrada
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Película no encontrada
 */
router.get('/:id', movieController.findMovieById);

module.exports = router;