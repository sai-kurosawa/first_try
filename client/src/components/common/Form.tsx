import * as React from 'react';
import {
  useFormField as useShadcnFormField,
  Form as ShadcnForm,
  FormItem as ShadcnFormItem,
  FormLabel as ShadcnFormLabel,
  FormControl as ShadcnFormControl,
  FormDescription as ShadcnFormDescription,
  FormMessage as ShadcnFormMessage,
  FormField as ShadcnFormField,
} from '@/components/ui/form';

export const Form = ShadcnForm;
export const FormField = ShadcnFormField;
export const useFormField = useShadcnFormField;

export function FormItem(props: React.ComponentProps<typeof ShadcnFormItem>) {
  return <ShadcnFormItem {...props} />;
}

export function FormLabel(props: React.ComponentProps<typeof ShadcnFormLabel>) {
  return <ShadcnFormLabel {...props} />;
}

export function FormControl(props: React.ComponentProps<typeof ShadcnFormControl>) {
  return <ShadcnFormControl {...props} />;
}

export function FormDescription(props: React.ComponentProps<typeof ShadcnFormDescription>) {
  return <ShadcnFormDescription {...props} />;
}

export function FormMessage(props: React.ComponentProps<typeof ShadcnFormMessage>) {
  return <ShadcnFormMessage {...props} />;
}
