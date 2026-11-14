import { getStrings } from '@/lib/i18n'

// Placeholder for screens in the flow that later tasks build (see tasks/todo.md).
export async function ComingSoon({ title, task }: { title: string; task: string }) {
  const { t } = await getStrings()
  return (
    <>
      <h1>{title}</h1>
      <p>{t.comingSoon}</p>
      <p className="muted">tasks/todo.md: {task}</p>
    </>
  )
}
