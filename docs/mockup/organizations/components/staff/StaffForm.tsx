'use client';

import * as React from 'react';
import { FormInputField, FormSelectField } from '@/components/common/FormField';
import { FormArea } from '@/components/common/FormArea';
import { StoreSelector } from '@/components/common/StoreSelector';
import { SwitchField } from '@/components/common/SwitchField';
import { ActionButtons } from '@/components/common/ActionButtons';
import { StaffFormData } from '@/lib/types';

export interface StaffFormProps {
  formData: StaffFormData;
  errors: Partial<StaffFormData>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onStoreChange: (stores: string[]) => void;
  onStatusChange: (checked: boolean) => void;
  onSubmit: (e?: React.FormEvent) => void | Promise<void>;
  onReset: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const StaffForm: React.FC<StaffFormProps> = ({
  formData,
  errors,
  onChange,
  onStoreChange,
  onStatusChange,
  onSubmit,
  onReset,
  onCancel,
  isLoading = false,
}) => {
  const availableStores = ['町田店', '相模原店', '横浜店', '橋本店', '八王子店'];
  const selectedStores = formData.storeName.split(',').filter((s) => s.trim());

  const positionOptions = [
    { value: '', label: '選択してください' },
    { value: '店長', label: '店長' },
    { value: '副店長', label: '副店長' },
    { value: 'マネージャー', label: 'マネージャー' },
    { value: 'スタッフ', label: 'スタッフ' },
    { value: 'パート・アルバイト', label: 'パート・アルバイト' },
  ];

  return (
    <form onSubmit={onSubmit}>
      <FormArea title="基本情報" description="スタッフの基本情報を入力してください">
        <FormInputField
          label="コード"
          name="code"
          value={formData.code}
          onChange={onChange}
          placeholder="S001"
        />
        <FormInputField
          label="名前"
          name="name"
          required
          value={formData.name}
          onChange={onChange}
          placeholder="田中 太郎"
          error={errors.name}
        />
        <FormInputField
          label="フリガナ"
          name="nameKana"
          required
          value={formData.nameKana}
          onChange={onChange}
          placeholder="タナカ タロウ"
          error={errors.nameKana}
        />
        <FormInputField
          label="メールアドレス"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={onChange}
          placeholder="tanaka@example.com"
          error={errors.email}
        />
        <FormInputField
          label="電話番号"
          name="phone"
          value={formData.phone}
          onChange={onChange}
          placeholder="090-1234-5678"
        />
        <FormSelectField
          label="役職"
          name="position"
          value={formData.position}
          onChange={onChange}
          options={positionOptions}
        />
      </FormArea>

      <FormArea
        title="所属店舗"
        description="スタッフが所属する店舗を選択してください"
        className="mt-6"
      >
        <StoreSelector
          selectedStores={selectedStores}
          availableStores={availableStores}
          onChange={onStoreChange}
        />
      </FormArea>

      <FormArea
        title="権限・ステータス"
        description="スタッフの権限とステータスを設定してください"
        className="mt-6"
      >
        <FormSelectField
          label="権限"
          name="role"
          value={formData.role}
          onChange={onChange}
          options={[
            { value: 'staff', label: '一般スタッフ' },
            { value: 'admin', label: '管理者' },
          ]}
        />
        <SwitchField label="ステータス" checked={formData.isActive} onChange={onStatusChange} />
      </FormArea>

      <div className="mt-6">
        <ActionButtons
          onSave={onSubmit}
          onCancel={onCancel}
          onReset={onReset}
          isLoading={isLoading}
        />
      </div>
    </form>
  );
};
