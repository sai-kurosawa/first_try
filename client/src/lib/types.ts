export interface Staff {
  id: string;
  code?: string;
  name: string;
  nameKana?: string;
  email: string;
  phone?: string;
  position?: string;
  storeName?: string;
  organization: string;
  role: 'admin' | 'staff';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffFormData {
  code: string;
  name: string;
  nameKana: string;
  email: string;
  phone: string;
  position: string;
  storeName: string;
  role: 'admin' | 'staff';
  isActive: boolean;
}

// 権限レベル
export type PermissionLevel = 'view' | 'edit' | 'admin';

// 役職別権限設定
export interface RolePermission {
  id: string;
  code?: string;
  position: string;
  permissions: {
    staffManagement: PermissionLevel;
    storeManagement: PermissionLevel;
    reservationManagement: PermissionLevel;
    lessonManagement: PermissionLevel;
  };
  description: string;
}

// モックデータ
export const mockStaffData: Staff[] = [
  {
    id: '1',
    code: 'S001',
    name: '田中 太郎',
    nameKana: 'タナカ タロウ',
    email: 'tanaka1@example.com',
    phone: '090-1234-5678',
    position: '店長',
    storeName: '町田店,相模原店',
    organization: 'サンプル事業者',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    code: 'S002',
    name: '田中 花子',
    nameKana: 'タナカ ハナコ',
    email: 'tanaka2@example.com',
    phone: '090-2345-6789',
    position: 'スタッフ',
    storeName: '町田店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
  },
  {
    id: '3',
    code: 'S003',
    name: '佐藤 次郎',
    nameKana: 'サトウ ジロウ',
    email: 'sato1@example.com',
    phone: '090-3456-7890',
    position: 'スタッフ',
    storeName: '相模原店,橋本店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: false,
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-03-01'),
  },
  {
    id: '4',
    code: 'S004',
    name: '佐藤 美咲',
    nameKana: 'サトウ ミサキ',
    email: 'sato2@example.com',
    phone: '090-4567-8901',
    position: '副店長',
    storeName: '町田店,八王子店',
    organization: 'サンプル事業者',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: '5',
    code: 'S005',
    name: '鈴木 健一',
    nameKana: 'スズキ ケンイチ',
    email: 'suzuki1@example.com',
    phone: '090-5678-9012',
    position: 'スタッフ',
    storeName: '横浜店,橋本店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01'),
  },
  {
    id: '6',
    code: 'S006',
    name: '鈴木 恵',
    nameKana: 'スズキ メグミ',
    email: 'suzuki2@example.com',
    phone: '090-6789-0123',
    position: 'マネージャー',
    storeName: '八王子店',
    organization: 'サンプル事業者',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15'),
  },
  {
    id: '7',
    code: 'S007',
    name: '高橋 裕太',
    nameKana: 'タカハシ ユウタ',
    email: 'takahashi1@example.com',
    phone: '090-7890-1234',
    position: 'スタッフ',
    storeName: '町田店,相模原店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-03-20'),
    updatedAt: new Date('2024-03-20'),
  },
  {
    id: '8',
    code: 'S008',
    name: '高橋 さくら',
    nameKana: 'タカハシ サクラ',
    email: 'takahashi2@example.com',
    phone: '090-8901-2345',
    position: 'パート・アルバイト',
    storeName: '横浜店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-03-25'),
    updatedAt: new Date('2024-03-25'),
  },
  {
    id: '9',
    code: 'S009',
    name: '山田 大輔',
    nameKana: 'ヤマダ ダイスケ',
    email: 'yamada1@example.com',
    phone: '090-9012-3456',
    position: 'スタッフ',
    storeName: '橋本店,八王子店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: false,
    createdAt: new Date('2024-04-01'),
    updatedAt: new Date('2024-04-05'),
  },
  {
    id: '10',
    code: 'S010',
    name: '山田 麻衣',
    nameKana: 'ヤマダ マイ',
    email: 'yamada2@example.com',
    phone: '090-0123-4567',
    position: 'マネージャー',
    storeName: '町田店,横浜店',
    organization: 'サンプル事業者',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-04-10'),
    updatedAt: new Date('2024-04-10'),
  },
  {
    id: '11',
    code: 'S011',
    name: '伊藤 健太',
    nameKana: 'イトウ ケンタ',
    email: 'ito1@example.com',
    phone: '090-1234-5678',
    position: 'スタッフ',
    storeName: '相模原店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-04-15'),
    updatedAt: new Date('2024-04-15'),
  },
  {
    id: '12',
    code: 'S012',
    name: '伊藤 美香',
    nameKana: 'イトウ ミカ',
    email: 'ito2@example.com',
    phone: '090-2345-6789',
    position: 'パート・アルバイト',
    storeName: '橋本店,八王子店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-04-20'),
    updatedAt: new Date('2024-04-20'),
  },
  {
    id: '13',
    code: 'S013',
    name: '中村 直樹',
    nameKana: 'ナカムラ ナオキ',
    email: 'nakamura1@example.com',
    phone: '090-3456-7890',
    position: '店長',
    storeName: '横浜店,橋本店',
    organization: 'サンプル事業者',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-04-25'),
    updatedAt: new Date('2024-04-25'),
  },
  {
    id: '14',
    code: 'S014',
    name: '中村 優子',
    nameKana: 'ナカムラ ユウコ',
    email: 'nakamura2@example.com',
    phone: '090-4567-8901',
    position: 'スタッフ',
    storeName: '町田店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: true,
    createdAt: new Date('2024-05-01'),
    updatedAt: new Date('2024-05-01'),
  },
  {
    id: '15',
    code: 'S015',
    name: '小林 慎一',
    nameKana: 'コバヤシ シンイチ',
    email: 'kobayashi1@example.com',
    phone: '090-5678-9012',
    position: 'パート・アルバイト',
    storeName: '相模原店,八王子店',
    organization: 'サンプル事業者',
    role: 'staff',
    isActive: false,
    createdAt: new Date('2024-05-05'),
    updatedAt: new Date('2024-05-10'),
  },
];

// 役職別権限管理用モックデータ
export const mockRolePermissions: RolePermission[] = [
  {
    id: '1',
    code: 'R001',
    position: 'マネージャー',
    permissions: {
      staffManagement: 'edit',
      storeManagement: 'edit',
      reservationManagement: 'edit',
      lessonManagement: 'edit',
    },
    description: '全機能にアクセス可能な管理者権限',
  },
  {
    id: '2',
    code: 'R002',
    position: '店舗責任者',
    permissions: {
      staffManagement: 'edit',
      storeManagement: 'edit',
      reservationManagement: 'edit',
      lessonManagement: 'edit',
    },
    description: '全機能にアクセス可能な管理者権限',
  },
  {
    id: '3',
    code: 'R003',
    position: 'スタッフ',
    permissions: {
      staffManagement: 'view',
      storeManagement: 'view',
      reservationManagement: 'edit',
      lessonManagement: 'edit',
    },
    description: '予約管理とメニュー管理のみアクセス可能',
  },
];
