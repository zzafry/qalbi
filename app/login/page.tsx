import { Header } from '@/components/Header'
import { LoginForm } from './LoginForm'

export default function StaffLogin() {
  return (
    <>
      <Header />
      <main className="stack">
        <h1>Teacher / admin login</h1>
        <LoginForm />
      </main>
    </>
  )
}
