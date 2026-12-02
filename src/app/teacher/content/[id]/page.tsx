import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ApprovalBadge } from '@/components/content/approval-badge'
import { AudioAdder } from '@/components/content/audio-adder'
import { RichTextEditor } from '@/components/content/rich-text-editor'
import { AudioPlayer } from '@/components/public/audio-player'
import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { canApprove } from '@/lib/content'
import { getStrings } from '@/lib/i18n'
import { notesAreEmpty } from '@/lib/notes'
import { firstSurahIn } from '@/lib/quran'
import { hasRole } from '@/lib/roles'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { getTopicForEditing } from '@/server/data/content'
import { approveTopicAudio, approveTopicContent, removeTopicAudio, saveTopic } from '../../actions'

export default async function TopicEditPage({ params }: PageProps<'/teacher/content/[id]'>) {
  const id = idSchema.safeParse((await params).id)
  if (!id.success) notFound()
  const [user, topic] = await Promise.all([requireTeacher(), getTopicForEditing(id.data)])
  if (!topic) notFound()
  const { t, lang } = await getStrings()
  const isAdmin = hasRole(user.role, 'admin')
  const status = topic.approvedAt ? 'approved' : notesAreEmpty(topic.notesMs) ? 'empty' : 'pending'
  const startSurah = firstSurahIn(topic.surahRange) ?? 1
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={isAdmin} />
      <Link className="back" href="/teacher/content">
        ← {t.content}
      </Link>
      <h1>{lang === 'en' ? topic.titleEn : topic.titleMs}</h1>

      <section className="card stack-sm">
        <ApprovalBadge status={status} t={t} />
        {topic.lastEditedBy && (
          <span className="muted small">
            {t.lastEditedBy}: {topic.lastEditedBy.name}
          </span>
        )}
        {topic.approvedBy && (
          <span className="muted small">
            {t.approvedBy}: {topic.approvedBy.name}
          </span>
        )}
        {status === 'pending' &&
          (canApprove(topic, user.id) ? (
            <ActionForm action={approveTopicContent}>
              <input type="hidden" name="id" value={topic.id} />
              <SubmitButton pendingLabel={t.approving}>{t.approve}</SubmitButton>
            </ActionForm>
          ) : (
            <p className="hint">{t.ownEdit}</p>
          ))}
      </section>

      <ActionForm action={saveTopic} className="card stack-sm">
        <input type="hidden" name="id" value={topic.id} />
        <p className="hint">{t.editHint}</p>
        <label>
          {t.titleMs}
          <input name="titleMs" defaultValue={topic.titleMs} maxLength={150} required />
        </label>
        <label>
          {t.titleEn}
          <input name="titleEn" defaultValue={topic.titleEn} maxLength={150} required />
        </label>
        <label>
          {t.surahRange}
          <input name="surahRange" defaultValue={topic.surahRange} maxLength={150} />
        </label>
        <RichTextEditor
          name="notesMs"
          label={t.notesMs}
          defaultValue={topic.notesMs}
          lang="ms"
          startSurah={startSurah}
        />
        <RichTextEditor
          name="notesEn"
          label={t.notesEn}
          defaultValue={topic.notesEn}
          lang="en"
          startSurah={startSurah}
        />
        <SubmitButton pendingLabel={t.saving}>{t.save}</SubmitButton>
      </ActionForm>

      <section className="card stack">
        <h2>{t.modelAudio}</h2>
        {topic.audio.map((audio) => (
          <div key={audio.id} className="stack-sm">
            <AudioPlayer src={audio.url} label={audio.title} t={t} />
            <span className="row">
              <ApprovalBadge status={audio.approvedAt ? 'approved' : 'pending'} t={t} />
              {audio.lastEditedBy && (
                <span className="muted small">
                  {t.lastEditedBy}: {audio.lastEditedBy.name}
                </span>
              )}
            </span>
            <div className="row">
              {canApprove(audio, user.id) && (
                <ActionForm action={approveTopicAudio}>
                  <input type="hidden" name="id" value={audio.id} />
                  <SubmitButton className="pill" pendingLabel={t.approving}>
                    {t.approve}
                  </SubmitButton>
                </ActionForm>
              )}
              <ActionForm action={removeTopicAudio}>
                <input type="hidden" name="id" value={audio.id} />
                <ConfirmButton message={t.deleteAudioConfirm} confirmLabel={t.delete} cancelLabel={t.cancel}>
                  {t.delete}
                </ConfirmButton>
              </ActionForm>
            </div>
          </div>
        ))}
        <AudioAdder topicId={topic.id} startSurah={startSurah} t={t} />
      </section>
    </main>
  )
}
