import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// TipTapのモック
const mockSetContent = jest.fn();
const mockSetEditable = jest.fn();
const mockGetHTML = jest.fn(() => '<p>test</p>');
const mockChain = jest.fn(() => ({
  focus: jest.fn().mockReturnThis(),
  toggleBold: jest.fn().mockReturnThis(),
  setColor: jest.fn().mockReturnThis(),
  unsetColor: jest.fn().mockReturnThis(),
  toggleHighlight: jest.fn().mockReturnThis(),
  unsetHighlight: jest.fn().mockReturnThis(),
  run: jest.fn(),
}));
const mockEditor = {
  getHTML: mockGetHTML,
  commands: { setContent: mockSetContent },
  setEditable: mockSetEditable,
  chain: mockChain,
  isActive: jest.fn(() => false),
  getAttributes: jest.fn(() => ({})),
};

let capturedOnUpdate: ((params: { editor: typeof mockEditor }) => void) | undefined;
let capturedContent: string | undefined;
let capturedEditable: boolean | undefined;

jest.mock('@tiptap/react', () => ({
  useEditor: (config: any) => {
    capturedOnUpdate = config.onUpdate;
    capturedContent = config.content;
    capturedEditable = config.editable;
    return mockEditor;
  },
  EditorContent: ({ editor }: any) => (
    <div data-testid="editor-content">{editor ? 'Editor Active' : 'No Editor'}</div>
  ),
}));

jest.mock('@tiptap/starter-kit', () => ({
  __esModule: true,
  default: { configure: jest.fn().mockReturnValue({}) },
}));

jest.mock('@tiptap/extension-color', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('@tiptap/extension-text-style', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('@tiptap/extension-highlight', () => ({
  __esModule: true,
  default: { configure: jest.fn().mockReturnValue({}) },
}));

// RichTextToolbarのモック
jest.mock('./RichTextToolbar', () => ({
  RichTextToolbar: ({ editor }: any) => (
    <div data-testid="toolbar">
      <button onClick={() => editor.chain().focus().toggleBold().run()} data-testid="bold-button">
        Bold
      </button>
    </div>
  ),
}));

import { RichTextEditor } from './RichTextEditor';

describe('RichTextEditor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnUpdate = undefined;
    capturedContent = undefined;
    capturedEditable = undefined;
    mockGetHTML.mockReturnValue('<p>test</p>');
  });

  it('エディタとツールバーが表示される', () => {
    render(<RichTextEditor value="<p>初期値</p>" onChange={jest.fn()} />);
    expect(screen.getByTestId('toolbar')).toBeInTheDocument();
    expect(screen.getByTestId('editor-content')).toBeInTheDocument();
  });

  it('初期値が正しく渡される', () => {
    render(<RichTextEditor value="<p>初期値</p>" onChange={jest.fn()} />);
    expect(capturedContent).toBe('<p>初期値</p>');
  });

  it('空値の場合は空文字列が渡される', () => {
    render(<RichTextEditor value="" onChange={jest.fn()} />);
    expect(capturedContent).toBe('');
  });

  it('disabledの場合はeditableがfalseになる', () => {
    render(<RichTextEditor value="" onChange={jest.fn()} disabled />);
    expect(capturedEditable).toBe(false);
  });

  it('disabledでない場合はeditableがtrueになる', () => {
    render(<RichTextEditor value="" onChange={jest.fn()} />);
    expect(capturedEditable).toBe(true);
  });

  it('エディタ更新時にonChangeが呼ばれる', () => {
    const onChange = jest.fn();
    mockGetHTML.mockReturnValue('<p>更新後</p>');
    render(<RichTextEditor value="" onChange={onChange} />);

    if (capturedOnUpdate) {
      capturedOnUpdate({ editor: mockEditor });
    }

    expect(onChange).toHaveBeenCalledWith('<p>更新後</p>');
  });

  it('空エディタ(<p></p>)の場合はonChangeに空文字列が渡される', () => {
    const onChange = jest.fn();
    mockGetHTML.mockReturnValue('<p></p>');
    render(<RichTextEditor value="" onChange={onChange} />);

    if (capturedOnUpdate) {
      capturedOnUpdate({ editor: mockEditor });
    }

    expect(onChange).toHaveBeenCalledWith('');
  });

  it('disabledの場合にopacityクラスが適用される', () => {
    const { container } = render(<RichTextEditor value="" onChange={jest.fn()} disabled />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('opacity-50');
  });

  it('ツールバーのボタンをクリックできる', () => {
    render(<RichTextEditor value="" onChange={jest.fn()} />);
    const boldButton = screen.getByTestId('bold-button');
    fireEvent.click(boldButton);
    expect(mockChain).toHaveBeenCalled();
  });
});
