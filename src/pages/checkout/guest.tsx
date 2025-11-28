import { useTranslation } from 'next-i18next';
import {
  billingAddressAtom,
  clearCheckoutAtom,
  shippingAddressAtom,
} from '@/store/checkout';
import dynamic from 'next/dynamic';
import { getLayout } from '@/components/layouts/layout';
import { AddressType } from '@/framework/utils/constants';
import Seo from '@/components/seo/seo';
import { useAtom } from 'jotai';
import { useEffect } from 'react';
import GuestName from '@/components/checkout/guest-name';
import { useGlobalSettings } from '@/framework/settings';
import { useShopDetails } from '@/framework/settings';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import { useRouter } from 'next/router';
import { Routes } from '@/config/routes';
import OrderNote from '@/components/checkout/order-note';
import EmailGrid from '@/components/checkout/email/email-grid';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import PaymentGrid from '@/components/checkout/payment/payment-grid';
import { useUser } from '@/framework/user';


export { getServerSideProps } from '@/framework/general.ssr';

const ScheduleGrid = dynamic(
  () => import('@/components/checkout/schedule/schedule-grid')
);
const GuestAddressGrid = dynamic(
  () => import('@/components/checkout/address-grid-guest')
);
const ContactGrid = dynamic(
  () => import('@/components/checkout/contact/contact-grid')
);
const RightSideView = dynamic(
  () => import('@/components/checkout/right-side-view'),
  { ssr: false }
);

export default function GuestCheckoutPage() {
  // const { me } = useUser();
  const { t } = useTranslation();
  const [, resetCheckout] = useAtom(clearCheckoutAtom);
  const [billingAddress] = useAtom(billingAddressAtom);
  const [shippingAddress] = useAtom(shippingAddressAtom);
  const router = useRouter();
  // const { settings, isLoading } = useSettings();
  const shop_Id = (router.query.shop as string) || '1';
  const { globalSettings, isLoading } = useGlobalSettings();
  const { shopDetails: shopsettings } = useShopDetails(shop_Id);
  const guestCheckout = globalSettings?.guestCheckout;;
  const { me } = useUser();
  
  useEffect(() => {
    //@ts-ignore
    resetCheckout();
    if(!isLoading && !guestCheckout ) {
     router.replace(Routes.home);
    }
  }, [resetCheckout, globalSettings]);

  useEffect(() => {
    if (me) {
      router.replace({
        pathname: Routes.checkout,
        query: router.query, // keeps existing params
      });
    }
  }, [me, router]);

  if (isLoading) {
    return <Spinner showText={false} />;
  }


  return guestCheckout && (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="bg-gray-100 _px-4 py-8 lg:py-10 _lg:px-8 _xl:py-14 _xl:px-16 _2xl:px-20 maincolorchangeback checkout_main_page guest_checkout" style={{minHeight: '100vh'}}>
        <div className="m-auto flex w-full max-w-[1323px] flex-col items-center rtl:space-x-reverse lg:flex-row lg:items-start lg:space-x-8 checkout_page_box_wrapper">
          <div className="w-full lg:max-w-[731px] _space-y-6 _lg:max-w-2xl checkout_left_box">
            {/* <ContactGrid
              className="bg-light p-5 shadow-700 md:p-8"
              contact={null}
              label={t('text-contact-number')}
              count={1}
            /> */}

            <EmailGrid
                          className="bg-light p-5 shadow-700 md:p-8"
                          contact={null}
                          label={t('text-email')}
                          count={1}
                        />
          
            <GuestName label={t('Name')} count={2} />
            {shopsettings?.settings?.enableBillingAddress&&  <GuestAddressGrid
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-billing-address')}
              count={3}
              addresses={billingAddress ? [billingAddress] : []}
              //@ts-ignore
              atom={billingAddressAtom}
              type={AddressType.Billing}
            />}
             {shopsettings?.settings?.enableShippingAddress&&<GuestAddressGrid
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-shipping-address')}
              count={4}
              addresses={shippingAddress ? [shippingAddress] : []}
              //@ts-ignore
              atom={shippingAddressAtom}
              type={AddressType.Shipping}
            />}
             {shopsettings?.settings?.enableDeliverySchedule&& <ScheduleGrid
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-delivery-schedule')}
              count={5}
            />}
              {shopsettings?.settings?.enableOrderNote&&<OrderNote count={6} label={t('Order Note')} />}
              <PaymentGrid className="p-5 mt-10 border border-gray-200 bg-light payment_method_box" />
          </div>
          <div className="w-full lg:max-w-[566px] checkout_right_box">
            <RightSideView />
          </div>
        </div>
      </div>
    </>
  );
}
//GuestCheckoutPage.getLayout = getLayoutWithFooter;
GuestCheckoutPage.getLayout = getLayout;
