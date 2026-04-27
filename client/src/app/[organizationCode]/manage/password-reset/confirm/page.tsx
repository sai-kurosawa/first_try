'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useConfirmPasswordReset } from '@/hooks/useAuth';
import { passwordResetConfirmSchema, PasswordResetConfirmInput } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/common/Form';
import { extractErrorMessage } from '@/lib/error-utils';
import { generalOrganizationControllerGetOrganization } from '@/api/generated/general/general';

export default function PasswordResetConfirmPage() {
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const organizationCode = params.organizationCode as string;
  const [organizationName, setOrganizationName] = useState('');
  const token = searchParams.get('token');

  useEffect(() => {
    generalOrganizationControllerGetOrganization(organizationCode)
      .then((org) => setOrganizationName(org.name))
      .catch(() => {});
  }, [organizationCode]);
  const confirmPasswordResetMutation = useConfirmPasswordReset(organizationCode);

  const form = useForm<PasswordResetConfirmInput>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: {
      token: token || '',
      newPassword: '',
    },
  });

  useEffect(() => {
    if (token) {
      form.setValue('token', token);
    }
  }, [token, form]);

  const onSubmit = async (data: PasswordResetConfirmInput) => {
    setServerError('');
    setSuccessMessage('');
    try {
      await confirmPasswordResetMutation.mutateAsync({
        organizationCode,
        data: { token: data.token, newPassword: data.newPassword },
      });
      setSuccessMessage(
        'パスワードが正常にリセットされました。ログインページからログインしてください。',
      );
      setTimeout(() => {
        router.push(`/${organizationCode}/manage/login`);
      }, 2000);
    } catch (err: any) {
      const errorMessage = extractErrorMessage(
        err,
        'パスワードリセットに失敗しました。トークンが無効または期限切れの可能性があります。',
      );
      setServerError(errorMessage);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex flex-col items-center gap-4 mb-2">
              <img src="/logo.png" alt="First Try" className="h-12 w-auto" />
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">First Try</h1>
                <CardTitle className="text-lg font-medium text-gray-600">
                  パスワードリセット
                </CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded mb-4 text-sm">
              無効なリセットリンクです。メールから正しいリンクをクリックしてください。
            </div>
            <div className="mt-6 text-center text-sm">
              <Link
                href={`/${organizationCode}/manage/password-reset`}
                className="text-primary hover:underline"
              >
                パスワードリセットを再度リクエスト
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex flex-col items-center gap-4 mb-2">
            <img src="/logo.png" alt="First Try" className="h-12 w-auto" />
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">First Try</h1>
              <CardTitle className="text-lg font-medium text-gray-600">
                新しいパスワードを設定
              </CardTitle>
              <CardDescription className="mt-2">
                新しいパスワードを入力してください（8文字以上）
              </CardDescription>
              <p className="text-sm text-gray-500 mt-1">
                組織:{' '}
                {organizationName ? `${organizationName} (${organizationCode})` : organizationCode}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {serverError && (
            <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded mb-4 text-sm">
              {serverError}
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4 text-sm">
              {successMessage}
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>新しいパスワード</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="8文字以上"
                        disabled={confirmPasswordResetMutation.isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-400"
                disabled={confirmPasswordResetMutation.isPending || !!successMessage}
              >
                {confirmPasswordResetMutation.isPending
                  ? '設定中...'
                  : successMessage
                    ? 'リダイレクト中...'
                    : 'パスワードを設定'}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center text-sm">
            <Link
              href={`/${organizationCode}/manage/login`}
              className="text-primary hover:underline"
            >
              ログインページに戻る
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
