import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

// Both apps read the one .env file in the project root.
const dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(dirname, '../../.env') })
