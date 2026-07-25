import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'

interface LazyEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
}

export default function LazyEditor({ content, onChange }: LazyEditorProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Underline,
    ],
    content,
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-orange max-w-none focus:outline-none min-h-[200px] p-4',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  }, [mounted])

  if (!editor) return null

  return (
    <div className="border border-[#222222] rounded-xl overflow-hidden bg-[#1a1a1a]">
      <div className="flex flex-wrap gap-1 p-2 border-b border-[#222222] bg-[#1a1a1a]">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] font-bold transition-colors">B</button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] italic transition-colors">I</button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] underline transition-colors">U</button>
        <span className="w-px bg-[#222222]" />
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] transition-colors">H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] transition-colors">H3</button>
        <span className="w-px bg-[#222222]" />
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] transition-colors">List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] transition-colors">Quote</button>
        <span className="w-px bg-[#222222]" />
        {['left', 'center', 'right'].map((align) => (
          <button
            key={align}
            type="button"
            onClick={() => editor.chain().focus().setTextAlign(align).run()}
            className="px-3 py-1.5 rounded-lg text-sm hover:bg-[#222222] text-[#a3a3a3] hover:text-[#fafafa] capitalize transition-colors"
          >
            {align}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
