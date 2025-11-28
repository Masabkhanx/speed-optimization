import { formatOrderedProduct } from '@/lib/format-ordered-product';
import { useAtom } from 'jotai';
import { billingAddressAtom, shippingAddressAtom } from '@/store/checkout';
import Button from '@/components/ui/button';
import { useCart } from '@/store/quick-cart/cart.context';
import classNames from 'classnames';
import { useVerifyOrder } from '@/framework/order';
import omit from 'lodash/omit';
import { useUser } from '@/framework/user';
import { useTranslation } from 'next-i18next';
import { useEffect } from 'react';
import { useGlobalSettings,useSettings } from '@/framework/settings';
export const CheckAvailabilityAction: React.FC<{
  className?: string;
  children?: React.ReactNode;
}> = (props) => {
  const [billing_address] = useAtom(billingAddressAtom);
  const [shipping_address] = useAtom(shippingAddressAtom);
  const { items, total, isEmpty } = useCart();

  const { mutate: verifyCheckout, isLoading: loading }: any = useVerifyOrder();

  const { me } = useUser();
  const { t } = useTranslation('common');
  const { settings } = useSettings();
  const {globalSettings} = useGlobalSettings(); 
  function handleVerifyCheckout() {
    verifyCheckout({
      amount: total,
      products: items?.map((item) => formatOrderedProduct(item, settings, globalSettings)),
      billing_address: {
        ...(billing_address?.address &&
          omit(billing_address.address, ['__typename'])),
      },
      shipping_address: {
        ...(shipping_address?.address &&
          omit(shipping_address.address, ['__typename'])),
      },
    });
  }

  useEffect(() => {
    
    handleVerifyCheckout();
    
  }, []);

  return (
    <>
      <Button
        loading={loading}
        className={classNames('mt-5 w-full', props.className)}
        onClick={handleVerifyCheckout}
        disabled={isEmpty || loading || !me}
        {...props}
      />
      <span className='mtrx-checkout-txt'>{t('checkout-text')}</span>
    </>
  );
};
