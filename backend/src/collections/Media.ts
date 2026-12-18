import type { CollectionConfig } from 'payload'
import { anyone, loggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: 'alt', type: 'text', required: true, label: 'Alt text (describe the image)' }],
  upload: {
    // Only raster images and PDFs. SVG is excluded on purpose: an SVG can carry JavaScript,
    // and uploads are served from the same address as the admin panel.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf'],
    // Resized copies are saved as WebP, which is much smaller than JPEG/PNG for the same quality.
    imageSizes: [
      { name: 'card', width: 800, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'wide', width: 1600, formatOptions: { format: 'webp', options: { quality: 80 } } },
    ],
  },
}
