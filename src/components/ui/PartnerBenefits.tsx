import { useTranslation } from 'next-i18next';

export default function PartnerBenefits({
  benefits
}: {
  benefits: {
    icon: string;
    title: string;
    description: string;
  }[];
}) {
  const { t } = useTranslation('partnerPlatform');

  return (
    <div className="mt-12">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((benefit, index) => (
          <div key={index} className="relative overflow-hidden rounded-lg border border-gray-200 p-6">
            <div className="absolute -right-6 -top-6 text-9xl text-gray-50">
              {benefit.icon}
            </div>
            <h3 className="relative mb-3 text-lg font-semibold text-gray-900">
              {t(benefit.title)}
            </h3>
            <p className="relative text-gray-600">
              {t(benefit.description)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}