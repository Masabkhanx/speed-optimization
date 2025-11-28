import { Element, Link } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import Button from '@/components/ui/button';
import FeatureCard from '@/components/ui/cards/FeatureCard';
import IntegrationLogo from '@/components/ui/cards/IntegrationLogo';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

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
  type: 'text' | 'features' | 'cta';
  content: string;
  items?: {
    icon?: string;
    title: string;
    description: string;
  }[];
  buttonText?: string;
};

type ApiPartnerData = {
  title: string;
  description: string | null;
  hero: HeroSection;
  sections: SectionItem[];
  integrations: Integration[];
};

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

export default function ApiPartnerPage() {
  const { t } = useTranslation('apiPartner');
  const router = useRouter();
  const [data, setData] = useState<ApiPartnerData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/api-partner?language=${language}`
        );

        if (response.data) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching API Partner data:', error);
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

  const { title, sections, hero, sections: contentSections, integrations } = data;
 // const { hero, sections: contentSections, integrations } = sections;

  return (
    <>
      <Seo title={title || "API Partner Platform"} url="api-partner" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        {/* Hero Section */}
        <div className="mb-16 mx-auto max-w-5xl ">
          <h1 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl">
            {t(hero.title)}
          </h1>
          <div className="mt-6 text-lg text-green-100">
            <div dangerouslySetInnerHTML={{ __html: hero.subtitle }} />
          </div>
          <div className="mt-10 flex flex-wrap justify-end gap-4">
            <Button className="bg-white text-green-600 hover:bg-green-50">
              {t(hero.primaryButton)}
            </Button>
            {/* <Button size="lg" variant="outline" className="text-white border-white hover:bg-green-700">
              {t(hero.secondaryButton)}
            </Button> */}
          </div>
        </div>

        <div className="flex flex-col md:flex-row">
          {/* Side Navigation */}
          <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
            <ol className="sticky z-10 md:top-16 lg:top-22">
              {contentSections?.map((section) => (
                <li key={section.id}>
                  <Link
                    spy={true}
                    offset={-120}
                    smooth={true}
                    duration={500}
                    to={makeTitleToDOMId(section.title)}
                    activeClass="text-sm lg:text-base text-heading font-semibold"
                    className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                  >
                    {t(section.title)}
                  </Link>
                </li>
              ))}
              {integrations && integrations.length > 0 && (
                <li>
                  <Link
                    spy={true}
                    offset={-120}
                    smooth={true}
                    duration={500}
                    to="integrations"
                    activeClass="text-sm lg:text-base text-heading font-semibold"
                    className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                  >
                    {t('apiPartner-integrations-title')}
                  </Link>
                </li>
              )}
            </ol>
          </nav>

          {/* Main Content */}
          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {contentSections?.map((section) => (
              <Element
                key={section.id}
                name={makeTitleToDOMId(section.title)}
                className="mb-16"
              >
                <h2 className="mb-6 text-2xl font-bold text-heading">
                  {t(section.title)}
                </h2>
                
                {section.type === 'text' && (
                  <div
                    className="prose max-w-none text-body-dark"
                    dangerouslySetInnerHTML={{ __html: t(section.content) }}
                  />
                )}

                {section.type === 'features' && section.items && (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {section.items.map((feature, index) => (
                      <FeatureCard
                        key={index}
                        icon={feature.icon}
                        title={t(feature.title)}
                        description={t(feature.description)}
                      />
                    ))}
                  </div>
                )}

                {section.type === 'cta' && (
                  <div className="rounded-xl bg-green-50 p-8 text-center">
                    <h3 className="mb-4 text-xl font-semibold text-heading">
                      {t(section.title)}
                    </h3>
                    <p className="mx-auto mb-6 max-w-2xl text-body-dark">
                      {t(section.content)}
                    </p>
                    {section.buttonText && (
                      <Button size="lg">
                        {t(section.buttonText)}
                      </Button>
                    )}
                  </div>
                )}
              </Element>
            ))}

            {/* Integrations Section */}
            {integrations && integrations.length > 0 && (
              <Element name="integrations" className="mb-16">
                <h2 className="mb-6 text-2xl font-bold text-heading">
                  {t('apiPartner-integrations-title')}
                </h2>
                <p className="mb-8 text-body-dark">
                  {t('apiPartner-integrations-description')}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-8">
                  {integrations.map((integration) => (
                    <IntegrationLogo
                      key={integration.id}
                      name={integration.name}
                      logo={integration.logo}
                    />
                  ))}
                </div>
              </Element>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

ApiPartnerPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'apiPartner'])),
    },
  };
};