import type { Media } from '@agency/shared/types'
import { mediaURL } from '@/lib/data'

/**
 * An uploaded image with everything browsers and search engines want:
 * - srcset with the resized WebP copies (800px "card", 1600px "wide") so phones download less
 * - width/height so the layout doesn't jump while it loads (CLS)
 * - lazy loading below the fold, or high priority for the main image of a page (LCP)
 * - the alt text written in the media library
 */
export function CmsImage({
  media,
  sizes = '(max-width: 760px) 100vw, 50vw',
  priority = false,
  className,
}: {
  media: Media | number | null | undefined
  sizes?: string
  priority?: boolean
  className?: string
}) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const variants = [media.sizes?.card, media.sizes?.wide]
    .filter((v): v is NonNullable<typeof v> => Boolean(v?.url && v.width))
    .map((v) => `${mediaURL(v.url)} ${v.width}w`)
  if (media.width) variants.push(`${mediaURL(media.url)} ${media.width}w`)
  const src = mediaURL(media.sizes?.wide?.url || media.url) ?? ''
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={src}
      srcSet={variants.length > 1 ? variants.join(', ') : undefined}
      sizes={variants.length > 1 ? sizes : undefined}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      alt={media.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
    />
  )
}
