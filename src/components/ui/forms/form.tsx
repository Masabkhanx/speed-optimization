import type {
  UseFormReturn,
  SubmitHandler,
  UseFormProps,
  Path,
  FieldValues,
} from 'react-hook-form';
import type { Schema } from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
type ServerErrors<T> = {
  [Property in keyof T]: string | string[] | Record<string, any>;
};
type FormProps<TFormValues extends FieldValues> = {
  onSubmit: SubmitHandler<TFormValues>;
  children: (methods: UseFormReturn<TFormValues>) => React.ReactNode;
  useFormProps?: UseFormProps<TFormValues>;
  validationSchema?: Schema<TFormValues> | any;
  serverError?: ServerErrors<Partial<TFormValues>> | null;
  resetValues?: any | null;
  className?: string;
  [key: string]: unknown;
};

const normalizeServerError = (value: unknown): string => {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (value && typeof value === 'object') {
    const first = Object.values(value)[0];
    if (typeof first === 'string') {
      return first;
    }
    if (Array.isArray(first)) {
      return first[0] ?? '';
    }
  }
  return value ? String(value) : '';
};

export const Form = <
  TFormValues extends Record<string, any> = Record<string, any>,
>({
  onSubmit,
  children,
  useFormProps,
  validationSchema,
  serverError,
  resetValues,
  ...props
}: FormProps<TFormValues>) => {
  const methods = useForm<TFormValues>(
    //@ts-ignore
    {
      ...(!!validationSchema && { resolver: yupResolver(validationSchema) }),
      ...(!!useFormProps && useFormProps),
    },
  );
  useEffect(() => {
    if (serverError) {
      Object.entries(serverError).forEach(([key, value]) => {
        const message = normalizeServerError(value);
        if (message) {
          methods.setError(key as Path<TFormValues>, {
            type: 'manual',
            message,
          });
        }
      });
    }
  }, [serverError, methods]);

  useEffect(() => {
    if (methods?.formState?.isSubmitSuccessful && resetValues) {
      methods.reset(resetValues);
    }
  }, [methods?.formState?.isSubmitSuccessful]);
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} noValidate {...props}>
      {children(methods)}
    </form>
  );
};
