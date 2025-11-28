import Button from '@/components/ui/button';
import PasswordInput from '@/components/ui/forms/password-input';
import type { ChangePasswordUserInput } from '@/types';
import { useTranslation } from 'next-i18next';
import { Form } from '@/components/ui/forms/form';
import { useChangePassword } from '@/framework/user';
import * as yup from 'yup';
import { useModalAction } from '../ui/modal/modal.context';

export const changePasswordSchema = yup.object().shape({
  oldPassword: yup.string().required('error-old-password-required'),
  newPassword: yup.string().required('error-new-password-required'),
  passwordConfirmation: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'error-match-passwords')
    .required('error-confirm-password'),
});

export default function ProfileChangePasswordForm() {
  const { t } = useTranslation('common');
  const { closeModal } = useModalAction();
  const {
    mutate: changePassword,
    isLoading: loading,
    formError,
  } = useChangePassword({
  onSuccess: () => {
    closeModal();
  },
});

  function onSubmit({ newPassword, oldPassword }: ChangePasswordUserInput) {
    changePassword({
      oldPassword,
      newPassword,
    });
  }

  return (
    <div className="t_profileChangePw_pop flex h-full min-h-screen w-screen flex-col justify-center bg-light py-6 px-5 sm:p-5 md:h-auto md:min-h-0 md:max-w-[480px] md:rounded-xl main-sec-adjust">
      <h1 className="mb-4 text-lg font-semibold text-center text-heading sm:mb-6">
        {t('change-password')}
      </h1>
    <Form<ChangePasswordUserInput & { passwordConfirmation: string }>
      onSubmit={onSubmit}
      validationSchema={changePasswordSchema}
      className="flex flex-col"
      serverError={formError}
    >
      {({ register, formState: { errors } }) => (
        <>
          <PasswordInput
            label={t('text-old-password')}
            {...register('oldPassword')}
            error={t(errors.oldPassword?.message!)}
            className="mb-5"
            variant="outline"
          />
          <PasswordInput
            label={t('text-new-password')}
            {...register('newPassword')}
            error={t(errors.newPassword?.message!)}
            className="mb-5"
            variant="outline"
          />
          <PasswordInput
            label={t('text-confirm-password')}
            {...register('passwordConfirmation')}
            error={t(errors.passwordConfirmation?.message!)}
            className="mb-5"
            variant="outline"
          />
          <Button
            loading={loading}
            disabled={loading}
          >
            {t('text-submit')}
          </Button>
        </>
      )}
    </Form>
    </div>
  );
}
