import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/src/lib/auth'
import { db } from '@/src/lib/db'
import {
  BFDW_GALLERY_UNLOCK_COOKIE,
  createBfdwUnlockToken,
  isCorrectBfdwPassword,
} from '@/src/lib/bfdwGallery'

type Data = { success: true } | { error: string }

// Simple in-memory limiter for failed attempts. Per server process only:
// does not survive restarts and is not shared between multiple instances.
const MAX_FAILED_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000
const failedAttempts = new Map<string, { count: number; resetAt: number }>()

function getClientIp(req: NextApiRequest) {
  const forwarded = req.headers['x-forwarded-for']
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return first?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown'
}

function getActiveEntry(ip: string, now: number) {
  const entry = failedAttempts.get(ip)
  if (entry && entry.resetAt <= now) {
    failedAttempts.delete(ip)
    return undefined
  }
  return entry
}

function recordFailure(ip: string, now: number) {
  // Drop expired entries so the map cannot grow without bound.
  failedAttempts.forEach((entry, key) => {
    if (entry.resetAt <= now) {
      failedAttempts.delete(key)
    }
  })
  const entry = getActiveEntry(ip, now)
  if (entry) {
    entry.count += 1
  } else {
    failedAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!process.env.BFDW_GALLERY_PASSWORD || !process.env.NEXTAUTH_SECRET) {
    return res.status(500).json({ error: 'Gallery password is not configured' })
  }

  const ip = getClientIp(req)
  const now = Date.now()
  const entry = getActiveEntry(ip, now)
  if (entry && entry.count >= MAX_FAILED_ATTEMPTS) {
    res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000))
    return res.status(429).json({ error: 'Too many attempts' })
  }

  const { password } = req.body ?? {}
  if (typeof password !== 'string') {
    return res.status(400).json({ error: 'Invalid request' })
  }

  if (!isCorrectBfdwPassword(password)) {
    recordFailure(ip, now)
    return res.status(401).json({ error: 'Wrong password' })
  }

  failedAttempts.delete(ip)

  const token = createBfdwUnlockToken()
  if (!token) {
    return res.status(500).json({ error: 'Gallery password is not configured' })
  }

  const cookieAttributes = [
    `${BFDW_GALLERY_UNLOCK_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 365}`,
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  ]
  res.setHeader('Set-Cookie', cookieAttributes.join('; '))

  const session = await getServerSession(req, res, authOptions)
  if (session?.user?.id) {
    await db.user.update({
      where: { id: session.user.id },
      data: { bfdwGalleryUnlocked: true },
    })
  }

  return res.status(200).json({ success: true })
}
