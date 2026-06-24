// pages/api/auth/me.js
import { withAuth } from '../../../lib/auth'

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  return res.status(200).json({ user: req.user })
}

export default withAuth(handler)
