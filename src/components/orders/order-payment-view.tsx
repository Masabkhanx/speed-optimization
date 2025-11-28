import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import Link from '@/components/ui/link';
import usePrice from '@/lib/use-price';
import { formatAddress } from '@/lib/format-address';
import { formatString } from '@/lib/format-string';
import { Routes } from '@/config/routes';
import { useTranslation } from 'next-i18next';
import { useCart } from '@/store/quick-cart/cart.context';
import { CheckMark } from '@/components/icons/checkmark';
import { OrderItems } from '@/components/orders/order-items';
import { useAtom } from 'jotai';
import { clearCheckoutAtom } from '@/store/checkout';
import SuborderItems from '@/components/orders/suborder-items';
import isEmpty from 'lodash/isEmpty';
import { OrderStatus, PaymentStatus, RefundStatus } from '@/types';
import { HomeIconNew } from '@/components/icons/home-icon-new';
import OrderViewHeader from './order-view-header';
import OrderStatusProgressBox from '@/components/orders/order-status-progress-box';
import OrderPricesComponent from './order-prices-component';
import ProgressStepsComponent from './progress-steps-component';
import SelectCardGroup from './select-card-group';
import TNeedHelpCard from './t-need-help-card';

function OrderPaymentViewComponent({ order, language, settings, loadingStatus }: any) {
  const { t } = useTranslation('common');
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [showDetails, setShowDetails] = useState(true);
  const { resetCart } = useCart();
  const [, resetCheckout] = useAtom(clearCheckoutAtom);

  const toggleDetails = () => setShowDetails(prev => !prev);

  useEffect(() => {
    if (order?.payment_status === 'payment-success') {
      setPaymentStatus('payment-success');
      setOrderStatus(order?.order_status);
    } else if (order?.payment_status === 'payment-failed') {
      setPaymentStatus('payment-failed');
      setOrderStatus('order-failed');
    } else {
      setOrderStatus(order?.order_status || '');
      setPaymentStatus(order?.payment_status || '');
    }
    resetCart();
    //@ts-ignore
    resetCheckout();
  }, [order?.order_status, order?.payment_status, resetCart, resetCheckout]);

  const { price: total } = usePrice({ amount: order?.paid_total! });
  const { price: wallet_total } = usePrice({
    amount: order?.wallet_point?.amount! ?? 0,
  });
  const { price: sub_total } = usePrice({ amount: order?.amount! });
  const { price: shipping_charge } = usePrice({
    amount: order?.delivery_fee ?? 0,
  });
  const { price: tax } = usePrice({ amount: order?.sales_tax ?? 0 });
  const { price: discount } = usePrice({ amount: order?.discount ?? 0 });

  const amountPayable: number =
    order?.payment_status !== PaymentStatus.SUCCESS
      ? order?.paid_total! - order?.wallet_point?.amount!
      : 0;

  const { price: amountDue } = usePrice({ amount: amountPayable });
  
  // Progress steps data
  const steps = [
    { title: "Pending", description: "Order received & verifying payment" },
    { title: "Processing", description: "Payment confirmed, preparing your order" },
    { title: "At Local Facility", description: "Package arrived at local distribution center" },
    { title: "Out for Delivery", description: "Package is on the way to your address" },
    { title: "Completed", description: "Order delivered successfully" },
  ];

  // Order details prices
  const orderDetails_prices = [
    { title: "Order NUMBER", amount: order?.tracking_number || "N/A" },
    { title: "DATE", amount: dayjs(order?.created_at).format('MMM DD, YYYY') },
    { title: "Order total", amount: total },
    { title: "PAYMENT METHOD", amount: order?.payment_gateway || "N/A" },
  ];

  // Total amount prices
  const totalAmount_prices = [
    { title: "Order total", amount: sub_total },
    { title: "shipping charges", amount: shipping_charge },
    { title: "Tax", amount: tax },
    { title: "discount", amount: discount },
  ];

  // Wallet points data
  const walletPoints = [
    { title: "Total", amount: wallet_total },
    { title: "Used", amount: wallet_total },
    { title: "Available", amount: "0" },
  ];

  // Get current step based on order status
  const getCurrentStep = () => {
    switch (orderStatus) {
      case 'order-pending':
        return 1;
      case 'order-processing':
        return 2;
      case 'order-at-local-facility':
        return 3;
      case 'order-out-for-delivery':
        return 4;
      case 'order-completed':
        return 5;
      default:
        return 1;
    }
  };

  return (
    <div className="t_myOrdersWrapper">
      <div className="t_myOrdersWrapper_main md:flex gap-3 py-6">
        {/* Left Sidebar */}
        <div className="md:w-[300px] w-full shrink-0 t_myOrders_left">
          <div className="t_myOrders_left_content md:sticky z-10 top-[10px]">
            <div className="t_status_title mb-6 flex justify-between items-center">
              <h4 className="text-xl font-semibold text-heading">
                My Orders
              </h4>
            </div>
            <SelectCardGroup />
          </div>
        </div>

        {/* Main Content */}
        <div className="t_ordersWrapper t_myOrders_right">
          <div className="t_ordersContent">
            {/* Order Status Section */}
            <div className="t_ordersStatus bg-white">
              <div className="t_status_title flex justify-between items-center gap-4 ">
                <h4 className="text-xl font-semibold text-heading mr-auto w-100">
                  Order Status
                </h4>
                <span className="t_order_no rounded-full">
                  Order #{order?.tracking_number}
                </span>
                <span className="t_showDetails_btn inline-flex gap-3 items-center cursor-pointer" onClick={toggleDetails}>
                  <i>{showDetails ? "Hide Details" : "Show Details"}</i>
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7" fill="none">
                    <path d="M10.6673 1L6.00065 5.66667L1.33398 1" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>

              {showDetails && (
                <div className="mt-6">
                  <div className="t_steps_box">
                    <ProgressStepsComponent steps={steps} currentStep={getCurrentStep()} />
                  </div>
                  
                  <div className="t_saprator"></div>
                  
                  <div className="t_status_title mb-6 flex justify-between items-center">
                    <h4 className="text-xl font-semibold text-heading">
                      Order Details
                    </h4>
                  </div>
                  <div className="t_orderPrices_row">
                    <OrderPricesComponent prices={orderDetails_prices} />
                  </div>
                  
                  <div className="t_saprator"></div>
                  
                  <div className="t_status_title mb-6 flex justify-between items-center">
                    <h4 className="text-xl font-semibold text-heading">
                      Total Amount
                    </h4>
                  </div>
                  <div className="t_orderPrices_row">
                    <OrderPricesComponent prices={totalAmount_prices} />
                  </div>

                  <div className="t_saprator"></div>

                  {/* Alert Info */}
                  <div className="t_alert_info">
                    <div className="t_alert_info_left">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M10.8333 13.3333H10V10H9.16667M10 6.66667H10.0083M17.5 10C17.5 10.9849 17.306 11.9602 16.9291 12.8701C16.5522 13.7801 15.9997 14.6069 15.3033 15.3033C14.6069 15.9997 13.7801 16.5522 12.8701 16.9291C11.9602 17.306 10.9849 17.5 10 17.5C9.01509 17.5 8.03982 17.306 7.12987 16.9291C6.21993 16.5522 5.39314 15.9997 4.6967 15.3033C4.00026 14.6069 3.44781 13.7801 3.0709 12.8701C2.69399 11.9602 2.5 10.9849 2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5C11.9891 2.5 13.8968 3.29018 15.3033 4.6967C16.7098 6.10322 17.5 8.01088 17.5 10Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="t_alert_info_right">
                      <div className="t_alert_info_title">Important Information</div>
                      <div className="t_alert_info_desc">Please make sure your billing info is up to date.</div>
                    </div>
                  </div>

                  {/* Payment Buttons */}
                  {paymentStatus === PaymentStatus.PENDING && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mt-6">
                      <div>
                        <button className="t_btn t_btn_outlined w-full">Change Payment Method</button>
                      </div>
                      <div>
                        <button className="t_btn t_primary_btn w-full">Pay Now</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Item Details Section */}
            <div className="t_ordersStatus bg-white t_itemsDetails_sec">
              <div className="t_status_title mb-6 flex justify-between items-center">
                <h4 className="text-xl font-semibold text-heading">
                  Item Details
                </h4>
              </div>
              
              <div className="mt-12">
                <OrderItems
                  products={order?.products}
                  orderId={order?.id}
                  orderStatus={order?.order_status}
                  refund={Boolean(
                    order?.refund?.status ===
                      RefundStatus?.APPROVED?.toLowerCase(),
                  )}
                  settings={settings}
                />
              </div>

              <div className="t_saprator"></div>

              <div className="t_status_title mb-6 flex justify-between items-center">
                <h4 className="text-xl font-semibold text-heading">
                  Wallet Points
                </h4>
              </div>

              <div className="t_orderPrices_row t_walletPoint_row">
                <OrderPricesComponent prices={walletPoints} />
              </div>
            </div>

            {/* My Packages Section */}
            <div className="t_ordersStatus bg-white t_usage_sec">
              <div className="t_status_title mb-6 flex justify-between items-center">
                <h4 className="text-xl font-semibold text-heading">
                  My Packages
                </h4>
              </div>
              
              {order?.products?.map((product: any, index: number) => (
                <div key={index} className="t_orderPrices_row t_usage_content">
                  <h3 className="t_orderPrices_title mt-2 mb-2 text-base font-medium">{product.name}</h3>
                  <div className="flex flex-wrap justify-between gap-2 md:gap-4 pb-3">
                    <div className="t_orderPrice">
                      <span>Status</span>
                      <span className={`t_orderStatus ${orderStatus === 'order-completed' ? 'active' : 'expired'}`}>
                        {orderStatus === 'order-completed' ? 'Active' : 'Pending'}
                      </span>
                    </div>
                    <div className="t_orderPrice">
                      <span>Data</span>
                      <strong>1 GB</strong>
                    </div>
                    <div className="t_orderPrice">
                      <span>Expiry</span>
                      <strong>{dayjs(order?.created_at).add(30, 'days').format('DD-MMM YYYY | HH:mm (GMT)')}</strong>
                    </div>
                    <div className="t_orderPrice">
                      <span>Data Usage</span>
                      <div className="t_dataUsage_mbs_box">
                        <div className="t_dataUsage_progress">
                          <div className="t_dataUsage_progress_bar" style={{ width: '0%' }}></div>
                        </div>
                        <div className="t_dataUsage_mbs_row pt-1 flex justify-between items-center">
                          <small className="text-xs">0/1024 MBs</small>
                          <em className="text-xs not-italic">0% Used</em>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="t_saprator"></div>

              {/* Low Data Notification Alert */}
              <div className="t_alert_info">
                <div className="t_alert_info_left">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <div className="t_alert_info_right">
                  <div className="w-full flex justify-between items-start mb-2">
                    <div className="t_alert_info_title">Low Data Notification</div>
                    <div className='mt-[-6px]'>
                      <button className="t_btn t_btn_outlined t_btn_small text-xs">Allow</button>
                    </div>
                  </div>
                  <div className="t_alert_info_desc">Your push notification permission has not been selected yet. Allow notifications to be notified when the remaining data is low, or your package is about to expire.</div>
                </div>
              </div>
            </div>

            {/* Buy Top-up Packages Section */}
            <div className="t_ordersStatus bg-white t_buyTopups_sec">
              <div className="t_status_title mb-6 flex justify-between items-center">
                <h4 className="text-xl font-semibold text-heading">
                  Buy Top-up Packages
                </h4>
              </div>
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">No top-up packages available at the moment.</p>
              </div>
              <div className="justify-center flex w-full mt-6">
                <div className="w-full md:w-[50%]">
                  <Link href={Routes.home}>
                    <button className="t_btn t_dark_btn w-full">Back to my eSIM</button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Need Help Card */}
            <TNeedHelpCard />
            
            <div className="t_order_footer_link_row text-center">
              <Link href={Routes.home} className="t_textLink_underline">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface Props {
  order: any;
  settings: any;
  loadingStatus?: boolean;
}

const OrderPaymentView: React.FC<Props> = ({ order, settings, loadingStatus }) => {
  return (
    <OrderPaymentViewComponent
      order={order}
      language={order?.language}
      loadingStatus={loadingStatus}
      settings={settings}
    />
  );
};

export default OrderPaymentView;