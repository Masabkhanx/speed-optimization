import Button from '@/components/ui/button';
import { useTranslation } from 'next-i18next';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { Order } from '@/types';
import Cookies from 'js-cookie';

interface Props {
  order: Order;
  buttonSize?: 'big' | 'medium' | 'small';
}

const ChangeGateway: React.FC<Props> = ({ order, buttonSize = 'medium' }) => {
  const { t } = useTranslation();
  const { openModal, closeModal } = useModalAction();

  const handleChangePaymentGateway = async () => {
     localStorage.setItem('isStartedPayment', JSON.stringify(true));
     Cookies.set('isStartedPayment', JSON.stringify(true));
    openModal('GATEWAY_MODAL', {
      order,
    });
  };

  return (
    <Button
      className="w-full"
      onClick={handleChangePaymentGateway}
      size={buttonSize}
      variant="outline"
    >
      {t('text-change-gateway')}
    </Button>
  );
};

export default ChangeGateway;
