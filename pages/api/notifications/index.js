// pages/api/notifications/index.js
import prisma from '../../../lib/prisma'
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  // ─── GET — notifications de l'utilisateur courant ────────────
  if (req.method === 'GET') {
    const where =
      req.user.role === 'ADMIN'
        ? {} // l'admin voit tout
        : {
            OR: [
              { companyId: req.user.companyId }, // notifs ciblées
              { companyId: null },                // notifs globales
            ],
          }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return res.status(200).json({ notifications })
  }

  // ─── POST — créer une notification (admin uniquement) ────────
  if (req.method === 'POST') {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' })

    const { titre, corps, companyId } = req.body
    if (!titre || !corps) return res.status(400).json({ error: 'Titre et corps requis' })

    const notif = await prisma.notification.create({
      data: { titre, corps, companyId: companyId || null },
    })
    return res.status(201).json({ notification: notif })
  }

  return res.status(405).end()
}

export default withAuth(handler)
