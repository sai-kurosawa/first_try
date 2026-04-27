import { AXIOS_INSTANCE } from './axios';

export interface FileUploadResponse {
  url: string;
}

/**
 * 画像ファイルをアップロード
 * @param organizationCode 組織コード
 * @param file アップロードするファイル
 * @param category カテゴリ（デフォルト: 'courses'）
 * @returns アップロードされたファイルのURL
 */
export async function uploadImage(
  organizationCode: string,
  file: File,
  category: 'courses' | 'stores' | 'organizations' = 'courses',
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);

  const response = await AXIOS_INSTANCE.post<FileUploadResponse>(
    `/${organizationCode}/manage/files/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );

  return response.data.url;
}
