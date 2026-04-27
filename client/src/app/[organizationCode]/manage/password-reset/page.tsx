'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRequestPasswordReset } from '@/hooks/useAuth';
import { passwordResetRequestSchema, PasswordResetRequestInput } from '@/lib/schemas';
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

export default function PasswordResetRequestPage() {
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const [organizationName, setOrganizationName] = useState('');
  const requestPasswordResetMutation = useRequestPasswordReset(organizationCode);

  useEffect(() => {
    generalOrganizationControllerGetOrganization(organizationCode)
      .then((org) => setOrganizationName(org.name))
      .catch(() => {});
  }, [organizationCode]);

  const form = useForm<PasswordResetRequestInput>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: PasswordResetRequestInput) => {
    setServerError('');
    setSuccessMessage('');
    try {
      await requestPasswordResetMutation.mutateAsync({
        organizationCode,
        data: { email: data.email },
      });
      setSuccessMessage('パスワードリセット用のメールを送信しました。メールをご確認ください。');
    } catch (err: any) {
      const errorMessage = extractErrorMessage(err, 'パスワードリセットリクエストに失敗しました');
      setServerError(errorMessage);
    }
  };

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
              <CardDescription className="mt-2">
                登録されているメールアドレスを入力してください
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>メールアドレス</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="name@example.com"
                        disabled={requestPasswordResetMutation.isPending}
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
                disabled={requestPasswordResetMutation.isPending}
              >
                {requestPasswordResetMutation.isPending
                  ? '送信中...'
                  : 'パスワードリセットメールを送信'}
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
