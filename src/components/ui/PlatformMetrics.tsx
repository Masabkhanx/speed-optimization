import { useTranslation } from 'next-i18next';

export default function PlatformMetrics({
  metrics
}: {
  metrics: {
    value: string;
    label: string;
    description?: string;
  }[];
}) {
  const { t } = useTranslation('partnerPlatform');

  return (
    <section className="bg-gray-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {metrics.map((metric, index) => (
            <div key={index} className="text-center">
              <p className="text-4xl font-bold text-blue-600 sm:text-5xl">
                {metric.value}
              </p>
              <h3 className="mt-2 text-lg font-medium text-gray-900">
                {t(metric.label)}
              </h3>
              {metric.description && (
                <p className="mt-1 text-sm text-gray-500">
                  {t(metric.description)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}