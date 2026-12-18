import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { frontendURL } from './previewUrl'

/*
 * The website caches published content. After anything public changes, tell it to refresh.
 * Calls are bundled (one request per burst of saves) and never block or fail the save.
 */
let timer: NodeJS.Timeout | null = null

function refreshWebsite() {
  if (timer) return
  timer = setTimeout(async () => {
    timer = null
    try {
      await fetch(`${frontendURL}/next/revalidate`, {
        method: 'POST',
        headers: { 'x-frontend-secret': process.env.FRONTEND_SECRET || '' },
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      // The website may not be running (e.g. during setup). Its cache expires on its own within 10 minutes.
    }
  }, 400)
}

const isDraftSave = (doc: unknown) => (doc as { _status?: string } | undefined)?._status === 'draft'

export const afterChangeRefresh: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  // Autosaved drafts aren't public, unless the page was just unpublished.
  if (!isDraftSave(doc) || !isDraftSave(previousDoc)) refreshWebsite()
  return doc
}
export const afterDeleteRefresh: CollectionAfterDeleteHook = ({ doc }) => {
  refreshWebsite()
  return doc
}
export const globalAfterChangeRefresh: GlobalAfterChangeHook = ({ doc }) => {
  refreshWebsite()
  return doc
}
