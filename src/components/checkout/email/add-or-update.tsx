import { useModalAction } from '@/components/ui/modal/modal.context';
import { customerContactAtom } from '@/store/checkout';
import { useAtom } from 'jotai';
import { useTranslation } from 'next-i18next';

export default function AddOrUpdateContactEmail() {
  const { t } = useTranslation('common');
  const { closeModal } = useModalAction();
  const [contactEmail, setContactEmail] = useAtom(customerContactAtom);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    if (email) {
      setContactEmail(email);
      closeModal();
    }
  }

  return (
    <div className="flex flex-col justify-center min-h-screen p-5 bg-light sm:p-8 md:min-h-0 md:rounded-xl">
      <h1 className="mb-5 text-sm font-semibold text-center text-heading sm:mb-6">
        {contactEmail ? t('text-update') : t('text-add-new')}{' '}
        {t('text-email')}
      </h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="email"
          name="email"
          defaultValue={contactEmail ?? ''}
          required
          className="w-full h-12 px-4 text-sm border border-border-base rounded focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder={t('text-enter-email') ?? 'Enter your email'}
        />

        <button
          type="submit"
          className="w-full h-12 text-sm font-semibold text-white transition-colors bg-accent rounded hover:bg-accent-hover"
        >
          {t('text-submit')}
        </button>
      </form>
    </div>
  );
}
