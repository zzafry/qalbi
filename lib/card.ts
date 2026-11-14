// QR card login (SPEC "How QR login works"). The secret sits after '#', so it never reaches the server.
const CODE_CHARS = 'abcdefghijkmnpqrstuvwxyz23456789' // 32 usable chars, so `byte & 31` has no bias
const PASSWORD_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_' // 64

function random(length: number, chars: string, mask: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) => chars[b & mask]).join('')
}

export const newLoginCode = () => random(8, CODE_CHARS, 31)
export const newPassword = () => random(24, PASSWORD_CHARS, 63)
export const cardEmail = (code: string) => `p${code}@qalbi.local`
export const cardUrl = (origin: string, code: string, password: string) => `${origin}/k#${code}.${password}`

export function parseCardHash(hash: string): { code: string; password: string } | null {
  const m = /^#?([a-z0-9]{8})\.([A-Za-z0-9_-]{24})$/.exec(hash)
  return m ? { code: m[1], password: m[2] } : null
}
