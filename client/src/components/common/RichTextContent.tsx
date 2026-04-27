'use client';

import DOMPurify from 'dompurify';

const ALLOWED_TAGS = ['p', 'strong', 'span', 'br', 'mark'];
const ALLOWED_ATTR = ['style', 'data-color'];

interface RichTextContentProps {
  content: string | null | undefined;
  className?: string;
}

function isHtml(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text);
}

/**
 * リッチテキストHTMLを安全に表示するコンポーネント。
 * HTMLタグがない既存テキストはwhitespace: pre-wrapでそのまま表示（後方互換）。
 */
export function RichTextContent({ content, className }: RichTextContentProps) {
  if (!content) {
    return null;
  }

  if (!isHtml(content)) {
    return <span style={{ whiteSpace: 'pre-wrap' }}>{content}</span>;
  }

  const sanitized = DOMPurify.sanitize(content, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });

  const classes = ['rich-text-display', className].filter(Boolean).join(' ');

  return <span className={classes} dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
