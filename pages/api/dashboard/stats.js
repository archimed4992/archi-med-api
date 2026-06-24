// pages/api/dashboard/stats.js
// Endpoint pour le tableau de bord — agrégations en une seule requête

import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()

  if (req.user.role === 'ADMIN') {
    // ── Admin dashboard ──────────────────────────────────────
    const [studentCount, companyCount, absenceCount, students] = await Promise.all([
      prisma.student.count(),
      prisma.company.count(),
      prisma.absence.count({ where: { statut: 'NON_JUSTIFIEE' } }),
      prisma.student.findMany({ select: { moyenne: true, statut: true } }),
    ])

    const withMoyenne = students.filter(s => s.moyenne !== null)
    const moyenneGenerale =
      withMoyenne.length > 0
        ? (withMoyenne.reduce((a, s) => a + s.moyenne, 0) / withMoyenne.length).toFixed(1)
        : null

    const statusBreakdown = {
      entreprise: students.filter(s => s.statut === 'ENTREPRISE').length,
      ecole: students.filter(s => s.statut === 'ECOLE').length,
      absent: students.filter(s => s.statut === 'ABSENT').length,
    }

    return res.status(200).json({
      studentCount,
      companyCount,
      absenceCount,
      moyenneGenerale,
      statusBreakdown,
    })
  } else {
    // ── Company dashboard ────────────────────────────────────
    const companyId = req.user.companyId

    const [students, absences, unreadNotifs, pendingDocs] = await Promise.all([
      prisma.student.findMany({
        where: { companyId },
        select: { statut: true, moyenne: true },
      }),
      prisma.absence.count({
        where: { companyId, statut: 'NON_JUSTIFIEE' },
      }),
      prisma.notification.count({
        where: {
          unread: true,
          OR: [{ companyId }, { companyId: null }],
        },
      }),
      prisma.document.count({
        where: { companyId, statut: 'A_SIGNER' },
      }),
    ])

    return res.status(200).json({
      studentCount: students.length,
      absenceCount: absences,
      unreadNotifs,
      pendingDocs,
      statusBreakdown: {
        entreprise: students.filter(s => s.statut === 'ENTREPRISE').length,
        ecole: students.filter(s => s.statut === 'ECOLE').length,
        absent: students.filter(s => s.statut === 'ABSENT').length,
      },
    })
  }
}

export default withAuth(handler)
