// pages/api/absences/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const where =
      req.user.role === 'ADMIN'
        ? {}
        : { companyId: req.user.companyId }

    const absences = await prisma.absence.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        student: { select: { id: true, nom: true, formation: true } },
        company: { select: { id: true, name: true } },
      },
    })
    return res.status(200).json({ absences })
  }

  // ─── POST — signaler une absence ─────────────────────────────
  if (req.method === 'POST') {
    const { studentId, date, motif, commentaire } = req.body

    if (!studentId || !date) {
      return res.status(400).json({ error: 'Apprenant et date requis' })
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { companyId: true },
    })
    if (!student) return res.status(404).json({ error: 'Apprenant introuvable' })

    // Vérification accès entreprise
    if (req.user.role !== 'ADMIN' && student.companyId !== req.user.companyId) {
      return res.status(403).json({ error: 'Accès refusé' })
    }

    const absence = await prisma.absence.create({
      data: {
        studentId,
        companyId: student.companyId,
        date: new Date(date),
        motif: motif || 'NON_JUSTIFIEE',
        commentaire,
        statut: 'NON_JUSTIFIEE',
      },
      include: {
        student: { select: { id: true, nom: true } },
      },
    })

    // Mettre à jour le statut de l'apprenant → absent
    await prisma.student.update({
      where: { id: studentId },
      data: { statut: 'ABSENT' },
    })

    return res.status(201).json({ absence })
  }

  return res.status(405).end()
}

export default withAuth(handler)
