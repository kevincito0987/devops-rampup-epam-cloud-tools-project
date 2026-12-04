const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/movies:
 *   get:
 *     summary: Lista o busca películas por título/letras con métricas de reseñas
 *     tags:
 *       - Movies
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *         description: Filtra películas cuyo título contenga el texto indicado (ej. "los")
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Alias de búsqueda parcial por título
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 *       401:
 *         description: Token faltante o inválido
 *   post:
 *     summary: Crea una película en el catálogo (solo rol admin)
 *     tags:
 *       - Movies
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - release_year
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Dune: Part Two"
 *               release_year:
 *                 type: integer
 *                 example: 2024
 *               synopsis:
 *                 type: string
 *                 example: "Paul Atreides se une a Chani y los Fremen."
 *               poster_url:
 *                 type: string
 *                 example: "https://ejemplo.com/posters/dune-2.jpg"
 *     responses:
 *       201:
 *         description: Película creada correctamente
 *       403:
 *         description: Solo el rol admin puede crear películas
 */
router.get('/', authenticateToken, movieController.listMovies);
router.post('/', authenticateToken, movieController.createMovie);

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
 *   put:
 *     summary: Actualiza una película existente (solo rol admin)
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
 *         description: Película actualizada
 *       403:
 *         description: Solo el rol admin puede editar películas
 *       404:
 *         description: Película no encontrada
 *   patch:
 *     summary: Actualiza parcialmente una película existente (solo rol admin)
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
 *         description: Película actualizada
 *       403:
 *         description: Solo el rol admin puede editar películas
 *       404:
 *         description: Película no encontrada
 *   delete:
 *     summary: Elimina una película y compacta IDs (solo rol admin)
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
 *         description: Película eliminada
 *       403:
 *         description: Solo el rol admin puede eliminar películas
 *       404:
 *         description: Película no encontrada
 */
router.get('/:id', authenticateToken, movieController.findMovieById);
router.put('/:id', authenticateToken, movieController.updateMovie);
router.patch('/:id', authenticateToken, movieController.updateMovie);
router.delete('/:id', authenticateToken, movieController.deleteMovie);

module.exports = router;