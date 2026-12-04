const express = require('express');
const router = express.Router();
const movieWatchSourceController = require('../controllers/movieWatchSourceController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/movie-watch-sources:
 *   get:
 *     summary: Lista las fuentes o enlaces de visualización asociados a películas
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: movie_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: movie
 *         schema:
 *           type: string
 *       - in: query
 *         name: source_type
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 *       401:
 *         description: Token faltante o inválido
 *   post:
 *     summary: Crea una fuente de visualización para una película (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - movie_id
 *               - source_type
 *               - provider_name
 *               - watch_url
 *             properties:
 *               movie_id:
 *                 type: integer
 *                 example: 1
 *               source_type:
 *                 type: string
 *                 example: "streaming_site"
 *               provider_name:
 *                 type: string
 *                 example: "CineStream Oficial"
 *               watch_url:
 *                 type: string
 *                 example: "https://ejemplo.com/watch/dune-part-two"
 *     responses:
 *       201:
 *         description: Fuente creada correctamente
 *       403:
 *         description: Solo el rol admin puede crear fuentes de visualización
 */
router.get('/', authenticateToken, movieWatchSourceController.listMovieWatchSources);
router.post('/', authenticateToken, movieWatchSourceController.createMovieWatchSource);

/**
 * @openapi
 * /api/movie-watch-sources/{id}:
 *   get:
 *     summary: Obtiene una fuente de visualización por ID
 *     tags:
 *       - Movie Watch Sources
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
 *         description: Fuente encontrada
 *       404:
 *         description: Fuente no encontrada
 *   put:
 *     summary: Actualiza una fuente de visualización (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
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
 *         description: Fuente actualizada
 *       403:
 *         description: Solo el rol admin puede editar fuentes de visualización
 *   patch:
 *     summary: Actualiza parcialmente una fuente de visualización (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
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
 *         description: Fuente actualizada
 *       403:
 *         description: Solo el rol admin puede editar fuentes de visualización
 *   delete:
 *     summary: Elimina una fuente de visualización y compacta IDs (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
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
 *         description: Fuente eliminada
 *       403:
 *         description: Solo el rol admin puede eliminar fuentes de visualización
 */
router.get('/:id', authenticateToken, movieWatchSourceController.getMovieWatchSourceById);
router.put('/:id', authenticateToken, movieWatchSourceController.updateMovieWatchSource);
router.patch('/:id', authenticateToken, movieWatchSourceController.updateMovieWatchSource);
router.delete('/:id', authenticateToken, movieWatchSourceController.deleteMovieWatchSource);

module.exports = router;