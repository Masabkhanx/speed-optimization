import Coupon from '@/components/checkout/coupon';
import usePrice from '@/lib/use-price';
import EmptyCartIcon from '@/components/icons/empty-cart';
import { CloseIcon } from '@/components/icons/close-icon';
import { useTranslation } from 'next-i18next';
import { useCart } from '@/store/quick-cart/cart.context';
import {
  calculatePaidTotal,
  calculateTotal,
} from '@/store/quick-cart/cart.utils';
import { useAtom } from 'jotai';
import {
  couponAtom,
  discountAtom,
  payableAmountAtom,
  verifiedResponseAtom,
  walletAtom,
} from '@/store/checkout';
import { ItemInfoRow } from '@/components/checkout/digital/item-info-row';
import PaymentGrid from '@/components/checkout/payment/payment-grid';
import { PlaceOrderAction } from '@/components/checkout/place-order-action';
import Wallet from '@/components/checkout/wallet/wallet';
import CartItem from '@/components/checkout/digital/cart-item';
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';
import ArrowNarrowLeft from '@/components/icons/arrow-narrow-left';

interface Props {
  className?: string;
}

const VerifiedItemList: React.FC<Props> = ({ className }) => {
  const { t } = useTranslation('common');
  const { items, isEmpty: isEmptyCart } = useCart();
  const [verifiedResponse] = useAtom(verifiedResponseAtom);
  const [coupon, setCoupon] = useAtom(couponAtom);
  const [discount] = useAtom(discountAtom);
  const [payableAmount] = useAtom(payableAmountAtom);
  const [use_wallet] = useAtom(walletAtom);

  const available_items = items?.filter(
    (item) => !verifiedResponse?.unavailable_products?.includes(item.id)
  );

  const { price: tax } = usePrice(
    verifiedResponse && {
      amount: verifiedResponse.total_tax ?? 0,
    }
  );

  const { price: shipping } = usePrice(
    verifiedResponse && {
      amount: verifiedResponse.shipping_charge ?? 0,
    }
  );

  const base_amount = calculateTotal(available_items);
  const { price: sub_total } = usePrice(
    verifiedResponse && {
      amount: base_amount,
    }
  );

  const { price: discountPrice } = usePrice(
    //@ts-ignore
    discount && {
      amount: Number(discount),
    }
  );
  const totalPrice = verifiedResponse
    ? calculatePaidTotal(
        {
          totalAmount: base_amount,
          tax: verifiedResponse?.total_tax,
          shipping_charge: verifiedResponse?.shipping_charge,
        },
        Number(discount)
      )
    : 0;
  const { price: total } = usePrice(
    verifiedResponse && {
      amount: totalPrice,
    }
  );

  return (
    <div className={className}>
      {/* Back to Home Button */}

      <div className="flex flex-col border-b border-border-200 pb-2">
        {!isEmptyCart ? (
          <>
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {t('text-cart-items-count', { count: items.length })}
              </p>
            </div>
            {items?.map((item, index) => {
              const notAvailable = verifiedResponse?.unavailable_products?.find(
                (d: any) => d === item.id
              );
              return (
                <CartItem
                  item={item}
                  key={item.cartItemId || `${item.id}-${index}`}
                  notAvailable={!!notAvailable}
                />
              );
            })}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8">
            <EmptyCartIcon width={140} height={176} />
            <h4 className="mt-6 text-base font-semibold">
              {t('text-no-products')}
            </h4>
            <div className="mt-4">
              <Link
                href={Routes.home}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-accent rounded-md hover:bg-accent-hover transition-colors"
              >
                {t('text-back-to-home')}
              </Link>
            </div>
          </div>
        )}
      </div>

      {!isEmptyCart && (
        <>
          <div className="mt-4 space-y-3">
            <ItemInfoRow title={t('text-sub-total')} value={sub_total} />
            <ItemInfoRow title={t('text-tax')} value={tax} />
            <ItemInfoRow title={t('text-shipping')} value={shipping} />
            {discount && coupon ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-800 ltr:mr-4 rtl:ml-4">
                  {t('text-discount')}
                </p>
                <span className="flex items-center text-xs font-semibold text-red-500 ltr:mr-auto rtl:ml-auto">
                  ({coupon?.code})
                  <button onClick={() => setCoupon(null)}>
                    <CloseIcon className="h-3 w-3 ltr:ml-2 rtl:mr-2" />
                  </button>
                </span>
                <span className="text-sm font-semibold text-gray-800">
                  {discountPrice}
                </span>
              </div>
            ) : (
              <div className="!mt-5 !mb-4 flex justify-between">
                <Coupon theme="dark" subtotal={base_amount} />
              </div>
            )}
            <div className="flex justify-between border-t-4 border-double border-border-200 pt-3">
              <p className="text-base font-semibold text-heading">
                {t('text-total')}
              </p>
              <span className="text-base font-semibold text-heading">{total}</span>
            </div>
          </div>
          {verifiedResponse && (
            <Wallet
              totalPrice={totalPrice}
              walletAmount={verifiedResponse.wallet_amount}
              walletCurrency={verifiedResponse.wallet_currency}
            />
          )}
          {use_wallet && !Boolean(payableAmount) ? null : (
            <PaymentGrid
              theme="bw"
              className="mt-10 rounded-md border border-gray-200 bg-light p-5"
            />
          )}
          <PlaceOrderAction className="mt-8 h-[50px] w-full font-normal transition-colors">
            {t('text-place-order')}
          </PlaceOrderAction>
        </>
      )}
    </div>
  );
};

export default VerifiedItemList;
