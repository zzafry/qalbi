'use client'

import Highlight from '@tiptap/extension-highlight'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Highlighter, Italic, List, ListOrdered, Play, Quote, Redo2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { AyahPicker } from '@/components/content/ayah-picker'
import { plainToHtml } from '@/lib/notes-format'
import { Ayah } from '@/lib/tiptap-ayah'
import { Figure } from '@/lib/tiptap-figure'

type Props = { name: string; label: string; defaultValue: string; lang?: string; startSurah?: number }

// Blog-style editor for topic notes: type or paste (from Notion, Word, Google Docs), then format with the toolbar.
// The HTML goes into a hidden input, so it submits with the surrounding server-action form.
export function RichTextEditor({ name, label, defaultValue, lang, startSurah = 1 }: Props) {
  const [html, setHtml] = useState(() => plainToHtml(defaultValue))
  const [picking, setPicking] = useState(false)
  const [ref, setRef] = useState({ surah: startSurah, ayah: 1 })
  const editor = useEditor({
    immediatelyRender: false, // avoids a server/client mismatch in Next.js
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, link: false }),
      Highlight,
      Ayah,
      Figure,
    ],
    content: html,
    editorProps: { attributes: { class: 'rich editor-surface', 'aria-label': label, ...(lang ? { lang } : {}) } },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? '' : editor.getHTML()),
  })

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            title: editor.isActive('heading', { level: 2 }),
            subtitle: editor.isActive('heading', { level: 3 }),
            bold: editor.isActive('bold'),
            italic: editor.isActive('italic'),
            highlight: editor.isActive('highlight'),
            bullets: editor.isActive('bulletList'),
            numbers: editor.isActive('orderedList'),
            quote: editor.isActive('blockquote'),
            undo: editor.can().undo(),
            redo: editor.can().redo(),
          }
        : null,
  })

  const tools =
    editor && state
      ? [
          {
            label: 'Title',
            text: 'Title',
            on: state.title,
            run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          },
          {
            label: 'Subtitle',
            text: 'Subtitle',
            on: state.subtitle,
            run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          },
          {
            label: 'Bold',
            icon: <Bold size={18} />,
            on: state.bold,
            run: () => editor.chain().focus().toggleBold().run(),
          },
          {
            label: 'Italic',
            icon: <Italic size={18} />,
            on: state.italic,
            run: () => editor.chain().focus().toggleItalic().run(),
          },
          {
            label: 'Highlight',
            icon: <Highlighter size={18} />,
            on: state.highlight,
            run: () => editor.chain().focus().toggleHighlight().run(),
          },
          {
            label: 'Bullet list',
            icon: <List size={18} />,
            on: state.bullets,
            run: () => editor.chain().focus().toggleBulletList().run(),
          },
          {
            label: 'Numbered list',
            icon: <ListOrdered size={18} />,
            on: state.numbers,
            run: () => editor.chain().focus().toggleOrderedList().run(),
          },
          {
            label: 'Quote',
            icon: <Quote size={18} />,
            on: state.quote,
            run: () => editor.chain().focus().toggleBlockquote().run(),
          },
        ]
      : []

  return (
    <div className="editor">
      <span className="editor-label">{label}</span>
      <div className="editor-toolbar" role="toolbar" aria-label={`${label} formatting`}>
        {tools.map((tool) => (
          <button
            key={tool.label}
            type="button"
            className="tool"
            aria-pressed={tool.on}
            aria-label={tool.icon ? tool.label : undefined}
            title={tool.label}
            onMouseDown={(e) => e.preventDefault()} // keep the text selection
            onClick={tool.run}
          >
            {tool.icon ?? tool.text}
          </button>
        ))}
        {editor && (
          <button
            type="button"
            className="tool"
            aria-pressed={picking}
            aria-expanded={picking}
            title="Add an ayah play button"
            onClick={() => setPicking(!picking)}
          >
            <Play size={16} aria-hidden /> Ayah
          </button>
        )}
        {editor && state && (
          <span className="tool-group">
            <button
              type="button"
              className="tool"
              aria-label="Undo"
              title="Undo"
              disabled={!state.undo}
              onClick={() => editor.chain().focus().undo().run()}
            >
              <Undo2 size={18} />
            </button>
            <button
              type="button"
              className="tool"
              aria-label="Redo"
              title="Redo"
              disabled={!state.redo}
              onClick={() => editor.chain().focus().redo().run()}
            >
              <Redo2 size={18} />
            </button>
          </span>
        )}
      </div>
      {editor && picking && (
        <div className="editor-panel">
          <p className="small muted">
            Put the cursor after your Arabic example, choose the ayah, then press Insert. Learners tap it to hear
            Alafasy recite it.
          </p>
          <AyahPicker
            surah={ref.surah}
            ayah={ref.ayah}
            onChange={(surah, ayah) => setRef({ surah, ayah: ayah ?? 1 })}
          />
          <div className="row">
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().insertAyah(`${ref.surah}:${ref.ayah}`).run()
                setPicking(false)
              }}
            >
              <Play size={20} aria-hidden /> Insert play button
            </button>
            <button type="button" className="secondary" onClick={() => setPicking(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {editor ? <EditorContent editor={editor} /> : <div className="rich editor-surface" aria-hidden />}
      <input type="hidden" name={name} value={html} />
    </div>
  )
}
