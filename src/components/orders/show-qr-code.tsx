import MoveToHomePageCard from '@/components/ui/cards/movetohomepage';
import {
  useModalAction,
  useModalState,
} from '@/components/ui/modal/modal.context';
import { useRouter } from 'next/router';
import QRCode from 'react-qr-code';

export default function ShowQrCode() {
  const router = useRouter();
  const {
    data: { qrCodeUrl },
  } = useModalState();
  const { closeModal } = useModalAction();
  return (
    <div className="m-auto w-full max-w-sm rounded-md bg-light p-4 pb-6">
      <div >
        <div >
          <QRCode value={qrCodeUrl} size={200} />
        </div>
      </div>
    </div>
  );
}
