import { useTranslation } from 'next-i18next';
import Image from 'next/image';
export default function IntegrationShowcase({
  integrations
}: {
  integrations: {
    name: string;
    logo: string;
  }[];
}) {
  const { t } = useTranslation('partnerPlatform');
  
  return (
    <div className="mt-12">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {integrations.map((integration) => (
          <div 
            key={integration.name}
            className="relative flex h-24 w-full items-center justify-center rounded-lg bg-gray-50 p-6 transition-all hover:bg-white hover:shadow-sm"
          >
            
             <Image
              src={integration.logo}
              alt={integration.name}
              fill
              className="object-contain opacity-70 transition-opacity hover:opacity-100"
            />
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-gray-500">
        {t('partnerPlatform-integrations-note')}
      </p>
    </div>
  );
}