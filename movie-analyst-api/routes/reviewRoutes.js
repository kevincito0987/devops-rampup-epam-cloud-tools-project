const express = require('express');
const { authenticateToken } = require('../middlewares/authMiddleware');
const {
  listReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');

const router = express.Router();

router.use(authenticateToken);

/**
 * @openapi
 * /api/reviews:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Consulta reseñas y calificaciones (por nombre de película, movie_id o reviewer_id)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: movie
 *         description: Nombre (o parte del título) de la película
 *         schema:
 *           type: string
 *       - in: query
 *         name: movie_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: reviewer_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de reseñas y comentarios
 *   post:
 *     tags:
 *       - Reviews
 *     summary: Publica una reseña/calificación propia sobre una película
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
 *               movie_id:
 *                 type: integer
 *                 example: 1
 *               movie_title:
 *                 type: string
 *                 example: Dune
 *               publication_id:
 *                 type: integer
 *                 example: 1
 *               score:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 100
 *                 example: 90
 *               comment:
 *                 type: string
 *                 example: Gran fotografía y ritmo narrativo impecable.
 *               review_url:
 *                 type: string
 *                 example: https://cineradar.example.com/reviews/dune-part-two-kevin
 *     responses:
 *       201:
 *         description: Reseña creada
 */
router.get('/', listReviews);
router.post('/', createReview);

/**
 * @openapi
 * /api/reviews/{id}:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Obtiene una reseña por ID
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
 *         description: Detalle de la reseña
 *   put:
 *     tags:
 *       - Reviews
 *     summary: Edita tu propia reseña/comentario (solo el autor)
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
 *         description: Reseña actualizada
 *       403:
 *         description: Solo el autor puede editar su propia reseña
 *   patch:
 *     tags:
 *       - Reviews
 *     summary: Edita parcialmente tu propia reseña/comentario (solo el autor)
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
 *         description: Reseña actualizada
 *       403:
 *         description: Solo el autor puede editar su propia reseña
 *   delete:
 *     tags:
 *       - Reviews
 *     summary: Elimina tu propia reseña/comentario (solo el autor)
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
 *         description: Reseña eliminada
 *       403:
 *         description: Solo el autor puede eliminar su propia reseña
 */
router.get('/:id', getReviewById);
router.put('/:id', updateReview);
router.patch('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;