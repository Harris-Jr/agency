import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { previewPath } from '../utilities/previewUrl'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Blog post', plural: 'Blog posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'publishedDate'],
    group: 'Content',
    livePreview: { url: ({ data }) => previewPath('posts', data?.slug as string) },
    preview: (data) => previewPath('posts', data?.slug as string),
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  versions: { drafts: { autosave: { interval: 800 } }, maxPerDoc: 30 },
  defaultSort: '-publishedDate',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'publishedDate',
      type: 'date',
      admin: { position: 'sidebar' },
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'category',
      type: 'select',
      admin: { position: 'sidebar' },
      options: ['News', 'Guides', 'Tax & compliance', 'AI & automation', 'Case notes'].map((o) => ({
        label: o,
        value: o.toLowerCase().replace(/[^a-z]+/g, '-'),
      })),
    },
    { name: 'excerpt', type: 'textarea' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText' },
  ],
}
