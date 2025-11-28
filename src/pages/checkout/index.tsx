import { useTranslation } from 'next-i18next';
import { billingAddressAtom, shippingAddressAtom } from '@/store/checkout';
import dynamic from 'next/dynamic';
import { getLayout } from '@/components/layouts/layout';
import { AddressType } from '@/framework/utils/constants';
import Seo from '@/components/seo/seo';
import { useUser } from '@/framework/user';
import OrderNote from '@/components/checkout/order-note';

import { useShopDetails } from '@/framework/settings';
import EmailGrid from '@/components/checkout/email/email-grid';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
export { getServerSideProps } from '@/framework/general.ssr';
import LoginViewCheckout from '@/components/auth/login-form-checkout';
import { useRouter } from 'next/router';
const ScheduleGrid = dynamic(
  () => import('@/components/checkout/schedule/schedule-grid'),
  { ssr: false }
);
const AddressGrid = dynamic(
  () => import('@/components/checkout/address-grid'),
  { ssr: false }
);
const ContactGrid = dynamic(
  () => import('@/components/checkout/contact/contact-grid')
  // { ssr: false }
);
const RightSideView = dynamic(
  () => import('@/components/checkout/right-side-view'),
  { ssr: false }
);

import PaymentGrid from '@/components/checkout/payment/payment-grid';

import {
  couponAtom,
  discountAtom,
  payableAmountAtom,
  verifiedResponseAtom,
  walletAtom,
} from '@/store/checkout';
import { useAtom,useAtomValue } from 'jotai';
import { shopIdAtom } from '@/store/shop-atom';
import { Routes } from '@/config/routes';
import Link from 'next/link';
import ArrowNarrowLeft from '@/components/icons/arrow-narrow-left';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { me } = useUser();
  //const { settings } = useSettings();
   const router = useRouter();
  //const { query: { shop: shopId } } = router;
  const shop_Id = (router.query.shop as string) || '1';
  //const shopId = useAtomValue(shopIdAtom);
  //const shopIdValue = shopId || shop_Id;
  const { shopDetails: shopsettings } = useShopDetails(shop_Id);
  //console.log(shop_Id);
  //console.log(shopsettings);
  const { id, address, profile,email } = me ?? {};
  const [payableAmount] = useAtom(payableAmountAtom);
  const [use_wallet] = useAtom(walletAtom);
 
  return (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="bg-gray-100 _px-4 py-8 lg:py-10 _lg:px-8 _xl:py-14 _xl:px-16 _2xl:px-20 maincolorchangeback checkout_main_page" style={{minHeight: '100vh'}}>
        <div className="m-auto flex w-full max-w-[1323px] flex-col items-center rtl:space-x-reverse lg:flex-row lg:items-start lg:space-x-8 checkout_page_box_wrapper">
          
          <div className="w-full lg:max-w-[731px] _space-y-6 _lg:max-w-2xl checkout_left_box">
            {me ? null:<LoginViewCheckout />}
            

            {/* <ContactGrid
              className="bg-light p-5 shadow-700 md:p-8"
              contact={profile?.contact}
              label={t('text-contact-number')}
              count={1}
            /> */}

            {me ? (
              <div>
                {/* <div className="mb-4">
                  <Link
                    href={Routes.home}
                    className="inline-flex items-center text-sm font-medium text-accent hover:text-accent-hover transition-colors"
                  >
                    <ArrowNarrowLeft width={16} height={16} className="mr-2" />
                    {t('text-back-to-home')}
                  </Link>
                </div> */}

                <EmailGrid
                  className="bg-light p-5 shadow-700 md:p-8"
                  contact={email}
                  label={t('text-email')}
                  count={1}
                />
              </div>
            ) : null}
            
         

            {shopsettings?.settings?.enableBillingAddress&&<AddressGrid
              userId={me?.id!}
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-billing-address')}
              count={2}
              //@ts-ignore
              addresses={address?.filter(
                (item) => item?.type === AddressType.Billing
              )}
              //@ts-ignore
              atom={billingAddressAtom}
              type={AddressType.Billing}
            />}
            {shopsettings?.settings?.enableShippingAddress&&<AddressGrid
              userId={me?.id!}
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-shipping-address')}
              count={3}
              //@ts-ignore
              addresses={address?.filter(
                (item) => item?.type === AddressType.Shipping
              )}
              //@ts-ignore
              atom={shippingAddressAtom}
              type={AddressType.Shipping}
            />}
            {shopsettings?.settings?.enableDeliverySchedule&&<ScheduleGrid
              className="bg-light p-5 shadow-700 md:p-8"
              label={t('text-delivery-schedule')}
              count={4}
            />}
            {shopsettings?.settings?.enableOrderNote&&<OrderNote count={5} label={t('Order Note')} />}

              {me ? 
              
              use_wallet && !Boolean(payableAmount) ? null : (
                <PaymentGrid className="p-5 mt-10 border border-gray-200 bg-light payment_method_box" />
              )
              
              :null}
              

          </div>
          <div className="w-full lg:max-w-[566px] checkout_right_box">
            
            <RightSideView />
          </div>
        </div>
      </div>
    </>
  );
}
CheckoutPage.authenticationRequired = false;
//CheckoutPage.getLayout = getLayoutWithFooter;
CheckoutPage.getLayout = getLayout;
