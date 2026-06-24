// lib/auth.js
// Utilitaires d'authentification JWT pour les API Routes

import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import prisma from './prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'
const EXPIRES_IN = '7d'

// ─── Hash / verify password ──────────────────────────────────
export async function hashPassword(plain) {
  return bcrypt.hash(plain, 12)
}

export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

// ─── JWT ────────────────────────────────────────────────────
export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRES_IN })
}

export function decodeToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

// ─── Middleware : récupère l'utilisateur courant ─────────────
export async function getSession(req) {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.cookies?.token

  if (!token) return null

  const payload = decodeToken(token)
  if (!payload?.userId) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      role: true,
      name: true,
      initials: true,
      companyId: true,
    },
  })

  return user
}

// ─── Wrapper pour protéger une route ────────────────────────
// Usage: export default withAuth(handler)
// Usage (admin): export default withAuth(handler, 'ADMIN')
export function withAuth(handler, requiredRole = null) {
  return async function (req, res) {
    const user = await getSession(req)

    if (!user) {
      return res.status(401).json({ error: 'Non authentifié' })
    }

    if (requiredRole && user.role !== requiredRole) {
      return res.status(403).json({ error: 'Accès refusé' })
    }

    req.user = user
    return handler(req, res)
  }
}
