import { createHash, createHmac, timingSafeEqual } from 'crypto'

export const BFDW_GALLERY_UNLOCK_COOKIE = 'bfdw_gallery_unlocked'

const TOKEN_VERSION = 'v1'

function sha256(value: string): Uint8Array {
  return new Uint8Array(createHash('sha256').update(value).digest())
}

// HMAC keyed with the server secret. The password hash is part of the message,
// so rotating BFDW_GALLERY_PASSWORD invalidates all previously issued cookies.
function computeSignature(): Uint8Array | null {
  const secret = process.env.NEXTAUTH_SECRET
  const password = process.env.BFDW_GALLERY_PASSWORD
  if (!secret || !password) {
    return null
  }
  const digest = createHmac('sha256', secret)
    .update(`bfdw-gallery-unlock:${TOKEN_VERSION}:`)
    .update(sha256(password))
    .digest()
  return new Uint8Array(digest)
}

export function createBfdwUnlockToken(): string | null {
  const signature = computeSignature()
  return signature
    ? `${TOKEN_VERSION}.${Buffer.from(signature).toString('base64url')}`
    : null
}

export function verifyBfdwUnlockToken(token: string | undefined): boolean {
  if (!token) {
    return false
  }
  const [version, encoded] = token.split('.')
  if (version !== TOKEN_VERSION || !encoded) {
    return false
  }
  const expected = computeSignature()
  if (!expected) {
    return false
  }
  const actual = new Uint8Array(Buffer.from(encoded, 'base64url'))
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

// Constant-time password comparison. Hashing first equalises lengths so the
// comparison does not leak the expected password's length.
export function isCorrectBfdwPassword(candidate: string): boolean {
  const expected = process.env.BFDW_GALLERY_PASSWORD
  if (!expected) {
    return false
  }
  return timingSafeEqual(sha256(candidate), sha256(expected))
}
