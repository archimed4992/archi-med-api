// pages/api/students/[id].js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  const { id } = req.query

  // Vérifier l'accès entreprise
  async function checkAccess() {
    if (req.user.role === 'ADMIN') return true
    const student = await prisma.student.findUnique({ where: { id }, select: { companyId: true } })
    return student?.companyId === req.user.companyId
  }

  if (!(await checkAccess())) return res.status(403).json({ error: 'Accès refusé' })

  // ─── GET ──────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        company: { select: { id: true, name: true, contact: true } },
        absences: { orderBy: { date: 'desc' }, take: 20 },
        documents: { orderBy: { createdAt: 'desc' } },
        presences: { orderBy: { date: 'desc' }, take: 31 },
        plannings: { orderBy: { weekLabel: 'desc' }, take: 10 },
        bulletins: { orderBy: { createdAt: 'desc' } },
      },
    })
    if (!student) return res.status(404).json({ error: 'Apprenant introuvable' })
    return res.status(200).json({ student })
  }

  // ─── PATCH ────────────────────────────────────────────────────
  if (req.method === 'PATCH') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { nom, email, statut, moyenne, tuteur, dossier, companyId } = req.body
    const student = await prisma.student.update({
      where: { id },
      data: {
        nom,
        email,
        statut,
        moyenne: moyenne ? parseFloat(moyenne) : undefined,
        tuteur,
        dossier,
        companyId,
      },
      include: { company: { select: { id: true, name: true } } },
    })
    return res.status(200).json({ student })
  }

  // ─── DELETE ───────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })
    await prisma.student.delete({ where: { id } })
    return res.status(204).end()
  }

  return res.status(405).end()
}

export default withAuth(handler)
