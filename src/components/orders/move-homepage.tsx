import MoveToHomePageCard from '@/components/ui/cards/movetohomepage';
import {
  useModalAction,
  useModalState,
} from '@/components/ui/modal/modal.context';
import { useRouter } from 'next/router';

export default function MoveToHomePage() {
  const router = useRouter();
  const {
    data: { addressId },
  } = useModalState();
  const { closeModal } = useModalAction();

  function handleRedirect() {
     router.push({ pathname: '/' });
  }
  return (
    <MoveToHomePageCard
      onCancel={closeModal}
      onYes={handleRedirect}
    />
  );
}
