const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { UserModel } = require('../models/userModel');

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const ALLOWED_USER_ROLES = ['user', 'analyst'];

async function attachPublicationsToUsers(userRows) {
  if (!userRows.length) return [];

  const userIds = userRows.map((u) => u.id);
  const placeholders = userIds.map(() => '?').join(',');

  const [pubs] = await pool.query(
    `SELECT name, website_url, avatar_url, created_by
     FROM publications
     WHERE created_by IN (${placeholders})
     ORDER BY id ASC`,
    userIds
  );

  const pubsByUser = new Map();
  const firstAvatarByUser = new Map();

  for (const pub of pubs) {
    if (!pubsByUser.has(pub.created_by)) {
      pubsByUser.set(pub.created_by, []);
    }
    pubsByUser.get(pub.created_by).push({
      name: pub.name,
      website_url: pub.website_url,
      avatar_url: pub.avatar_url,
    });

    if (pub.avatar_url && !firstAvatarByUser.has(pub.created_by)) {
      firstAvatarByUser.set(pub.created_by, pub.avatar_url);
    }
  }

  return userRows.map((u) => {
    const { id, ...publicUser } = u;
    return {
      ...publicUser,
      avatar_url: publicUser.avatar_url ?? firstAvatarByUser.get(id) ?? null,
      publications: pubsByUser.get(id) || [],
    };
  });
}

function formatSafeUserWithoutId(row) {
  const safe = new UserModel(row).toSafeJSON();
  const { id, ...rest } = safe;
  return rest;
}

function resolveTargetUserId(req) {
  const rawParam = req.params.id;
  if (rawParam === undefined || rawParam === 'me') {
    return Number(req.user.id);
  }
  const parsed = Number(rawParam);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const [rows] = await pool.query(
      `SELECT id, email, password_hash, display_name, role, is_active, created_at, updated_at
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = new UserModel(rows[0]);

    if (!user.is_active) {
      return res.status(403).json({ message: 'User account is inactive' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const decoded = jwt.decode(token);
    const expiresAt = decoded && decoded.exp ? decoded.exp * 1000 : null;

    return res.status(200).json({
      token,
      expiresIn: JWT_EXPIRES_IN,
      expiresAt,
      user: formatSafeUserWithoutId(user),
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT id, email, display_name, role, is_active, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    const [enriched] = await attachPublicationsToUsers(rows);
    return res.status(200).json({ data: enriched });
  } catch (error) {
    next(error);
  }
}

async function searchUsers(req, res, next) {
  try {
    const nameQuery = (req.query.name || '').trim();

    const [rows] = nameQuery
      ? await pool.query(
          `SELECT id, display_name, email
           FROM users
           WHERE is_active = TRUE
             AND display_name LIKE ?
           ORDER BY display_name ASC`,
          [`%${nameQuery}%`]
        )
      : await pool.query(
          `SELECT id, display_name, email
           FROM users
           WHERE is_active = TRUE
           ORDER BY display_name ASC`
        );

    const data = await attachPublicationsToUsers(rows);
    return res.status(200).json({
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access required' });
    }

    const [rows] = await pool.query(
      `SELECT id, email, display_name, role, is_active, created_at, updated_at
       FROM users
       ORDER BY id ASC`
    );

    const data = rows.map(formatSafeUserWithoutId);
    return res.status(200).json({ count: data.length, data });
  } catch (error) {
    next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    const targetId = resolveTargetUserId(req);
    if (!targetId) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [rows] = await pool.query(
      `SELECT id, email, display_name, role, is_active, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [targetId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    const [enriched] = await attachPublicationsToUsers(rows);
    return res.status(200).json({ data: enriched });
  } catch (error) {
    next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const { email, password, display_name, role = 'user', is_active = true } = req.body;

    if (!email || !password || !display_name) {
      return res.status(400).json({
        message: 'email, password and display_name are required',
      });
    }

    const normalizedRole = String(role).trim().toLowerCase();
    if (!ALLOWED_USER_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        message: "Invalid role. Only 'user' or 'analyst' can be selected",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );
    if (existing.length) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await pool.query(
      `INSERT INTO users (email, password_hash, display_name, role, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        normalizedEmail,
        passwordHash,
        display_name.trim(),
        normalizedRole,
        req.user?.role === 'admin' ? Boolean(is_active) : true,
      ]
    );

    const [createdRows] = await pool.query(
      `SELECT id, email, display_name, role, is_active, created_at, updated_at
       FROM users
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      data: formatSafeUserWithoutId(createdRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const targetId = resolveTargetUserId(req);
    if (!targetId) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && req.user.id !== targetId) {
      return res.status(403).json({ message: 'You can only update your own profile' });
    }

    const [existingRows] = await pool.query(
      `SELECT id, email, password_hash, display_name, role, is_active
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [targetId]
    );
    if (!existingRows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    const current = existingRows[0];
    const nextEmail = req.body.email ? req.body.email.trim().toLowerCase() : current.email;

    if (nextEmail !== current.email) {
      const [emailTaken] = await pool.query(
        'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
        [nextEmail, targetId]
      );
      if (emailTaken.length) {
        return res.status(409).json({ message: 'Email already in use' });
      }
    }

    const nextDisplayName = req.body.display_name
      ? req.body.display_name.trim()
      : current.display_name;
    const nextPasswordHash = req.body.password
      ? await bcrypt.hash(req.body.password, SALT_ROUNDS)
      : current.password_hash;

    let nextRole = current.role;
    if (isAdmin && req.body.role) {
      const requestedRole = String(req.body.role).trim().toLowerCase();
      if (!ALLOWED_USER_ROLES.includes(requestedRole)) {
        return res.status(400).json({
          message: "Invalid role. Only 'user' or 'analyst' are allowed",
        });
      }
      nextRole = requestedRole;
    }

    const nextIsActive =
      isAdmin && typeof req.body.is_active === 'boolean'
        ? req.body.is_active
        : current.is_active;

    await pool.query(
      `UPDATE users
       SET email = ?, password_hash = ?, display_name = ?, role = ?, is_active = ?
       WHERE id = ?`,
      [nextEmail, nextPasswordHash, nextDisplayName, nextRole, nextIsActive, targetId]
    );

    const [updatedRows] = await pool.query(
      `SELECT id, email, display_name, role, is_active, created_at, updated_at
       FROM users
       WHERE id = ?`,
      [targetId]
    );

    return res.status(200).json({
      data: formatSafeUserWithoutId(updatedRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const targetId = resolveTargetUserId(req);
    if (!targetId) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && req.user.id !== targetId) {
      return res.status(403).json({ message: 'You can only delete your own account' });
    }

    await conn.beginTransaction();

    const [result] = await conn.query('DELETE FROM users WHERE id = ?', [targetId]);
    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'User not found' });
    }

    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query(
      'UPDATE users SET id = id - 1 WHERE id > ? ORDER BY id ASC',
      [targetId]
    );
    await conn.query('ALTER TABLE users AUTO_INCREMENT = 1');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    await conn.commit();
    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    try {
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
      await conn.rollback();
    } catch (_) {
      // Ignorar errores secundarios si ya falló la conexión
    }
    next(error);
  } finally {
    conn.release();
  }
}

module.exports = {
  login,
  getMe,
  searchUsers,
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};