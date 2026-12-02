import { mergeAttributes, Node } from '@tiptap/core'
import { parseRef, refLabel } from '@/lib/quran'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    ayah: { insertAyah: (ref: string) => ReturnType }
  }
}

// An inline "▶ Quraisy 106:4" play button inside topic notes. Stored as <button type="button" data-ayah="106:4">.
// lib/notes.ts allows exactly this (and checks the reference); components/AyahArea.tsx plays it for learners.
export const Ayah = Node.create({
  name: 'ayah',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      ref: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-ayah'),
        renderHTML: (attrs) => ({ 'data-ayah': attrs.ref }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'button[data-ayah]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const ref = parseRef(String(node.attrs.ref ?? ''))
    return [
      'button',
      mergeAttributes({ type: 'button' }, HTMLAttributes),
      ref ? `▶ ${refLabel(ref.surah, ref.ayah)}` : '▶',
    ]
  },

  addCommands() {
    return {
      insertAyah:
        (ref) =>
        ({ commands }) =>
          parseRef(ref)
            ? commands.insertContent([
                { type: this.name, attrs: { ref } },
                { type: 'text', text: ' ' },
              ])
            : false,
    }
  },
})
