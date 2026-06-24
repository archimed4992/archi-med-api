// pages/api/auth/login.js
import prisma from '../../../lib/prisma'
import { verifyPassword, signToken } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { email, password, role } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' })
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { company: { select: { id: true, name: true } } },
  })

  if (!user) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' })
  }

  // Vérification du rôle (admin ou company)
  const expectedRole = role?.toUpperCase()
  if (expectedRole && user.role !== expectedRole) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' })
  }

  const valid = await verifyPassword(password, user.password)
  if (!valid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' })
  }

  const token = signToken({ userId: user.id, role: user.role })

  return res.status(200).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      initials: user.initials,
      companyId: user.companyId,
      company: user.company,
    },
  })
}
