const express = require('express');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { listReviewers, getReviewerById } = require('../controllers/reviewerController');

const router = express.Router();

router.use(authenticateToken);

/**
 * @openapi
 * /api/reviewers:
 *   get:
 *     tags:
 *       - Reviewers
 *     summary: Lista los críticos públicos y las reseñas que han emitido
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: publication_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de críticos con sus reseñas
 */
router.get('/', listReviewers);

/**
 * @openapi
 * /api/reviewers/{id}:
 *   get:
 *     tags:
 *       - Reviewers
 *     summary: Obtiene el perfil público de un crítico y todas sus reseñas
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
 *         description: Detalle del crítico y sus críticas
 */
router.get('/:id', getReviewerById);

module.exports = router;