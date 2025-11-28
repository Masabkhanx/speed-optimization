import usePrice from '@/lib/use-price';
import cn from 'classnames';
import { useTranslation } from 'next-i18next';
import { useCart } from '@/store/quick-cart/cart.context';
import { PlusIconNew } from '@/components/icons/plus-icon';
import { MinusIconNew } from '@/components/icons/minus-icon';
import Trash from '@/components/icons/trash';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { useGlobalSettings } from '@/framework/settings';

interface Props {
  item: any;
  notAvailable?: boolean;
}

const ItemCard = ({ item, notAvailable }: Props) => {
  const { t } = useTranslation('common');
  const { updateItemQuantity, clearItemFromCart } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);
  const { globalSettings } = useGlobalSettings();

  const MAX_QUANTITY_PER_ITEM = globalSettings?.maxQuantityPerItem ?? 5;

  const { price } = usePrice({
    amount: item.itemTotal,
  });

  const { price: itemPrice } = usePrice({
    amount: item.price,
  });

  const handleIncrement = async () => {
    if (notAvailable) return;

    if (item?.subscriberId && item.subscriberId !== null) {
      toast.error(t('renew-package-error'));
      return;
    }

    if (item.quantity >= MAX_QUANTITY_PER_ITEM) {
      toast.error(t('text-max-quantity-limit', { max: MAX_QUANTITY_PER_ITEM }));
      return;
    }

    setIsUpdating(true);
    try {
      updateItemQuantity(item.cartItemId || item.id, item.quantity + 1);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDecrement = async () => {
    if (notAvailable || item.quantity <= 1) return;
    setIsUpdating(true);
    try {
      updateItemQuantity(item.cartItemId || item.id, item.quantity - 1);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = () => {
    clearItemFromCart(item.cartItemId || item.id);
  };

  return (
    <div className="flex justify-between items-center py-3 item_price_list_wrap border-b border-gray-100 last:border-b-0">
      {/* Left Section: Name + Quantity Controls */}
      <div className="flex items-center justify-between text-base flex-1">
        <div className="flex flex-col">
          {/* Product Name + Unit */}
          <span
            className={cn('text-sm', notAvailable ? 'text-red-500' : 'text-body')}
          >
            <span className="font-medium">{item.name}</span>
            {item.unit && (
              <>
                <span className="mx-1">|</span>
                <span>{item.sku}</span>
              </>
            )}
            {item?.in_flash_sale && (
              <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                {t('text-on-sale')}
              </span>
            )}
          </span>

          {/* Quantity Controls */}
          {!notAvailable && (
            <div className="flex items-center mt-2 space-x-2">
              <div className="flex items-center border border-gray-200 rounded">
                <span
                  onClick={handleDecrement}
                  className={cn(
                    'p-1 text-sm',
                    item.quantity <= 1 || isUpdating
                      ? 'cursor-not-allowed text-gray-300'
                      : 'hover:text-gray-600 cursor-pointer transition-colors'
                  )}
                >
                  <MinusIconNew width={12} height={12} />
                </span>

                <span className="px-3 py-1 text-sm font-medium min-w-[40px] text-center">
                  {item.quantity}
                </span>

                <span
                  onClick={handleIncrement}
                  className={cn(
                    'p-1 text-base',
                    isUpdating || item.quantity >= MAX_QUANTITY_PER_ITEM
                      ? 'cursor-not-allowed text-gray-300'
                      : 'hover:text-gray-600 cursor-pointer transition-colors'
                  )}
                >
                  <PlusIconNew width={14} height={14} />
                </span>
              </div>

              {/* Unit Price */}
              {!notAvailable && (
                <span className="text-sm font-medium min-w-[40px]">
                  × {itemPrice}
                </span>
              )}

              {/* Remove Button */}
              <span
                onClick={handleRemove}
                className="p-1 text-base hover:text-gray-600 cursor-pointer transition-colors"
              >
                <Trash width={14} height={14} />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Right Section: Total Price */}
      <div className="flex mt-10 items-center">
        <span
          className={cn(
            'text-sm font-medium price min-w-[40px] pb-3 space-x-2',
            notAvailable ? 'text-red-500' : 'text-body'
          )}
        >
          {!notAvailable ? price : t('text-unavailable')}
        </span>
      </div>
    </div>
  );
};

export default ItemCard;