import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StoreForm, StoreFormProps } from './StoreForm';
import { StoreFormData } from './StoreForm'; // 同一ファイルからexportされている想定

// モックデータ
const mockFormData: StoreFormData = {
  code: 'ST001',
  name: 'テスト店舗',
  postalCode: '123-4567',
  prefecture: '東京都',
  address: '渋谷区1-1-1',
  phone: '03-1234-5678',
  status: 'active',
};

const mockHandlers = {
  onChange: jest.fn(),
  onSubmit: jest.fn((e) => e?.preventDefault()),
  onReset: jest.fn(),
  onCancel: jest.fn(),
};

const defaultProps: StoreFormProps = {
  formData: mockFormData,
  errors: {},
  ...mockHandlers,
};

describe('StoreForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('フォームが正しくレンダリングされること', () => {
    render(<StoreForm {...defaultProps} />);

    expect(screen.getByLabelText(/コード/)).toHaveValue('ST001');
    expect(screen.getByLabelText(/店舗名/)).toHaveValue('テスト店舗');
    expect(screen.getByLabelText(/郵便番号/)).toHaveValue('123-4567');
    expect(screen.getByLabelText(/都道府県/)).toHaveValue('東京都');
    expect(screen.getByLabelText(/市区町村・番地/)).toHaveValue('渋谷区1-1-1');
    expect(screen.getByLabelText(/電話番号/)).toHaveValue('03-1234-5678');
    expect(screen.getByRole('combobox', { name: /ステータス/ })).toHaveValue('active');
  });

  it('入力フィールドを変更するとonChangeが呼ばれること', async () => {
    const user = userEvent.setup();
    render(<StoreForm {...defaultProps} />);

    const nameInput = screen.getByLabelText(/店舗名/);
    await user.clear(nameInput);
    await user.type(nameInput, '変更店舗');

    expect(mockHandlers.onChange).toHaveBeenCalled();
  });

  it('ステータスを変更するとonChangeが呼ばれること', async () => {
    const user = userEvent.setup();
    render(<StoreForm {...defaultProps} />);

    const statusSelect = screen.getByRole('combobox', { name: /ステータス/ });
    await user.selectOptions(statusSelect, 'inactive');

    expect(mockHandlers.onChange).toHaveBeenCalled();
  });

  it('保存ボタンをクリックするとonSubmitが呼ばれること', async () => {
    const user = userEvent.setup();
    render(<StoreForm {...defaultProps} />);

    const submitButton = screen.getByRole('button', { name: /保存/i });
    await user.click(submitButton);

    expect(mockHandlers.onSubmit).toHaveBeenCalled();
  });
});
