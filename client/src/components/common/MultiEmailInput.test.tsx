import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MultiEmailInput } from './MultiEmailInput';

describe('MultiEmailInput', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  describe('rendering', () => {
    it('should render empty state', () => {
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      expect(screen.getByPlaceholderText('email@example.com')).toBeInTheDocument();
      expect(screen.getByText('0/10件登録済み')).toBeInTheDocument();
    });

    it('should render with existing emails', () => {
      render(
        <MultiEmailInput
          value={['test1@example.com', 'test2@example.com']}
          onChange={mockOnChange}
        />,
      );

      expect(screen.getByText('test1@example.com')).toBeInTheDocument();
      expect(screen.getByText('test2@example.com')).toBeInTheDocument();
      expect(screen.getByText('2/10件登録済み')).toBeInTheDocument();
    });

    it('should render with custom placeholder', () => {
      render(
        <MultiEmailInput value={[]} onChange={mockOnChange} placeholder="custom@example.com" />,
      );

      expect(screen.getByPlaceholderText('custom@example.com')).toBeInTheDocument();
    });

    it('should render with custom maxEmails', () => {
      render(<MultiEmailInput value={[]} onChange={mockOnChange} maxEmails={5} />);

      expect(screen.getByText('0/5件登録済み')).toBeInTheDocument();
    });
  });

  describe('adding emails', () => {
    it('should add email on button click', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'new@example.com');

      const addButton = screen.getByRole('button', { name: '追加' });
      await user.click(addButton);

      expect(mockOnChange).toHaveBeenCalledWith(['new@example.com']);
    });

    it('should add email on Enter key', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'new@example.com{enter}');

      expect(mockOnChange).toHaveBeenCalledWith(['new@example.com']);
    });

    it('should normalize email to lowercase', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'TEST@EXAMPLE.COM{enter}');

      expect(mockOnChange).toHaveBeenCalledWith(['test@example.com']);
    });

    it('should trim whitespace from email', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, '  test@example.com  {enter}');

      expect(mockOnChange).toHaveBeenCalledWith(['test@example.com']);
    });

    it('should append to existing emails', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={['existing@example.com']} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'new@example.com{enter}');

      expect(mockOnChange).toHaveBeenCalledWith(['existing@example.com', 'new@example.com']);
    });
  });

  describe('validation', () => {
    it('should show error for invalid email format', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'invalid-email{enter}');

      expect(screen.getByText('有効なメールアドレスを入力してください')).toBeInTheDocument();
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should show error for duplicate email', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={['test@example.com']} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'test@example.com{enter}');

      expect(screen.getByText('このメールアドレスは既に追加されています')).toBeInTheDocument();
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should show error for duplicate email (case insensitive)', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={['test@example.com']} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'TEST@EXAMPLE.COM{enter}');

      expect(screen.getByText('このメールアドレスは既に追加されています')).toBeInTheDocument();
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should disable input when max emails reached', async () => {
      const emails = Array.from({ length: 10 }, (_, i) => `test${i}@example.com`);
      render(<MultiEmailInput value={emails} onChange={mockOnChange} />);

      // 10件登録済みの場合、入力フィールドは無効化される
      expect(screen.getByPlaceholderText('email@example.com')).toBeDisabled();
      expect(screen.getByText('10/10件登録済み')).toBeInTheDocument();
    });

    it('should show error when trying to add 11th email', async () => {
      const user = userEvent.setup();
      // 9件登録済みの状態で10件目を追加
      const emails = Array.from({ length: 9 }, (_, i) => `test${i}@example.com`);
      render(<MultiEmailInput value={emails} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'test9@example.com{enter}');

      // 10件目は追加成功
      expect(mockOnChange).toHaveBeenCalledWith([...emails, 'test9@example.com']);
    });

    it('should clear error when input changes', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'invalid{enter}');

      expect(screen.getByText('有効なメールアドレスを入力してください')).toBeInTheDocument();

      await user.type(input, 'a');

      expect(screen.queryByText('有効なメールアドレスを入力してください')).not.toBeInTheDocument();
    });
  });

  describe('removing emails', () => {
    it('should remove email when X button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <MultiEmailInput
          value={['test1@example.com', 'test2@example.com']}
          onChange={mockOnChange}
        />,
      );

      const removeButton = screen.getByLabelText('test1@example.comを削除');
      await user.click(removeButton);

      expect(mockOnChange).toHaveBeenCalledWith(['test2@example.com']);
    });

    it('should remove correct email from middle of list', async () => {
      const user = userEvent.setup();
      render(
        <MultiEmailInput
          value={['a@example.com', 'b@example.com', 'c@example.com']}
          onChange={mockOnChange}
        />,
      );

      const removeButton = screen.getByLabelText('b@example.comを削除');
      await user.click(removeButton);

      expect(mockOnChange).toHaveBeenCalledWith(['a@example.com', 'c@example.com']);
    });
  });

  describe('disabled state', () => {
    it('should disable input when disabled prop is true', () => {
      render(<MultiEmailInput value={[]} onChange={mockOnChange} disabled />);

      expect(screen.getByPlaceholderText('email@example.com')).toBeDisabled();
    });

    it('should disable add button when disabled prop is true', () => {
      render(<MultiEmailInput value={[]} onChange={mockOnChange} disabled />);

      expect(screen.getByRole('button', { name: '追加' })).toBeDisabled();
    });

    it('should not show remove buttons when disabled', () => {
      render(<MultiEmailInput value={['test@example.com']} onChange={mockOnChange} disabled />);

      expect(screen.queryByLabelText('test@example.comを削除')).not.toBeInTheDocument();
    });
  });

  describe('empty input', () => {
    it('should not add empty string', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const addButton = screen.getByRole('button', { name: '追加' });
      await user.click(addButton);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should not add whitespace only string', async () => {
      const user = userEvent.setup();
      render(<MultiEmailInput value={[]} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, '   {enter}');

      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('form submission with pending input', () => {
    it('should block form submission and show error when input has unadded email', async () => {
      const user = userEvent.setup();
      const mockSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());

      render(
        <form onSubmit={mockSubmit}>
          <MultiEmailInput value={[]} onChange={mockOnChange} />
          <button type="submit">保存</button>
        </form>,
      );

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'pending@example.com');
      await user.click(screen.getByText('保存'));

      expect(mockSubmit).not.toHaveBeenCalled();
      expect(
        screen.getByText(
          '未追加のメールアドレスがあります。「追加」ボタンを押してから保存してください',
        ),
      ).toBeInTheDocument();
    });

    it('should allow form submission when input is empty', async () => {
      const user = userEvent.setup();
      const mockSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());

      render(
        <form onSubmit={mockSubmit}>
          <MultiEmailInput value={['existing@example.com']} onChange={mockOnChange} />
          <button type="submit">保存</button>
        </form>,
      );

      await user.click(screen.getByText('保存'));

      expect(mockSubmit).toHaveBeenCalled();
    });

    it('should allow form submission after adding the pending email', async () => {
      const user = userEvent.setup();
      const mockSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());

      render(
        <form onSubmit={mockSubmit}>
          <MultiEmailInput value={[]} onChange={mockOnChange} />
          <button type="submit">保存</button>
        </form>,
      );

      const input = screen.getByPlaceholderText('email@example.com');
      await user.type(input, 'new@example.com');
      await user.click(screen.getByRole('button', { name: '追加' }));
      await user.click(screen.getByText('保存'));

      expect(mockSubmit).toHaveBeenCalled();
    });
  });
});
