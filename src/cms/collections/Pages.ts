import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks'
import { slugField } from '../fields/slug'
import { previewPath } from '../../shared/previewUrl'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Content',
    description: 'Build pages from sections. Drag sections to reorder them, then press Publish.',
    livePreview: {
      url: ({ data }) => previewPath('pages', data?.slug as string),
    },
    preview: (data) => previewPath('pages', data?.slug as string),
  },
  access: {
    read: publishedOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  versions: {
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 30,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Sections',
          fields: [{ name: 'layout', type: 'blocks', blocks: pageBlocks }],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'meta',
              type: 'group',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  admin: { description: 'Shown in Google and the browser tab' },
                },
                { name: 'description', type: 'textarea' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
