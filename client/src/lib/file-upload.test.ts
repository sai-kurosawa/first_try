import { uploadImage, FileUploadResponse } from './file-upload';
import { AXIOS_INSTANCE } from './axios';

// AXIOS_INSTANCEをモック
jest.mock('./axios', () => ({
  AXIOS_INSTANCE: {
    post: jest.fn(),
  },
}));

const mockAxiosInstance = AXIOS_INSTANCE as jest.Mocked<typeof AXIOS_INSTANCE>;

describe('file-upload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadImage', () => {
    it('should upload image file successfully', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const category = 'courses' as const;
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      const result = await uploadImage(organizationCode, file, category);

      expect(result).toBe('https://example.com/files/test.jpg');
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/${organizationCode}/manage/files/upload`,
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      // FormDataの内容を確認
      const formDataCall = mockAxiosInstance.post.mock.calls[0][1] as FormData;
      expect(formDataCall.get('file')).toBe(file);
      expect(formDataCall.get('category')).toBe(category);
    });

    it('should use default category "courses" when category is not provided', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      await uploadImage(organizationCode, file);

      const formDataCall = mockAxiosInstance.post.mock.calls[0][1] as FormData;
      expect(formDataCall.get('category')).toBe('courses');
    });

    it('should append file and category to FormData', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const category = 'courses' as const;
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      await uploadImage(organizationCode, file, category);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/${organizationCode}/manage/files/upload`,
        expect.any(FormData),
        expect.objectContaining({
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }),
      );

      const formDataCall = mockAxiosInstance.post.mock.calls[0][1] as FormData;
      expect(formDataCall.get('file')).toBe(file);
      expect(formDataCall.get('category')).toBe(category);
    });

    it('should use correct API endpoint with organizationCode', async () => {
      const organizationCode = 'my-org';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      await uploadImage(organizationCode, file);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/${organizationCode}/manage/files/upload`,
        expect.any(FormData),
        expect.any(Object),
      );
    });

    it('should set correct Content-Type header', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      await uploadImage(organizationCode, file);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
    });

    it('should return the URL from response data', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const expectedUrl = 'https://example.com/files/uploaded-image.jpg';
      const mockResponse: FileUploadResponse = {
        url: expectedUrl,
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      const result = await uploadImage(organizationCode, file);

      expect(result).toBe(expectedUrl);
    });

    it('should handle different file types', async () => {
      const organizationCode = 'org-123';
      const pngFile = new File(['test content'], 'test.png', { type: 'image/png' });
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/test.png',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      const result = await uploadImage(organizationCode, pngFile);

      expect(result).toBe('https://example.com/files/test.png');
      const formDataCall = mockAxiosInstance.post.mock.calls[0][1] as FormData;
      expect(formDataCall.get('file')).toBe(pngFile);
    });

    it('should propagate errors from axios', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const error = new Error('Network error');

      mockAxiosInstance.post.mockRejectedValueOnce(error);

      await expect(uploadImage(organizationCode, file)).rejects.toThrow('Network error');
    });

    it('should handle axios error responses', async () => {
      const organizationCode = 'org-123';
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      const axiosError = {
        response: {
          status: 400,
          data: { message: 'Invalid file type' },
        },
      };

      mockAxiosInstance.post.mockRejectedValueOnce(axiosError);

      await expect(uploadImage(organizationCode, file)).rejects.toEqual(axiosError);
    });

    it('should handle empty file', async () => {
      const organizationCode = 'org-123';
      const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' });
      const mockResponse: FileUploadResponse = {
        url: 'https://example.com/files/empty.jpg',
      };

      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockResponse,
      } as any);

      const result = await uploadImage(organizationCode, emptyFile);

      expect(result).toBe('https://example.com/files/empty.jpg');
      const formDataCall = mockAxiosInstance.post.mock.calls[0][1] as FormData;
      expect(formDataCall.get('file')).toBe(emptyFile);
    });

    it('should handle different organization codes', async () => {
      const organizationCodes = ['org-1', 'org-2', 'my-organization'];
      const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });

      for (const orgCode of organizationCodes) {
        const mockResponse: FileUploadResponse = {
          url: `https://example.com/files/${orgCode}/test.jpg`,
        };

        mockAxiosInstance.post.mockResolvedValueOnce({
          data: mockResponse,
        } as any);

        const result = await uploadImage(orgCode, file);

        expect(result).toBe(`https://example.com/files/${orgCode}/test.jpg`);
        expect(mockAxiosInstance.post).toHaveBeenCalledWith(
          `/${orgCode}/manage/files/upload`,
          expect.any(FormData),
          expect.any(Object),
        );
      }
    });
  });
});
