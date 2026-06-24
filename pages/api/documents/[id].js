// pages/api/documents/[id].js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  const { id } = req.query

  // ─── PATCH — mettre à jour le statut ─────────────────────────
  if (req.method === 'PATCH') {
    const { statut, fileUrl, fileKey, nom } = req.body

    // L'entreprise peut seulement retourner un doc signé
    if (req.user.role !== 'ADMIN') {
      const doc = await prisma.document.findUnique({
        where: { id },
        select: { companyId: true },
      })
      if (doc?.companyId !== req.user.companyId) {
        return res.status(403).json({ error: 'Accès refusé' })
      }
    }

    const doc = await prisma.document.update({
      where: { id },
      data: { statut, fileUrl, fileKey, nom },
    })
    return res.status(200).json({ document: doc })
  }

  // ─── DELETE ───────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })
    await prisma.document.delete({ where: { id } })
    return res.status(204).end()
  }

  return res.status(405).end()
}

export default withAuth(handler)
