import { useEffect, useState } from 'react';
import { useAtom,useAtomValue } from 'jotai';
import isEmpty from 'lodash/isEmpty';
import { shopIdAtom } from '@/store/shop-atom';
import classNames from 'classnames';
import { useCreateOrder } from '@/framework/order';
import ValidationError from '@/components/ui/validation-error';
import Button from '@/components/ui/button';
import { formatOrderedProduct } from '@/lib/format-ordered-product';
import { useCart } from '@/store/quick-cart/cart.context';
import { checkoutAtom, discountAtom, walletAtom } from '@/store/checkout';
import {
  calculatePaidTotal,
  calculateTotal,
} from '@/store/quick-cart/cart.utils';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { useLogout, useUser } from '@/framework/user';
import { PaymentGateway } from '@/types';
import { useGlobalSettings,useSettings } from '@/framework/settings';
import Cookies from 'js-cookie';
import { REVIEW_POPUP_MODAL_KEY } from '@/lib/constants';
import usePrice, { convertCurrencyRounding } from '@/lib/use-price';
import axios from 'axios';
import { toast } from 'react-toastify';
import { set } from 'lodash';
import { useShopDetails } from '@/framework/settings';
export const PlaceOrderAction: React.FC<{
  className?: string;
  children?: React.ReactNode;
}> = (props) => {
  const { t } = useTranslation('common');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { createOrder, isLoading } = useCreateOrder();
  const { locale }: any = useRouter();
  const { items } = useCart();
  const { me } = useUser();
  const router = useRouter();
  const [
    {
      billing_address,
      shipping_address,
      delivery_time,
      coupon,
      verified_response,
      customer_contact,
      customer_name,
      payment_gateway,
      payment_sub_gateway,
      note,
      token,
      payable_amount,
    },
  ] = useAtom(checkoutAtom);
  const [discount] = useAtom(discountAtom);
  const [use_wallet_points] = useAtom(walletAtom);
  //const shopId = useAtomValue(shopIdAtom);
  const shopId = (router.query.shop as string) || '1';
   const { shopDetails } = useShopDetails(shopId);
  
  useEffect(() => {
    setErrorMessage(null);
  }, [payment_gateway]);
  const available_items = items?.filter(
    //(item) => !verified_response?.unavailable_products?.includes(item.id),
    (item) => !verified_response?.unavailable_products?.includes(item.id)
  );

  const subtotal = calculateTotal(available_items);
  const { settings } = useSettings();
  const { globalSettings } = useGlobalSettings();
  const freeShippingAmount = globalSettings?.freeShippingAmount ?? 0;
  const freeShipping = globalSettings?.freeShipping ?? false;
  const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;
  const currency = savedCurrency ?? me?.profile?.user_currency ?? "USD";
  //const currency = globalSettings?.currency_change ? (settings?.user_currency ?? settings?.currency) : ''; // or '' if you want empty when false
  //console.log(currency);
  let freeShippings = freeShipping && Number(freeShippingAmount) <= subtotal;
  const total = calculatePaidTotal(
    {
      totalAmount: subtotal,
      tax: verified_response?.total_tax!,
      shipping_charge: verified_response?.shipping_charge!,
    },
    Number(discount)
  );

  const [apiStatus, setApiStatus] = useState();
  const [apiStatusLoading, setApiStatusLaoding] = useState(false);

  // helper to fetch API status
  const fetchApiStatus = async () => {
    setApiStatusLaoding(false);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/get-active-api`
      );
      if (response?.data) {
        setApiStatus(response.data.apiResult);
        setApiStatusLaoding(true);
        return response.data.apiResult;
      }
    } catch (err) {
      console.error('Failed to fetch API status', err);
    }
    setApiStatusLaoding(true);
    return null;
  };

  // useEffect(() => {
  //   fetchApiStatus();
  // }, []);


  //not used $ 100
  const { price } = usePrice({
    amount: total
  });
  const userCurrency = globalSettings?.currencySettings?.find(
  (item: any) => item.targetCurrency === currency
);
  const actual_price =
    globalSettings?.currency_change && userCurrency != null && userCurrency != undefined
     ? convertCurrencyRounding({
          amount: total,
          settings: userCurrency,
        })
      : total;

      const isValidEmail = (value: string) => {
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  
  const handlePlaceOrder = async () => {

    // ensure we have latest apiStatus before placing order
    const latestApiStatus = await fetchApiStatus();
    // if fetch failed and apiStatus was not set, fall back to existing apiStatus state
    const effectiveApiStatus = latestApiStatus ?? apiStatus;


    if (!customer_contact) {
      setErrorMessage('Contact Number Is Required');
      return;
    }
        // Validate email format if it contains '@'
    if (customer_contact.includes('@') && !isValidEmail(customer_contact)) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    if (!use_wallet_points && !payment_gateway) {
      setErrorMessage('Gateway Is Required');
      return;
    }

    
    /*
    const shopIdValue = shopId || available_items?.[0]?.shop_id;
        if (!shopIdValue) {
          const firstItem = available_items?.map((item) => formatOrderedProduct(item));
          const errorMessage = `Shop ID is missing. First item in cart: ${JSON.stringify(
            firstItem,
          )}`;
          setErrorMessage(errorMessage);
          return;
        }*/
    
    const isFullWalletPayment =
      use_wallet_points && payable_amount == 0 ? true : false;
    const gateWay = isFullWalletPayment
      ? PaymentGateway.FULL_WALLET_PAYMENT
      : payment_gateway;
    //let input = {
    let input: any = {
      //@ts-ignore
      //products: available_items?.map((item) => formatOrderedProduct(item)),
     
      products: available_items?.map((item) =>
        formatOrderedProduct(item, settings, globalSettings, userCurrency)
      ),
      amount: subtotal,
      coupon_id: Number(coupon?.id),
      discount: discount ?? 0,
      paid_total: total,
      actual_price: actual_price,
      //actual_pending_payment: actual_price,
      //pending_paid_total: total,
      currency: currency,
      sales_tax: verified_response?.total_tax,
      delivery_fee: freeShippings ? 0 : verified_response?.shipping_charge,
      total,
      delivery_time: delivery_time?.title,
      customer_contact,
      customer_name,
      note,
      payment_gateway: gateWay,
      payment_sub_gateway,
      use_wallet_points,
      isFullWalletPayment,
      billing_address: {
        ...(billing_address?.address && billing_address.address),
      },
      shipping_address: {
        ...(shipping_address?.address && shipping_address.address),
      },
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
       
    };
    if(effectiveApiStatus == false){
      const message = `API connection error. Please try again later.`;
      toast.error(message)
      return false;
    }
    if(effectiveApiStatus?.allow_proceeding){
      if(effectiveApiStatus?.Free < 1){
        const message = `Products out of stock`;
        toast.error(message)
        return false;
      }
     const missingApiIndexes: number[] = [];

      items.forEach((product, index) => {
        if (!product.api_one_code || product.api_one_code === '') {
          missingApiIndexes.push(product?.sku);
        }
      });

      if (missingApiIndexes.length > 0) {
         let message;
        if(missingApiIndexes.length == 1){
          message = `${missingApiIndexes.join(', ')} product does not have product API key. Please try again.`;
        } else {
          message = `(${missingApiIndexes.join(', ')}) products do not have product API key. Please try again.`;
        }
        toast.error(message);
        return false; // stop further execution
      }
     // return false;
    }
     const shopIdValue = shopDetails?.id || available_items?.[0]?.shop_id;
    if (shopIdValue) {
      input.shop_id = shopIdValue;
      input.is_shop_id_missing = false;
    } else {
      input.is_shop_id_missing = true;
    }
    delete input.billing_address.__typename;
    delete input.shipping_address.__typename;
    //@ts-ignore
    createOrder(input);
    Cookies.remove(REVIEW_POPUP_MODAL_KEY);
    if(gateWay === 'PAYPAL'){
       localStorage.setItem('isStartedPayment', JSON.stringify(true));
       Cookies.set('isStartedPayment', JSON.stringify(true));
    }
  };
  const isDigitalCheckout = available_items.find((item) =>
    Boolean(item.is_digital),
  );

  let formatRequiredFields = isDigitalCheckout
    ? [customer_contact, payment_gateway, available_items]
    : [
        customer_contact,
        payment_gateway,
       // billing_address,
       // shipping_address,
        // delivery_time,
        available_items,
      ];
  if (!isDigitalCheckout && !me) {
    // formatRequiredFields.push(customer_name);
  }

  const isAllRequiredFieldSelected = formatRequiredFields.every(
    (item) => !isEmpty(item),
  );
  return (
    <>
      <Button
        loading={isLoading}
        className={classNames('mt-5 w-full', props.className)}
        onClick={handlePlaceOrder}
        disabled={!isAllRequiredFieldSelected || !isValidEmail(customer_contact) || !!isLoading}
        {...props}
      />
      {errorMessage && (
        <div className="mt-3">
          <ValidationError message={errorMessage} />
        </div>
      )}
      {!isAllRequiredFieldSelected && !isValidEmail(customer_contact) && (
        <div className="mt-3">
          <ValidationError message={t('text-place-order-helper-text')} />
        </div>
      )}
    </>
  );
};
