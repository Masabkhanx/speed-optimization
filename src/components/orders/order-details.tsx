import usePrice from '@/lib/use-price';
import QRCode from 'react-qr-code';
import { formatAddress } from '@/lib/format-address';
import { formatString } from '@/lib/format-string';
import { useTranslation } from 'next-i18next';
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';
import { Eye } from '@/components/icons/eye-icon';
import { OrderItems } from './order-items';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { SadFaceIcon } from '@/components/icons/sad-face';
import Badge from '@/components/ui/badge';
import type { Order } from '@/types';
import OrderViewHeader from './order-view-header';
import OrderStatusProgressBox from '@/components/orders/order-status-progress-box';
import { OrderStatus, PaymentStatus, RefundStatus } from '@/types';
import { useSettings } from '@/framework/settings';
import { useState, useEffect, useRef } from 'react';
import ProgressStepsComponent, { Step } from './progress-steps-component';
import OrderPricesComponent from './order-prices-component';
import TItemsTable from './t-items-table';
import ChangeGateway from '../payment/gateway-control/change-gateway';
import PayNowButton from '../payment/pay-now-button';
import TNeedHelpCard from './t-need-help-card';
import dayjs from 'dayjs';
import { useUser } from '@/framework/user';
import OrderNewVariation from '../products/details/ordernewvariation';
import { isPaymentPending } from '@/lib/is-payment-pending';
import { useCart } from '@/store/quick-cart/cart.context';
import { useAtom } from 'jotai';
import { clearCheckoutAtom } from '@/store/checkout';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import isEmpty from 'lodash/isEmpty';
import { CheckMark } from '@/components/icons/checkmark';
import SuborderItems from './suborder-items';
import formatDate, { formatShortDate } from '@/lib/format-date';
import { useIsRTL } from '@/lib/locals';
import Button from '../ui/button';
import { DownloadIcon } from '../icons/download-icon';
import { useDownloadInvoiceMutation } from '@/framework/order';
import { AUTH_TOKEN_KEY } from '@/lib/constants/index';
import { toast } from 'react-toastify';
import { MdOutlineEdit } from "react-icons/md";
import { IoSaveOutline, IoCloseOutline, IoQrCodeOutline  } from "react-icons/io5";
import { GoPackageDependencies } from "react-icons/go";
import { BsQrCodeScan } from "react-icons/bs";
import Image from 'next/image';

 
interface Props {
  order: Order;
  loadingStatus?: boolean;
}

const RenderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const { t } = useTranslation('common');

  // guard - ensure status is defined
  if (!status) {
    return (
      <Badge
        text={`${t('text-refund')} ${t('text-pending')}`}
        color="bg-purple-500"
        className="ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
      />
    );
  }

  switch (status.toLowerCase()) {
    case 'approved':
      return (
        <Badge
          text={`${t('text-refund')} ${t('text-approved')}`}
          color="bg-accent"
          className="ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
        />
      );

    case 'rejected':
      return (
        <Badge
          text={`${t('text-refund')} ${t('text-rejected')}`}
          color="bg-red-500"
          className="ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
        />
      );
    case 'processing':
      return (
        <Badge
          text={`${t('text-refund')} ${t('text-processing')}`}
          color="bg-yellow-500"
          className="ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
        />
      );
    // case 'pending':
    default:
      return (
        <Badge
          text={`${t('text-refund')} ${t('text-pending')}`}
          color="bg-purple-500"
          className="ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
        />
      );
  }
};

function RefundView({
  status,
  orderId,
}: {
  status: string;
  orderId: string | number;
}) {
  const { t } = useTranslation('common');
  const { openModal } = useModalAction();
  return (
    <>
      {status ? (
        <div className='t_status_titleTop_intag'>
          <RenderStatusBadge status={status} />
        </div>
      ) : (
        <span
          className="t_status_titleTop_inbtn flex items-center text-sm font-semibold text-body transition-colors hover:text-accent disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:text-gray-400 ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4 cursor-pointer"
          onClick={() => openModal('REFUND_REQUEST', orderId)}
        >
          <SadFaceIcon width={18} className="ltr:mr-1 rtl:ml-1 md:ltr:mr-2 md:rtl:ml-2" />
          {t('text-refund')}
        </span>
      )}
    </>
  );
}

 function formatLocalizedDate(dateString: string, locale: string): string {
    if (!dateString) return "-";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }

const OrderDetails = ({ order, loadingStatus }: Props) => {
  // NOTE: Hooks must run unconditionally — do NOT early-return before hooks.
  // We'll check `if (!order)` after hooks and dependencies are set up.

  const [isUpdatingPackages, setIsUpdatingPackages] = useState(false);
  const [updatedOrder, setUpdatedOrder] = useState<any>(null);
  const [subscriberId, setsubscriberId] = useState(null);
  let currentOrder;
  if (order?.tracking_number !== updatedOrder?.tracking_number) {
    currentOrder = order;
  } else {
    currentOrder = updatedOrder;
  }

  const [isLoadingOrder, setIsLoading] = useState<boolean>(false);
  // updatePackages effect — safe uses with optional chaining
  useEffect(() => {
    async function updatePackagesAndRefetch() {
      if (!order?.order_esim_details?.length) return;
      setIsUpdatingPackages(true);
      try {
        const token = Cookies.get(AUTH_TOKEN_KEY);
        // Call API for each subscriberId
        for (const detail of order.order_esim_details) {
          await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/subscriber/${detail.subscriberId}`,
            {
              headers: {
                Authorization: token ? `Bearer ${token}` : '',
              },
            });
        }
        // Refetch order after all updates
        const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/tracking-number/${order.tracking_number}`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : '',
            },
          });
        const newOrder = await res.json();
        setUpdatedOrder(newOrder);
      } catch (err) {
        console.error('Failed to update packages:', err);
      } finally {
        setIsUpdatingPackages(false);
      }
    }
    if (order?.order_esim_details?.length) {
      updatePackagesAndRefetch();
    }
  }, [order?.tracking_number]);

  const { alignLeft, alignRight, isRTL } = useIsRTL();
  const { t } = useTranslation('common');
  const { me } = useUser();
  const { settings, isLoading: settingsLoading } = useSettings();
  const router = useRouter();
  const { resetCart } = useCart();
  const [, resetCheckout] = useAtom(clearCheckoutAtom);
   const { locale: localization } = useRouter();

  // State management similar to Order component
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const previousStatusesRef = useRef<{
    orderStatus: string | null;
    paymentStatus: string | null;
  }>();

  const [showDetails, setShowDetails] = useState(false);
 


  const toggleDetails = () => setShowDetails(prev => !prev);

  const { openModal } = useModalAction();

  // Inline edit states for eSIM name
  const [editingSubscriberId, setEditingSubscriberId] = useState<string | number | null>(null);
  const [editingEsimName, setEditingEsimName] = useState<string>('');
  const [isSavingEsimName, setIsSavingEsimName] = useState<boolean>(false);
  const [iccidResults, setIccidResults] = useState<Record<string, any[]>>({});

  function onEsimDelete() {
    openModal('MOVE_TO_HOMEPAGE_MODAL', { });
  }

  function showQrCode(qrCodeUrl:any){
    openModal('OPEN_QRCODE_MODAL', { qrCodeUrl: qrCodeUrl});
  }

  // Update eSIM name API call — POST to /updateesim with { id, name }
  // After success we re-fetch the order by tracking number to refresh UI.
  async function handleSaveEsimName(esimDetailId: string | number) {
    if (!esimDetailId) return;
    setIsSavingEsimName(true);
    try {
      const token = Cookies.get(AUTH_TOKEN_KEY);
      const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/updateesim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ id: esimDetailId, name: editingEsimName }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || t('common:record-failed'));
      }

      // refetch order to reflect changes
      const orderRes = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/tracking-number/${order?.tracking_number}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      const updated = await orderRes.json();
      setUpdatedOrder(updated);
      toast.success(t('common:update-success') || 'Saved');
      setEditingSubscriberId(null);
    } catch (err: any) {
      toast.error(err?.message || t('common:record-failed') || 'Failed to save');
    } finally {
      setIsSavingEsimName(false);
    }
  }

  // Fetch external esim order numbers for each iccid and cache results keyed by iccid
  useEffect(() => {
    if (!currentOrder?.order_esim_details?.length) return;
    setIsLoading(false);
    let mounted = true;

    async function fetchIccidData() {
      try {
        const token = Cookies.get(AUTH_TOKEN_KEY);
        const results: Record<string, any[]> = {};

        // Use Promise.all to parallelize calls
        await Promise.all(
          currentOrder.order_esim_details.map(async (detail: any) => {
            const iccid = detail.iccid;
            if (!iccid) return;
            try {
              const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/getesimordernumber/${encodeURIComponent(iccid)}`, {
                headers: {
                  Authorization: token ? `Bearer ${token}` : '',
                },
              });
              if (!res.ok) return;
              const data = await res.json();
              results[iccid] = Array.isArray(data) ? data : [data];
            } catch (err) {
              // ignore individual failures but continue
              console.error('Failed to fetch getsim order number for', iccid, err);
            }
          })
        );

        if (mounted) setIccidResults(results);
        setIsLoading(true);
      } catch (err) {
        console.error('Failed to fetch iccidResults', err);
      }
    }

    fetchIccidData();

    return () => {
      mounted = false;
    };
  }, [currentOrder?.order_esim_details]);


  const { payment_status, payment_intent } = order ?? {};
  const {
    id,
    products,
    items = [],
    status,
    shipping_address,
    billing_address,
    tracking_number,
    refund,
  }: any = order ?? {};

  // useDownloadInvoiceMutation — make order id safe for initial renders
  const { refetch } = useDownloadInvoiceMutation(
    {
      order_id: String(order?.id ?? ''),
      isRTL,
      language: router.locale!,
    },
    { enabled: false }
  );

  // Payment action pending check
  const isPaymentActionPending = order ? isPaymentPending(
    //@ts-ignore
    order?.payment_gateway,
    order?.order_status,
    order?.payment_status,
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
      setTimeout(() => {
        if (isStartedLocalStorage || isStartedCookie) {
          localStorage.removeItem('isStartedPayment');
          Cookies.remove('isStartedPayment');
          const tracking = order?.tracking_number;
          const query: Record<string, string> = {};
          const shop = router.query.shop as string | undefined;
          if (shop) query.shop = shop;
          if (tracking) query.tracking_number = String(tracking);
          router.push({ pathname: '/thank-you', query });
          //router.push('/thank-you');
        }
      }, 300);
    } else if (order?.payment_status === 'payment-failed') {
      setPaymentStatus('payment-failed');
      setOrderStatus('order-failed');
      localStorage.removeItem('isStartedPayment');
    } else {
      setOrderStatus(order?.order_status || '');
      setPaymentStatus(order?.payment_status || '');
    }

    const currentStatuses = {
      orderStatus: order?.order_status ?? null,
      paymentStatus: order?.payment_status ?? null,
    };

    const previousStatuses = previousStatusesRef.current;
    previousStatusesRef.current = currentStatuses;

    const hasStatusChanged =
      !previousStatuses ||
      previousStatuses.orderStatus !== currentStatuses.orderStatus ||
      previousStatuses.paymentStatus !== currentStatuses.paymentStatus;

    if (hasStatusChanged) {
      resetCart();
      //@ts-ignore
      resetCheckout();
    }
  }, [order?.order_status, order?.payment_status, resetCart, resetCheckout]);

  // Unique products; filter out soft-deleted ones (deleted_at not null)
  const uniqueProducts = products?.filter(
    (prod: any, index: number, self: any[]) => index === self.findIndex((p) => p.id === prod.id)
  )?.filter((p: any) => !p?.deleted_at);

  const { price: amount } = usePrice({
    amount: order?.amount ?? 0,
  });
  const { price: discount } = usePrice({
    amount: order?.discount ?? 0,
  });
  const { price: total } = usePrice({
    amount: order?.paid_total ?? 0,
    currencyCode : order?.currency ?? 0,
  });
  const { price: delivery_fee } = usePrice({
    amount: order?.delivery_fee ?? 0,
  });
  const { price: sales_tax } = usePrice({
    amount: order?.sales_tax ?? 0,
  });
  const { price: wallet_total } = usePrice({
    amount: order?.wallet_point?.amount ?? 0,
  });
  const { price: sub_total } = usePrice({
    amount: order?.amount ?? 0,
    currencyCode : order?.currency ?? 0,
  });
  const { price: shipping_charge } = usePrice({
    amount: order?.delivery_fee ?? 0,
  });
  const { price: tax } = usePrice({
    amount: order?.sales_tax ?? 0
  });

  async function handleDownloadInvoice() {
    const { data } = await refetch();

    if (data) {
      const a = document.createElement('a');
      a.href = data;
      a.setAttribute('download', 'order-invoice');
      a.click();
    }
  }

  // Amount payable calculation
  const amountPayable: number =
    order?.payment_status !== PaymentStatus.SUCCESS
      ? (order?.paid_total ?? 0) - (order?.wallet_point?.amount ?? 0)
      : 0;

  const { price: amountDue } = usePrice({ amount: amountPayable });

  // Wallet points data
  const walletPoints = [
    {
      title: t('text-total'),
      amount: me?.wallet?.total_points ? me?.wallet?.total_points.toString() : '0'
    },
    {
      title: t('text-used'),
      amount: me?.wallet?.points_used ? me?.wallet?.points_used.toString() : '0'
    },
    {
      title: t('text-available'),
      amount: me?.wallet?.available_points ? me?.wallet?.available_points.toString() : '0'
    },
  ];

  // Progress steps data
  const steps: Step[] = [
    { title: t('text-pending'), description: t('order-received-verifying-payment') },
    { title: t('text-processing'), description: t('payment-confirmed-preparing-order') },
    { title: t('at-local-facility'), description: t('package-arrived-local-distribution') },
    { title: t('out-for-delivery'), description: t('package-on-way-address') },
    { title: t('completed'), description: t('order-delivered-successfully') },
  ];

  // totalAmount_prices
  const totalAmount_prices = [
    { title: t('text-sub-total'), amount: sub_total },
    ...((order?.delivery_fee ?? 0) > 0 ? [{ title: t('text-shipping-charge'), amount: shipping_charge }] : []),
    ...((order?.sales_tax ?? 0) > 0 ? [{ title: t('text-tax'), amount: tax },] : []),
    ...((order?.discount ?? 0) > 0 ? [{ title: t('text-discount'), amount: discount },] : []),
    { title: t('text-total'), amount: total },
    ...(order?.wallet_point?.amount ? [
      { title: t('text-paid-from-wallet'), amount: wallet_total },
      { title: t('text-amount-due'), amount: amountDue }
    ] : [])
  ];

  // orderDetails_prices
  const orderDetails_prices = [
    { title: t('text-order-number'), amount: order?.tracking_number || "N/A" },
    { title: t('text-date'), amount: order?.created_at ? formatShortDate(order.created_at, router.locale) : "N/A" },
    { title: t('text-name'), amount: order?.customer_name || "N/A" },
    { title: t('text-total-item'), amount: (Array.isArray(items) ? items.length : (order?.products?.length || 0)) ? formatString((Array.isArray(items) ? items.length : order?.products?.length), t('text-item')) : "0" },
    { title: t('text-payment-method'), amount: order?.payment_gateway?.toUpperCase() || "N/A" },
    ...(order?.delivery_time && !isEmpty(order.delivery_time) ? [
      { title: t('text-deliver-time'), amount: order.delivery_time }
    ] : []),
    ...(order?.shipping_address && !isEmpty(order.shipping_address) && order?.shipping_address?.street_address ? [
      { title: t('text-shipping-address'), amount: formatAddress(order.shipping_address as any) }
    ] : []),
    ...(order?.billing_address && !isEmpty(order.billing_address) && order?.billing_address?.street_address ? [
      { title: t('text-billing-address'), amount: formatAddress(order.billing_address as any) }
    ] : [])
  ];

  // getCurrentStep
  const getCurrentStep = () => {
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
  };

  // Validation checks
  const hasValidOrderData = order && order.tracking_number && order.created_at;
  const hasProducts = order?.products && order.products.length > 0;
  const hasRefund = order?.refund?.status === RefundStatus?.APPROVED?.toLowerCase();
  const hasSubOrders = order?.children?.length > 1;

  // Now it's safe to early-return if order is missing
  if (!order) return null;

  if (settingsLoading) {
    return <div className="animate-pulse bg-gray-200 h-64 rounded"></div>;
  }

  // Error state - invalid order data
  if (!hasValidOrderData) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold text-heading mb-2">
          {t('invalid-order-data')}
        </h3>
        <p className="text-body-dark">{t('order-data-missing')}</p>
      </div>
    );
  }

  return (
    <div>

      <div className="t_help_card_box">
        <div className="t_status_title t_status_titleTop  justify-between flex items-center gap-4">
          <div className="flex gap-4 mr-auto">
            <h4 className="text-xl font-semibold text-heading mr-auto">
              {t('text-order-status')}
            </h4>
            <span className="t_order_no rounded-full">
              {t('text-order')} #{order?.tracking_number}
            </span>
          </div>
          <div className="flex flex-end items-center gap-1 t_status_infoRow flex-wrap justify-center">
            <span
              onClick={handleDownloadInvoice}
              className="t_status_titleTop_inbtn flex items-center cursor-pointer whitespace-nowrap text-sm font-semibold text-body transition-colors hover:text-accent disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:text-gray-400 ltr:mr-2 rtl:ml-2 md:ltr:mr-4 md:rtl:ml-4"
            >
              <DownloadIcon className="h-4 w-4 tr:mr-1 rtl:ml-1 md:ltr:mr-2 md:rtl:ml-2" />
              {t('invoice')}
            </span>
            {order?.payment_gateway !== 'CASH_ON_DELIVERY' &&
              order?.payment_status !== PaymentStatus?.FAILED?.toLocaleLowerCase() &&
              order?.payment_status !== PaymentStatus?.PENDING?.toLocaleLowerCase() ? (
              <div className="flex  whitespace-nowrap items-center cursor-pointer" >
                <RefundView status={refund?.status} orderId={id} />
              </div>
            ) : null}
            <span className=" t_showDetails_btn inline-flex whitespace-nowrap items-center cursor-pointer" onClick={toggleDetails}>
              <i>{showDetails ? t('hide-details') : t('show-details')}</i>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7" fill="none">
                <path d="M10.6673 1L6.00065 5.66667L1.33398 1" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
        {showDetails && (
          <>
            <div className="mt-4">
              <div className="t_steps_box">
                <ProgressStepsComponent
                  steps={steps}
                  currentStep={getCurrentStep()}
                />
              </div>
            </div>

            <div className="t_saprator"></div>

            <div className="t_status_title mb-4 flex justify-between items-center">
              <h4 className="text-xl font-semibold text-heading">
                {t('text-order-details')}
              </h4>
            </div>

            <div className="t_orderPrices_row">
              <OrderPricesComponent prices={orderDetails_prices} />
            </div>

            <div className="t_saprator"></div>

            <div className="t_status_title mb-4 flex justify-between items-center">
              <h4 className="text-xl font-semibold text-heading">
                {t('text-total-amount')}
              </h4>
            </div>
            <div className="t_orderPrices_row">
              <OrderPricesComponent prices={totalAmount_prices} />
            </div>
 
           

            {/* Refund status display (enhanced from current implementation) */}
            {hasRefund && (
              <>
               <div className="t_saprator"></div>
                <div className="t_status_title mb-4 flex justify-between items-center">
                  <h4 className="text-xl font-semibold text-heading">
                    {t('refund-status')}
                  </h4>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-4 mb-4">
                  <RenderStatusBadge status={order?.refund?.status} />
                </div>
                <div className="t_saprator"></div>
              </>
            )}

            {/* Enhanced Payment buttons logic */}
            {isPaymentActionPending && !isEmpty(settings?.paymentGateway) && (
              <>
               <div className="t_saprator"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* @ts-ignore */}
                {settings?.paymentGateway?.length > 1 && (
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
              </>
            )}
          </>
        )}
      </div>



      <div className="mt-4">
  {showDetails && (
        <div className="t_help_card_box">
          <div className="t_status_title mb-4 flex justify-between items-center">
            <h4 className="text-xl font-semibold text-heading">
              {t('text-item')} {t('text-details')}
            </h4>
          </div>

          {hasProducts ? (
            <TItemsTable order={order} />
          ) : (
            <div className="text-center py-4">
              <p className="text-body-dark">{t('no-products-found')}</p>
            </div>
          )}

          <div className="t_saprator"></div>

          <div className="t_status_title mb-6 flex justify-between items-center">
            <h4 className="text-xl font-semibold text-heading">
              {t('text-wallet-points')}
            </h4>
          </div>

          <div className="t_orderPrices_row t_walletPoint_row">
            <OrderPricesComponent prices={walletPoints} />
          </div>
        </div>
)}

        <div className="t_help_card_box  bg-white t_usage_sec  t_usage_sec_mob_autoCells">
          <div className="t_status_title mb-6 flex justify-between items-center">
            <h4 className="text-xl font-semibold text-heading">
              {t('common:my-packages')}
            </h4>
            {/* <button
              className="t_btn t_btn_outlined t_btn_small text-xs"
              disabled={isUpdatingPackages}
              onClick={async () => {
                if (!order?.order_esim_details?.length) return;
                setIsUpdatingPackages(true);
                try {
                    const token = Cookies.get(AUTH_TOKEN_KEY);
                    // Call API for each subscriberId
                    for (const detail of order.order_esim_details) {
                      await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/subscriber/${detail.subscriberId}`,
                      {
                        headers: {
                          Authorization: token ? `Bearer ${token}` : '',
                        },
                      });
                    }
                    // Refetch order after all updates
                    const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/tracking-number/${order.tracking_number}`,
                    {
                      headers: {
                        Authorization: token ? `Bearer ${token}` : '',
                      },
                    });
                  const updatedOrder = await res.json();
                   setUpdatedOrder(updatedOrder);
                } catch (err) {
                  console.error('Failed to update packages:', err);
                } finally {
                  setIsUpdatingPackages(false);
                }
              }}
            >
              {isUpdatingPackages ? 'Refreshing...' : 'Refresh'}
            </button> */}
          </div>

          {/* Second packages block (original repeated mapping) */}
          {currentOrder?.order_esim_details?.map((order_esim_details: any, index: number) => {
            let packageDetail: any = {};
            try {
              packageDetail = JSON.parse(order_esim_details.packageDetail || "{}");
            } catch (e) {
              console.error("Invalid packageDetail JSON:", e);
            }

            let esimStatusDetail = JSON.parse(order_esim_details?.esimStatus);
            if (!Array.isArray(esimStatusDetail)) {
              esimStatusDetail = [];
            }
            
            const product = products.find((p: any) => p.id === order_esim_details.product_id);

            const packages = packageDetail?.packages || [];

            return (
             <div key={order_esim_details.id}>
              <div key={index} className="t_usage_content border-b pt-0 last:border-0">
                <div className="flex justify-between flex-wrap items-center gap-2 md:gap-4">
                  <div className="t_orderPrice">
                    <span>{t('common:esim-no')}</span>
                    <strong>
                      {order_esim_details.iccid}
                    </strong>
                  </div>
                 <div className="t_orderPrice">
                    <span>{t('common:esim-product')}</span>
                    <div className='flex justify-start gap-2'>
                    <strong> {product ? product.name : ""}</strong>
                    <Image
                    className='flex flex-wrap simboxFx'
                      src={product ? product.image?.thumbnail : ""}
                      alt={product.name}
                      width={30}
                      height={30}/> 
                      </div>
                  </div>
                   {esimStatusDetail[0]?.status && ( <div className="t_orderPrice">
                    <span>{t('common:text-status')}</span>
                    <strong> {esimStatusDetail[0]?.status}</strong>
                  </div> )}
                  <div className="t_orderPrice t_renameSimNameCell">
                    <span>{t('common:text-name')}</span>
                    <div className="t_renameSimNameSec">
                      {editingSubscriberId === order_esim_details.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            className="border rounded px-2 py-1 text-sm t_renameSimInput"
                            value={editingEsimName}
                            onChange={(e) => setEditingEsimName(e.target.value)}
                            placeholder={t('text-my-esims')}
                          />
                          <button
                            className="t_btn t_btn_outlined t_btn_small text-xs"
                            onClick={() => handleSaveEsimName(order_esim_details.id)}
                            disabled={isSavingEsimName}
                          >
                            {/* {isSavingEsimName ? t('common:saving') : t('common:text-save')} */} 
                            {isSavingEsimName ? <IoSaveOutline /> : <IoSaveOutline />}
                            
                          </button>
                          <button
                            className="t_btn t_btn_outlined t_btn_small text-xs"
                            onClick={() => { setEditingSubscriberId(null); setEditingEsimName(''); }}
                            disabled={isSavingEsimName}
                          >
                            {/* {t('common:text-cancel')} */}
                            <IoCloseOutline />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                            <strong>{order_esim_details?.name || t('text-my-esims')}
                              </strong>
                            <span
                            className="text-xs p-1 bg-transparent cursor-pointer"
                            onClick={() => { setEditingSubscriberId(order_esim_details.id); setEditingEsimName(order_esim_details?.name || ''); }}
                          >
                            {/* {t('common:text-edit')} */}
                            <MdOutlineEdit />

                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* <QRCode key={index} value={order_esim_details.urlQrCode} size={80} /> */}
                 

                  <div className="t_orderPrice t_qrTopup_cell">
                    <div className="flex justify-end items-center gap-2">
                      <div>
                        <span className='pb-[4px]'>{t('text-recharge')}</span>
                        <button
                      className="t_btn t_btn_outlined capitalize t_btn_small text-xs"
                      onClick={() => {
                        if (esimStatusDetail[0]?.status === 'Delete') {
                          // Show error message if esim is deleted
                          onEsimDelete();
                          //toast.error("This esim has been deleted please purchase new esim from home page.");
                          return;
                        }
                        setsubscriberId(order_esim_details.subscriberId);
                        document.getElementById("topup-section")?.scrollIntoView({ behavior: "smooth" });
                      }}>
                      {/* {t('common:Package-topup')} */}
                      <GoPackageDependencies />
                    </button>
                      </div>
                      
                     <div>
                      <span className='pb-[4px]'>{t('text-qr-code')}</span>
                      <button
                      className="t_btn t_btn_outlined t_btn_small text-xs capitalize "
                      onClick={() => {
                         showQrCode(order_esim_details.urlQrCode);
                      }}>
                      {/* {t('common:esim-qr-code')} */}
                      <BsQrCodeScan />

                    </button>
                    </div>
                     
                    </div>
                  
                  </div>
                </div>
                <div>
                {packages.length > 0? (
                  packages.map((pkg: any, pkgIndex: number) => {
                    const totalData = pkg?.pckdatabyte || 0;
                    const usedData = pkg?.useddatabyte || 0;
                    const percentage =
                      totalData > 0 ? ((usedData / totalData) * 100).toFixed(0) : "0";

                    // find tracking number from fetched iccidResults where subsPackageId matches pkg.subscriberprepaidpackageid
                    const iccidData = iccidResults[order_esim_details.iccid] || [];
                    const matching = iccidData.find((r: any) => String(r.subsPackageId) === String(pkg.subscriberprepaidpackageid));
                    const matchedTrackingNumber = matching ? matching.tracking_number : null;

                    return (
                      <div
                        key={pkgIndex}
                        className="flex flex-wrap justify-between gap-2 md:gap-4 pb-4 mb-4 last:mb-0 border-b last:border-0 first:pt-6"
                      >
                        <div className="t_orderPrice">
                          <span>{t('common:text-status')}</span>
                          <div>
                          <span
                            className={`t_orderStatus ${pkg?.active ? "active" : "expired"}`}
                          >
                            {pkg?.active ? t('common:text-active') : t('common:text-inactive')}
                          </span>
                          </div>
                        </div>

                        <div className="t_orderPrice">
                          <span>{t('common:product-data')}</span>
                          <strong>
                            {pkg ? `${(totalData / 1024 / 1024 / 1024).toFixed(0)} GB` : "-"}
                          </strong>
                        </div>

                        <div className="t_orderPrice">
                          <span>{t('text-card-expiry')}</span>
                          {(() => {
                            const expiryDate = dayjs(pkg?.tsassigned)
                                .add(pkg?.perioddays, "days"); 
                            const formattedDate = formatLocalizedDate(expiryDate.toDate().toISOString(), localization ? localization : 'en');
                            return (
                              <strong>
                                {formattedDate}
                              </strong>
                            );
                          })()}
                        </div>

                        {matchedTrackingNumber && (
                          <div className="t_orderPrice">
                            <span>{t('common:text-order-number')}</span>
                            <strong>{matchedTrackingNumber}</strong>
                          </div>
                        )}

                        <div className="t_orderPrice w-full md:w-auto">
                          <span>{t('common:text-data-used')}</span>
                          <div className="t_dataUsage_mbs_box">
                            <div className="t_dataUsage_progress">
                              <div
                                className="t_dataUsage_progress_bar"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <div className="t_dataUsage_mbs_row pt-1 flex justify-between items-center">
                              <small className="text-xs">
                                {(usedData / 1024 / 1024).toFixed(0)}/
                                {(totalData / 1024 / 1024).toFixed(0)} MBs
                              </small>
                              <em className="text-xs not-italic">{percentage}% {t('text-used')}</em>
                            </div>
                          </div>
                        </div>

                      </div>
                      
                    );
                  })
                ) : ('' /* <p className="text-sm text-gray-500">No package details available.</p> */)}

                </div>
              </div>
              <div className="t_saprator mt-0"></div>
              </div>
            );
          })}

          
          {/* Low Data Notification Alert (duplicated below for completeness) */}
          <div className="t_alert_info">
            <div className="t_alert_info_left">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div className="t_alert_info_right">
              <div className="w-full flex justify-between items-start mb-2">
                <div className="t_alert_info_title">{t('notifaction-title')}</div>
                <div className='mt-[-6px]'>
                  <button className="t_btn t_btn_outlined t_btn_small text-xs">{t('notifaction-allow')}</button>
                </div>
              </div>
              <div className="t_alert_info_desc">{t('notifaction-message')}</div>
            </div>
          </div>
        </div>

      </div>


      {/* Sub-orders section */}
      {hasSubOrders && (
        <div className="t_help_card_box">
          <h4 className="text-xl font-semibold text-heading mb-6">
            {t('text-sub-orders')}
          </h4>
          <div className="mb-6 flex items-start rounded border border-gray-700 p-4">
            <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-sm bg-dark px-2 ltr:mr-3 rtl:ml-3">
              <CheckMark className="h-2 w-2 shrink-0 text-light" />
            </span>
            <p className="text-sm text-heading">
              <span className="font-bold">{t('text-note')}:</span>{' '}
              {t('message-sub-order')}
            </p>
          </div>
          {Array.isArray(order?.children) && order?.children.length && (
            <div className="">
              <SuborderItems
                items={order?.children}
                orderStatus={order?.order_status as OrderStatus}
              />
            </div>
          )}
        </div>
      )}

      {/* Purchase note */}
      {(order as any)?.note && (
        <div className="t_help_card_box">
          <h4 className="text-xl font-semibold text-heading mb-4">
            {t('common:text-purchase-note')}
          </h4>
          <div className="bg-gray-100 border border-gray-200 rounded p-4">
            <p className="text-heading">{(order as any).note}</p>
          </div>
        </div>
      )}

      {/* Enhanced product variations section */}
      <div id="topup-section" className='t_help_card_box pb-3'>
        <h4 className="text-base font-semibold mb-3 popup_package_heading">
          {t('product-available')}
        </h4>
        {Array.isArray(uniqueProducts) && uniqueProducts.length > 0 ? (
          uniqueProducts.map((product: any, index: number) => (
            <div key={product.id || index}>
              {uniqueProducts.length > 1 && (
                <div className="t_status_title mb-4 flex justify-between items-center">
                  <h4 className="text-xl font-semibold text-heading">
                    {product?.name}
                  </h4>
                </div>
              )}
              <OrderNewVariation
                item={product}
                popup={true}
                variation_options={product?.variation_options}
                subscriberId={subscriberId}
                order_id={order?.id}
              />
            </div>
          ))
        ) : (
          <div className="text-sm text-red-500">{t('common:text-not-available-anymore') || 'Not available anymore'}</div>
        )}
      </div>

      <TNeedHelpCard />

      {/* <div className="t_order_footer_link_row text-center">
          <Link href="/" className="t_textLink_underline">
            {t('text-back-to-home')}
          </Link>
        </div> */}
    </div>
  );
};

export default OrderDetails;
