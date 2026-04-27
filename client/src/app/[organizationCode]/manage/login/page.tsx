'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/store/useAuthStore';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema, LoginInput } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/common/Form';

import { getAdminPath } from '@/lib/routes';
import { extractErrorMessage } from '@/lib/error-utils';
import { generalOrganizationControllerGetOrganization } from '@/api/generated/general/general';

export default function LoginPage() {
  const [serverError, setServerError] = useState('');
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const [organizationName, setOrganizationName] = useState('');
  const loginMutation = useLogin(organizationCode);

  useEffect(() => {
    generalOrganizationControllerGetOrganization(organizationCode)
      .then((org) => setOrganizationName(org.name))
      .catch(() => {});
  }, [organizationCode]);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setServerError('');
    try {
      await loginMutation.mutateAsync({
        organizationCode,
        data: { email: data.email, password: data.password },
      });
      router.push(getAdminPath(organizationCode));
    } catch (err: any) {
      const errorMessage = extractErrorMessage(err, 'ログインに失敗しました');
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
              <CardTitle className="text-lg font-medium text-gray-600">ログイン</CardTitle>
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
                        disabled={loginMutation.isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>パスワード</FormLabel>
                    <FormControl>
                      <Input type="password" disabled={loginMutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-400"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? 'ログイン中...' : 'ログイン'}
              </Button>
            </form>
          </Form>

          <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm text-amber-700">
            管理画面はPCもしくはタブレットにてご利用ください。
          </div>

          <div className="mt-4 text-center text-sm">
            <Link
              href={`/${organizationCode}/manage/password-reset`}
              className="text-primary hover:underline"
            >
              パスワードを忘れた
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
