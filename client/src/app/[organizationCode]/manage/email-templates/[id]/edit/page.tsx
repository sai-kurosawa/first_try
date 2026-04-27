'use client';

import { useMemo, useState, useCallback } from 'react';
import {
  useMailTemplateControllerFindOne,
  useMailTemplateControllerUpdate,
  useMailTemplateControllerRemove,
  getMailTemplateControllerFindAllQueryKey,
  getMailTemplateControllerFindOneQueryKey,
} from '@/api/generated/mail-templates/mail-templates';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  mailTemplateUpdateSchema,
  mailTemplateUpdateFields,
  MailTemplateUpdateFormData,
} from '@/lib/mail-template-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { DEFAULT_MAIL_TEMPLATE } from '@/constants/mail-template-defaults';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { TestMailSendSection } from '@/components/mail-template/TestMailSendSection';

export default function EditMailTemplatePage() {
  const { organizationCode, id } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();
  const [appliedDefaults, setAppliedDefaults] = useState(false);

  const { data, isLoading, error } = useMailTemplateControllerFindOne(organizationCode, id, {
    storeId: selectedStoreId || '',
  });

  const updateMailTemplateMutation = useMailTemplateControllerUpdate({
    mutation: {
      onSuccess: () => {
        setAppliedDefaults(false);
        queryClient.invalidateQueries({
          queryKey: getMailTemplateControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getMailTemplateControllerFindOneQueryKey(organizationCode, id, {
            storeId: selectedStoreId || '',
          }),
        });
      },
    },
  });

  const deleteMailTemplateMutation = useMailTemplateControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getMailTemplateControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const defaultValues = useMemo((): MailTemplateUpdateFormData | undefined => {
    if (!data) return undefined;
    if (appliedDefaults) {
      return {
        name: data.name || '',
        titleTemplate: DEFAULT_MAIL_TEMPLATE.titleTemplate,
        bodyTemplate: DEFAULT_MAIL_TEMPLATE.bodyTemplate,
        isActive: data.isActive ?? true,
      };
    }
    return {
      name: data.name || '',
      titleTemplate: data.titleTemplate || '',
      bodyTemplate: data.bodyTemplate || '',
      isActive: data.isActive ?? true,
    };
  }, [data, appliedDefaults]);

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
        data={data}
        schema={mailTemplateUpdateSchema}
        defaultValues={defaultValues}
        showDuplicateButton={true}
        headerActions={headerActions}
        onSubmit={async (formData) => {
          await updateMailTemplateMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              name: formData.name,
              titleTemplate: formData.titleTemplate,
              bodyTemplate: formData.bodyTemplate,
              isActive: formData.isActive,
            },
          });
        }}
        onDelete={async () => {
          await deleteMailTemplateMutation.mutateAsync({ organizationCode, id });
        }}
        afterFields={({ getValues }) => (
          <TestMailSendSection
            organizationCode={organizationCode}
            storeId={selectedStoreId || ''}
            getTitleTemplate={() => getValues().titleTemplate}
            getBodyTemplate={() => getValues().bodyTemplate}
          />
        )}
        isLoading={isLoading}
        isPending={updateMailTemplateMutation.isPending || deleteMailTemplateMutation.isPending}
        error={
          (error as Error | null | undefined) ??
          (updateMailTemplateMutation.error as Error | null | undefined) ??
          (deleteMailTemplateMutation.error as Error | null | undefined) ??
          null
        }
        fields={mailTemplateUpdateFields}
      />
    </EmployeeLayout>
  );
}
