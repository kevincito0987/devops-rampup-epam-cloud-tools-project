const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     UserLoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: kevin.admin@movieanalyst.local
 *         password:
 *           type: string
 *           format: password
 *           example: ChangeMeAdmin123!
 *     UserCreateRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - display_name
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: nuevo.usuario@movieanalyst.local
 *         password:
 *           type: string
 *           format: password
 *           example: SecretPass123!
 *         display_name:
 *           type: string
 *           example: Mateo Silva
 *         role:
 *           type: string
 *           enum: [user, analyst]
 *           default: user
 *           example: user
 *     UserUpdateRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *           format: password
 *         display_name:
 *           type: string
 *         role:
 *           type: string
 *           enum: [user, analyst]
 *         is_active:
 *           type: boolean
 */

/**
 * @openapi
 * /api/users/login:
 *   post:
 *     summary: Inicia sesión con correo y contraseña (bcrypt) y devuelve un JWT
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserLoginRequest'
 *     responses:
 *       200:
 *         description: Autenticación exitosa
 *       400:
 *         description: Faltan email o password
 *       401:
 *         description: Credenciales inválidas
 *       403:
 *         description: Cuenta inactiva
 */
router.post('/login', userController.login);

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Obtiene el perfil completo del usuario autenticado
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario actual
 *       401:
 *         description: Token faltante o inválido
 *   put:
 *     summary: Actualiza la información del usuario autenticado
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateRequest'
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *       400:
 *         description: Datos o rol inválidos
 *       401:
 *         description: Token faltante o inválido
 *       409:
 *         description: Correo ya en uso
 *   patch:
 *     summary: Actualiza parcialmente la información del usuario autenticado
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateRequest'
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *       400:
 *         description: Datos o rol inválidos
 *       401:
 *         description: Token faltante o inválido
 *       409:
 *         description: Correo ya en uso
 *   delete:
 *     summary: Elimina la cuenta del usuario autenticado
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cuenta eliminada
 *       401:
 *         description: Token faltante o inválido
 */
router.get('/me', authenticateToken, userController.getMe);
router.put('/me', authenticateToken, userController.updateUser);
router.patch('/me', authenticateToken, userController.updateUser);
router.delete('/me', authenticateToken, userController.deleteUser);

/**
 * @openapi
 * /api/users/search:
 *   get:
 *     summary: Busca usuarios por nombre devolviendo correo, avatar y publicaciones
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtro parcial por display_name del usuario
 *     responses:
 *       200:
 *         description: Lista filtrada de usuarios
 *       401:
 *         description: Token faltante o inválido
 */
router.get('/search', authenticateToken, userController.searchUsers);

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Lista todos los usuarios (solo admin)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista completa de usuarios
 *       403:
 *         description: Requiere rol admin
 *   post:
 *     summary: Crea un nuevo usuario eligiendo entre rol user o analyst
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserCreateRequest'
 *     responses:
 *       201:
 *         description: Usuario creado
 *       400:
 *         description: Datos faltantes o rol no permitido
 *       409:
 *         description: Correo ya registrado
 */
router.get('/', authenticateToken, userController.listUsers);
router.post('/', userController.createUser);

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Obtiene un usuario por ID (admin o propio usuario)
 *     tags:
 *       - Users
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
 *         description: Usuario encontrado
 *       403:
 *         description: Sin permisos para consultar este usuario
 *       404:
 *         description: Usuario no encontrado
 *   put:
 *     summary: Actualiza un usuario por ID (admin o propio usuario)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateRequest'
 *     responses:
 *       200:
 *         description: Usuario actualizado
 *       403:
 *         description: Sin permisos para actualizar este usuario
 *   patch:
 *     summary: Actualiza parcialmente un usuario por ID (admin o propio usuario)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateRequest'
 *     responses:
 *       200:
 *         description: Usuario actualizado
 *       403:
 *         description: Sin permisos para actualizar este usuario
 *   delete:
 *     summary: Elimina un usuario por ID (admin o propio usuario)
 *     tags:
 *       - Users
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
 *         description: Usuario eliminado
 *       403:
 *         description: Sin permisos para eliminar este usuario
 */
router.get('/:id', authenticateToken, userController.getUserById);
router.put('/:id', authenticateToken, userController.updateUser);
router.patch('/:id', authenticateToken, userController.updateUser);
router.delete('/:id', authenticateToken, userController.deleteUser);

module.exports = router;