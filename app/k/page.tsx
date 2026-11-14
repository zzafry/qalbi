import { AppBar } from '@/components/AppBar'
import { getStrings } from '@/lib/i18n'
import { CardLogin } from './CardLogin'

export default async function KeyLogin() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page center">
        <CardLogin checking={t.cardChecking} invalid={t.cardInvalid} />
      </main>
    </>
  )
}
