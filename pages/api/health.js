// pages/api/health.js
import prisma from '../../lib/prisma'

export default async function handler(req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`
    return res.status(200).json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() })
  } catch (e) {
    return res.status(500).json({ status: 'error', db: 'disconnected', message: e.message })
  }
}
