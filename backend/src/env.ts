import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

/*
 * The backend reads backend/.env (database, signing key, shared secret).
 * The website has its own frontend/.env and never sees the database password or the signing key.
 */
const dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(dirname, '../.env') })

const problems: string[] = []
const need = (name: string, minLength = 1) => {
  const v = process.env[name]
  if (!v) problems.push(`${name} is missing`)
  else if (v.length < minLength) problems.push(`${name} must be at least ${minLength} characters`)
}
need('DATABASE_URI')
// Signs every login. An empty or short value would let anyone forge an admin session.
need('PAYLOAD_SECRET', 32)
// Lets the website send contact messages and open draft previews.
need('FRONTEND_SECRET', 32)

if (problems.length) {
  throw new Error(
    `backend/.env is not set up correctly:\n  - ${problems.join('\n  - ')}\n` +
      'Copy backend/.env.example to backend/.env and fill it in (generate secrets with: openssl rand -hex 32).',
  )
}
