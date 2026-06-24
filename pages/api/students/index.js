// pages/api/students/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET — liste des apprenants ───────────────────────────────
  if (req.method === 'GET') {
    const where =
      req.user.role === 'ADMIN'
        ? {}
        : { companyId: req.user.companyId }

    const students = await prisma.student.findMany({
      where,
      orderBy: { nom: 'asc' },
      include: {
        company: { select: { id: true, name: true } },
        _count: { select: { absences: true } },
      },
    })
    return res.status(200).json({ students })
  }

  // ─── POST — créer un apprenant (admin uniquement) ────────────
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { nom, email, formation, statut, moyenne, tuteur, companyId, dossier } = req.body

    if (!nom || !email || !companyId) {
      return res.status(400).json({ error: 'Nom, email et entreprise requis' })
    }

    const student = await prisma.student.create({
      data: {
        nom,
        email,
        formation: formation || 'SAMA',
        statut: statut || 'ENTREPRISE',
        moyenne: moyenne ? parseFloat(moyenne) : null,
        tuteur,
        companyId,
        dossier: dossier || 'INCOMPLET',
      },
      include: { company: { select: { id: true, name: true } } },
    })
    return res.status(201).json({ student })
  }

  return res.status(405).end()
}

export default withAuth(handler)
