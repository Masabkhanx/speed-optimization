import { cartAnimation } from '@/lib/cart-animation';
import { useCart } from '@/store/quick-cart/cart.context';
import { generateCartItem } from '@/store/quick-cart/generate-cart-item';
import usePrice, { convertCurrency } from '@/lib/use-price';
import {useGlobalSettings, useSettings } from '@/framework/settings';
import Link from 'next/link';
import { PlusIconNew } from '@/components/icons/plus-icon';
import { MinusIconNew } from '@/components/icons/minus-icon';
import { useTranslation } from 'next-i18next';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { Routes } from '@/config/routes';
import axios from 'axios';
import { toast } from 'react-toastify';
import React, { useEffect, useState } from 'react'
import { useUser } from '@/framework/user';
const AddToCartBtn = dynamic(
  () => import('@/components/products/add-to-cart/add-to-cart-btn'),
  {
    ssr: false,
  }
);

interface Props {
  data: any;
  variant?:
    | 'helium'
    | 'neon'
    | 'argon'
    | 'oganesson'
    | 'single'
    | 'big'
    | 'text'
    | 'florine';
  counterVariant?:
    | 'helium'
    | 'neon'
    | 'argon'
    | 'oganesson'
    | 'single'
    | 'details'
    | 'florine';
  counterClass?: string;
  variation?: any;
  disabled?: boolean;
  isCustomButton?: boolean;
  subscriberId?: any;
  order_id?: string | number;
}

export const AddToCart = ({
  data,
  variant = 'helium',
  counterVariant,
  counterClass,
  variation,
  disabled,
  isCustomButton = false,
  subscriberId,
  order_id,
}: Props) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const {
    addItemToCart,
    removeItemFromCart,
    isInStock,
    getItemFromCart,
    updateCartLanguage,
    language,
    items,
  } = useCart();
   const { me } = useUser();
  const { settings } = useSettings();
  const {globalSettings} = useGlobalSettings();
  const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;
  const currency = savedCurrency ?? me?.profile?.user_currency ?? "USD";
  const { price } = usePrice({
    amount: data.sale_price ? data.sale_price : data.price,
    baseAmount: data.price,
  });
  if(subscriberId){
    data = { ...data, subscriberId: subscriberId };
  }
  if(order_id){
    data = { ...data, order_id: order_id };
  }
  const userCurrency = globalSettings?.currencySettings?.find(
  (item: any) => item.targetCurrency === currency
);
  const actual_price =
    //settings?.currencySettings != null && settings?.currencySettings != undefined
    globalSettings?.currency_change &&
    userCurrency != null &&
    userCurrency != undefined
      ? convertCurrency({
          amount: variation.price,
          settings: userCurrency,
        })
      : variation.price;
  const item = generateCartItem(
    { ...data, actual_price: actual_price },
    variation
  );
  
  //const item = generateCartItem(data, variation);

  // const [apiStatus, setApiStatus] = useState(false);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await axios.get(
  //         `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/get-active-api`
  //       );

  //       if (response.data) {
  //         setApiStatus(response.data.active_api);
  //       }
  //     } catch (error) {
  //        setApiStatus(false);
  //     }
  //   };

  //   fetchData();
  // }, []);

  // Check if item already exists in cart
  const existingItem = items.find(cartItem => {
    // Compare the main ID (which includes variation for variation products)
    if (cartItem.id !== item.id) return false;
    
    // For variation products, also compare productId and variationId
    if (cartItem.productId && item.productId) {
      if (cartItem.productId !== item.productId) return false;
      if (cartItem.variationId !== item.variationId) return false;
    }
    
    // Compare other relevant properties
    const relevantProps = ['unit', 'language', 'is_digital', 'sku', 'shop_id'];
    for (const prop of relevantProps) {
      if (cartItem[prop] !== item[prop]) return false;
    }
    //console.log(cartItem);
    return true;
  });

  const handleAddClick = (
    e: React.MouseEvent<HTMLButtonElement | MouseEvent>
  ) => {
    e.stopPropagation();
    // Check language and update

    const existingOrderItem = items.find(
      (cartItem) => cartItem?.subscriberId && cartItem.subscriberId !== null
    );

    if (existingOrderItem) {
      // Show error (you can use toast, alert, or custom UI)
      toast.error(t('renew-package-error'));
      return;
    }

    if (item?.language !== language) {
      updateCartLanguage(item?.language);
    }
    const previousQuantity = existingItem?.quantity || 0;
    addItemToCart(item, 1);
    
    // Always show animation, but with different behavior for existing vs new items
    cartAnimation(e);
    
    const isRegularCheckout = !Boolean(item.is_digital);
    const shop = router.query.shop as string | undefined;
    if (isRegularCheckout) {
      router.push(
        { pathname: Routes.checkout, query: shop ? { shop } : {} },
        undefined,
        { locale: router.locale }
      );
    } else {
      router.push(
        { pathname: Routes.checkoutDigital, query: shop ? { shop } : {} },
        undefined,
        { locale: router.locale }
      );
    }
  };

  const handleRemoveClick = (e: any) => {
    e.stopPropagation();
    removeItemFromCart(item.id);
  };

  const disabledState = disabled || data.status.toLowerCase() != 'publish';

  return (
    <div>
      {!data?.is_external || !data?.external_product_url ? (
        variant !== 'florine' ? (
          <AddToCartBtn
            disabled={disabledState}
            variant={variant}
            onClick={handleAddClick}
            isCustomButton={isCustomButton}
          />
        ) : (
          <div className="flex w-24 items-center justify-between rounded-[0.25rem] border border-[#dbdbdb]">
            <button
              className={classNames(
                'p-2 text-base',
                disabledState
                  ? 'cursor-not-allowed text-[#c1c1c1]'
                  : 'text-accent'
              )}
              disabled={disabledState}
              onClick={handleRemoveClick}
            >
              <span className="sr-only">{t('text-minus')}</span>
              <MinusIconNew />
            </button>
            <div className="text-sm uppercase text-[#666]">
              {existingItem ? `${existingItem.quantity}` : 'Add'}
            </div>
            <button
              className={classNames(
                'p-2 text-base',
                disabledState
                  ? 'cursor-not-allowed text-[#c1c1c1]'
                  : 'text-accent'
              )}
              disabled={disabledState}
              onClick={handleAddClick}
            >
              <span className="sr-only">{t('text-plus')}</span>
              <PlusIconNew />
            </button>
          </div>
        )
      ) : (
        <Link
          href={data?.external_product_url}
          target="_blank"
          className="inline-flex h-10 !shrink items-center justify-center rounded border border-transparent bg-accent px-5 py-0 text-sm font-semibold leading-none text-light outline-none transition duration-300 ease-in-out hover:bg-accent-hover focus:shadow focus:outline-0 focus:ring-1 focus:ring-accent-700"
        >
          {data?.external_product_button_text}
        </Link>
      )}
    </div>
  );
};
