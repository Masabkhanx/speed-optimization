import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { customerContactAtom } from '@/store/checkout';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { PlusIcon } from '@/components/icons/plus-icon';
import { useTranslation } from 'next-i18next';
import classNames from 'classnames';

interface ContactProps {
  contact: string | undefined | null;
  label: string;
  count?: number;
  className?: string;
  gridClassName?: string;
}

const EmailGrid = ({
  contact,
  label,
  count,
  className,
  gridClassName,
}: ContactProps) => {
  const [contactEmail, setContactEmail] = useAtom(customerContactAtom);
  const { openModal } = useModalAction();
  const { t } = useTranslation('common');
  const [isValidEmail, setIsValidEmail] = useState(true);

  useEffect(() => {
    if (contact) {
      setContactEmail(contact);
      return;
    }
    setContactEmail('');
  }, [contact, setContactEmail]);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  return (
    <div className={className}>
      <div
        className={classNames('mb-5 flex items-center justify-between', {
          'md:mb-8': count,
        })}
      >
        <div className="flex items-center space-x-3 rtl:space-x-reverse md:space-x-4">
          {count && (
            <button className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-base text-light lg:text-xl">
              {count}
            </button>
          )}
          <p
            className={classNames(
              'text-lg capitalize lg:text-xl',
              !contactEmail ? 'text-red-500' : 'text-heading'
            )}
          >
            {label}
            {!contactEmail && <span className="text-red-500 ml-1">*</span>}
          </p>
        </div>
      </div>

      <div className={classNames('w-full', gridClassName)}>
        <input
          type="email"
          value={contactEmail}
          onChange={(e) => {
            const value = e.target.value;
            setContactEmail(value);
            setIsValidEmail(validateEmail(value) || value === '');
          }}
          className={classNames(
            "!p-0 ltr:!pr-4 rtl:!pl-4 ltr:!pl-4 rtl:!pr-4 !flex !items-center !w-full !appearance-none !transition !duration-300 !ease-in-out !text-heading !text-sm focus:!outline-none focus:!ring-0 !border !rounded !h-12 px-4",
            {
              "!border-red-500": !isValidEmail || !contactEmail,
              "!border-border-base": isValidEmail && contactEmail,
            }
          )}
          placeholder={t('text-enter-email') ?? 'Enter email'}
        />

        {!isValidEmail && contactEmail && (
          <p className="mt-1 text-sm text-red-500">
            {t('error-email-format') ?? 'Invalid email address'}
          </p>
        )}
      </div>
    </div>
  );
};

export default EmailGrid;
