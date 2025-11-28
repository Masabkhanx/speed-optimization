import usePrice from '@/lib/use-price';
import cn from 'classnames';
import { useTranslation } from 'next-i18next';
import { Image } from '@/components/ui/image';
import { productPlaceholder } from '@/lib/placeholders';
import { useCart } from '@/store/quick-cart/cart.context';
import { PlusIconNew } from '@/components/icons/plus-icon';
import { MinusIconNew } from '@/components/icons/minus-icon';
import Trash from '@/components/icons/trash';
import { useState } from 'react';

interface Props {
  item: any;
  notAvailable?: boolean;
}

const CartItem = ({ item, notAvailable }: Props) => {
  const { t } = useTranslation('common');
  const { updateItemQuantity, clearItemFromCart } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);
  
  const { price } = usePrice({
    amount: item.itemTotal,
  });
  const { price: itemPrice } = usePrice({
    amount: item.price,
  });

  const handleIncrement = async () => {
    if (notAvailable) return;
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
    <div
      className={cn(
        'flex w-full space-x-3 py-3 first:pt-0 last:pb-0 rtl:space-x-reverse border-b border-gray-100 last:border-b-0'
      )}
      key={item.cartItemId || item.id}
    >
      <div className="relative h-[42px] w-[42px] flex-shrink-0 bg-gray-100">
        <Image
          src={item?.image ?? productPlaceholder}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw"
          className="product-image fill rounded-md"
        />
      </div>
      
      <div className="flex w-full flex-col">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <span className={cn('text-sm font-medium', notAvailable ? 'text-red-500' : 'text-gray-800')}>
              {item.name}
            </span>
            {item.unit && (
              <span className="text-xs text-gray-500 mt-1">
                {item.unit}
              </span>
            )}
            {item?.in_flash_sale && (
              <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded mt-1 inline-block w-fit">
                {t('text-on-sale')}
              </span>
            )}
          </div>
          
          <span
            className={cn(
              'text-sm font-semibold',
              notAvailable ? 'text-red-500' : 'text-gray-800'
            )}
          >
            {!notAvailable ? price : t('text-unavailable')}
          </span>
        </div>

        {/* Quantity Controls */}
        {!notAvailable && (
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center border border-gray-200 rounded">
              <button
                onClick={handleDecrement}
                disabled={isUpdating || item.quantity <= 1}
                className={cn(
                  'p-1 text-sm transition-colors',
                  item.quantity <= 1 || isUpdating
                    ? 'cursor-not-allowed text-gray-300'
                    : 'text-accent hover:bg-gray-50'
                )}
              >
                <MinusIconNew width={12} height={12} />
              </button>
              
              <span className="px-3 py-1 text-sm font-medium min-w-[40px] text-center">
                {item.quantity}
              </span>
              
              <button
                onClick={handleIncrement}
                disabled={isUpdating}
                className={cn(
                  'p-1 text-sm transition-colors',
                  isUpdating
                    ? 'cursor-not-allowed text-gray-300'
                    : 'text-accent hover:bg-gray-50'
                )}
              >
                <PlusIconNew width={12} height={12} />
              </button>
            </div>
            
            <button
              onClick={handleRemove}
              className="p-1 text-red-500 hover:text-red-700 transition-colors"
              title={t('text-remove-item')}
            >
              <Trash width={14} height={14} />
            </button>
          </div>
        )}

        {!notAvailable && (
          <div className="text-xs text-gray-500 mt-1">
            {/* {item.quantity} × {usePrice({ amount: item.price }).price} */}
            {item.quantity} × {itemPrice}
          </div>
        )}
      </div>
    </div>
  );
};

export default CartItem;