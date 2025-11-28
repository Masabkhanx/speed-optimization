import Button from '@/components/ui/button';
import { useTranslation } from 'next-i18next';
import {
  useGetPaymentIntent,
} from '@/framework/order';
import { Order } from '@/types';
import Cookies from 'js-cookie';

interface Props {
  trackingNumber?: string;
  order: Order;
  buttonSize?: 'big' | 'medium' | 'small';
  isFetching?: boolean;
}

const PayNowButton: React.FC<Props> = ({
  order,
  buttonSize = 'medium',
  isFetching,
}) => {
  const { t } = useTranslation();
  // const { isLoading, getPaymentIntentQueryOriginal } = useGetPaymentIntentOriginal({
  //   tracking_number: trackingNumber,
  // });

  const { isLoading, getPaymentIntentQuery } = useGetPaymentIntent({
    tracking_number: order?.tracking_number as string,
    payment_gateway: order?.payment_gateway as string,
    recall_gateway: false as boolean,
  });

  async function handlePayNow() {
    await getPaymentIntentQuery();
    localStorage.setItem('isStartedPayment', JSON.stringify(true));
    Cookies.set('isStartedPayment', JSON.stringify(true));
  }

  return (
    <Button
      className="w-full"
      onClick={handlePayNow}
      size={buttonSize}
      disabled={isLoading || isFetching}
      loading={isLoading || isFetching}
    >
      {t('text-pay-now')}
    </Button>
  );
};

export default PayNowButton;
