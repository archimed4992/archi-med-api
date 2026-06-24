// pages/api/absences/[id].js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  const { id } = req.query

  // ─── PATCH — justifier / modifier une absence ────────────────
  if (req.method === 'PATCH') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { statut, motif, commentaire } = req.body
    const absence = await prisma.absence.update({
      where: { id },
      data: { statut, motif, commentaire },
      include: { student: { select: { id: true, nom: true } } },
    })
    return res.status(200).json({ absence })
  }

  // ─── DELETE ───────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })
    await prisma.absence.delete({ where: { id } })
    return res.status(204).end()
  }

  return res.status(405).end()
}

export default withAuth(handler)
