import { randomBytes } from 'node:crypto'

// The secret in a passport's QR link (/p/<token>): 32 random bytes, URL-safe, 43 characters.
export const newPassportToken = () => randomBytes(32).toString('base64url')

// Checked before any lookup, so odd input never reaches the database.
export const isPassportToken = (value: string) => /^[A-Za-z0-9_-]{43}$/.test(value)
