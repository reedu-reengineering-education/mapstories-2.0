'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAxiosError } from 'axios'
import { Input } from '@/src/components/Elements/Input'
import { Button } from '@/src/components/Elements/Button'
import { useTranslation } from '@/src/app/i18n/client'
import { unlockBfdwGallery } from '@/src/lib/api/gallery/unlockBfdwGallery'

type Props = {
  lng: string
}

export function BfdwGalleryPasswordGate({ lng }: Props) {
  const { t } = useTranslation(lng, 'gallery')
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<
    { type: 'wrong' } | { type: 'rateLimited'; minutes: number } | null
  >(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      await unlockBfdwGallery(password)
      router.refresh()
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        const retryAfterSeconds = Number(err.response.headers['retry-after'])
        const minutes =
          Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
            ? Math.ceil(retryAfterSeconds / 60)
            : 15
        setError({ type: 'rateLimited', minutes })
      } else {
        setError({ type: 'wrong' })
      }
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-zinc-900 px-4">
      <form
        className="re-basic-box w-full max-w-sm bg-white p-6"
        onSubmit={handleSubmit}
      >
        <h3 className="pb-1">{t('gallery_password_title')}</h3>
        <p className="pb-4 text-sm">{t('gallery_password_description')}</p>
        <Input
          autoFocus
          onChange={e => setPassword(e.target.value)}
          placeholder={t('gallery_password_placeholder')}
          required
          type="password"
          value={password}
        />
        {error && (
          <p className="pb-2 text-sm text-red-600">
            {error.type === 'rateLimited'
              ? t('gallery_password_rate_limited', { count: error.minutes })
              : t('gallery_password_error')}
          </p>
        )}
        <Button disabled={isSubmitting} isLoading={isSubmitting} type="submit">
          {t('gallery_password_submit')}
        </Button>
      </form>
    </div>
  )
}
