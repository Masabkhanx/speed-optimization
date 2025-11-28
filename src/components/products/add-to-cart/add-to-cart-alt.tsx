import Counter from '@/components/ui/counter';
import { cartAnimation } from '@/lib/cart-animation';
import { useCart } from '@/store/quick-cart/cart.context';
import { generateCartItem } from '@/store/quick-cart/generate-cart-item';
import Button from '@/components/ui/button';
import { useTranslation } from 'next-i18next';
import { useState, useEffect } from 'react';

interface Props {
  data: any;
  variant?:
    | 'helium'
    | 'neon'
    | 'argon'
    | 'oganesson'
    | 'single'
    | 'big'
    | 'bordered';
  counterVariant?:
    | 'helium'
    | 'neon'
    | 'argon'
    | 'oganesson'
    | 'single'
    | 'details'
    | 'bordered';
  counterClass?: string;
  variation?: any;
  disabled?: boolean;
}

export const AddToCartAlt = ({
  data,
  variant = 'helium',
  counterVariant,
  counterClass,
  variation,
  disabled,
}: Props) => {
  const { t } = useTranslation('common');
  const { addItemToCart, isInStock, updateCartLanguage, language, items } = useCart();
  const item = generateCartItem(data, variation);
  const [quantity, setQuantity] = useState<number>(1);
  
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
    
    return true;
  });

  const increment = (e: React.MouseEvent<HTMLButtonElement | MouseEvent>) => {
    e.stopPropagation();
    setQuantity((prev) => prev + 1);
  };
  
  const handleAddClick = (
    e: React.MouseEvent<HTMLButtonElement | MouseEvent>
  ) => {
    e.stopPropagation();
    // Check language and update
    if (item?.language !== language) {
      updateCartLanguage(item?.language);
    }
    addItemToCart(item, quantity);
    setQuantity(1);
    cartAnimation(e);
  };
  
  const decrement = (e: React.MouseEvent<HTMLButtonElement | MouseEvent>) => {
    e.stopPropagation();
    setQuantity((prev) => {
      if (prev > 1) {
        return prev - 1;
      }
      return prev;
    });
  };

  const isDraft = data.status === 'draft';
  
  return (
    <div className="flex items-center space-x-3 rtl:space-x-reverse">
      <Counter
        value={quantity}
        onDecrement={decrement}
        onIncrement={increment}
        variant={counterVariant || variant}
        className={counterClass}
        disabled={disabled || isDraft}
      />
      <Button
        className="h-14 w-full max-w-sm !shrink"
        onClick={handleAddClick}
        disabled={disabled || isDraft}
      >
        {existingItem 
          ? `${t('text-update-cart')} (${existingItem.quantity})` 
          : t('text-add-to-cart')
        }
      </Button>
    </div>
  );
};