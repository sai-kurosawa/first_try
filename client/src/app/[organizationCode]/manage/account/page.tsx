'use client';

import { useState, useEffect } from 'react';
import { Save, User, Mail, Lock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import {
  useEmployeeControllerFindOne,
  useEmployeeControllerUpdateMyAccount,
  getEmployeeControllerFindOneQueryKey,
} from '@/api/generated/employees/employees';
import { useQueryClient } from '@tanstack/react-query';
import { UpdateEmployeeDto } from '@/api/model/updateEmployeeDto';
import { extractErrorMessage } from '@/lib/error-utils';
import { generalOrganizationControllerGetOrganization } from '@/api/generated/general/general';

export default function AccountPage() {
  const { user, organizationCode } = useAdminAuth();
  const queryClient = useQueryClient();

  // 現在の従業員情報を取得
  const { data: employeeData, isLoading: isLoadingEmployee } = useEmployeeControllerFindOne(
    organizationCode,
    user?.employeeId || '',
    {
      query: {
        enabled: !!user?.employeeId,
      },
    },
  );

  const [organizationName, setOrganizationName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    generalOrganizationControllerGetOrganization(organizationCode)
      .then((org) => setOrganizationName(org.name))
      .catch(() => {});
  }, [organizationCode]);

  // 従業員データが読み込まれたらフォームに設定
  useEffect(() => {
    if (employeeData) {
      setName(employeeData.name || '');
      setEmail(employeeData.email || '');
    }
  }, [employeeData]);

  // 自分自身のアカウント更新エンドポイントを使用
  const updateAccountMutation = useEmployeeControllerUpdateMyAccount({
    mutation: {
      onSuccess: () => {
        setSuccessMessage('アカウント情報を更新しました');
        setPassword('');
        setConfirmPassword('');
        // キャッシュを無効化して再取得
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindOneQueryKey(organizationCode, user?.employeeId || ''),
        });
        setTimeout(() => setSuccessMessage(''), 3000);
      },
      onError: (error: any) => {
        const errorMessage = extractErrorMessage(error, 'アカウント情報の更新に失敗しました');
        setErrors({ email: errorMessage });
      },
    },
  });

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'お名前を入力してください';
    }

    if (!email.trim()) {
      newErrors.email = 'メールアドレスを入力してください';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = '有効なメールアドレスを入力してください';
    }

    if (password) {
      if (password.length < 8) {
        newErrors.password = 'パスワードは8文字以上で入力してください';
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = 'パスワードが一致しません';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setErrors({});
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    try {
      // 自分自身のアカウント更新エンドポイントを使用
      await updateAccountMutation.mutateAsync({
        organizationCode,
        data: {
          name: name.trim(),
          email: email.trim(),
          ...(password ? { password } : {}),
        },
      });
    } catch (error) {
      // エラーはonErrorで処理される
    }
  };

  if (isLoadingEmployee) {
    return (
      <EmployeeLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-gray-500">読み込み中...</div>
        </div>
      </EmployeeLayout>
    );
  }

  return (
    <EmployeeLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">アカウント設定</h1>
            <p className="text-sm text-gray-500 mt-1">
              お名前、メールアドレス、パスワードを変更できます
            </p>
          </div>
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {successMessage}
          </div>
        )}

        <div className="space-y-6">
          {/* アカウント情報 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                アカウント情報
              </CardTitle>
              <CardDescription>ログイン中のアカウント情報を変更します</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">組織</label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md">
                  {organizationName
                    ? `${organizationName} (${organizationCode})`
                    : organizationCode}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  お名前 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  placeholder="お名前を入力"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  メールアドレス <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  placeholder="メールアドレスを入力"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">権限</label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md">
                  {employeeData?.isOwner ? 'オーナー' : 'スタッフ'}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSubmit} disabled={updateAccountMutation.isPending}>
                  <Save className="h-4 w-4 mr-2" />
                  {updateAccountMutation.isPending ? '保存中...' : 'アカウント情報を保存'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* パスワード変更 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-5 w-5 mr-2" />
                パスワード変更
              </CardTitle>
              <CardDescription>
                パスワードを変更する場合は、新しいパスワードを入力してください
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  新しいパスワード
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  placeholder="新しいパスワードを入力（8文字以上）"
                  className={errors.password ? 'border-red-500' : ''}
                />
                {errors.password && (
                  <p className="text-sm text-red-500 mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.password}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  パスワードを変更しない場合は、この欄を空のままにしてください
                </p>
              </div>

              {password && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    新しいパスワード（確認） <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword)
                        setErrors({ ...errors, confirmPassword: undefined });
                    }}
                    placeholder="新しいパスワードを再入力"
                    className={errors.confirmPassword ? 'border-red-500' : ''}
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-500 mt-1 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleSubmit}
                  disabled={updateAccountMutation.isPending || !password}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateAccountMutation.isPending ? '保存中...' : 'パスワードを変更'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </EmployeeLayout>
  );
}
