const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/reviews:
 *   get:
 *     summary: Lista o busca reseñas por nombre/letras de película
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: movie
 *         schema:
 *           type: string
 *         description: Nombre o letras de la película (ej. "dune" o "los")
 *     responses:
 *       200:
 *         description: Lista de reseñas obtenida correctamente
 *   post:
 *     summary: Crea una reseña o comentario sobre una película
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - score
 *             properties:
 *               movie_title:
 *                 type: string
 *                 example: "Dune: Part Two"
 *               movie_id:
 *                 type: integer
 *                 example: 1
 *               score:
 *                 type: integer
 *                 example: 92
 *               comment:
 *                 type: string
 *                 example: "Excelente ritmo y fotografía."
 *               review_url:
 *                 type: string
 *                 example: "https://ejemplo.com/resena/dune-2"
 *     responses:
 *       201:
 *         description: Reseña creada correctamente
 */
router.get('/', authenticateToken, reviewController.listReviews);
router.post('/', authenticateToken, reviewController.createReview);

/**
 * @openapi
 * /api/reviews/{id}:
 *   get:
 *     summary: Obtiene una reseña por nombre de película o ID
 *     tags:
 *       - Reviews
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
 *         description: Reseña encontrada
 *       404:
 *         description: Reseña no encontrada
 *   put:
 *     summary: Actualiza una reseña propia por nombre de película o ID
 *     tags:
 *       - Reviews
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
 *         description: Reseña actualizada
 *       403:
 *         description: Solo el autor puede editar su reseña
 *   patch:
 *     summary: Actualiza parcialmente una reseña propia por nombre de película o ID
 *     tags:
 *       - Reviews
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
 *         description: Reseña actualizada
 *       403:
 *         description: Solo el autor puede editar su reseña
 *   delete:
 *     summary: Elimina una reseña propia por nombre de película o ID y compacta IDs
 *     tags:
 *       - Reviews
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
 *         description: Reseña eliminada
 *       403:
 *         description: Solo el autor puede eliminar su reseña
 */
router.get('/:id', authenticateToken, reviewController.getReviewById);
router.put('/:id', authenticateToken, reviewController.updateReview);
router.patch('/:id', authenticateToken, reviewController.updateReview);
router.delete('/:id', authenticateToken, reviewController.deleteReview);

module.exports = router;