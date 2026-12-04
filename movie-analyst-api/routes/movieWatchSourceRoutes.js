const express = require('express');
const router = express.Router();
const movieWatchSourceController = require('../controllers/movieWatchSourceController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/movie-watch-sources:
 *   get:
 *     summary: Lista o busca fuentes de visualización por nombre de película o filtro
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: movie
 *         schema:
 *           type: string
 *         description: Nombre o letras de la película (ej. "dune" o "los")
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
 *     summary: Crea una fuente de visualización para una película por movie_title o movie_id (solo rol admin)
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
 *               - source_type
 *               - provider_name
 *               - watch_url
 *             properties:
 *               movie_title:
 *                 type: string
 *                 example: "Dune: Part Two"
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
 *     summary: Obtiene una fuente de visualización por nombre de película o ID
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre de la película o ID de la fuente
 *     responses:
 *       200:
 *         description: Fuente encontrada
 *       404:
 *         description: Fuente no encontrada
 *   put:
 *     summary: Actualiza una fuente de visualización por nombre de película o ID (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fuente actualizada
 *       403:
 *         description: Solo el rol admin puede editar fuentes de visualización
 *       404:
 *         description: Fuente no encontrada
 *   patch:
 *     summary: Actualiza parcialmente una fuente de visualización por nombre de película o ID (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fuente actualizada
 *       403:
 *         description: Solo el rol admin puede editar fuentes de visualización
 *       404:
 *         description: Fuente no encontrada
 *   delete:
 *     summary: Elimina una fuente de visualización por nombre de película o ID y compacta IDs (solo rol admin)
 *     tags:
 *       - Movie Watch Sources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fuente eliminada
 *       403:
 *         description: Solo el rol admin puede eliminar fuentes de visualización
 *       404:
 *         description: Fuente no encontrada
 */
router.get('/:id', authenticateToken, movieWatchSourceController.getMovieWatchSourceById);
router.put('/:id', authenticateToken, movieWatchSourceController.updateMovieWatchSource);
router.patch('/:id', authenticateToken, movieWatchSourceController.updateMovieWatchSource);
router.delete('/:id', authenticateToken, movieWatchSourceController.deleteMovieWatchSource);

module.exports = router;