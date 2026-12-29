import pool from '../config/db.js'
import jwt from 'jsonwebtoken'
import { requireRole } from './roleMiddleware.js'

/**
 * Middleware to verify JWT authentication token from Authorization header.
 * Expected header format: Authorization: Bearer <token>
 */
export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required. Please log in.',
    })
  }

  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    console.error('Server Configuration Error: JWT_SECRET environment variable is missing.')
    return res.status(500).json({
      success: false,
      message: 'Authentication service temporarily unavailable.',
    })
  }

  let decoded
  try {
    // Strictly restrict allowed algorithms to HS256 to prevent algorithm confusion/downgrade
    decoded = jwt.verify(token, jwtSecret, {
      algorithms: ['HS256'],
    })
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    })
  }

  const [[account]] = await pool.query('SELECT id, email, role FROM users WHERE id = ?', [decoded.id])
  if (!account) return res.status(401).json({ success: false, message: 'Account unavailable.' })
  req.user = account
  next()
}

export { requireRole }
