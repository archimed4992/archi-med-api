// pages/api/notifications/[id]/read.js
import prisma from '../../../../lib/prisma'
import { withAuth } from '../../../../lib/auth'

async function handler(req, res) {
  if (req.method !== 'PATCH') return res.status(405).end()

  const { id } = req.query
  await prisma.notification.update({
    where: { id },
    data: { unread: false },
  })
  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
