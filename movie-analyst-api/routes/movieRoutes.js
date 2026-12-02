const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/movies:
 *   get:
 *     summary: Obtiene el catálogo de películas normalizado (3FN) con métricas de reseñas
 *     tags:
 *       - Movies
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 *       401:
 *         description: Token faltante o inválido
 */
router.get('/', authenticateToken, movieController.listMovies);

/**
 * @openapi
 * /api/movies/{id}:
 *   get:
 *     summary: Obtiene una película por su ID junto con fuentes de visualización y reseñas
 *     tags:
 *       - Movies
 *     security:
 *       - bearerAuth: []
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
 *       401:
 *         description: Token faltante o inválido
 *       404:
 *         description: Película no encontrada
 */
router.get('/:id', authenticateToken, movieController.findMovieById);

module.exports = router;