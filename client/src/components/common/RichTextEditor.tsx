'use client';

import { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Color from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import { RichTextToolbar } from './RichTextToolbar';

function normalizeEditorHtml(html: string): string {
  if (!html || html === '<p></p>') {
    return '';
  }
  return html;
}

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled,
  className,
}: RichTextEditorProps) {
  const isExternalUpdate = useRef(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        italic: false,
        strike: false,
        code: false,
        codeBlock: false,
        blockquote: false,
        heading: false,
        horizontalRule: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content: value || '',
    editable: !disabled,
    onUpdate: ({ editor: ed }) => {
      if (!isExternalUpdate.current) {
        const html = normalizeEditorHtml(ed.getHTML());
        onChange(html);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[80px] px-3 py-2',
        ...(placeholder ? { 'data-placeholder': placeholder } : {}),
      },
    },
  });

  // 外部値（form.reset()等）が変わった場合にエディタ内容を同期
  useEffect(() => {
    if (!editor) return;
    const currentHtml = normalizeEditorHtml(editor.getHTML());
    const externalValue = value || '';
    if (currentHtml !== externalValue) {
      isExternalUpdate.current = true;
      editor.commands.setContent(externalValue);
      isExternalUpdate.current = false;
    }
  }, [value, editor]);

  // disabled状態の反映
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div
      className={`mt-1 border border-gray-200 rounded-md overflow-hidden bg-white ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${className || ''}`}
    >
      <RichTextToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
