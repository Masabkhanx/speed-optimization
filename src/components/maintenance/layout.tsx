import MaintenanceMode from '@/components/maintenance';
import ErrorMessage from '@/components/ui/error-message';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import { useModalAction } from '@/components/ui/modal/modal.context';
// import { useSettings } from '@/framework/settings';
import {
  adminOnly,
  getAuthCredentials,
  hasAccess,
} from '@/framework/utils/auth-utils';
import {
  NEWSLETTER_POPUP_MODAL_KEY,
  REVIEW_POPUP_MODAL_KEY,
  checkIsMaintenanceModeComing,
  checkIsMaintenanceModeStart,
} from '@/lib/constants';
import { eachMinuteOfInterval, isBefore } from 'date-fns';
import { useAtom } from 'jotai';
import Cookies from 'js-cookie';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useUser } from '@/framework/user';
import { isEmpty } from 'lodash';
import CountdownTimer from '@/components/ui/countdown-timer/maintenance';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useShopDetails } from '@/framework/settings';
type MaintenanceProps = {
  children: React.ReactNode;
};

export const isInArray = (array: Date[], value: Date) => {
  return !!array?.find((item) => {
    return item?.getDate() == value?.getDate();
  });
};

const Maintenance = ({ children }: MaintenanceProps) => {
  // Fetch shop-specific settings like in footer.tsx
  const [shopDetails, setShopDetails] = useState<any>(undefined);
  const [settingLoading, setSettingLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);
  const [_, setUnderMaintenanceIsComing] = useAtom(
    checkIsMaintenanceModeComing,
  );
  const [underMaintenanceStart, setUnderMaintenanceStart] = useAtom(
    checkIsMaintenanceModeStart,
  );

  const { permissions } = getAuthCredentials();
  const AccessAdminRoles = hasAccess(adminOnly, permissions);
  const { openModal } = useModalAction();
  const { me, isLoading } = useUser();
  const router = useRouter();
  const shop_Id = (router.query.shop as string) || '1';
  const { shopDetails: shopsettings } = useShopDetails(shop_Id);
  const { reload } = router;

  // Save `app=mobile` query param into cookie and use it to control layout classes
  const [isMobileApp, setIsMobileApp] = useState(false);
  useEffect(() => {
    const appParam = router.query?.app as string | undefined;
    try {
      if (appParam === 'mobile') {
        // Set a long-lived cookie (10 years) and make it available app-wide
        Cookies.set('app', 'mobile', { expires: 3650, path: '/' });
        setIsMobileApp(true);
        return;
      }
      setIsMobileApp(Cookies.get('app') === 'mobile');
    } catch (e) {
      setIsMobileApp(false);
    }
  }, [router.query?.app]);

  // Load shop details/settings from shop endpoint
  useEffect(() => {
    const fetchShopDetails = async () => {
      setSettingLoading(true);
      try {
        const shopId = (router.query.shop as string) || '1';
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${shopId}`,
        );
        setShopDetails(data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching shop details for maintenance:', err);
        setError(err);
      } finally {
        setSettingLoading(false);
      }
    };
    fetchShopDetails();
  }, [router.query.shop]);

  // called useEffect for cookie popup adjustment in mobile app bcz cookie popup is generating its html outside of the main div, thats why handling agains body class.
  useEffect(() => {
    if (isMobileApp) {
      document.body.classList.add('mobile-app');
    } else {
      document.body.classList.remove('mobile-app');
    }

    return () => {
      document.body.classList.remove('mobile-app');
    };
  }, [isMobileApp]);

  // Resolve settings from fetched shop details
  const settings = useMemo(() => shopDetails?.settings ?? {}, [shopDetails]);

  // Use useMemo to avoid recomputing the date interval on every render
  const dateInterVal = useMemo(() => {
    if (
      settings?.shopMaintenance?.start &&
      settings?.shopMaintenance?.until &&
      settings?.isShopUnderMaintenance
    ) {
      return eachMinuteOfInterval({
        start: new Date(settings?.shopMaintenance?.start),
        end: new Date(settings?.shopMaintenance?.until),
      });
    }
    return [];
  }, [
    settings?.shopMaintenance?.start,
    settings?.shopMaintenance?.until,
    settings?.isShopUnderMaintenance,
  ]);

  // Use useCallback to avoid creating new functions on every render
  const handleMaintenanceCheck = useCallback(() => {
    if (dateInterVal.length > 0) {
      const beforeDay = isBefore(
        new Date(),
        new Date(settings?.shopMaintenance?.start as string),
      );
      // Calculate shopMaintenance start time
      const maintenanceStartTime = new Date(
        settings?.shopMaintenance?.start as string,
      );
      const maintenanceEndTime = new Date(
        settings?.shopMaintenance?.until as string,
      );
      maintenanceStartTime.setMinutes(maintenanceStartTime.getMinutes());
      // Check if the current time has passed the shopMaintenance start time
      const currentTime = new Date();
      const checkIsMaintenanceStart =
        currentTime >= maintenanceStartTime &&
        currentTime < maintenanceEndTime &&
        settings?.isShopUnderMaintenance;
      const checkIsMaintenance = beforeDay && settings?.isShopUnderMaintenance;
      setUnderMaintenanceStart(checkIsMaintenanceStart as boolean);
      setUnderMaintenanceIsComing(checkIsMaintenance as boolean);
    }
  }, [
    dateInterVal,
    settings?.isShopUnderMaintenance,
    settings?.shopMaintenance?.start,
    settings?.shopMaintenance?.until,
  ]);

  // Use useEffect to run the shopMaintenance check only once
  useEffect(() => {
    handleMaintenanceCheck();
  }, [handleMaintenanceCheck]);

  let seenPopup = Cookies.get(NEWSLETTER_POPUP_MODAL_KEY);
  let seenReviewPopup = Cookies.get(REVIEW_POPUP_MODAL_KEY);

  // Use useCallback to avoid creating new functions on every render
  const handlePromoPopup = useCallback(() => {
    if (
      Boolean(settings?.isPromoPopUp) &&
      !underMaintenanceStart &&
      !AccessAdminRoles &&
      !Boolean(seenPopup)
    ) {
      let timer = setTimeout(
        () =>
          openModal('PROMO_POPUP_MODAL', {
            isLoading: settingLoading,
            popupData: settings?.promoPopup,
          }),
        Number(settings?.promoPopup?.popUpDelay),
      );
      return () => clearTimeout(timer);
    }
  }, [
    settings?.isPromoPopUp,
    settings?.promoPopup?.popUpDelay,
    underMaintenanceStart,
    AccessAdminRoles,
    settingLoading,
    seenPopup,
  ]);

  // Use useEffect to run the promo popup only once
  useEffect(() => {
    handlePromoPopup();
  }, [handlePromoPopup]);

  // Use useCallback to avoid creating new functions on every render
  const handleReviewPopup = useCallback(() => {
    if (
      me &&
      me?.last_order &&
      isEmpty(me?.last_order?.reviews) &&
      Boolean(shopsettings?.settings?.enableReviewPopup) &&
      !underMaintenanceStart &&
      !AccessAdminRoles &&
      !Boolean(seenReviewPopup) &&
      Boolean(seenPopup)
    ) {
      let timer = setTimeout(() => {
        openModal('REVIEW_POPUP_MODAL', {
          tracking_number: me?.last_order?.tracking_number,
        });
      }, Number(5000));
      return () => clearTimeout(timer);
    }
  }, [
    seenReviewPopup,
    underMaintenanceStart,
    AccessAdminRoles,
    shopsettings?.settings?.enableReviewPopup,
    seenPopup,
    isLoading,
  ]);

  // Use useEffect to run the review popup only once
  useEffect(() => {
    handleReviewPopup();
  }, [handleReviewPopup]);

  if (settingLoading) {
    return <Spinner />;
  }

  if (error) return <ErrorMessage message={error.message} />;

  if (underMaintenanceStart && !AccessAdminRoles) {
    return (
      <main
        className={`${settings?.siteTitle}-version-${process?.env?.NEXT_PUBLIC_VERSION} ${isMobileApp ? 'header_on_bottom' : ''}`}
        >
        <MaintenanceMode
          data={{
            aboutUsTitle: settings?.shopMaintenance?.aboutUsTitle ?? '',
            aboutUsDescription: settings?.shopMaintenance?.aboutUsDescription ?? '',
            contactUsTitle: settings?.shopMaintenance?.contactUsTitle ?? '',
            contactDetails: settings?.contactDetails ?? [],
            title: settings?.shopMaintenance?.title ?? '',
            description: settings?.shopMaintenance?.description ?? '',
            buttonTitleOne: settings?.shopMaintenance?.buttonTitleOne ?? '',
            buttonTitleTwo: settings?.shopMaintenance?.buttonTitleTwo ?? '',
            image: settings?.shopMaintenance?.image as any,
            isOverlayColor: settings?.shopMaintenance?.isOverlayColor as any,
            overlayColorRange: settings?.shopMaintenance?.overlayColorRange ?? '',
          }}
          renderCountDown={
            <div className="mt-7 lg:mt-14">
              <CountdownTimer
                date={
                  new Date(
                    settings?.shopMaintenance?.start
                      ? (settings?.shopMaintenance?.until as string)
                      : (settings?.shopMaintenance?.start as string),
                  )
                }
                onComplete={() => reload()}
              />
            </div>
          }
        />
      </main>
    );
  }
  return (
    <main
      className={`${settings?.siteTitle}-version-${process?.env?.NEXT_PUBLIC_VERSION} ${isMobileApp ? 'header_on_bottom' : ''}`}
      >
      {children}
    </main>
  );
};

export default Maintenance;
