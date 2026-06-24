// pages/api/bulletins/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { studentId } = req.query

    const where = {
      ...(studentId ? { studentId } : {}),
      ...(req.user.role !== 'ADMIN'
        ? { student: { companyId: req.user.companyId } }
        : {}),
    }

    const bulletins = await prisma.bulletin.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        student: { select: { id: true, nom: true, companyId: true } },
      },
    })
    return res.status(200).json({ bulletins })
  }

  // ─── POST — ajouter un bulletin (admin uniquement) ────────────
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { studentId, semestre, moyenne, mention, fileUrl } = req.body

    if (!studentId || !semestre || moyenne === undefined) {
      return res.status(400).json({ error: 'studentId, semestre et moyenne requis' })
    }

    const bulletin = await prisma.bulletin.create({
      data: {
        studentId,
        semestre,
        moyenne: parseFloat(moyenne),
        mention,
        fileUrl,
      },
      include: { student: { select: { id: true, nom: true } } },
    })

    // Mettre à jour la moyenne de l'apprenant
    await prisma.student.update({
      where: { id: studentId },
      data: { moyenne: parseFloat(moyenne) },
    })

    return res.status(201).json({ bulletin })
  }

  return res.status(405).end()
}

export default withAuth(handler)
