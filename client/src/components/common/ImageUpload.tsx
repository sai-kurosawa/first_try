'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { uploadImage } from '@/lib/file-upload';
import { toast } from 'sonner';

export interface ImageUploadProps {
  value?: string; // カンマ区切りのURL文字列
  onChange: (value: string) => void;
  organizationCode: string;
  disabled?: boolean;
  maxImages?: number;
  category?: 'courses' | 'stores' | 'organizations';
  aspectRatio?: 'square' | '16/9' | 'auto';
  shape?: 'rounded' | 'circle';
}

/**
 * 画像アップロードコンポーネント
 * 複数の画像をアップロードし、カンマ区切りのURL文字列として管理
 */
export function ImageUpload({
  value,
  onChange,
  organizationCode,
  disabled = false,
  maxImages = 10,
  category = 'courses',
  aspectRatio = '16/9',
  shape = 'rounded',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // カンマ区切りのURL文字列を配列に変換（useMemoでメモ化）
  const imageUrl = useMemo(
    () =>
      value
        ? value
            .split(',')
            .map((url) => url.trim())
            .filter((url) => url.length > 0)
        : [],
    [value],
  );

  // 画像URLを解決（相対パスの場合はAPIベースURLと結合）
  const resolveImageUrl = useCallback((url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    if (url.startsWith('/')) {
      return `${API_BASE_URL}${url}`;
    }
    return url;
  }, []);

  // ファイル選択時の処理
  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;

      // 最大画像数のチェック
      if (imageUrl.length + files.length > maxImages) {
        toast.error(`画像は最大${maxImages}枚までアップロードできます`);
        return;
      }

      // ファイルタイプの検証
      const validFiles: File[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name}は画像ファイルではありません`);
          continue;
        }
        // ファイルサイズの検証（5MB制限）
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}は5MB以下にしてください`);
          continue;
        }
        validFiles.push(file);
      }

      if (validFiles.length === 0) return;

      setUploading(true);

      try {
        const uploadPromises = validFiles.map(async (file) => {
          const fileId = `${Date.now()}-${Math.random()}`;
          setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

          try {
            const url = await uploadImage(organizationCode, file, category);
            setUploadProgress((prev) => {
              const newProgress = { ...prev };
              delete newProgress[fileId];
              return newProgress;
            });
            return url;
          } catch (error) {
            setUploadProgress((prev) => {
              const newProgress = { ...prev };
              delete newProgress[fileId];
              return newProgress;
            });
            throw error;
          }
        });

        const uploadedUrls = await Promise.all(uploadPromises);
        const newUrls = [...imageUrl, ...uploadedUrls];
        onChange(newUrls.join(', '));
        toast.success(`${uploadedUrls.length}枚の画像をアップロードしました`);
      } catch (error) {
        console.error('Image upload error:', error);
        toast.error('画像のアップロードに失敗しました');
      } finally {
        setUploading(false);
        // ファイル入力のリセット
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [imageUrl, maxImages, organizationCode, category, onChange],
  );

  // 画像削除
  const handleRemoveImage = useCallback(
    (index: number) => {
      const newUrls = imageUrl.filter((_, i) => i !== index);
      onChange(newUrls.join(', '));
    },
    [imageUrl, onChange],
  );

  // ドラッグ&ドロップの処理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled || uploading) return;

      const files = Array.from(e.dataTransfer.files);
      if (files.length === 0) return;

      // 一時的なFileListを作成してhandleFileSelectを呼び出す
      const dataTransfer = new DataTransfer();
      files.forEach((file) => dataTransfer.items.add(file));
      const fakeEvent = {
        target: { files: dataTransfer.files },
      } as React.ChangeEvent<HTMLInputElement>;
      handleFileSelect(fakeEvent);
    },
    [disabled, uploading, handleFileSelect],
  );

  return (
    <div className="flex flex-wrap gap-4 items-start">
      {/* 既存の画像プレビュー */}
      {imageUrl.map((url, index) => (
        <div key={index} className="relative group">
          <div
            className={cn(
              aspectRatio === 'square'
                ? 'aspect-square w-32'
                : aspectRatio === 'auto'
                  ? 'w-48'
                  : 'aspect-video w-48',
              shape === 'circle' ? 'rounded-full' : 'rounded-lg',
              'overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800',
            )}
          >
            <img
              src={resolveImageUrl(url)}
              alt={`Uploaded image ${index + 1}`}
              className={cn(
                'w-full',
                aspectRatio === 'auto' ? 'h-auto object-contain' : 'h-full object-cover',
              )}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={() => handleRemoveImage(index)}
              className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              aria-label="画像を削除"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ))}

      {/* アップロードエリア */}
      {imageUrl.length < maxImages && (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={cn(
            aspectRatio === 'square'
              ? 'w-32 aspect-square'
              : aspectRatio === 'auto'
                ? 'w-48 h-24'
                : 'w-48 aspect-video',
            'border-2 border-dashed flex flex-col items-center justify-center text-center transition-colors',
            shape === 'circle' ? 'rounded-full' : 'rounded-lg',
            disabled || uploading
              ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 cursor-not-allowed'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800 cursor-pointer',
          )}
          onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            disabled={disabled || uploading}
            className="hidden"
          />
          {uploading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 dark:border-white"></div>
          ) : (
            <>
              <Upload className="w-5 h-5 text-gray-400 dark:text-gray-500" />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">追加</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
