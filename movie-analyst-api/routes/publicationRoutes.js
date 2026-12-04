const express = require('express');
const { authenticateToken } = require('../middlewares/authMiddleware');
const {
  listPublications,
  getPublicationById,
  createPublication,
  updatePublication,
  deletePublication,
} = require('../controllers/publicationController');

const router = express.Router();

router.use(authenticateToken);

/**
 * @openapi
 * /api/publications:
 *   get:
 *     tags:
 *       - Publications
 *     summary: Lista o busca publicaciones por nombre o letras
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Nombre o letras de la publicación (ej. "cine")
 *     responses:
 *       200:
 *         description: Lista de publicaciones
 *   post:
 *     tags:
 *       - Publications
 *     summary: Crea una publicación propia para el usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "CineRadar"
 *               website_url:
 *                 type: string
 *                 example: "https://cineradar.example.com"
 *               avatar_url:
 *                 type: string
 *                 example: "https://cineradar.example.com/assets/avatar.png"
 *     responses:
 *       201:
 *         description: Publicación creada
 */
router.get('/', listPublications);
router.post('/', createPublication);

/**
 * @openapi
 * /api/publications/{id}:
 *   get:
 *     tags:
 *       - Publications
 *     summary: Obtiene una publicación por nombre o ID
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
 *         description: Detalle de la publicación
 *   put:
 *     tags:
 *       - Publications
 *     summary: Actualiza una publicación propia por nombre o ID (solo el creador)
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
 *         description: Publicación actualizada
 *       403:
 *         description: Solo el propietario puede editar su publicación
 *   patch:
 *     tags:
 *       - Publications
 *     summary: Actualiza parcialmente una publicación propia por nombre o ID (solo el creador)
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
 *         description: Publicación actualizada
 *       403:
 *         description: Solo el propietario puede editar su publicación
 *   delete:
 *     tags:
 *       - Publications
 *     summary: Elimina una publicación propia por nombre o ID y compacta IDs (solo el creador)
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
 *         description: Publicación eliminada
 *       403:
 *         description: Solo el propietario puede eliminar su publicación
 */
router.get('/:id', getPublicationById);
router.put('/:id', updatePublication);
router.patch('/:id', updatePublication);
router.delete('/:id', deletePublication);

module.exports = router;