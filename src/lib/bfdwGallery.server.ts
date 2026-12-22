import { cookies } from 'next/headers'
import {
  BFDW_GALLERY_UNLOCK_COOKIE,
  verifyBfdwUnlockToken,
} from '@/src/lib/bfdwGallery'
import { db } from '@/src/lib/db'
import { getCurrentUser } from '@/src/lib/session'
import { getCurrentSite } from '@/src/lib/site.server'

// Server Components only (uses next/headers).
export async function isBfdwGalleryUnlocked(userId?: string) {
  if (verifyBfdwUnlockToken(cookies().get(BFDW_GALLERY_UNLOCK_COOKIE)?.value)) {
    return true
  }
  if (!userId) {
    return false
  }
  const dbUser = await db.user.findUnique({
    where: { id: userId },
    select: { bfdwGalleryUnlocked: true },
  })
  return dbUser?.bfdwGalleryUnlocked ?? false
}

// Must be checked in every page under the gallery, not only in the layout:
// soft navigations / RSC requests can render a page without its parent layout.
export async function isBfdwGalleryLocked() {
  if (getCurrentSite() !== 'BFDW') {
    return false
  }
  const user = await getCurrentUser()
  return !(await isBfdwGalleryUnlocked(user?.id))
}
