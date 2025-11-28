import { signIn } from 'next-auth/react';
import Logo from '@/components/ui/logo';
import Alert from '@/components/ui/alert';
import Input from '@/components/ui/forms/input';
import PasswordInput from '@/components/ui/forms/password-input';
import Button from '@/components/ui/button';
import { useTranslation } from 'next-i18next';
import * as yup from 'yup';
import { GoogleIcon } from '@/components/icons/google';
import { AppleIcon } from '@/components/icons/devices';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { MobileIcon } from '@/components/icons/mobile-icon';
import { Envelope } from '@/components/icons/enveloper';
import { Form } from '@/components/ui/forms/form';
import { useLogin } from '@/framework/user';
import type { LoginUserInput } from '@/types';
import { AnonymousIcon } from '@/components/icons/anonymous-icon';
import { useRouter } from 'next/router';
import { Routes } from '@/config/routes';
import { useSettings, useGlobalSettings, useShopDetails } from '@/framework/settings';
import { useState } from 'react';

const loginFormSchema = yup.object().shape({
    email: yup
        .string()
        .email('error-email-format')
        .required('error-email-required'),
    password: yup.string().required('error-password-required'),
});
function LoginFormCheckout() {
    const { t } = useTranslation('common');
    const router = useRouter();
    const { openModal } = useModalAction();
    const { settings, isLoading: settingLoading } = useSettings();
    const { globalSettings } = useGlobalSettings();
    const isCheckout = router.pathname.includes('checkout');
    const { mutate: login, isLoading, serverError, setServerError } = useLogin();

    const [openForm,setOpenForm]=useState('none');

    const toggleValue = () => {
        setOpenForm(prev => (prev === 'none' ? 'block' : 'none'));
    };

    const guestCheckout = globalSettings?.guestCheckout;
    const enableGoogleLogin = globalSettings?.enableGoogleLogin ?? false;
    const enableAppleLogin = globalSettings?.enableAppleLogin ?? false;
    const enablePhoneLogin = globalSettings?.enablePhoneLogin ?? false;

    // Resolve current shop id and include it in login
    const shopSlugOrId = (router.query.shop as string) || '1';
    const { shopDetails } = useShopDetails(shopSlugOrId);
    const resolvedShopId = shopDetails?.id ?? shopSlugOrId;

    function onSubmit({ email, password }: LoginUserInput) {
        login({
            email,
            password,
            shop_id: resolvedShopId,
            otpTrigger: false,
        });
    }

    return (
        <>
            {serverError && (
              <Alert
                variant="error"
                message={t(serverError)}
                className="mb-6"
                closeable={true}
                onClose={() => setServerError(null)}
              />
            )}
            <div className="text-sm text-center text-body sm:text-base">
                <h2 className="text-heading checkout_left_sctn_hdng"><span>{t('text-signup-or-login')}{' '}</span>
                <span className="checkout_sm_heading">{t('text-no-account')}{' '}</span>
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        openModal('REGISTER');
                    }}
                    className="font-semibold underline transition-colors duration-200 text-accent hover:text-accent-hover hover:no-underline focus:text-accent-hover focus:no-underline focus:outline-0 ltr:ml-1 rtl:mr-1 checkout_sm_heading"
                >
                    {t('text-register')}
                </a></h2>
                
            </div>
             {/* <div className="grid grid-cols-1 gap-4 mt-2 login_option_box"> */}
            <div className="grid grid-cols-1 gap-4 mt-2 login_option_box">
                {enableAppleLogin && (
                  <Button
                    className="!bg-social-apple !text-light hover:!bg-social-apple-hover"
                    disabled={isLoading}
                    onClick={() => signIn('apple', { callbackUrl: router.asPath })}
                  >
                    <div className="social_icon_text_wrap">
                      <AppleIcon className="w-4 h-4 ltr:mr-3 rtl:ml-3" />
                      {t('text-login-apple')}
                    </div>
                  </Button>
                )}

                {enableGoogleLogin && (
                  <Button
                    className="!bg-social-google !text-light hover:!bg-social-google-hover"
                    disabled={isLoading}
                    onClick={() => signIn('google', { callbackUrl: router.asPath })}
                  >
                    <div className="social_icon_text_wrap">
                      <GoogleIcon className="w-4 h-4 ltr:mr-3 rtl:ml-3" />
                      {t('text-login-google')}
                    </div>
                  </Button>
                )}

                {enablePhoneLogin && (
                  <Button
                    className="h-11 w-full !bg-gray-500 !text-light hover:!bg-gray-600 sm:h-12"
                    disabled={isLoading}
                    onClick={() => openModal('OTP_LOGIN')}
                  >
                    <div className="social_icon_text_wrap">
                      <MobileIcon className="h-5 text-light ltr:mr-2 rtl:ml-2" />
                      {t('text-login-mobile')}
                    </div>
                  </Button>
                )}

                {isCheckout && guestCheckout && (
                    <Button
                        className="h-11 w-full !bg-pink-700 !text-light hover:!bg-pink-800 sm:h-12"
                        disabled={isLoading}
                        onClick={() => {
                            router.push({
                                pathname: Routes.checkoutGuest,
                                query: router.query, // keeps existing params
                            });
                        }}
                    >
                        <div className="social_icon_text_wrap"><AnonymousIcon className="h-6 text-light ltr:mr-2 rtl:ml-2" />
                            {t('text-guest-checkout')}</div>
                    </Button>
                )}

                <Button
                  className="h-11 w-full !bg-gray-500 !text-light hover:!bg-gray-600 sm:h-12"
                  disabled={isLoading}
                  onClick={() => toggleValue()}
                >
                  <div className="social_icon_text_wrap">
                    <Envelope className="h-5 text-light ltr:mr-2 rtl:ml-2" />
                    {t('text-continue-with-email')}
                  </div>
                </Button>

            </div>

            <div className="login_with_email_box checkout_shadow_box" style={{display:openForm}}>
                <Form<LoginUserInput>
                    onSubmit={onSubmit}
                    validationSchema={loginFormSchema}
                    style={{display:openForm}}
                >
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
                            <div className="mt-8">
                                <Button
                                    className="w-full h-11 sm:h-12"
                                    loading={isLoading}
                                    disabled={isLoading}
                                >
                                    {t('text-login')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
            
            


        </>
    );
}

export default function LoginViewCheckout() {
    const { t } = useTranslation('common');
    return (
        // <div className="flex h-full min-h-screen w-screen flex-col justify-center bg-light py-6 px-5 sm:p-8 md:h-auto md:min-h-0 md:max-w-[480px] md:rounded-xl main-sec-adjust">
        <div className="w-full flex flex-col h-full min-h-screen_ _justify-center main-sec-adjust_ bg-light p-5 shadow-700 md:p-8">
            <LoginFormCheckout />
        </div>
    );
}
