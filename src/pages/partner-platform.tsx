import { Element, Link } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import Button from '@/components/ui/button';
import PlatformFeatureCard from '@/components/ui/cards/PlatformFeatureCard';
import IntegrationShowcase from '@/components/ui/IntegrationShowcase';
import PartnerBenefits from '@/components/ui/PartnerBenefits';
import PlatformMetrics from '@/components/ui/PlatformMetrics';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

type Metric = {
  id: string;
  value: string;
  label: string;
};

type Benefit = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

type Integration = {
  id: string;
  name: string;
  logo: string;
};

type HeroSection = {
  title: string;
  subtitle: string;
  primaryButton: string;
  secondaryButton: string;
};

type SectionItem = {
  id: string;
  title: string;
  type: 'text' | 'features' | 'benefits' | 'integrations' | 'cta';
  content: string;
  items?: {
    icon?: string;
    title: string;
    description: string;
  }[];
  buttonText?: string;
};

type PartnerPlatformData = {
  id: number;
  language: string;
  title: string;
  hero: HeroSection;
  metrics: Metric[];
  benefits: Benefit[];
  integrations: Integration[];
  sections: SectionItem[];
};

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

export default function PartnerPlatformPage() {
  const { t } = useTranslation('partnerPlatform');
  const router = useRouter();
  const [data, setData] = useState<PartnerPlatformData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/partner-platform?language=${language}`
        );

        if (response.data) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching Partner Platform data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [language]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:loading')}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:no-data-found')}</p>
      </div>
    );
  }

  const { 
    title, 
    hero, 
    sections, 
    integrations, 
    metrics,
    benefits 
  } = data;

  return (
    <>
      <Seo 
        title={t('partnerPlatform-meta-title') || title} 
        description={t('partnerPlatform-meta-description')}
        url="partner-platform" 
      />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r to-blue-800 text-white t_footerPages_content">
        <div className="mx-auto max-w-1920 px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">
              {t(hero.title)}
            </h1>
            <div className="mt-6 text-xl text-blue-100">
              <div dangerouslySetInnerHTML={{ __html: hero.subtitle }} />
            </div>
            <div className="mt-10 flex flex-wrap justify-end gap-4">
              <Button 
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                {t(hero.primaryButton)}
              </Button>
              {/* <Button 
                size="xl" 
                variant="outline" 
                className="border-white text-white hover:bg-blue-700"
              >
                {t(hero.secondaryButton)}
              </Button> */}
            </div>
          </div>
        </div>
      </section>

      {/* Platform Metrics */}
      {metrics && metrics.length > 0 && (
        <PlatformMetrics
          metrics={metrics.map(metric => ({
            value: t(metric.value),
            label: t(metric.label),
          }))}
        />
      )}

      {/* Main Content */}
      <section className="mx-auto w-full max-w-1920 bg-white px-4 py-16 sm:py-24 lg:px-8">
        <div className="flex flex-col md:flex-row">
          {/* Side Navigation */}
          <nav className="mb-8 md:mb-0 md:w-64 lg:w-80 xl:w-96">
            <ol className="sticky top-32 space-y-4">
              {sections?.map((section) => (
                <li key={section.id}>
                  <Link
                    spy={true}
                    offset={-100}
                    smooth={true}
                    duration={500}
                    to={makeTitleToDOMId(section.title)}
                    activeClass="font-medium text-blue-600 border-l-2 border-blue-600 pl-4"
                    className="block py-2 pl-4 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    {t(section.title)}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          {/* Content Sections */}
          <div className="md:flex-1 md:pl-12">
            {sections?.map((section) => (
              <Element
                key={section.id}
                name={makeTitleToDOMId(section.title)}
                className="mb-20 scroll-mt-24"
              >
                <h2 className="mb-8 text-3xl font-bold text-gray-900">
                  {t(section.title)}
                </h2>
                
                {section.type === 'text' && (
                  <div
                    className="prose-lg text-gray-600"
                    dangerouslySetInnerHTML={{ __html: t(section.content) }}
                  />
                )}

                {section.type === 'features' && section.items && (
                  <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {section.items.map((feature, index) => (
                      <PlatformFeatureCard
                        key={index}
                        icon={feature.icon}
                        title={t(feature.title)}
                        description={t(feature.description)}
                      />
                    ))}
                  </div>
                )}

                {section.type === 'benefits' && benefits && benefits.length > 0 && (
                  <PartnerBenefits benefits={benefits.map(benefit => ({
                    title: t(benefit.title),
                    description: t(benefit.description),
                    icon: benefit.icon
                  }))} 
                  />
                )}

                {section.type === 'integrations' && integrations && integrations.length > 0 && (
                  <IntegrationShowcase integrations={integrations.map(integration => ({
                    name: t(integration.name),
                    logo: integration.logo
                  }))} 
                  />
                )}

                {section.type === 'cta' && (
                  <div className="mt-12 rounded-xl bg-gray-50 p-8 text-center">
                    <h3 className="text-2xl font-semibold text-gray-900">
                      {t(section.title)}
                    </h3>
                    <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                      <div dangerouslySetInnerHTML={{ __html: section.content }} />
                    </p>
                    {/* {section.buttonText && (
                      <div className="mt-8">
                        <Button size="xl">
                          {t(section.buttonText)}
                        </Button>
                      </div>
                    )} */}
                  </div>
                )}
              </Element>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

PartnerPlatformPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'partnerPlatform'])),
    },
  };
};
