'use client'

import { Copy, Printer } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

// A1: printable participant card. The link holds the password, so it is shown once and never stored.
export function LoginCard({ name, url }: { name: string; url: string }) {
  const [src, setSrc] = useState<string>()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    QRCode.toDataURL(url, { width: 480, margin: 2, errorCorrectionLevel: 'M' }).then(setSrc)
  }, [url])

  return (
    <section className="card login-card" aria-label={`Login card for ${name}`}>
      <p className="brand" style={{ justifyContent: 'center' }}>
        QALBI
      </p>
      <p className="card-name">{name}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise */}
      {src && <img src={src} alt={`QR code for ${name}`} width={240} height={240} />}
      <p className="small">Imbas dengan kamera telefon · Scan with the phone camera</p>
      <div className="row no-print" style={{ justifyContent: 'center' }}>
        <button type="button" onClick={() => window.print()}>
          <Printer size={20} aria-hidden /> Print card
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}
          title="For testing: paste into a private window to log in as this participant"
        >
          <Copy size={20} aria-hidden /> {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <p className="muted small no-print">Shown once. Reprint to get a new card; the old one then stops working.</p>
    </section>
  )
}
