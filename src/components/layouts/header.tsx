import LocationBasedShopForm from '@/components/form/location-based-shop-form';
import { CloseIcon } from '@/components/icons/close-icon';
import { MapPin } from '@/components/icons/map-pin';
import { SearchIcon } from '@/components/icons/search-icon';
import GroupsDropdownMenu from '@/components/layouts/menu/groups-menu';
import StaticMenu from '@/components/layouts/menu/static-menu';
import Alert from '@/components/ui/alert';
import Button from '@/components/ui/button';
import CountdownTimer from '@/components/ui/countdown-timer';
import LanguageSwitcher from '@/components/ui/language-switcher';
import Logo from '@/components/ui/logo';
import { Routes } from '@/config/routes';
import { useSettings } from '@/framework/settings';
import { useHeaderSearch } from '@/layouts/headers/header-search-atom';
import {
  RESPONSIVE_WIDTH,
  checkIsMaintenanceModeComing,
  checkIsMaintenanceModeStart,
  checkIsScrollingStart,
  checkIsShopMaintenanceModeComing,
  checkIsShopMaintenanceModeStart,
  isMultiLangEnable,
} from '@/lib/constants';
import { useActiveScroll } from '@/lib/use-active-scroll';
import { useIsHomePage } from '@/lib/use-is-homepage';
import { authorizationAtom } from '@/store/authorization-atom';
import { displayMobileHeaderSearchAtom } from '@/store/display-mobile-header-search-atom';
import { drawerAtom } from '@/store/drawer-atom';
import cn from 'classnames';
import { motion } from 'framer-motion';
import { useAtom } from 'jotai';
import { useTranslation } from 'next-i18next';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { use, useCallback, useEffect, useMemo, useState } from 'react';
import { useWindowSize } from 'react-use';
import { useShop } from '@/framework/shop';
import { useRouter } from 'next/router';
import { twMerge } from 'tailwind-merge';
import { useShopMaintenanceEvent } from '@/framework/shop';
import axios from 'axios';
import CurrencySwitcher from '../ui/currencyoption';
import Spinner from '../ui/loaders/spinner/spinner';
//import ChatBot from './chat-bot';
const ChatBot = dynamic(() => import('./chat-bot'), { ssr: false, });
import { useShopDetails } from '@/framework/settings';
const Search = dynamic(() => import('@/components/ui/search/search'));
import JoinButton from './menu/join-button';
const AuthorizedMenu = dynamic(() => import('./menu/authorized-menu'), {
  ssr: false,
});
//const JoinButton = dynamic(() => import('./menu/join-button'), { ssr: false });
const HeaderNotification = dynamic(
  () => import('@/components/notifications/header-notification-icon'),
  {
    ssr: false,
  },
);
// type ThemeSettings = {
//   headerBg: string;
//   headerTextColor: string;
//   footerBg: string;
//   footerTextColor: string;
//   mainBg: string;
//   mainTextColor: string;
//   buttonBg: string;
//   buttonTextColor: string;
//   fontFamily: string;
//   fontSize: string;
//   productbg: string;
//   producttextcolor: string;
//   productbuttonbg: string;
//   productbuttontextcolor: string;
//   headerfontSize: string;
//   footerfontSize: string;
//   mainfontSize: string;
// };
const Header = ({ layout }: { layout?: string }) => {
  const { t } = useTranslation('common');
  const { show, hideHeaderSearch } = useHeaderSearch();
  const router = useRouter();
  const shop = router.query.shop ? String(router.query.shop) : undefined;
  const shop_Id = (router.query.shop as string) || '1';
  const { shopDetails } = useShopDetails(shop_Id);
  const {
    query: { slug },
  } = router;

  const { app, noheader } = router.query;

  const { data: shopData, isLoading } = useShop({
    slug: slug as string,
    //enabled: Boolean(slug),
    enabled: Boolean(slug) && router.pathname !== '/products/[slug]',
  });

  const { createShopMaintenanceEventRequest } = useShopMaintenanceEvent();
  const [_, setDrawerView] = useAtom(drawerAtom);
  const [displayMobileHeaderSearch, setDisplayMobileHeaderSearch] = useAtom(
    displayMobileHeaderSearchAtom,
  );
  const [isAuthorize] = useAtom(authorizationAtom);
  const [openDropdown, setOpenDropdown] = useState(false);
  const isHomePage = useIsHomePage();
  //const [themesettings, setThemeSettings] = useState<ThemeSettings | null>(null);
  const siteHeaderRef = React.useRef(null);
  useActiveScroll(siteHeaderRef);
  const isFlattenHeader = useMemo(
    () => !show && isHomePage && layout !== 'modern',
    [show, isHomePage, layout],
  );

  const handleSidebar = useCallback((view: string) => {
    return setDrawerView({ display: true, view });
  }, []);
  const closeLocation = () => setOpenDropdown(false);
  const { settings } = useSettings();

  // useEffect(() => {

  //   axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/settings/company-design/1`)
  //     .then((response) => setThemeSettings(response.data))
  //     .catch((error) => {
  //       console.error('Error fetching data:', error);
  //     });
  // }, []);

  //const [loading, setLoading] = useState(true);
  // useEffect(() => {
  //    // Always set loading true when page loads
  //    setLoading(true);

  //   const fetchData = async () => {
  //     try {
  //       const response = await axios.get(
  //         `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/settings/company-design/1`
  //       );
  //       setThemeSettings(response.data);
  //     } catch (error) {
  //       console.error('Error fetching data:', error);
  //     } finally {
  //       setTimeout(() => {
  //         setLoading(false); // Hide spinner once done
  //       }, 500);
  //     }
  //   };
  //   fetchData();
  // }, []);


  // useEffect(() => {
  //   if (!themesettings) return;
  //   document.documentElement.style.setProperty('--header-bg', themesettings.headerBg);
  //   document.documentElement.style.setProperty('--header-font-size', themesettings.headerfontSize);
  //   document.documentElement.style.setProperty('--footer-font-size', themesettings.footerfontSize);
  //   document.documentElement.style.setProperty('--main-font-size', themesettings.mainfontSize);
  //   document.documentElement.style.setProperty('--header-text-color', themesettings.headerTextColor);
  //   document.documentElement.style.setProperty('--footer-bg', themesettings.footerBg);
  //   document.documentElement.style.setProperty('--footer-text-color', themesettings.footerTextColor);
  //   document.documentElement.style.setProperty('--main-bg', themesettings.mainBg);
  //   document.documentElement.style.setProperty('--main-text-color', themesettings.mainTextColor);
  //   document.documentElement.style.setProperty('--buttonbg', themesettings.buttonBg);
  //   document.documentElement.style.setProperty('--button-text-color', themesettings.buttonTextColor);
  //   document.documentElement.style.setProperty('--font-family', themesettings.fontFamily);
  //   document.documentElement.style.setProperty('--font-size', themesettings.fontSize);
  //   document.documentElement.style.setProperty('--productbg', themesettings.productbg);
  //   document.documentElement.style.setProperty('--producttextcolor', themesettings.producttextcolor);
  //   document.documentElement.style.setProperty('--productbuttonbg', themesettings.productbuttonbg);
  //   document.documentElement.style.setProperty('--productbuttontextcolor', themesettings.productbuttontextcolor);
  // }, [themesettings]);

  const [underMaintenanceIsComing] = useAtom(checkIsMaintenanceModeComing);
  const [shopUnderMaintenanceIsComing] = useAtom(
    checkIsShopMaintenanceModeComing,
  );
  const [__, setUnderMaintenanceStart] = useAtom(checkIsMaintenanceModeStart);
  const [___, setShopUnderMaintenanceStart] = useAtom(
    checkIsShopMaintenanceModeStart,
  );
  const [isScrolling] = useAtom(checkIsScrollingStart);
  const { width } = useWindowSize();

  // if (loading) {
  //   return <Spinner text={t('common:text-loading')} />;
  // }

  return (
    <>

      <header
        id="site-header"
        ref={siteHeaderRef}
        className={twMerge(
          cn('site-header-with-search top-0 z-50 w-full transition-all header-section mtrx-cst-header-a header_bottom', {
            '': isFlattenHeader,
            'sticky lg:fixed': isHomePage,
            'sticky border-b border-border-200 shadow-sm': !isHomePage,
            'lg:h-[4.25rem]': !underMaintenanceIsComing,
            'lg:h-auto': shopUnderMaintenanceIsComing,
          }),
        )}
        style={{

          color: 'var(--header-text-color) !important',
          fontFamily: 'var(--font-family) !important',
          fontSize: 'var(--header-font-size) !important',

        }}
      >
        {width >= RESPONSIVE_WIDTH &&
          underMaintenanceIsComing &&
          !isScrolling &&
          !shopUnderMaintenanceIsComing ? (
          <Alert
            message={`Site ${t('text-maintenance-mode-title')}`}
            variant="info"
            className="sticky top-0 left-0 z-50"
            childClassName="flex justify-center font-bold items-center w-full gap-4"
          >
            <CountdownTimer
              date={new Date(settings?.maintenance?.start as string)}
              className="text-blue-600 [&>p]:bg-blue-200 [&>p]:p-2 [&>p]:text-xs [&>p]:text-blue-600"
              onComplete={() => setUnderMaintenanceStart(true)}
            />
          </Alert>
        ) : (
          ''
        )}
        {width >= RESPONSIVE_WIDTH &&
          !underMaintenanceIsComing &&
          !isScrolling &&
          shopUnderMaintenanceIsComing &&
          !isLoading &&
          shopData ? (
          <Alert
            message={`${shopData?.name} ${t('text-maintenance-mode-title')}`}
            variant="info"
            className="sticky top-0 left-0 z-50"
            childClassName="flex justify-center items-center font-bold w-full gap-4"
          >
            <CountdownTimer
              date={
                new Date(shopData?.settings?.shopMaintenance?.start as string)
              }
              className="text-blue-600 [&>p]:bg-blue-200 [&>p]:p-2 [&>p]:text-xs [&>p]:text-blue-600"
              onComplete={() => {
                setShopUnderMaintenanceStart(true);
                createShopMaintenanceEventRequest({
                  shop_id: shopData?.id,
                  isMaintenance: true,
                  isShopUnderMaintenance: Boolean(
                    shopData?.settings?.isShopUnderMaintenance,
                  ),
                });
              }}
            />
          </Alert>
        ) : (
          ''
        )}

        <div className='t_header_web_view block lg:block'>
          <div
            className={cn(
              'flex w-full transform-gpu items-center justify-between px-3 transition-transform duration-300 lg:h-[4.25rem] lg:px-6 2xl:px-8',
              {
                'lg:absolute lg:border-0 lg:bg-transparent lg:shadow-none':
                  isFlattenHeader,
                '--lg:!bg-light': openDropdown,
              },
            )}
          >
            {/* <motion.button
              onClick={() => handleSidebar('MAIN_MENU_VIEW')}
              className="group mobile_menuIcon_web  h-full w-6 shrink-0 items-center justify-center focus:text-accent focus:outline-0 ltr:mr-6 rtl:ml-6 lg:flex lg:hidden"
            >
              <span className="sr-only">{t('text-burger-menu')}</span>
              <div className="flex w-full flex-col space-y-1.5">
                <span className="h-0.5 w-1/2 rounded bg-gray-600 transition-all group-hover:w-full" />
                <span className="h-0.5 w-full rounded bg-gray-600 transition-all group-hover:w-3/4" />
                <span className="h-0.5 w-3/4 rounded bg-gray-600 transition-all group-hover:w-full" />
              </div>
            </motion.button> */}
            <div className="mtrx-header-logo flex shrink-0 grow-0 basis-auto flex-wrap items-center ltr:mr-auto rtl:ml-auto lg:w-auto lg:flex-nowrap">
              <Logo
                className={cn(
                  '',
                  !isMultiLangEnable ? 'mx-auto lg:mx-0' : 'rtl:mr-0 ',
                )}
              />
            </div>

            {isHomePage ? (
              <>
                {(displayMobileHeaderSearch && show) ||
                  (displayMobileHeaderSearch && layout === 'modern') ? (
                  <div className="absolute top-0 z-20 flex h-full w-full items-center justify-center space-x-4 border-b-accent-300 bg-light px-5 py-1.5 backdrop-blur ltr:left-0 rtl:right-0 rtl:space-x-reverse lg:border lg:bg-opacity-30">
                    <Search
                      label={t('text-search-label')}
                      variant="minimal"
                      className="lg:max-w-3xl"
                      inputClassName="lg:border-accent-400"
                    />
                    <Button
                      variant="custom"
                      onClick={() =>
                        setDisplayMobileHeaderSearch((prev) => !prev)
                      }
                      className="hidden border border-accent-400 bg-gray-100 !px-4 text-accent lg:inline-flex"
                    >
                      <CloseIcon className="h-5 w-5" />
                    </Button>
                  </div>
                ) : null}
              </>
            ) : null}
            {/* <button
          className="px-10 ltr:ml-auto rtl:mr-auto"
          onClick={() => openModal('LOCATION_BASED_SHOP')}
        >
          Map
        </button> */}
            <div className="flex lg:w-auto w-full lg:shrink-0 items-center lg:space-x-3 rtl:space-x-reverse 2xl:space-x-3 t_hMenuItemsMob">
              <div className="ms-auto">

                {isAuthorize ?
                  <Link href="/orders" className="p-1 pe-0 ms-auto block lg:hidden" > <svg xmlns="http://www.w3.org/2000/svg" width="16px" height="14px" viewBox="0 0 1024 1024" stroke="black" stroke-width="22"><path d="M53.6 1023.2c-6.4 0-12.8-2.4-17.6-8-4.8-4.8-7.2-11.2-6.4-18.4L80 222.4c0.8-12.8 11.2-22.4 24-22.4h211.2v-3.2c0-52.8 20.8-101.6 57.6-139.2C410.4 21.6 459.2 0.8 512 0.8c108 0 196.8 88 196.8 196.8 0 0.8-0.8 1.6-0.8 2.4v0.8H920c12.8 0 23.2 9.6 24 22.4l49.6 768.8c0.8 2.4 0.8 4 0.8 6.4-0.8 13.6-11.2 24.8-24.8 24.8H53.6z m25.6-48H944l-46.4-726.4H708v57.6h0.8c12.8 8.8 20 21.6 20 36 0 24.8-20 44.8-44.8 44.8s-44.8-20-44.8-44.8c0-14.4 7.2-27.2 20-36h0.8v-57.6H363.2v57.6h0.8c12.8 8.8 20 21.6 20 36 0 24.8-20 44.8-44.8 44.8-24.8 0-44.8-20-44.8-44.8 0-14.4 7.2-27.2 20-36h0.8v-57.6H125.6l-46.4 726.4zM512 49.6c-81.6 0-148.8 66.4-148.8 148.8v3.2h298.4l-0.8-1.6v-1.6c0-82.4-67.2-148.8-148.8-148.8z" fill="currentColor" /></svg> </Link>
                  : ''}
              </div>

              {isMultiLangEnable ? (
                <div className="ms-0 lg:ms-2 mr-0 lg:mr-20 block shrink-0 mtrx-currency-switcher">
                  <CurrencySwitcher />
                </div>
              ) : null}
              {/* {t('text-my-esims')} */}
              {isAuthorize ? (<Link href={{ pathname: '/my-esims', query: shop ? { shop } : {} }} className="t_header_myEsimIcon block lg:hidden me-0" >
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="16" viewBox="0 0 856 710" fill="none">
                  <path d="M682.005 1.77349C676.805 4.17349 671.338 10.0401 668.805 16.1735C664.271 26.8401 666.671 35.1068 678.005 48.0402C714.005 88.9735 731.738 114.307 752.671 155.24C786.938 222.307 803.338 295.507 800.938 370.573C798.538 443.107 779.871 508.307 743.338 571.907C725.605 602.973 708.138 626.707 684.138 652.44C677.471 659.64 670.805 667.773 669.338 670.707C662.805 683.507 669.205 700.173 683.338 706.707C698.538 713.773 708.671 707.907 736.538 676.04C765.205 643.24 787.205 609.773 808.005 567.24C832.005 518.307 845.605 472.173 852.805 415.24C855.871 392.04 856.271 324.307 853.605 302.573C843.738 221.64 818.138 151.507 773.605 82.5735C753.871 52.1735 716.671 7.64015 706.671 2.57348C700.538 -0.493184 688.138 -0.893172 682.005 1.77349Z" fill="currentColor" />
                  <path d="M608.671 84.8401C607.205 85.1068 604.671 85.6402 603.071 86.0402C598.538 86.9735 590.538 94.5735 587.871 100.573C582.405 112.573 584.671 118.707 602.805 139.507C645.871 189.373 673.338 250.84 682.005 316.573C684.405 335.373 684.805 374.173 682.671 391.373C675.205 451.773 652.405 505.64 612.805 556.573C607.071 563.907 599.471 572.84 595.871 576.573C585.338 587.507 582.805 597.64 587.871 608.573C592.405 618.44 602.671 625.24 612.938 625.24C624.671 625.107 632.671 618.574 655.871 589.907C727.205 501.507 754.405 390.84 732.005 279.64C719.338 216.84 682.405 145.64 638.405 99.1068C631.871 92.3068 626.271 87.6401 623.605 86.8401C617.738 84.9735 611.871 84.1735 608.671 84.8401Z" fill="currentColor" />
                  <path d="M68.6713 131.907C41.338 139.107 21.8713 154.84 10.0046 179.24C-0.528718 200.574 0.0046151 190.973 0.0046151 378.173C0.0046151 564.707 -0.528718 554.307 9.87128 575.24C21.738 599.107 42.938 617.107 68.6713 624.707C76.0046 626.84 86.6713 627.107 202.671 627.64C336.671 628.174 346.271 627.774 363.071 621.907C380.671 615.774 385.071 612.307 432.805 564.573C481.605 516.04 488.671 507.374 494.938 489.507L498.005 480.574V201.907L495.071 192.574C486.671 166.04 463.605 142.84 436.005 132.974L427.338 129.907L252.671 129.64C85.8713 129.374 77.6046 129.507 68.6713 131.907ZM416.538 192.04C419.871 192.974 424.271 196.04 428.671 200.44C434.405 206.174 436.005 208.707 437.205 214.707C438.405 220.04 438.671 254.574 438.405 344.574L438.005 467.24L434.805 473.907C430.005 483.64 357.071 555.774 346.671 560.974L339.338 564.573L215.471 564.974C78.2713 565.374 82.938 565.64 72.6713 556.84C69.738 554.307 65.8713 549.373 64.0046 545.773L60.6713 539.24L60.2713 378.974C60.0046 220.04 60.0046 218.707 62.6713 211.507C65.6046 203.64 72.9379 195.774 80.5379 192.44C84.0046 190.974 112.805 190.707 248.005 190.574C361.338 190.574 412.938 190.974 416.538 192.04Z" fill="currentColor" />
                  <path d="M129.605 246.174C127.071 247.374 124.138 250.44 122.538 253.374C120.138 258.04 120.005 261.507 120.005 300.174C120.005 359.507 116.805 355.907 169.338 355.907C208.138 355.907 210.671 355.507 216.538 347.507C219.205 343.907 219.338 341.774 219.738 306.174C220.138 259.374 219.871 255.774 214.005 249.374L209.605 244.574L171.738 244.174C138.805 243.907 133.471 244.174 129.605 246.174Z" fill="currentColor" />
                  <path d="M260.405 246.573C252.671 251.24 252.671 250.973 252.005 305.24C251.338 354.307 251.338 355.373 248.138 362.307C244.138 371.107 231.871 382.707 223.071 386.04C217.605 388.04 210.671 388.573 174.005 389.107C126.405 390.04 125.738 390.173 121.871 399.24C119.471 405.107 119.205 484.173 121.471 492.573C123.871 500.973 129.738 508.307 137.605 512.573L144.671 516.573L207.605 516.973C276.538 517.373 275.871 517.507 280.938 509.64C282.938 506.573 283.471 501.773 284.005 477.907C284.805 446.84 285.471 443.907 294.938 435.107C303.871 426.707 306.271 426.04 333.605 425.24C356.138 424.573 358.805 424.307 362.271 421.773C369.338 416.44 369.338 417.373 369.338 347.773C369.338 292.173 369.071 282.04 367.205 275.907C363.071 261.907 353.605 252.04 339.205 246.573C332.538 244.173 328.805 243.907 298.271 243.907C267.338 243.907 264.271 244.173 260.405 246.573Z" fill="currentColor" />
                  <path d="M320.538 456.973C315.338 461.107 314.671 464.307 314.671 486.44V507.907L318.538 512.173L322.405 516.573L339.605 516.973C355.738 517.373 356.938 517.24 361.338 514.307C368.538 509.373 369.338 506.707 369.338 485.507C369.338 456.04 368.005 454.573 341.338 454.573C326.271 454.573 322.805 454.973 320.538 456.973Z" fill="currentColor" />
                </svg> </Link>) : null
              }

              <ul className="hidden shrink-0 items-center  rtl:space-x-reverse lg:flex  headNav-menu mtrx-header-menu lg:space-x-2 rtl:space-x-reverse 2xl:space-x-2">
                {isAuthorize ? (<li className="menuItem group relative cursor-pointer">
                  <Link href={{ pathname: '/my-esims', query: shop ? { shop } : {} }} className="t_header_mobile--hm_icon" >{t('text-my-esims')}</Link>
                </li>) : null}
                <StaticMenu />

              </ul>
              <div className="flex items-center space-x-2 lg:space-x-4 rtl:space-x-reverse mtrx-header-top-icons">
                {(isHomePage && show) || (isHomePage && layout === 'modern') ? (
                  <Button
                    variant="custom"
                    className="hidden h-[38px] w-[38px] items-center  gap-2 rounded-full border border-border-200 bg-light !p-1 text-sm !font-normal focus:!shadow-none focus:!ring-0 md:text-base lg:!flex"
                    onClick={() =>
                      setDisplayMobileHeaderSearch((prev) => !prev)
                    }
                  >
                    <SearchIcon className="h-4 w-4" />
                  </Button>
                ) : null}

                {shopDetails?.settings?.useGoogleMap && (
                  <div
                    className={cn(
                      ' flex justify-center lg:w-auto lg:border-none',
                      isFlattenHeader || (isHomePage && 'flex'),
                      // isFlattenHeader || (isHomePage && 'lg:hidden 2xl:flex')
                      // {
                      //   'lg:hidden xl:flex': !isFlattenHeader,
                      //   'lg:flex': !isHomePage,
                      // }
                    )}
                  >
                    <Button
                      variant="custom"
                      className="!flex h-[38px] w-[38px] max-w-full items-center gap-2 rounded-full border border-border-200 bg-light !p-1 text-sm !font-normal focus:!shadow-none focus:!ring-0 md:text-base t_header_locationBtn"
                      onClick={() => setOpenDropdown(!openDropdown)}
                    >
                      <span className="flex shrink-0 grow-0 basis-auto items-center gap-1 text-base t_h_locationIcon">
                        <MapPin className="h-5 w-5 " />
                      </span>
                    </Button>
                    <LocationBasedShopForm
                      className={cn(
                        'fixed inset-x-0 top-[60px] mx-auto bg-white lg:top-[82px] z-[60]',
                        openDropdown === true ? '' : 'hidden',
                      )}
                      closeLocation={closeLocation}
                    />
                    <div
                      className={cn(
                        'fixed inset-0 z-[51] h-[100vh] w-full bg-black/50',
                        openDropdown === true ? '' : 'hidden',
                      )}
                      onClick={closeLocation}
                    ></div>
                  </div>
                )}

                {/* <HeaderNotification
                  isAuthorize={isAuthorize}
                  isEnable={Boolean(settings?.enableEmailForDigitalProduct)}
                /> */}

                {isMultiLangEnable ? (
                  <div className="ms-auto shrink-0">
                    <LanguageSwitcher />
                  </div>
                ) : null}



                <div className="_hidden lg:inline-flex mtrx-signup-btn-container">
                  {isAuthorize ? <AuthorizedMenu /> : <JoinButton />}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* this is mobile view header row */}
        {

          !noheader&&

          <div className='t_header_mobile_view flex lg:hidden  hidden items-center justify-between pe-2 ps-3'>
            <div className="t_header_mobile_col">
              <motion.button
                onClick={() => handleSidebar('MAIN_MENU_VIEW')}
                className=" t_header_mobile_menu_btn"
              >
                <span className="sr-only">{t('text-burger-menu')}</span>
                <div className="flex w-full flex-col space-y-1.5">
                  <span className="h-0.5 w-1/2 rounded bg-gray-600 transition-all group-hover:w-full" />
                  <span className="h-0.5 w-full rounded bg-gray-600 transition-all group-hover:w-3/4" />
                  <span className="h-0.5 w-3/4 rounded bg-gray-600 transition-all group-hover:w-full" />
                </div>
              </motion.button>
            </div>
            {/* <div className="t_header_mobile_col">
  <Link href="/" className="t_header_mobile--hm_icon p-2" > <svg width="17.996" height="20.442" viewBox="0 0 17.996 20.442"><g transform="translate(-30.619 0.236)"><path d="M48.187,7.823,39.851.182A.7.7,0,0,0,38.9.2L31.03,7.841a.7.7,0,0,0-.211.5V19.311a.694.694,0,0,0,.694.694H37.3A.694.694,0,0,0,38,19.311V14.217h3.242v5.095a.694.694,0,0,0,.694.694h5.789a.694.694,0,0,0,.694-.694V8.335a.7.7,0,0,0-.228-.512ZM47.023,18.617h-4.4V13.522a.694.694,0,0,0-.694-.694H37.3a.694.694,0,0,0-.694.694v5.095H32.2V8.63l7.192-6.98L47.02,8.642v9.975Z" transform="translate(0 0)" fill="currentColor" stroke="currentColor" strokeWidth="0.4"></path></g></svg></Link>
</div> */}

            {/* col */}
            <div className="t_header_mobile_col">
              {isMultiLangEnable ? (
                <div className="ms-auto shrink-0 mtrx-currency-switcher">
                  <CurrencySwitcher />
                </div>
              ) : null}
            </div>
            {/* col */}
            <div className="t_header_mobile_col">
              {isMultiLangEnable ? (
                <div className="ms-auto shrink-0">
                  <LanguageSwitcher />
                </div>
              ) : null}
            </div>
            {/* col */}
            <div className="t_header_mobile_col">
              <div className="_hidden lg:inline-flex mtrx-signup-btn-container">
                {isAuthorize ?
                  <Link href="/orders" className="t_header_mobile--hm_icon p-2" > <svg xmlns="http://www.w3.org/2000/svg" width="20px" height="20px" viewBox="0 0 1024 1024" fill="#000000" stroke="black" stroke-width="22"><path d="M53.6 1023.2c-6.4 0-12.8-2.4-17.6-8-4.8-4.8-7.2-11.2-6.4-18.4L80 222.4c0.8-12.8 11.2-22.4 24-22.4h211.2v-3.2c0-52.8 20.8-101.6 57.6-139.2C410.4 21.6 459.2 0.8 512 0.8c108 0 196.8 88 196.8 196.8 0 0.8-0.8 1.6-0.8 2.4v0.8H920c12.8 0 23.2 9.6 24 22.4l49.6 768.8c0.8 2.4 0.8 4 0.8 6.4-0.8 13.6-11.2 24.8-24.8 24.8H53.6z m25.6-48H944l-46.4-726.4H708v57.6h0.8c12.8 8.8 20 21.6 20 36 0 24.8-20 44.8-44.8 44.8s-44.8-20-44.8-44.8c0-14.4 7.2-27.2 20-36h0.8v-57.6H363.2v57.6h0.8c12.8 8.8 20 21.6 20 36 0 24.8-20 44.8-44.8 44.8-24.8 0-44.8-20-44.8-44.8 0-14.4 7.2-27.2 20-36h0.8v-57.6H125.6l-46.4 726.4zM512 49.6c-81.6 0-148.8 66.4-148.8 148.8v3.2h298.4l-0.8-1.6v-1.6c0-82.4-67.2-148.8-148.8-148.8z" fill="" /></svg></Link>

                  : ''}
              </div>
            </div>
            {/* col */}
            <div className="t_header_mobile_col">
              <div className="_hidden lg:inline-flex mtrx-signup-btn-container">
                {isAuthorize ? <AuthorizedMenu /> : <JoinButton />}
              </div>
            </div>
          </div>
        }
        {/* end mobile view header row */}

      </header>
      <ChatBot />
    </>
  );
};

export default Header;