// pages/_app.tsx
import type { AppProps } from 'next/app';
import { useEffect, useState } from 'react';
import { appWithTranslation, useTranslation } from 'next-i18next';
import { SessionProvider } from 'next-auth/react';
import '@/assets/css/main.css';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

import DefaultSeo from '@/components/seo/default-seo';
import { ModalProvider } from '@/components/ui/modal/modal.context';
import { SearchProvider } from '@/components/ui/search/search.context';
import { NotificationProvider } from '@/context/notify-content';
import { CartProvider } from '@/store/quick-cart/cart.context';
import PrivateRoute from '@/lib/private-route';
import { getDirection } from '@/lib/constants';
import QueryProvider from '@/framework/client/query-provider';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import PageLoader from '@/components/ui/loaders/page-loader';
import ErrorMessage from '@/components/ui/error-message';
import Maintenance from '@/components/maintenance/layout';
import { SettingsProvider } from '@/context/settings.context';
import {
  useGlobalSettings,
  useShopDetails,
  useThemeSettings,
} from '@/framework/settings';
import { useUser, useLogout } from '@/framework/user';

import { poppins, open_sans } from '@/lib/fonts';

// Dynamic imports for non-critical UI
const ManagedModal = dynamic(() => import('@/components/ui/modal/managed-modal'), { ssr: false });
const ManagedDrawer = dynamic(() => import('@/components/ui/drawer/managed-drawer'), { ssr: false });
const SocialLogin = dynamic(() => import('@/components/auth/social-login'), { ssr: false });
const CookiePopup = dynamic(() => import('@/components/Cookies/CookiePopup'), { ssr: false });
const ToastContainer = dynamic(
  () => import('react-toastify').then((mod) => mod.ToastContainer),
  { ssr: false }
);

// -------- AppSettings (kept inside provider tree) --------
function AppSettingsWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const shopSlug = (router.query.shop as string) || '1';
  const { t } = useTranslation('common');

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const {
    globalSettings,
    isLoading: isGlobalSettingsLoading,
    error: globalSettingsError,
  } = useGlobalSettings();

  const {
    shopDetails,
    isLoading: isShopDetailsLoading,
    error: shopDetailsError,
  } = useShopDetails(shopSlug);

  const {
    themeSettings,
    isLoading: isThemeSettingsLoading,
    error: themeSettingsError,
  } = useThemeSettings(shopDetails?.id);

  const { me, isAuthorized } = useUser();
  const { mutate: doLogout } = useLogout();

  // auto logout on shop mismatch
  useEffect(() => {
    if (!mounted) return;
    try {
      const currentShopId = shopDetails?.id;
      const userShopId = (me as any)?.shop_id;
      const permissions = (me as any)?.permissions || [];
      const isAdmin =
        permissions.includes('super_admin') ||
        permissions.includes('store_owner') ||
        permissions.includes('staff');
      if (isAuthorized && currentShopId && userShopId && !isAdmin) {
        if (String(userShopId) !== String(currentShopId)) {
          toast.info(t('text-logout-shop-switch'));
          doLogout();
        }
      }
    } catch (err) {
      console.warn('Shop mismatch check failed', err);
    }
  }, [mounted, isAuthorized, me, shopDetails?.id]);

  // Apply theme after mount
  useEffect(() => {
    if (!mounted || !themeSettings) return;
    const root = document.documentElement;
    Object.entries({
      '--header-bg': themeSettings.headerBg,
      '--header-font-size': themeSettings.headerfontSize,
      '--footer-font-size': themeSettings.footerfontSize,
      '--main-font-size': themeSettings.mainfontSize,
      '--header-text-color': themeSettings.headerTextColor,
      '--footer-bg': themeSettings.footerBg,
      '--footer-text-color': themeSettings.footerTextColor,
      '--main-bg': themeSettings.mainBg,
      '--main-text-color': themeSettings.mainTextColor,
      '--buttonbg': themeSettings.buttonBg,
      '--button-text-color': themeSettings.buttonTextColor,
      '--font-family': themeSettings.fontFamily,
      '--font-size': themeSettings.fontSize,
      '--productbg': themeSettings.productbg,
      '--producttextcolor': themeSettings.producttextcolor,
      '--productbuttonbg': themeSettings.productbuttonbg,
      '--productbuttontextcolor': themeSettings.productbuttontextcolor,
    }).forEach(([key, val]) => val && root.style.setProperty(key, val));
  }, [mounted, themeSettings]);

  const isLoading = isGlobalSettingsLoading || isShopDetailsLoading || isThemeSettingsLoading;
  const error = globalSettingsError || shopDetailsError || themeSettingsError;

  // Compute an SSR-safe favicon so browsers (esp. Firefox) load the shop icon immediately
  const defaultFavicon = '/favicon.ico';
  // Prefer server-known file path for first paint; swap to settings icon when loaded
  const resolvedFavicon =
    shopDetails?.settings?.favicon?.original;
    // ||
    // globalSettings?.favicon?.original ||
    // defaultFavicon;

  return (
    <SettingsProvider initialValue={globalSettings ?? {}}>
      <Head>
        <link key="site-favicon" rel="icon" href={resolvedFavicon} />
      </Head>
      {isLoading && !globalSettings && !shopDetails ? (
        <PageLoader />
      ) : error ? (
        <ErrorMessage message={(error as Error).message} />
      ) : (
        <CartProvider shopId={shopDetails?.id ?? '1'}>
          {children}
        </CartProvider>
      )}
    </SettingsProvider>
  );
}

// -------- Main CustomApp --------
function CustomApp({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  const getLayout = (Component as any).getLayout ?? ((page: any) => page);
  const authenticationRequired = (Component as any).authenticationRequired ?? false;
  const router = useRouter();
  const { locale } = router;
  const dir = getDirection(locale);
  const { t } = useTranslation('common');

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    import('react-toastify/dist/ReactToastify.css');
    setMounted(true);
  }, []);

  // Capture affiliate ID
  useEffect(() => {
    try {
      const aff = new URL(window.location.href).searchParams.get('idev_id');
      if (aff) Cookies.set('idev_id', aff, { expires: 180 });
    } catch {}
  }, []);

  return (
    <div className={`${poppins.variable} ${open_sans.variable}`} dir={dir}>
      <SessionProvider session={session}>
        <QueryProvider pageProps={pageProps}>
          <SearchProvider>
            <ModalProvider>
              <DefaultSeo />
              <Maintenance>
                <NotificationProvider>
                  <AppSettingsWrapper>
                    {authenticationRequired ? (
                      <PrivateRoute>{getLayout(<Component {...pageProps} />)}</PrivateRoute>
                    ) : (
                      getLayout(<Component {...pageProps} />)
                    )}
                  </AppSettingsWrapper>
                </NotificationProvider>
              </Maintenance>
              <ManagedModal />
              <ManagedDrawer />
              {mounted && (
                <>
                  <ToastContainer autoClose={2000} theme="colored" />
                  <CookiePopup />
                  <SocialLogin />
                </>
              )}
            </ModalProvider>
          </SearchProvider>
        </QueryProvider>
      </SessionProvider>
    </div>
  );
}

export default appWithTranslation(CustomApp);
