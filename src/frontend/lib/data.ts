import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Page, Setting } from '@/cms/payload-types'

export type LayoutBlock = NonNullable<Page['layout']>[number]
export type BlockOf<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

export const getPayloadClient = () => getPayload({ config: configPromise })

export const isDraft = async () => (await draftMode()).isEnabled

export const getSettings = cache(async (): Promise<Setting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'settings', depth: 1 })
})

export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] ?? null
})

export const getPostBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] ?? null
})

export const getServices = cache(async () => {
  const payload = await getPayloadClient()
  return (await payload.find({ collection: 'services', sort: 'order', limit: 50 })).docs
})
