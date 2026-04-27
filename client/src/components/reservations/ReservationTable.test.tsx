import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReservationTable, ReservationTableProps, Reservation } from './ReservationTable';

// Next.jsのモック
jest.mock('next/navigation', () => ({
  useParams: () => ({ organizationCode: 'test-org' }),
}));

// Lucide ReactのアイコンはSVGとしてレンダリングされるので、必要ならモック化するが、
// ここでは統合的にテストするためそのままにするか、軽量化のためにモック化を検討。
// 今回はそのままレンダリングさせてみる。

const mockReservations: Reservation[] = [
  {
    id: 'res-1',
    storeId: 'store-1',
    storeName: '町田店',
    courseId: 'course-1',
    courseName: '60分メニュー',
    slotId: 'slot-1',
    date: '2024-01-01',
    startTime: '10:00',
    endTime: '11:00',
    customerName: '予約 太郎',
    customerNameKana: 'ヨヤク タロウ',
    customerEmail: 'yoyaku@example.com',
    customerPhone: '090-1111-2222',
    participantCount: 2,
    status: 'confirmed',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'res-2',
    storeId: 'store-2',
    storeName: '横浜店',
    courseId: 'course-2',
    courseName: '90分メニュー',
    slotId: 'slot-2',
    date: '2024-01-02',
    startTime: '14:00',
    endTime: '15:30',
    customerName: '予約 次郎',
    customerNameKana: 'ヨヤク ジロウ',
    customerEmail: 'jiro@example.com',
    customerPhone: '090-3333-4444',
    participantCount: 1,
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockHandlers = {
  onViewDetails: jest.fn(),
  onSort: jest.fn(),
  getStatusBadgeVariant: jest.fn().mockReturnValue('default'),
  getStatusText: jest.fn((status) => status),
  getStatusIcon: jest.fn().mockReturnValue(<span>Icon</span>),
  getStoreBadgeColor: jest.fn().mockReturnValue('bg-blue-100 text-blue-800'),
};

const defaultProps: ReservationTableProps = {
  reservationList: mockReservations,
  ...mockHandlers,
};

describe('ReservationTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('予約リストが正しくレンダリングされること', () => {
    render(<ReservationTable {...defaultProps} />);

    // 行数が正しいか (ヘッダー以外で2行)
    const rows = screen.getAllByRole('row');
    // ヘッダー1行 + データ2行 = 3行
    expect(rows).toHaveLength(3);

    // データの内容確認
    expect(screen.getByText('町田店')).toBeInTheDocument();
    expect(screen.getByText('予約 太郎')).toBeInTheDocument();
    expect(screen.getByText('60分メニュー')).toBeInTheDocument();
    expect(screen.getByText('横浜店')).toBeInTheDocument();
  });

  it('リストが空の場合、メッセージが表示されること', () => {
    render(<ReservationTable {...defaultProps} reservationList={[]} />);

    expect(screen.getByText('該当する予約が見つかりませんでした')).toBeInTheDocument();
  });

  it('ヘッダーをクリックするとonSortが呼ばれること', async () => {
    const user = userEvent.setup();
    render(<ReservationTable {...defaultProps} sortField="date" sortOrder="asc" />);

    // "店舗" ヘッダーをクリック
    const storeHeader = screen.getByRole('button', { name: /店舗/ });
    await user.click(storeHeader);

    expect(mockHandlers.onSort).toHaveBeenCalledWith('store');
  });

  it('行をクリックするとonViewDetailsが呼ばれること', async () => {
    const user = userEvent.setup();
    render(<ReservationTable {...defaultProps} />);

    // 1行目のセルのどれかをクリック (チェックボックスやメニュー以外)
    const cell = screen.getByText('予約 太郎');
    await user.click(cell);

    // 行クリックイベントは親のTableRowに設定されているが、バブリングして呼ばれるはず
    expect(mockHandlers.onViewDetails).toHaveBeenCalledWith(mockReservations[0]);
  });

  it('ドロップダウンメニューのトリガーが表示されること', () => {
    render(<ReservationTable {...defaultProps} />);

    // メニューボタン (sr-onlyで "メニューを開く" となっている)
    const menuButtons = screen.getAllByRole('button', { name: /メニューを開く/ });
    expect(menuButtons).toHaveLength(2);
  });
});
