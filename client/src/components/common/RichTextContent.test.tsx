import React from 'react';
import { render, screen } from '@testing-library/react';
import { RichTextContent } from './RichTextContent';

describe('RichTextContent', () => {
  it('nullの場合は何も表示しない', () => {
    const { container } = render(<RichTextContent content={null} />);
    expect(container.innerHTML).toBe('');
  });

  it('undefinedの場合は何も表示しない', () => {
    const { container } = render(<RichTextContent content={undefined} />);
    expect(container.innerHTML).toBe('');
  });

  it('空文字列の場合は何も表示しない', () => {
    const { container } = render(<RichTextContent content="" />);
    expect(container.innerHTML).toBe('');
  });

  it('プレーンテキストをwhitespace: pre-wrapで表示する（後方互換）', () => {
    render(
      <RichTextContent
        content="テスト文&#10;改行あり"
      />,
    );
    const el = screen.getByText(/テスト文/);
    expect(el.tagName).toBe('SPAN');
    expect(el.style.whiteSpace).toBe('pre-wrap');
    expect(el.textContent).toContain('テスト文');
    expect(el.textContent).toContain('改行あり');
  });

  it('HTML文字列をサニタイズして表示する', () => {
    const html = '<p><strong>太字</strong>テキスト</p>';
    const { container } = render(<RichTextContent content={html} />);
    const strong = container.querySelector('strong');
    expect(strong).not.toBeNull();
    expect(strong?.textContent).toBe('太字');
  });

  it('許可されていないタグ（scriptなど）を除去する', () => {
    const html = '<p>安全</p><script>alert("xss")</script>';
    const { container } = render(<RichTextContent content={html} />);
    expect(container.querySelector('script')).toBeNull();
    expect(container.textContent).toBe('安全');
  });

  it('許可されていないタグ（imgなど）を除去する', () => {
    const html = '<p>テスト</p><img src="x" onerror="alert(1)" />';
    const { container } = render(<RichTextContent content={html} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe('テスト');
  });

  it('mark（ハイライト）タグを許可する', () => {
    const html = '<p><mark style="background-color: #fef08a">ハイライト</mark></p>';
    const { container } = render(<RichTextContent content={html} />);
    const mark = container.querySelector('mark');
    expect(mark).not.toBeNull();
    expect(mark?.textContent).toBe('ハイライト');
  });

  it('spanのstyle属性（文字色）を許可する', () => {
    const html = '<p><span style="color: #dc2626">赤文字</span></p>';
    const { container } = render(<RichTextContent content={html} />);
    const span = container.querySelector('p span');
    expect(span).not.toBeNull();
    expect(span?.getAttribute('style')).toContain('color');
  });

  it('classNameを渡せる', () => {
    const html = '<p>テスト</p>';
    const { container } = render(<RichTextContent content={html} className="custom-class" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.classList.contains('custom-class')).toBe(true);
  });

  it('onclickなどのイベント属性を除去する', () => {
    const html = '<p onclick="alert(1)">危険</p>';
    const { container } = render(<RichTextContent content={html} />);
    const p = container.querySelector('p');
    expect(p?.getAttribute('onclick')).toBeNull();
  });
});
