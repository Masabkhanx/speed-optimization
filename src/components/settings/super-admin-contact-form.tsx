import Button from '@/components/ui/button';
import Input from '@/components/ui/forms/input';
import TextArea from '@/components/ui/forms/text-area';
import { useContact } from '@/framework/user';
import type { CreateContactUsInput } from '@/types';
import { yupResolver } from '@hookform/resolvers/yup';
import classNames from 'classnames';
import { useTranslation } from 'next-i18next';
import { useForm } from 'react-hook-form';
import { twMerge } from 'tailwind-merge';
import * as yup from 'yup';
import Checkbox from '../ui/forms/checkbox/checkbox';

const superAdminContactFormSchema = yup.object().shape({
  name: yup.string().required('error-name-required'),
  email: yup
    .string()
    .email('error-email-format')
    .required('error-email-required'),
  subject: yup.string().required('error-subject-required'),
  description: yup.string().required('error-description-required'),
  isChecked: yup.boolean(),
});

type SuperAdminContactFormProps = {
  variant?: 'default' | 'drawer';
  shopId?: string | number;
  emailTo?: string;
};

const SuperAdminContactForm: React.FC<SuperAdminContactFormProps> = ({
  variant = 'default',
  shopId,
  emailTo,
}) => {
  const { t, i18n } = useTranslation('common');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateContactUsInput>({
    shouldUnregister: true,
    resolver: yupResolver(superAdminContactFormSchema),
  });
  const { mutate, isLoading } = useContact({ reset });

  async function onSubmit(values: CreateContactUsInput) {
    // Attach optional routing hints for backend (shop-specific recipients)
    const payload: any = { ...values };
    if (shopId) payload.shop_id = shopId;
    if (emailTo) payload.emailTo = emailTo;
    // Pass language for backend localization
    payload.language = i18n?.language || 'en';
    mutate(payload);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div
        className={twMerge(
          classNames(
            'grid grid-cols-1 gap-5',
            variant === 'default' ? 'sm:grid-cols-2' : '',
          ),
        )}
      >
        <Input
          label={t('text-name')}
          {...register('name')}
          variant="outline"
          error={t(errors.name?.message!)}
          disabled={isLoading}
          placeholder={t('placeholder-your-name')}
        />
        <Input
          label={t('text-email')}
          {...register('email')}
          type="email"
          variant="outline"
          error={t(errors.email?.message!)}
          disabled={isLoading}
          placeholder={t('placeholder-your-email')}
        />
      </div>
      <Input
        label={t('text-subject')}
        {...register('subject')}
        variant="outline"
        className="my-5"
        error={t(errors.subject?.message!)}
        disabled={isLoading}
        placeholder={t('placeholder-subject')}
      />
      <TextArea
        label={t('text-description')}
        {...register('description')}
        variant="outline"
        className="my-5"
        error={t(errors.description?.message!)}
        disabled={isLoading}
        placeholder={t('placeholder-message')}
        maxLength={150}
      />

      <Checkbox
        label={t('text-hear-from-us')}
        {...register('isChecked')}
        className="text-[#1F2937] text-base font-medium"
        error={t(errors.isChecked?.message)}
      />

      <div className="text-center mt-8">
        <Button
          loading={isLoading}
          disabled={isLoading}
          size="big"
          className="text-sm font-bold uppercase"
        >
          {t('text-for-send-message')}
        </Button>
      </div>
    </form>
  );
};

export default SuperAdminContactForm;
