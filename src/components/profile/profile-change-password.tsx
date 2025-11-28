import { useModalAction } from '@/components/ui/modal/modal.context';
import AddressCard from '@/components/address/address-card';
import { AddressHeader } from '@/components/address/address-header';
import { useTranslation } from 'next-i18next';
import { AddressType } from '@/framework/utils/constants';
import Input from '../ui/forms/input';
import Button from '../ui/button';

interface ProfileChangePasswordProps {
  className?: string;
  userId: string;
}

export const ProfileChangePassword: React.FC<ProfileChangePasswordProps> = ({
  className,
  userId,
}) => {
  const { openModal } = useModalAction();
  const { t } = useTranslation('common');

  //TODO: no address found
  function onAdd() {
    openModal('CHANGE_PASSWORD', {
      customerId: userId,
    });
  }
  return (
    <div className={className}>
      <div className="mb-6 flex flex-row items-end gap-4">
        <Input
          className="flex-1"
          label={t('current-password')}
          name="password"
          value="********"  // 👈 shows masked value
          disabled
          variant="outline"
        />
         <div className="flex">
        <Button
          type='button'
          className="ltr:ml-auto rtl:mr-auto"
          onClick={onAdd}>
          {t('text-update')}
        </Button>
      </div>
      </div>
      
    </div>
  );
};
export default ProfileChangePassword;
