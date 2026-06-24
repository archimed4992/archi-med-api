// pages/api/companies/[id].js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  const { id } = req.query

  // Vérification d'accès : une entreprise ne peut consulter que la sienne
  if (req.user.role !== 'ADMIN' && req.user.companyId !== id) {
    return res.status(403).json({ error: 'Accès refusé' })
  }

  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        students: {
          orderBy: { nom: 'asc' },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { students: true, absences: true } },
      },
    })
    if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
    return res.status(200).json({ company })
  }

  // ─── PATCH ────────────────────────────────────────────────────
  if (req.method === 'PATCH') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { name, contact, email, tel, secteur, ville } = req.body
    const company = await prisma.company.update({
      where: { id },
      data: { name, contact, email, tel, secteur, ville },
    })
    return res.status(200).json({ company })
  }

  // ─── DELETE ───────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })
    await prisma.company.delete({ where: { id } })
    return res.status(204).end()
  }

  return res.status(405).end()
}

export default withAuth(handler)
