import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MasterEdit, FieldConfig } from './MasterEdit';
import { useRouter, useParams } from 'next/navigation';
import { z } from 'zod';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useParams: jest.fn(),
}));

// Mock UI components
jest.mock('@/components/common/Switch', () => ({
  Switch: ({ checked, onCheckedChange }: any) => (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange(e.target.checked)}
      aria-label="Active"
    />
  ),
}));

jest.mock('@/components/common/DatePicker', () => ({
  DatePicker: ({ value, onChange, placeholder }: any) => (
    <input
      type="date"
      value={value ? new Date(value).toISOString().split('T')[0] : ''}
      onChange={(e) => onChange(new Date(e.target.value))}
      placeholder={placeholder}
      aria-label="Date Picker"
    />
  ),
}));

jest.mock('@/components/common/Select', () => ({
  Select: ({ value, onValueChange, children }: any) => (
    <select value={value} onChange={(e) => onValueChange(e.target.value)} data-testid="mock-select">
      {children}
    </select>
  ),
  SelectTrigger: ({ children }: any) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ value, children }: any) => <option value={value}>{children}</option>,
}));

describe('MasterEdit', () => {
  const mockRouter = { push: jest.fn() };
  const mockParams = { organizationCode: 'org1' };
  const mockSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useParams as jest.Mock).mockReturnValue(mockParams);
  });

  const schema = z.object({
    name: z.string().min(1, 'Required'),
    email: z.string().email('Invalid email'),
    role: z.string().optional(),
    isActive: z.boolean().optional(),
  });

  type FormData = z.infer<typeof schema>;

  const fields: FieldConfig<FormData>[] = [
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'email', label: 'Email', type: 'text' },
    {
      name: 'role',
      label: 'Role',
      type: 'select',
      options: [
        { value: 'admin', label: 'Admin' },
        { value: 'user', label: 'User' },
      ],
    },
    { name: 'isActive', label: 'Active', type: 'boolean' },
  ];

  it('should render new form correctly', () => {
    render(
      <MasterEdit title="Create User" schema={schema} onSubmit={mockSubmit} fields={fields} />,
    );

    expect(screen.getByText('Create User')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('保存')).toBeInTheDocument();
  });

  it('should handle successful submission', async () => {
    render(<MasterEdit schema={schema} onSubmit={mockSubmit} fields={fields} />);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New User' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@example.com' } });

    const submitButton = screen.getByText('保存');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'New User',
          email: 'new@example.com',
        }),
      );
    });
  });
});
