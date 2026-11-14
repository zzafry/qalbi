'use client'

import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

// A1: printable participant card. The link holds the password, so it is shown once and never stored.
export function LoginCard({ name, url }: { name: string; url: string }) {
  const [src, setSrc] = useState<string>()

  useEffect(() => {
    QRCode.toDataURL(url, { width: 480, margin: 2, errorCorrectionLevel: 'M' }).then(setSrc)
  }, [url])

  return (
    <section className="login-card">
      <h2>QALBI</h2>
      <p className="card-name">{name}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise */}
      {src && <img src={src} alt={`QR code for ${name}`} width={240} height={240} />}
      <p>Imbas dengan kamera telefon · Scan with the phone camera</p>
      <button type="button" className="no-print" onClick={() => window.print()}>
        Print card
      </button>
    </section>
  )
}
