import { useCart } from '@/store/quick-cart/cart.context';
import { useTranslation } from 'next-i18next';
import ItemCard from './item-card';
import EmptyCartIcon from '@/components/icons/empty-cart';
import usePrice from '@/lib/use-price';
import { ItemInfoRow } from './item-info-row';
import { CheckAvailabilityAction } from '@/components/checkout/check-availability-action';
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';
import ArrowNarrowLeft from '@/components/icons/arrow-narrow-left';
import { useRouter } from 'next/router';

const UnverifiedItemList = ({ hideTitle = false }: { hideTitle?: boolean }) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  
  const { items, total, isEmpty } = useCart();
  const { price: subtotal } = usePrice(
    items && {
      amount: total,
    }
  );
  
  return (
    <div className="w-full">
      {/* Back to Home Button */}
      {/* <div className="mb-4">
        <Link
          href={Routes.home}
          className="inline-flex items-center text-sm font-medium text-base focus:shadow focus:ring-1 focus:ring-accent-700 border border-transparent  transition-colors"
        >
          <ArrowNarrowLeft width={16} height={16} className="mr-2" />
          {t('text-back-to-home')}
        </Link>
      </div> */}
      <div className="mb-0">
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

      <CheckAvailabilityAction>
        {t('text-check-availability')}
      </CheckAvailabilityAction>
      
      {!hideTitle && (
        <div className="mb-4 flex flex-col items-center space-x-4 rtl:space-x-reverse">
          <span className="text-base font-bold text-heading">
            {t('text-your-order')}
          </span>
        </div>
      )}
      
      <div className="flex flex-col border-b border-border-200 py-3 item_price_list_wrap">
        {isEmpty ? (
          <div className="mb-4 flex h-full flex-col items-center justify-center">
            <EmptyCartIcon width={140} height={176} />
            <h4 className="mt-6 text-base _font-semibold">
              {t('text-no-products')}
            </h4>
            {/* <div className="mt-4">
              <Link
                href={Routes.home}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-accent rounded-md hover:bg-accent-hover transition-colors"
              >
                {t('text-back-to-home')}
              </Link>
            </div> */}
          </div>
        ) : (
          <>
            {/* <div className="mb-4">
              <p className="text-sm text-gray-600">
                {t('text-cart-items-count', { count: items.length })}
              </p>
            </div> */}
            {items?.map((item, index) => (
              <ItemCard 
                item={item} 
                key={item.cartItemId || `${item.id}-${index}`} 
              />
            ))}
          </>
        )}
      </div>
      
      {!isEmpty && (
        <div className="mt-4 space-y-2 subtotal_price_sctn">
          <ItemInfoRow title={t('text-sub-total')} value={subtotal} />
          <ItemInfoRow
            title={t('text-tax')}
            value={t('text-calculated-checkout')}
          />
          <ItemInfoRow
            title={t('text-estimated-shipping')}
            value={t('text-calculated-checkout')}
          />
        </div>
      )}
    </div>
  );
};

export default UnverifiedItemList;
