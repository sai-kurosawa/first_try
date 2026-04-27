'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Editor } from '@tiptap/react';
import { Bold, Palette, Highlighter } from 'lucide-react';

const TEXT_COLORS = [
  { label: '黒', value: '#000000' },
  { label: '赤', value: '#dc2626' },
  { label: '青', value: '#2563eb' },
  { label: '緑', value: '#16a34a' },
  { label: 'オレンジ', value: '#ea580c' },
  { label: '紫', value: '#9333ea' },
] as const;

const HIGHLIGHT_COLORS = [
  { label: '黄', value: '#fef08a' },
  { label: 'ピンク', value: '#fbcfe8' },
  { label: '水色', value: '#bae6fd' },
  { label: '緑', value: '#bbf7d0' },
  { label: 'オレンジ', value: '#fed7aa' },
] as const;

interface RichTextToolbarProps {
  editor: Editor;
}

export function RichTextToolbar({ editor }: RichTextToolbarProps) {
  return (
    <div className="flex items-center gap-1 border-b border-gray-200 px-2 py-1.5 bg-gray-50 rounded-t-md">
      <ToolbarButton
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="太字"
      >
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ColorDropdown
        icon={<Palette className="h-4 w-4" />}
        colors={TEXT_COLORS}
        activeColor={editor.getAttributes('textStyle').color as string | undefined}
        onSelect={(color) => {
          if (editor.getAttributes('textStyle').color === color) {
            editor.chain().focus().unsetColor().run();
          } else {
            editor.chain().focus().setColor(color).run();
          }
        }}
        title="文字色"
      />
      <ColorDropdown
        icon={<Highlighter className="h-4 w-4" />}
        colors={HIGHLIGHT_COLORS}
        activeColor={editor.getAttributes('highlight').color as string | undefined}
        onSelect={(color) => {
          if (editor.getAttributes('highlight').color === color) {
            editor.chain().focus().unsetHighlight().run();
          } else {
            editor.chain().focus().toggleHighlight({ color }).run();
          }
        }}
        title="ハイライト"
      />
    </div>
  );
}

interface ToolbarButtonProps {
  active: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}

function ToolbarButton({ active, onClick, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active ? 'bg-gray-200 text-gray-900' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
}

interface ColorDropdownProps {
  icon: React.ReactNode;
  colors: ReadonlyArray<{ label: string; value: string }>;
  activeColor: string | undefined;
  onSelect: (color: string) => void;
  title: string;
}

function ColorDropdown({ icon, colors, activeColor, onSelect, title }: ColorDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open, handleClickOutside]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={title}
        className={`p-1.5 rounded transition-colors ${
          activeColor
            ? 'bg-gray-200 text-gray-900'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        {icon}
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-1.5 flex gap-1 z-50">
          {colors.map((color) => (
            <button
              key={color.value}
              type="button"
              title={color.label}
              onClick={() => {
                onSelect(color.value);
                setOpen(false);
              }}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                activeColor === color.value ? 'border-gray-900 scale-110' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
