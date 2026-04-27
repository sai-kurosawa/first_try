'use client';

import { useEffect, useRef } from 'react';

interface DangerousScriptProps {
  html: string;
}

/**
 * 任意のHTMLスクリプトを動的に実行するコンポーネント。
 * dangerouslySetInnerHTML(innerHTML) ではブラウザが <script> タグを実行しないため、
 * DOMParser でパースし、<script> 要素を document.createElement で再生成して実行する。
 */
export function DangerousScript({ html }: DangerousScriptProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!html || !containerRef.current) return;

    // 同じhtmlが既に実行済みならスキップ（React Strict Mode対策）
    if (lastHtmlRef.current === html) return;

    const container = containerRef.current;
    container.innerHTML = '';
    lastHtmlRef.current = html;

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // DOMParserはHTML仕様に従い<script>をheadに配置するため、
    // document全体からscriptを検索する
    const scripts = doc.querySelectorAll('script');
    scripts.forEach((node) => {
      const script = document.createElement('script');
      Array.from(node.attributes).forEach((attr) => {
        script.setAttribute(attr.name, attr.value);
      });
      if (node.textContent) {
        script.textContent = node.textContent;
      }
      container.appendChild(script);
    });

    // 非scriptノード（bodyの中身）を追加
    Array.from(doc.body.childNodes).forEach((node) => {
      if (node.nodeName !== 'SCRIPT') {
        container.appendChild(node.cloneNode(true));
      }
    });
  }, [html]);

  return <div ref={containerRef} />;
}
