import { randomBytes } from 'node:crypto'

// The secret in a passport's QR link (/p/<token>): 32 random bytes, URL-safe, 43 characters.
export const newPassportToken = () => randomBytes(32).toString('base64url')
