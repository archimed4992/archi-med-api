// pages/api/presences/index.js
// GET  /api/presences?studentId=xxx&month=2024-05
// POST /api/presences   → marquer une présence

import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { studentId, month } = req.query // month = "2024-05"

    let dateFilter = {}
    if (month) {
      const [year, m] = month.split('-').map(Number)
      dateFilter = {
        date: {
          gte: new Date(year, m - 1, 1),
          lt: new Date(year, m, 1),
        },
      }
    }

    const where = {
      ...(studentId ? { studentId } : {}),
      ...dateFilter,
      ...(req.user.role !== 'ADMIN'
        ? { student: { companyId: req.user.companyId } }
        : {}),
    }

    const presences = await prisma.presence.findMany({
      where,
      orderBy: { date: 'asc' },
      include: {
        student: { select: { id: true, nom: true } },
      },
    })
    return res.status(200).json({ presences })
  }

  // ─── POST — enregistrer une présence (upsert) ────────────────
  if (req.method === 'POST') {
    const { studentId, date, statut } = req.body

    if (!studentId || !date) {
      return res.status(400).json({ error: 'studentId et date requis' })
    }

    // Vérification accès
    if (req.user.role !== 'ADMIN') {
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        select: { companyId: true },
      })
      if (student?.companyId !== req.user.companyId) {
        return res.status(403).json({ error: 'Accès refusé' })
      }
    }

    const presence = await prisma.presence.upsert({
      where: { studentId_date: { studentId, date: new Date(date) } },
      create: { studentId, date: new Date(date), statut: statut || 'PRESENT' },
      update: { statut: statut || 'PRESENT' },
    })
    return res.status(200).json({ presence })
  }

  return res.status(405).end()
}

export default withAuth(handler)
