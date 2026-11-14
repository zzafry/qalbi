import { Header } from '@/components/Header'
import { getStrings } from '@/lib/i18n'
import { CardLogin } from './CardLogin'

export default async function KeyLogin() {
  const { t } = await getStrings()
  return (
    <>
      <Header />
      <main className="stack center">
        <CardLogin checking={t.cardChecking} invalid={t.cardInvalid} />
      </main>
    </>
  )
}
