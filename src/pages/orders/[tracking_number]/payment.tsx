import { getLayout } from '@/components/layouts/layout';
import Order from '@/components/orders/order-view';
import Seo from '@/components/seo/seo';
import { useEffect, useState } from 'react';
import Link from '@/components/ui/link';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useOrder } from '@/framework/order';
import usePrice from '@/lib/use-price';
import { PaymentStatus, OrderStatus, RefundStatus } from '@/types';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { useSettings } from '@/framework/settings';
import TNeedHelpCard from '@/components/orders/t-need-help-card';
import OrderPricesComponent from '@/components/orders/order-prices-component';
import ProgressStepsComponent, { Step } from '@/components/orders/progress-steps-component';
import TItemsTable from '@/components/orders/t-items-table';
import PayNowButton from '@/components/payment/pay-now-button';
import { useCart } from '@/store/quick-cart/cart.context';
import { useAtom } from 'jotai';
import { clearCheckoutAtom } from '@/store/checkout';
import ChangeGateway from '@/components/payment/gateway-control/change-gateway';
import { isPaymentPending } from '@/lib/is-payment-pending';
import { formatAddress } from '@/lib/format-address';
import { formatString } from '@/lib/format-string';
import isEmpty from 'lodash/isEmpty';
import Cookies from 'js-cookie';
import formatDate, { formatShortDate } from '@/lib/format-date';
import ArrowNarrowLeft from '@/components/icons/arrow-narrow-left';
import { Routes } from '@/config/routes';

export { getServerSideProps } from '@/framework/order.ssr';

export default function OrderPaymentPage() {
  const { t } = useTranslation('common');
  const { query } = useRouter();
  const router = useRouter();
  const { settings, isLoading: settingsLoading } = useSettings();
  const { openModal } = useModalAction();
  const { order, isLoading, isFetching } = useOrder({
    tracking_number: query.tracking_number as string,
  });
  const { resetCart } = useCart();
  const [, resetCheckout] = useAtom(clearCheckoutAtom);

  // State management similar to Order component
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [showDetails, setShowDetails] = useState(true);
  const toggleDetails = () => setShowDetails(prev => !prev);
  
  const { payment_status, payment_intent, tracking_number } = order ?? {};
  
  // Payment modal logic from Order component
  const isPaymentModalEnabled =
    payment_status === PaymentStatus.PENDING &&
    payment_intent?.payment_intent_info &&
    !payment_intent?.payment_intent_info?.is_redirect;

  // Payment action pending check
  const isPaymentActionPending = order ? isPaymentPending(
    order?.payment_gateway as string,
    order?.order_status as string,
    order?.payment_status as string,
  ) : false;

  // Enhanced useEffect with proper status handling and redirect logic
  useEffect(() => {
    if (!order) return;

    const isStartedLocalStorage = JSON.parse(localStorage.getItem('isStartedPayment') || 'false');
    const isStartedCookie = JSON.parse(Cookies.get('isStartedPayment') || 'false');
    
    if (order?.payment_status === 'payment-success') {
      setPaymentStatus('payment-success');
      setOrderStatus(order?.order_status);
      
      // Auto-redirect to thank you page if payment was started
      const redirectTimer = setTimeout(() => {
        if (isStartedLocalStorage || isStartedCookie) {
          localStorage.removeItem('isStartedPayment');
          Cookies.remove('isStartedPayment');
         const tracking = order?.tracking_number;
          const query: Record<string, string> = {};
          const shop = router.query.shop as string | undefined;
          if (shop) query.shop = shop;
          if (tracking) query.tracking_number = String(tracking);
          const amount = (order?.paid_total ?? order?.total ?? order?.amount ?? null);
          const currency = order?.currency as string | undefined;
          if (amount !== null) query.total = String(amount);
          if (currency) query.currency = currency;
          router.push({ pathname: '/thank-you', query });
        }
      }, 300);

      return () => clearTimeout(redirectTimer);
    } else if (order?.payment_status === 'payment-failed') {
      setPaymentStatus('payment-failed');
      setOrderStatus('order-failed');
      localStorage.removeItem('isStartedPayment');
    } else {
      setOrderStatus(order?.order_status || '');
      setPaymentStatus(order?.payment_status || '');
    }

    // Payment modal handling
    if (isPaymentModalEnabled) {
      // openModal('PAYMENT_MODAL', {
      //   amount: order?.total,
      //   paymentGateway: payment_intent?.payment_gateway,
      //   paymentIntentInfo: payment_intent?.payment_intent_info,
      //   trackingNumber: tracking_number,
      // });
    }

    resetCart();
    resetCheckout();
  }, [order?.order_status, order?.payment_status, order?.id, resetCart, resetCheckout, router, isPaymentModalEnabled]);

  // Progress steps data
  const steps: Step[] = [
    { title: t('text-pending'), description: t('order-received-verifying-payment') },
    { title: t('text-processing'), description: t('payment-confirmed-preparing-order') },
    { title: t('at-local-facility'), description: t('package-arrived-local-distribution') },
    { title: t('out-for-delivery'), description: t('package-on-way-address') },
    { title: t('completed'), description: t('order-delivered-successfully') },
  ];

  // Enhanced price calculations with proper null checks
  const { price: total } = usePrice({ amount: order?.paid_total ?? 0 });
  const { price: wallet_total } = usePrice({
    amount: order?.wallet_point?.amount ?? 0,
  });
  const { price: sub_total } = usePrice({ amount: order?.amount ?? 0 });
  const { price: shipping_charge } = usePrice({
    amount: order?.delivery_fee ?? 0,
  });
  const { price: tax } = usePrice({ amount: order?.sales_tax ?? 0 });
  const { price: discount } = usePrice({ amount: order?.discount ?? 0 });

  // Amount payable calculation (missing from current implementation)
  const amountPayable: number =
    order?.payment_status !== PaymentStatus.SUCCESS
      ? (order?.paid_total ?? 0) - (order?.wallet_point?.amount ?? 0)
      : 0;

  const { price: amountDue } = usePrice({ amount: amountPayable });

  // Total amount prices with wallet support
  const totalAmount_prices = [
    { title: t('text-sub-total'), amount: sub_total },
    { title: t('text-shipping-charge'), amount: shipping_charge },
    { title: t('text-tax'), amount: tax },
    { title: t('text-discount'), amount: discount },
    { title: t('text-total'), amount: total },
    ...(order?.wallet_point?.amount ? [
      { title: t('text-paid-from-wallet'), amount: wallet_total },
      { title: t('text-amount-due'), amount: amountDue }
    ] : [])
  ];

  // Enhanced order details with proper formatting
  const orderDetails_prices = [
    { title: t('text-order-number'), amount: order?.tracking_number || "N/A" },
    { title: t('text-date'), amount: order?.created_at ? formatShortDate(order.created_at, router.locale) : "N/A" },
    { title: t('text-name'), amount: order?.customer_name || "N/A" },
    { title: t('text-total-item'), amount: order?.products?.length ? formatString(order.products.length, t('text-item')) : "0" },
    { title: t('text-payment-method'), amount: order?.payment_gateway?.toUpperCase() || "N/A" },
    // Add delivery time if available
    ...(order?.delivery_time && !isEmpty(order.delivery_time) ? [
      { title: t('text-deliver-time'), amount: order.delivery_time }
    ] : []),
    // Add shipping address if available
    ...(order?.shipping_address && !isEmpty(order.shipping_address) ? [
      { title: t('text-shipping-address'), amount: formatAddress(order.shipping_address) }
    ] : []),
    // Add billing address if available
    ...(order?.billing_address && !isEmpty(order.billing_address) ? [
      { title: t('text-billing-address'), amount: formatAddress(order.billing_address) }
    ] : [])
  ];

  // Enhanced step calculation based on order and payment status
  const getCurrentStep = () => {
    // if (order?.payment_status === PaymentStatus.SUCCESS) {
      switch (order?.order_status) {
        case 'order-pending':
          return 2;
        case 'order-processing':
          return 3;
        case 'order-at-local-facility':
          return 4;
        case 'order-out-for-delivery':
          return 5;
        case 'order-completed':
          return 6;
        default:
          return 0;
      }
    // } else if (order?.payment_status === PaymentStatus.PENDING) {
    //   return 2; // Stay at pending step for payment pending
    // } else {
    //   return 0; // Failed or other status
    // }
  };

  // Validation checks (missing from current implementation)
  const hasValidOrderData = order && order.tracking_number && order.created_at;
  const hasProducts = order?.products && order.products.length > 0;
  const hasRefund = order?.refund?.status === RefundStatus?.APPROVED?.toLowerCase();

  // Loading state
  if (isLoading || settingsLoading) {
    return <Spinner showText={false} />;
  }

  // Error state - order not found
  if (!order || !hasValidOrderData) {
    return (
      <div className="p-4 sm:p-8">
        <div className="mx-auto w-full max-w-screen-lg">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-heading mb-4">
              {t('order-not-found')}
            </h2>
            <Link href="/orders" className="text-accent hover:text-accent-hover">
              {t('back-to-orders')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Check if tracking number is valid
  if (!query.tracking_number) {
    return (
      <div className="p-4 sm:p-8">
        <div className="mx-auto w-full max-w-screen-lg">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-heading mb-4">
              {t('invalid-tracking-number')}
            </h2>
            <Link href="/orders" className="text-accent hover:text-accent-hover">
              {t('back-to-orders')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="p-4 sm:p-8">
        <div className="mx-auto w-full max-w-screen-lg">
          <div className="mb-5">
            <Link
              href={Routes.home}
              className="inline-flex items-center gap-2 hover:text-accent-hover"
              onClick={(e: any) => {
                e.preventDefault();
                if (typeof window !== 'undefined' && window.history.length > 1) {
                  router.back();
                } else {
                  router.push(Routes.home);
                }
              }}
            >
              <ArrowNarrowLeft width={20} height={20} className="w-7 h-7" />
            </Link>
          </div>
          {/* <div className="t_backToOrder_top">
            <Link className="t_backToOrder_btn inline-flex gap-3 items-center" href={'/orders'}>
              <i className="w-[40px] h-[40px] flex items-center justify-center rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="11" viewBox="0 0 12 11" fill="none">
                  <path d="M6.00065 0.553253L1.33398 5.21992M1.33398 5.21992L6.00065 9.8866M1.33398 5.21992H10.6673" stroke="black" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </i>
              <span>{t('back-to-order-page')}</span>
            </Link>
          </div> */}

          <div className="t_orders_header flex flex-col items-center justify-center bg-(--color_orange)">
            <i className="w-[64px] h-[64px] md:w-[80px] md:h-[80px] flex items-center justify-center rounded-full bg-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
                <path d="M19.9999 29.375C19.5026 29.375 19.0257 29.1775 18.6741 28.8258C18.3225 28.4742 18.1249 27.9973 18.1249 27.5V5C18.1249 4.50272 18.3225 4.02581 18.6741 3.67417C19.0257 3.32254 19.5026 3.125 19.9999 3.125C20.4972 3.125 20.9741 3.32254 21.3257 3.67417C21.6774 4.02581 21.8749 4.50272 21.8749 5V27.5C21.8749 27.9973 21.6774 28.4742 21.3257 28.8258C20.9741 29.1775 20.4972 29.375 19.9999 29.375ZM19.9999 36.875C19.6284 36.8724 19.2657 36.7608 18.9569 36.5542C18.6481 36.3476 18.4066 36.0549 18.2624 35.7125C18.1724 35.4857 18.1258 35.244 18.1249 35C18.112 34.8795 18.112 34.758 18.1249 34.6375C18.1508 34.5188 18.1842 34.4019 18.2249 34.2875C18.2757 34.1753 18.3342 34.0667 18.3999 33.9625C18.5399 33.7557 18.7181 33.5775 18.9249 33.4375C19.0276 33.3692 19.1364 33.3106 19.2499 33.2625L19.5999 33.1625C19.839 33.1126 20.0858 33.1126 20.3249 33.1625L20.6749 33.2625L20.9999 33.4375C21.2067 33.5775 21.3849 33.7557 21.5249 33.9625C21.5906 34.0667 21.6491 34.1753 21.6999 34.2875C21.7406 34.4019 21.7741 34.5188 21.7999 34.6375C21.8128 34.758 21.8128 34.8795 21.7999 35C21.7991 35.244 21.7524 35.4857 21.6624 35.7125C21.5235 36.0435 21.2935 36.3284 20.9993 36.5342C20.7051 36.7399 20.3586 36.8581 19.9999 36.875Z" fill="black" />
              </svg>
            </i>

            <h3 className="text-2xl md:text-3xl font-bold mt-2 text-black">
              {t(orderStatus || order?.order_status)}!
            </h3>
            <p className="text-black text-base md:text-lg">
              {t('thank-you-for-order')} {t('your-order-is')}
              {paymentStatus === 'payment-success' && ` ${t('complete-status')}`}
              {paymentStatus === 'payment-pending' && ` ${t('being-processed')}`}
              {paymentStatus === 'payment-failed' && ` ${t('payment-failed')}`}
            </p>
          </div>

          <div className="t_ordersStatus bg-white">
            <div className="t_status_title justify-between flex items-center gap-4">
                      <div className="flex flex-wrap gap-4 mr-auto t_status_title_headline">
                        <h4 className="text-xl font-semibold text-heading mr-auto">
                        {t('text-order-status')}
                      </h4>
                       <span className="t_order_no rounded-full">
                        {t('text-order')} #{order?.tracking_number}
                      </span>
                      </div>
                      <div className="flex flex-end items-center gap-4">
                    
                      <span className="t_showDetails_btn inline-flex items-center cursor-pointer" onClick={toggleDetails}>
                        <i>{showDetails ? t('hide-details') : t('show-details')}</i>
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7" fill="none">
                          <path d="M10.6673 1L6.00065 5.66667L1.33398 1" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      </div>
                      
                    </div>

            {/* {showDetails && ( */}
              <div className="mt-4">
            {showDetails && (
              <><div className="t_steps_box">
                  <ProgressStepsComponent
                    steps={steps}
                    currentStep={getCurrentStep()} />
                </div><div className="t_saprator"></div><div className="t_status_title mb-4 flex justify-between items-center">
                    <h4 className="text-xl font-semibold text-heading">
                      {t('text-order-details')}
                    </h4>
                  </div><div className="t_orderPrices_row">
                    <OrderPricesComponent prices={orderDetails_prices} />
                  </div><div className="t_saprator"></div><div className="t_status_title mb-4 flex justify-between items-center">
                    <h4 className="text-xl font-semibold text-heading">
                      {t('text-total-amount')}
                    </h4>
                  </div><div className="t_orderPrices_row">
                    <OrderPricesComponent prices={totalAmount_prices} />
                  </div><div className="t_saprator"></div></>
              )}
                
                {hasProducts ? (
                  <><div className="t_status_title mb-4 flex justify-between items-center">
                  <h4 className="text-xl font-semibold text-heading">
                    {t('text-item')} {t('text-details')}
                  </h4>
                </div><TItemsTable order={order} /></>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-body-dark">{t('no-products-found')}</p>
                  </div>
                )}

                {/* Refund status display (missing from current implementation) */}
                {hasRefund && (
                  <>
                    <div className="t_saprator"></div>
                    <div className="t_status_title mb-4 flex justify-between items-center">
                      <h4 className="text-xl font-semibold text-heading">
                        {t('refund-status')}
                      </h4>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded p-4">
                      <p className="text-green-800 font-semibold">
                        {t('refund-approved')}
                      </p>
                    </div>
                  </>
                )}

                {/* Order note display (missing from current implementation) */}
                {order?.note && (
                  <>
                    <div className="t_saprator"></div>
                    <div className="t_status_title mb-4 flex justify-between items-center">
                      <h4 className="text-xl font-semibold text-heading">
                        {t('common:text-purchase-note')}
                      </h4>
                    </div>
                    <div className="bg-gray-100 border border-gray-200 rounded p-4">
                      <p className="text-heading">{order.note}</p>
                    </div>
                  </>
                )}

                {/* Payment buttons - Enhanced logic */}
                {isPaymentActionPending && !isEmpty(settings?.paymentGateway) && (
                  <div>
                    <div className="t_saprator" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.isArray(settings?.paymentGateway) && settings.paymentGateway.length > 1 && (
                        <div>
                          <ChangeGateway order={order} />
                        </div>
                      )}
                      <div>
                        <PayNowButton
                          trackingNumber={order?.tracking_number}
                          order={order}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
          </div>

          <TNeedHelpCard />
          
          {/* <div className="t_order_footer_link_row text-center">
            <Link href="/" className="t_textLink_underline">
              {t('text-back-to-home')}
            </Link>
          </div> */}
        </div>
      </div>
    </>
  );
}

OrderPaymentPage.getLayout = getLayout;
