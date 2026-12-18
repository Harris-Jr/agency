/*
 * Security regression tests. They run against the apps while they are running:
 *
 *   npm run dev                      (in one terminal)
 *   TEST_ADMIN_EMAIL=you@example.com TEST_ADMIN_PASSWORD='...' npm run test:security
 *
 * Without the admin login, tests that need one are skipped. Never run this against the live site:
 * it creates and deletes a temporary user, uploads test files and locks that temporary account.
 */
import { test, describe, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), '..')
const readEnv = (file) => {
  const out = {}
  if (!existsSync(file)) return out
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
  }
  return out
}
const fenv = readEnv(path.join(root, 'frontend/.env'))
const SITE = process.env.TEST_SITE_URL || 'http://localhost:3000'
const CMS = process.env.TEST_CMS_URL || 'http://localhost:3001'
const SECRET = fenv.FRONTEND_SECRET // read locally, never printed
const ADMIN = { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD }
const hasAdmin = Boolean(ADMIN.email && ADMIN.password)

// Retry once on a network error: after the server refuses an oversized upload it closes the
// connection, and the next request on that reused connection fails.
const realFetch = globalThis.fetch
globalThis.fetch = async (...args) => {
  try {
    return await realFetch(...args)
  } catch (e) {
    if (e instanceof TypeError) return realFetch(...args)
    throw e
  }
}

const json = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
async function login(email, password) {
  const r = await fetch(`${CMS}/api/users/login`, json({ email, password }))
  const d = await r.json().catch(() => ({}))
  return { status: r.status, token: d.token }
}
const auth = (token, init = {}) => ({ ...init, headers: { ...(init.headers || {}), Authorization: `JWT ${token}` } })
const sign = (p, expires, secret = SECRET) => createHmac('sha256', secret).update(`${p}\n${expires}`).digest('hex')
const previewUrl = (p, expires, sig) =>
  `${SITE}/next/preview?${new URLSearchParams({ path: p, expires: String(expires), sig })}`
const now = () => Math.floor(Date.now() / 1000)

let adminToken
before(async () => {
  if (hasAdmin) {
    const r = await login(ADMIN.email, ADMIN.password)
    assert.equal(r.status, 200, 'TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD did not log in')
    adminToken = r.token
  }
})

describe('Security headers', () => {
  test('website sends CSP with a fresh nonce and hardening headers', async () => {
    const a = await fetch(`${SITE}/`)
    const b = await fetch(`${SITE}/`)
    const csp = a.headers.get('content-security-policy') || ''
    assert.match(csp, /script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/)
    assert.match(csp, /object-src 'none'/)
    assert.match(csp, /frame-ancestors 'self' /)
    assert.notEqual(csp, b.headers.get('content-security-policy'), 'nonce must change on every request')
    assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/)
    assert.equal(a.headers.get('x-content-type-options'), 'nosniff')
    assert.ok(a.headers.get('referrer-policy'))
    assert.equal(a.headers.get('x-powered-by'), null)
    const html = await a.text()
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map((m) => m[1])
    assert.ok(inline.every((attrs) => /nonce=|type="application\/ld\+json"/.test(attrs)), 'every inline script carries the nonce')
  })

  test('admin/API sends CSP, framing protection and noindex', async () => {
    const r = await fetch(`${CMS}/admin/login`)
    assert.match(r.headers.get('content-security-policy') || '', /frame-ancestors 'self'/)
    assert.equal(r.headers.get('x-frame-options'), 'SAMEORIGIN')
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
    assert.match(r.headers.get('x-robots-tag') || '', /noindex/)
    assert.equal(r.headers.get('x-powered-by'), null)
  })

  test('backend robots.txt keeps crawlers out of the admin', async () => {
    const t = await (await fetch(`${CMS}/robots.txt`)).text()
    assert.match(t, /Disallow: \/\s/)
  })
})

describe('API access control', () => {
  test('GraphQL is switched off', async () => {
    const r = await fetch(`${CMS}/api/graphql`, json({ query: '{ __typename }' }))
    assert.equal(r.status, 404)
  })

  test('visitors cannot read enquiries or users', async () => {
    assert.equal((await fetch(`${CMS}/api/inquiries`)).status, 403)
    assert.equal((await fetch(`${CMS}/api/users`)).status, 403)
  })

  test('visitors cannot post enquiries straight to the API, with or without a wrong secret', async () => {
    const body = { name: 'x', email: 'a@b.co', message: 'hi' }
    assert.equal((await fetch(`${CMS}/api/inquiries`, json(body))).status, 403)
    const wrong = json(body)
    wrong.headers['x-frontend-secret'] = 'x'.repeat(64)
    assert.equal((await fetch(`${CMS}/api/inquiries`, wrong)).status, 403)
  })

  test('visitors cannot change settings, pages or create users', async () => {
    const patch = (url, method = 'PATCH') => fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: '{"siteName":"hacked"}' })
    assert.equal((await patch(`${CMS}/api/globals/settings`, 'POST')).status, 403)
    assert.equal((await fetch(`${CMS}/api/users`, json({ email: 'e@e.co', password: 'x'.repeat(20), role: 'admin' }))).status, 403)
    const pages = await (await fetch(`${CMS}/api/pages?limit=1&depth=0`)).json()
    assert.equal((await patch(`${CMS}/api/pages/${pages.docs[0].id}`)).status, 403)
  })

  test('first-register is closed once an admin exists', async () => {
    const r = await fetch(`${CMS}/api/users/first-register`, json({ email: 'late@e.co', password: 'x'.repeat(20), 'confirm-password': 'x'.repeat(20) }))
    assert.ok(r.status >= 400, `expected refusal, got ${r.status}`)
  })

  test('API errors do not leak stack traces', async () => {
    const t = await (await fetch(`${CMS}/api/pages/not-a-real-id`)).text()
    assert.doesNotMatch(t, /at .*\.(js|ts):\d+|node_modules/)
  })
})

describe('Draft preview', () => {
  test('the old raw-secret link format no longer works', async () => {
    const r = await fetch(`${SITE}/next/preview?path=/about&secret=${encodeURIComponent(SECRET || 'x')}`, { redirect: 'manual' })
    assert.equal(r.status, 403)
  })

  test('valid signed link turns on preview', { skip: !SECRET && 'frontend/.env missing' }, async () => {
    const exp = now() + 600
    const r = await fetch(previewUrl('/about', exp, sign('/about', exp)), { redirect: 'manual' })
    assert.equal(r.status, 307)
    assert.equal(r.headers.get('location'), '/about')
    assert.match(r.headers.get('set-cookie') || '', /__prerender_bypass=.*HttpOnly/i)
  })

  test('tampered, expired, wrongly signed and far-future links are refused', { skip: !SECRET && 'frontend/.env missing' }, async () => {
    const exp = now() + 600
    const cases = [
      previewUrl('/services', exp, sign('/about', exp)), // signature for another page
      previewUrl('/about', now() - 5, sign('/about', now() - 5)), // expired
      previewUrl('/about', exp, sign('/about', exp, 'z'.repeat(64))), // wrong key
      previewUrl('/about', now() + 3 * 86400, sign('/about', now() + 3 * 86400)), // too far ahead
      previewUrl('/about', exp, 'zz'), // malformed
    ]
    for (const u of cases) assert.equal((await fetch(u, { redirect: 'manual' })).status, 403, u.replace(/sig=[^&]+/, 'sig=…'))
  })

  test('preview cannot be used as an open redirect', { skip: !SECRET && 'frontend/.env missing' }, async () => {
    const exp = now() + 600
    for (const p of ['//evil.example', '/\\evil.example', 'https://evil.example']) {
      const r = await fetch(previewUrl(p, exp, sign(p, exp)), { redirect: 'manual' })
      if (r.status === 307) assert.equal(r.headers.get('location'), '/')
    }
  })
})

describe('Logged-in protections', { skip: !hasAdmin && 'set TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD' }, () => {
  const editor = { email: `editor-${Date.now()}@test.local`, password: `Pw-${Math.random().toString(36).slice(2)}-${Date.now()}` }
  let editorId
  const uploaded = []

  before(async () => {
    const r = await fetch(`${CMS}/api/users`, auth(adminToken, json({ ...editor, name: 'Temp editor', role: 'editor' })))
    assert.equal(r.status, 201)
    editorId = (await r.json()).doc.id
  })
  after(async () => {
    for (const id of uploaded) await fetch(`${CMS}/api/media/${id}`, auth(adminToken, { method: 'DELETE' }))
    if (editorId) await fetch(`${CMS}/api/users/${editorId}`, auth(adminToken, { method: 'DELETE' }))
  })

  const upload = (token, name, type, bytes) => {
    const fd = new FormData()
    fd.append('file', new Blob([bytes], { type }), name)
    fd.append('_payload', JSON.stringify({ alt: 'security test' }))
    return fetch(`${CMS}/api/media`, auth(token, { method: 'POST', body: fd }))
  }

  test('editors cannot make themselves admin or create users', async () => {
    const { token } = await login(editor.email, editor.password)
    const r = await fetch(`${CMS}/api/users/${editorId}`, auth(token, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"role":"admin"}' }))
    const me = await (await fetch(`${CMS}/api/users/${editorId}`, auth(adminToken))).json()
    assert.equal(me.role, 'editor', `role changed (status ${r.status})`)
    assert.equal((await fetch(`${CMS}/api/users`, auth(token, json({ email: 'x@test.local', password: 'x'.repeat(20) })))).status, 403)
  })

  test('SVG and disguised HTML uploads are rejected; real images are stored as served-safe files', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    assert.ok((await upload(adminToken, 'x.svg', 'image/svg+xml', svg)).status >= 400, 'svg accepted')
    assert.ok((await upload(adminToken, 'x.png', 'image/png', '<html><script>alert(1)</script></html>')).status >= 400, 'html disguised as png accepted')

    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
    const r = await upload(adminToken, `pixel-${Date.now()}.png`, 'image/png', png)
    assert.equal(r.status, 201)
    const doc = (await r.json()).doc
    uploaded.push(doc.id)
    const f = await fetch(new URL(doc.url, CMS))
    assert.equal(f.status, 200)
    assert.match(f.headers.get('content-security-policy') || '', /sandbox/)
    assert.equal(f.headers.get('x-content-type-options'), 'nosniff')
  })

  test('uploads over 10 MB are rejected', async () => {
    const big = Buffer.alloc(11 * 1024 * 1024)
    big.set(Buffer.from('89504E470D0A1A0A', 'hex'))
    const r = await upload(adminToken, 'big.png', 'image/png', big)
    assert.ok(r.status >= 400, `got ${r.status}`)
  })

  test('website drops javascript: links typed into the CMS', async () => {
    const before = await (await fetch(`${CMS}/api/globals/settings?depth=0`, auth(adminToken))).json()
    const nav = [...(before.nav || []).map(({ label, href }) => ({ label, href })), { label: 'Bad', href: 'javascript:alert(1)' }]
    const set = (navValue) => fetch(`${CMS}/api/globals/settings`, auth(adminToken, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nav: navValue }) }))
    assert.equal((await set(nav)).status, 200)
    try {
      const html = await (await fetch(`${SITE}/`)).text()
      assert.doesNotMatch(html, /href="javascript:/i)
    } finally {
      await set((before.nav || []).map(({ label, href }) => ({ label, href })))
    }
  })

  test('contact form: at most 5 messages per visitor per 10 minutes', async () => {
    const count = async () => (await (await fetch(`${CMS}/api/inquiries?limit=0`, auth(adminToken))).json()).totalDocs
    const page = await (await fetch(`${SITE}/contact`)).text()
    const hidden = [...page.matchAll(/<input[^>]*name="(\$ACTION[^"]*)"(?:[^>]*value="([^"]*)")?/g)].map((m) => [m[1], (m[2] || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&')])
    assert.ok(hidden.length, 'contact form not found on /contact')
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}` // documentation range, unique per run
    const start = await count()
    for (let i = 0; i < 7; i++) {
      const fd = new FormData()
      for (const [k, v] of hidden) fd.append(k, v)
      fd.append('name', `Rate test ${i}`)
      fd.append('email', 'rate@test.local')
      fd.append('message', 'rate limit test')
      await fetch(`${SITE}/contact`, { method: 'POST', body: fd, headers: { Origin: SITE, 'x-forwarded-for': ip } })
    }
    const created = (await count()) - start
    // clean up the test messages
    const list = await (await fetch(`${CMS}/api/inquiries?where[email][equals]=rate@test.local&limit=50&depth=0`, auth(adminToken))).json()
    for (const d of list.docs) await fetch(`${CMS}/api/inquiries/${d.id}`, auth(adminToken, { method: 'DELETE' }))
    assert.equal(created, 5)
  })

  test('login locks after 5 wrong passwords (runs last: locks the temporary editor)', async () => {
    for (let i = 0; i < 5; i++) assert.equal((await login(editor.email, 'wrong-password')).status, 401)
    const r = await login(editor.email, editor.password)
    assert.notEqual(r.status, 200, 'correct password still worked while locked')
  })
})

describe('Secrets stay on the server', () => {
  const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(path.join(dir, f)).isDirectory() ? walk(path.join(dir, f)) : [path.join(dir, f)])) : [])
  const files = walk(path.join(root, 'frontend/.next/static'))

  test('browser bundles contain no secret values', { skip: (!files.length && 'build the frontend first (npm run build)') || (!SECRET && 'frontend/.env missing') }, () => {
    const benv = readEnv(path.join(root, 'backend/.env'))
    const secrets = [SECRET, benv.PAYLOAD_SECRET, benv.DATABASE_URI].filter((s) => s && s.length >= 16)
    for (const f of files) {
      const t = readFileSync(f, 'utf8')
      for (const s of secrets) assert.ok(!t.includes(s), `secret found in ${path.relative(root, f)}`)
    }
  })

  test('.env files are git-ignored', () => {
    const gi = readFileSync(path.join(root, '.gitignore'), 'utf8')
    assert.match(gi, /^\.env$/m)
  })
})
