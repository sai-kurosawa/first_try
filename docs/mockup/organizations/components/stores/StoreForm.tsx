'use client'

import * as React from "react"
import { FormInputField, FormSelectField } from '@/components/common/FormField'
import { FormArea } from '@/components/common/FormArea'
import { ActionButtons } from '@/components/common/ActionButtons'
import { StoreHoursInput, StoreHours } from '@/components/stores/StoreHoursInput'

export interface StoreFormData {
  code: string
  name: string
  postalCode: string
  prefecture: string
  address: string
  phone: string
  hours: StoreHours
  status: 'active' | 'inactive'
}

export interface StoreFormProps {
  formData: StoreFormData
  errors: Partial<StoreFormData>
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  onHoursChange: (day: keyof StoreHours, value: string) => void
  onSubmit: (e: React.FormEvent) => void
  onReset: () => void
  onCancel: () => void
  isLoading?: boolean
}

export const StoreForm: React.FC<StoreFormProps> = ({
  formData,
  errors,
  onChange,
  onHoursChange,
  onSubmit,
  onReset,
  onCancel,
  isLoading = false,
}) => {
  const prefectures = [
    '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
    '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
    '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
    '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
    '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
    '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
    '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
  ].map(pref => ({ value: pref, label: pref }))

  return (
    <form onSubmit={onSubmit}>
      <FormArea
        title="基本情報"
        description="店舗の基本情報を入力してください"
      >
        <FormInputField
          label="コード"
          name="code"
          required
          value={formData.code}
          onChange={onChange}
          placeholder="ST001"
          error={errors.code}
        />
        <FormInputField
          label="店舗名"
          name="name"
          required
          value={formData.name}
          onChange={onChange}
          placeholder="店舗名を入力"
          error={errors.name}
        />
        <FormInputField
          label="郵便番号"
          name="postalCode"
          value={formData.postalCode}
          onChange={onChange}
          placeholder="123-4567"
        />
        <FormSelectField
          label="都道府県"
          name="prefecture"
          required
          value={formData.prefecture}
          onChange={onChange}
          options={prefectures}
          placeholder="都道府県を選択"
          error={errors.prefecture}
        />
        <FormInputField
          label="市区町村・番地"
          name="address"
          required
          value={formData.address}
          onChange={onChange}
          placeholder="市区町村・番地を入力"
          error={errors.address}
        />
        <FormInputField
          label="電話番号"
          name="phone"
          required
          value={formData.phone}
          onChange={onChange}
          placeholder="03-1234-5678"
          error={errors.phone}
        />
      </FormArea>

      <FormArea
        title="営業時間"
        description="各曜日の営業時間を設定してください"
        className="mt-6"
      >
        <StoreHoursInput
          hours={formData.hours}
          onChange={onHoursChange}
        />
      </FormArea>

      <FormArea
        title="ステータス"
        description="店舗の営業状態を設定してください"
        className="mt-6"
      >
        <FormSelectField
          label="ステータス"
          name="status"
          value={formData.status}
          onChange={onChange}
          options={[
            { value: 'active', label: '営業中' },
            { value: 'inactive', label: '休業中' }
          ]}
        />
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
  )
}

