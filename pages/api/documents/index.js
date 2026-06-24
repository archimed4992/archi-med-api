// pages/api/documents/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { studentId, companyId } = req.query

    const where = {
      ...(studentId ? { studentId } : {}),
      ...(companyId ? { companyId } : {}),
      ...(req.user.role !== 'ADMIN' ? { companyId: req.user.companyId } : {}),
    }

    const documents = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        student: { select: { id: true, nom: true } },
        company: { select: { id: true, name: true } },
      },
    })
    return res.status(200).json({ documents })
  }

  // ─── POST — référencer un document ───────────────────────────
  // Note : l'upload du fichier est géré séparément via /api/documents/upload
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { nom, type, statut, fileUrl, fileKey, companyId, studentId } = req.body

    if (!nom || !type || !companyId) {
      return res.status(400).json({ error: 'Nom, type et entreprise requis' })
    }

    const doc = await prisma.document.create({
      data: { nom, type, statut: statut || 'ENVOYE', fileUrl, fileKey, companyId, studentId },
      include: {
        student: { select: { id: true, nom: true } },
        company: { select: { id: true, name: true } },
      },
    })
    return res.status(201).json({ document: doc })
  }

  return res.status(405).end()
}

export default withAuth(handler)
