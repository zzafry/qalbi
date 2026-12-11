import { Node } from '@tiptap/core'

// A module diagram inside topic notes, stored as <figure data-figure="jauf"></figure>. Without this node the editor
// would drop the marker on the next save. It can be moved or deleted, not created (lib/figures.ts lists the images).
export const Figure = Node.create({
  name: 'figure',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      key: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-figure'),
        renderHTML: (attrs) => ({ 'data-figure': attrs.key }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'figure[data-figure]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', HTMLAttributes]
  },
})
