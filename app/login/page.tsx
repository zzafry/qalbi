import { AppBar } from '@/components/AppBar'
import { LoginForm } from './LoginForm'

export default function StaffLogin() {
  return (
    <>
      <AppBar />
      <main className="page">
        <div className="stack-sm">
          <h1>Teacher / admin login</h1>
          <p className="muted">Participants log in by scanning their QR card instead.</p>
        </div>
        <div className="card">
          <LoginForm />
        </div>
      </main>
    </>
  )
}
