import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import * as yup from 'yup';
import { Form } from '@/components/ui/forms/form';
import Input from '@/components/ui/forms/input';
import PasswordInput from '@/components/ui/forms/password-input';
import Button from '@/components/ui/button';
import Alert from '@/components/ui/alert';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { useLogin } from '@/framework/user';
import { useSettings,useGlobalSettings, useShopDetails } from '@/framework/settings';
import { Routes } from '@/config/routes';
import { MobileIcon } from '@/components/icons/mobile-icon';
import { GoogleIcon } from '@/components/icons/google';
import { AppleIcon } from '@/components/icons/devices';
import { AnonymousIcon } from '@/components/icons/anonymous-icon';
import OtpModal from './OtpemailModal';
import type { LoginUserInput } from '@/types';
import { signIn } from 'next-auth/react';
import Logo from '../ui/logo';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';

const loginFormSchema = yup.object().shape({
  email: yup.string().email('error-email-format').required('error-email-required'),
  password: yup.string().required('error-password-required'),
});

function LoginForm() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { closeModal, openModal } = useModalAction();
  const { settings } = useSettings();

  const { mutate: login, isLoading, serverError, setServerError } = useLogin();

  const [isOtpMode, setIsOtpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const { globalSettings } = useGlobalSettings();
  const globalSetting = JSON.parse(localStorage.getItem('GLOBAL_SETTINGS') || '{}');
  const isCheckout = router.pathname.includes('checkout');
  const guestCheckout = globalSettings?.guestCheckout ?? false;
   const language = Cookies.get('NEXT_LOCALE');
  const initialLanguage = language || 'en';

  // Resolve current shop id from router or fallback to 1
  const shopSlugOrId = (router.query.shop as string) || '1';
  const { shopDetails } = useShopDetails(shopSlugOrId);
  const resolvedShopId = shopDetails?.id ?? shopSlugOrId;
  const handleLoginSubmit = async ({ email, password }: { email: string; password: string }) => {
    setEmail(email);
    setPassword(password);
    login(
      {
        email,
        password,
        otpTrigger: globalSettings.CustomerOtptrigger ?? false,
        otp: null,
        language: initialLanguage,
        shop_id: resolvedShopId,
      },
      {
        onSuccess: (data: any) => {
          if (data?.requiresOtp) {
            setServerError('');
            toast.info(t('PICKBAZAR_MESSAGE.EMAIL_SENT_SUCCESSFUL'));
           // setServerError(t('PICKBAZAR_MESSAGE.EMAIL_SENT_SUCCESSFUL'));
            setIsOtpMode(true);
          }
        },
        onError: (err) => {
          console.error('Login failed:', err);
          toast.error('Login failed. Please check your credentials.');
        },
      }
    );
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(
      {
        email,
        password,
        otpTrigger: true,
        otp,
        shop_id: resolvedShopId,
      },
      {
        onSuccess: (data: any) => {
          if (!data.token) {
            setServerError(data?.message);
          }
        },
        onError: (err) => {
          console.error('OTP verification failed:', err);
        },
      }
    );
  };

  const resendOtp = () => {
    setServerError('');
    login(
      {
        email,
        password,
        otpTrigger: true,
        otp: null,
        shop_id: resolvedShopId,
      },
      {
        onSuccess: (data) => {
          if (data?.requiresOtp) {
            //setServerError(t('PICKBAZAR_MESSAGE.EMAIL_SENT_SUCCESSFUL'));
            //toast.info('OTP resent to your email.');
            setServerError('');
            toast.info(t('PICKBAZAR_MESSAGE.EMAIL_SENT_SUCCESSFUL'));
          }
        },
        onError: (err) => {
          setServerError(t('error-otp-resend'));
          toast.error('Failed to resend OTP.');
        },
      }
    );
  };


  return (
    <>


      {!isOtpMode ? (
        <div>
          <p className="mt-4 mb-8 text-sm text-center text-body sm:mt-5 sm:mb-10 md:text-base">
            {t('login-helper')}
          </p>

          {serverError && (
            <Alert
              variant="error"
              message={t(serverError)}
              className="mb-6"
              closeable
              onClose={() => setServerError(null)}
            />
          )}

          <Form<LoginUserInput> onSubmit={handleLoginSubmit} validationSchema={loginFormSchema}>
            {({ register, formState: { errors } }) => (
              <>
                <Input
                  label={t('text-email')}
                  {...register('email')}
                  type="email"
                  variant="outline"
                  className="mb-5"
                  error={t(errors.email?.message!)}
                />
                <PasswordInput
                  label={t('text-password')}
                  {...register('password')}
                  error={t(errors.password?.message!)}
                  variant="outline"
                  className="mb-5"
                  forgotPageRouteOnClick={() => openModal('FORGOT_VIEW')}
                />
                <Button className="w-full h-11 sm:h-12" loading={isLoading} disabled={isLoading}>
                  {t('text-login')}
                </Button>
              </>
            )}
          </Form>
        </div>
      ) : (
        <div>
          <p className="mt-4 mb-8 text-sm text-center text-body sm:mt-5 sm:mb-10 md:text-base">
            {t('Login OTP Verify')}
          </p>

          {serverError && (
            <Alert
              variant="error"
              message={t(serverError)}
              className="mb-6"
              closeable
              onClose={() => setServerError(null)}
            />
          )}

          <form onSubmit={handleOtpSubmit}>
            <p className="text-sm text-gray-600 mb-4">
                {t("We'-ve-sent-a-one-time-code-to")} <strong>{email}</strong> {t('Please-check-your-inbox')}
            </p>
            <Input
              name="otp"
              type="text"
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
                placeholder={t('Enter-6-digit-OTP')}
              maxLength={6}
              required
              className="mb-4"
            />
            <a
              href='javascript:void(0);'
              onClick={resendOtp}
              className="text-accent underline text-sm bg-transparent"
            >
              {t('Resend OTP')}
            </a>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsOtpMode(false)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={otp.length !== 6 || isLoading}>
                  {t('Verify-OTP')}
              </Button>
            </div>
          </form>
        </div>
      )}

      {!isOtpMode && (
        <>
          {/* Divider */}
          <div className="relative flex flex-col items-center justify-center mt-8 mb-6 text-sm text-heading sm:mt-11 sm:mb-8">
            <hr className="w-full" />
            <span className="absolute -top-2.5 bg-light px-2 ltr:left-2/4 ltr:-ml-4 rtl:right-2/4 rtl:-mr-4">
              {t('text-or')}
            </span>
          </div>

          {/* Social Login + Guest Checkout */}
          <div className="grid grid-cols-1 gap-4 mt-2">
            {(globalSettings?.enableAppleLogin ?? false) && (
              <Button
                className="!bg-social-apple !text-light hover:!bg-social-apple-hover"
                disabled={isLoading}
                onClick={() => signIn('apple', { callbackUrl: router.asPath })}
              >
              <AppleIcon className="w-4 h-4 ltr:mr-3 rtl:ml-3" />
              {t('text-login-apple')}
            </Button>
            )}

            {(globalSettings?.enableGoogleLogin ?? false) && (
              <Button
                className="!bg-social-google !text-light hover:!bg-social-google-hover"
                disabled={isLoading}
                onClick={() => signIn('google', { callbackUrl: router.asPath })}
              >
                <GoogleIcon className="w-4 h-4 ltr:mr-3 rtl:ml-3" />
                {t('text-login-google')}
              </Button>
            )}

            {(globalSettings?.enablePhoneLogin ?? false) && (
            <Button
              className="h-11 w-full !bg-gray-500 !text-light hover:!bg-gray-600 sm:h-12"
              disabled={isLoading}
              onClick={() => openModal('OTP_LOGIN')}
            >
              <MobileIcon className="h-5 text-light ltr:mr-2 rtl:ml-2" />
              {t('text-login-mobile')}
            </Button>
            )}

            {isCheckout && guestCheckout && (
              <Button
                className="h-11 w-full !bg-pink-700 !text-light hover:!bg-pink-800 sm:h-12"
                disabled={isLoading}
                onClick={() => router.push(Routes.checkoutGuest)}
              >
                <AnonymousIcon className="h-6 text-light ltr:mr-2 rtl:ml-2" />
                {t('text-guest-checkout')}
              </Button>
            )}
          </div>

          {/* Register */}
          <div className="relative flex flex-col items-center justify-center mt-8 mb-6 text-sm text-heading sm:mt-11 sm:mb-8">
            <hr className="w-full" />
          </div>
          <div className="text-sm text-center text-body sm:text-base">
            {t('text-no-account')}{' '}
            <button
              onClick={() => openModal('REGISTER')}
              className="font-semibold underline transition-colors duration-200 text-accent hover:text-accent-hover hover:no-underline focus:text-accent-hover focus:no-underline focus:outline-0 ltr:ml-1 rtl:mr-1"
            >
              {t('text-register')}
            </button>
          </div>
        </>
      )}

    </>
  );
}



export default function LoginView() {
  const { t } = useTranslation('common');
  return (
    <div className="flex h-full min-h-screen w-screen flex-col justify-center bg-light py-6 px-5 sm:p-8 md:h-auto md:min-h-0 md:max-w-[480px] md:rounded-xl">
      <div className="flex justify-center">
        <Logo />
      </div>

      <LoginForm />
    </div>
  );
}
