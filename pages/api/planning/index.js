// pages/api/planning/index.js
// GET  /api/planning?week=2024-W20          → planning de la semaine
// POST /api/planning                         → créer / mettre à jour

import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { week } = req.query

    const where = {
      ...(week ? { weekLabel: week } : {}),
      ...(req.user.role !== 'ADMIN'
        ? { student: { companyId: req.user.companyId } }
        : {}),
    }

    const plannings = await prisma.planning.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            nom: true,
            company: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { student: { nom: 'asc' } },
    })
    return res.status(200).json({ plannings })
  }

  // ─── POST — créer ou mettre à jour (upsert) ───────────────────
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { studentId, weekLabel, lundi, mardi, mercredi, jeudi, vendredi } = req.body

    if (!studentId || !weekLabel) {
      return res.status(400).json({ error: 'studentId et weekLabel requis' })
    }

    const planning = await prisma.planning.upsert({
      where: { studentId_weekLabel: { studentId, weekLabel } },
      create: { studentId, weekLabel, lundi, mardi, mercredi, jeudi, vendredi },
      update: { lundi, mardi, mercredi, jeudi, vendredi },
    })
    return res.status(200).json({ planning })
  }

  return res.status(405).end()
}

export default withAuth(handler)
