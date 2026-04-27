'use client';

import React from 'react';
import { Input } from '@/components/ui/input';

import { cn } from '@/lib/utils';
import { normalizeTimeToHHmm } from '@/lib/time-utils';

export interface TimeInputProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: boolean;
}

/**
 * HH:mm形式の時間入力コンポーネント
 * 9:30 や 9:5 のような略記も入力でき、フォーカスが外れたときに 09:30 などに補正する。
 */
export function TimeInput({
  value = '',
  onChange,
  placeholder = '09:00',
  disabled = false,
  className,
  error = false,
}: TimeInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    // 数字とコロンのみを許可
    inputValue = inputValue.replace(/[^0-9:]/g, '');

    // HH:mm形式に自動フォーマット（9:30 のように4文字も許可）
    if (inputValue.length <= 2) {
      onChange(inputValue);
    } else if (inputValue.length === 3 && !inputValue.includes(':')) {
      // 3文字目にコロンを自動挿入
      onChange(`${inputValue.slice(0, 2)}:${inputValue.slice(2)}`);
    } else if (inputValue.length <= 5) {
      onChange(inputValue);
    }

    // 5文字で HH:mm に合致しない場合、1文字削った形（例: 9:30, 24:0）を正規化して使う
    const timeRegex = /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/;
    if (inputValue.length === 5 && !timeRegex.test(inputValue)) {
      const validValue = inputValue.slice(0, -1);
      const normalized = normalizeTimeToHHmm(validValue);
      if (normalized) {
        onChange(normalized);
        return;
      }
      if (timeRegex.test(validValue)) {
        onChange(validValue);
      }
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const timeRegex = /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/;

    if (!inputValue) return;

    // 既に HH:mm または 24:00 の場合は何もしない
    if (timeRegex.test(inputValue)) return;

    // 9:30, 24:0 などを正規化
    const normalized = normalizeTimeToHHmm(inputValue);
    if (normalized) {
      onChange(normalized);
      return;
    }

    // HH のみのときは :00 を付与（24 は 24:00）
    if (/^([0-1][0-9]|2[0-3]|24)$/.test(inputValue)) {
      onChange(`${inputValue}:00`);
      return;
    }

    // 解釈不能な形式はクリア
    onChange('');
  };

  return (
    <Input
      type="text"
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      disabled={disabled}
      className={cn(
        'mt-1',
        error && 'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
        className,
      )}
      maxLength={5}
    />
  );
}
