'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const MAX_EMAILS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface MultiEmailInputProps {
  value: string[];
  onChange: (emails: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  maxEmails?: number;
}

export function MultiEmailInput({
  value,
  onChange,
  placeholder = 'email@example.com',
  disabled = false,
  error = false,
  maxEmails = MAX_EMAILS,
}: MultiEmailInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputValueRef = useRef(inputValue);
  inputValueRef.current = inputValue;

  // フォーム送信時に未追加の入力があればブロックしてエラー表示
  const handleFormSubmit = useCallback((e: Event) => {
    if (inputValueRef.current.trim()) {
      e.preventDefault();
      e.stopPropagation();
      const message =
        '未追加のメールアドレスがあります。「追加」ボタンを押してから保存してください';
      setInputError(message);
      toast.error(message);
    }
  }, []);

  useEffect(() => {
    const form = inputRef.current?.closest('form');
    if (!form) return;
    form.addEventListener('submit', handleFormSubmit);
    return () => form.removeEventListener('submit', handleFormSubmit);
  }, [handleFormSubmit]);

  const validateEmail = (email: string): string | null => {
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      return null;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      return '有効なメールアドレスを入力してください';
    }

    if (value.some((e) => e.toLowerCase() === trimmed)) {
      return 'このメールアドレスは既に追加されています';
    }

    if (value.length >= maxEmails) {
      return `メールアドレスは最大${maxEmails}件まで登録できます`;
    }

    return null;
  };

  const addEmail = () => {
    const trimmed = inputValue.trim().toLowerCase();

    if (!trimmed) {
      return;
    }

    const validationError = validateEmail(trimmed);
    if (validationError) {
      setInputError(validationError);
      return;
    }

    onChange([...value, trimmed]);
    setInputValue('');
    setInputError(null);
  };

  const removeEmail = (index: number) => {
    const newEmails = value.filter((_, i) => i !== index);
    onChange(newEmails);
    setInputError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addEmail();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    if (inputError) {
      setInputError(null);
    }
  };

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((email, index) => (
            <div
              key={`${email}-${index}`}
              className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-sm"
            >
              <span className="text-gray-700 dark:text-gray-300">{email}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeEmail(index)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  aria-label={`${email}を削除`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          ref={inputRef}
          type="email"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || value.length >= maxEmails}
          className={cn(
            'flex-1',
            (error || inputError) && 'border-red-500 focus-visible:ring-red-500',
          )}
        />
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={addEmail}
          disabled={disabled || !inputValue.trim() || value.length >= maxEmails}
          className="flex items-center gap-1"
        >
          <Plus className="h-4 w-4" />
          追加
        </Button>
      </div>

      {inputError && <p className="text-sm text-red-600 dark:text-red-400">{inputError}</p>}

      <p className="text-xs text-gray-500 dark:text-gray-400">
        {value.length}/{maxEmails}件登録済み
      </p>
    </div>
  );
}
