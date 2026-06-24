// pages/api/companies/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET — liste des entreprises (admin uniquement) ─────────
  if (req.method === 'GET') {
    if (req.user.role !== 'ADMIN') {
      // Une entreprise ne voit que ses propres infos
      const company = await prisma.company.findUnique({
        where: { id: req.user.companyId },
        include: { _count: { select: { students: true } } },
      })
      return res.status(200).json({ companies: company ? [company] : [] })
    }

    const companies = await prisma.company.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { students: true } },
      },
    })
    return res.status(200).json({ companies })
  }

  // ─── POST — créer une entreprise (admin uniquement) ──────────
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { name, contact, email, tel, secteur, ville } = req.body

    if (!name || !email) {
      return res.status(400).json({ error: 'Nom et email requis' })
    }

    // Vérifier unicité email
    const existing = await prisma.company.findUnique({ where: { email } })
    if (existing) return res.status(409).json({ error: 'Email déjà utilisé' })

    const company = await prisma.company.create({
      data: { name, contact: contact || '', email, tel, secteur, ville },
    })
    return res.status(201).json({ company })
  }

  return res.status(405).end()
}

export default withAuth(handler)
