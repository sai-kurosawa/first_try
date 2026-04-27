'use client';

import { useMemo, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  useMailTemplateControllerCreate,
  useMailTemplateControllerFindOne,
  getMailTemplateControllerFindAllQueryKey,
} from '@/api/generated/mail-templates/mail-templates';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  mailTemplateCreateSchema,
  mailTemplateCreateFields,
  MailTemplateCreateFormData,
} from '@/lib/mail-template-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { DEFAULT_MAIL_TEMPLATE } from '@/constants/mail-template-defaults';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { TestMailSendSection } from '@/components/mail-template/TestMailSendSection';

export default function NewMailTemplatePage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { selectedStoreId } = useSelectedStoreStore();
  const searchParams = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');
  const [appliedDefaults, setAppliedDefaults] = useState(false);

  // 複製元のデータを取得
  const { data: duplicateData } = useMailTemplateControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const createMailTemplateMutation = useMailTemplateControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getMailTemplateControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/email-templates`);
      },
    },
  });

  const defaultValues: MailTemplateCreateFormData = useMemo(() => {
    if (appliedDefaults) {
      return {
        name: duplicateData?.name || '',
        titleTemplate: DEFAULT_MAIL_TEMPLATE.titleTemplate,
        bodyTemplate: DEFAULT_MAIL_TEMPLATE.bodyTemplate,
        isActive: duplicateData?.isActive ?? true,
      };
    }
    if (duplicateData) {
      // 複製データがある場合はそれを使用
      return {
        name: duplicateData.name || '',
        titleTemplate: duplicateData.titleTemplate || '',
        bodyTemplate: duplicateData.bodyTemplate || '',
        isActive: duplicateData.isActive ?? true,
      };
    }
    // 通常の新規作成
    return {
      name: '',
      titleTemplate: '',
      bodyTemplate: '',
      isActive: true,
    };
  }, [duplicateData, appliedDefaults]);

  const handleResetToDefault = useCallback(() => {
    if (window.confirm('件名と本文をデフォルトテンプレートに戻しますか？')) {
      setAppliedDefaults(true);
    }
  }, []);

  const headerActions = useCallback(
    ({ isPending: pending }: { data?: any; isPending?: boolean }) => (
      <Button
        type="button"
        variant="outline"
        size="default"
        onClick={handleResetToDefault}
        disabled={pending}
        className="flex items-center gap-2"
      >
        <RotateCcw className="h-4 w-4" />
        デフォルトに戻す
      </Button>
    ),
    [handleResetToDefault],
  );

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="メールテンプレート"
        resourceName="email-templates"
        schema={mailTemplateCreateSchema}
        defaultValues={defaultValues}
        headerActions={headerActions}
        onSubmit={async (formData) => {
          await createMailTemplateMutation.mutateAsync({
            organizationCode,
            data: {
              name: formData.name,
              titleTemplate: formData.titleTemplate,
              bodyTemplate: formData.bodyTemplate,
              storeId: selectedStoreId || '',
              isActive: formData.isActive,
            },
          });
        }}
        afterFields={({ getValues }) => (
          <TestMailSendSection
            organizationCode={organizationCode}
            storeId={selectedStoreId || ''}
            getTitleTemplate={() => getValues().titleTemplate}
            getBodyTemplate={() => getValues().bodyTemplate}
          />
        )}
        isLoading={false}
        isPending={createMailTemplateMutation.isPending}
        error={createMailTemplateMutation.error as unknown as Error}
        fields={mailTemplateCreateFields}
      />
    </EmployeeLayout>
  );
}
