import { Element, Link } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

type ExampleItem = {
  id: string;
  text: string;
};

type ContentItem = {
  id: string;
  title: string;
  description: string;
  examples: ExampleItem[];
};

type OurValuesData = {
  id: number;
  title: string;
  subtitle: string;
  language: string;
  content: ContentItem[];
};

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

export default function OurValuesPage() {
  const { t } = useTranslation('ourvalues');
  const router = useRouter();
  const [data, setData] = useState<OurValuesData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/our-values?language=${language}`
        );

        if (response.data) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching Our Values data:', error);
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

  const { title, subtitle, content } = data;

  return (
    <>
      <Seo title="Our Values" url="our-values" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          <p className="text-lg text-body-dark">
            {t(subtitle)}
          </p>
        </header>
        {/* End of page header */}

        <div className="flex flex-col md:flex-row">
          <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
            <ol className="sticky z-10 md:top-16 lg:top-22">
              {content?.map((item) => (
                <li key={item.id}>
                  <Link
                    spy={true}
                    offset={-120}
                    smooth={true}
                    duration={500}
                    to={makeTitleToDOMId(item.title)}
                    activeClass="text-sm lg:text-base text-heading font-semibold"
                    className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                  >
                    {t(item.title)}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          {/* End of section scroll spy menu */}

          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {content?.map((item) => (
              <Element
                key={item.id}
                name={makeTitleToDOMId(item.title)}
                className="mb-10"
              >
                <h2 className="mb-4 text-lg font-bold text-heading md:text-xl lg:text-2xl">
                  {t(item.title)}
                </h2>
                <div className="mb-4 h-1 w-20 rounded bg-accent" />
                <div
                  className="leading-loose text-body-dark"
                  dangerouslySetInnerHTML={{ __html: t(item.description) }}
                />
                {item.examples && item.examples.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-md font-semibold text-heading">
                      {t('Examples in action:')}
                    </h3>
                    <ul className="ml-5 list-disc space-y-2">
                      {item.examples.map((example) => (
                        <li key={example.id}>{t(example.text)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Element>
            ))}
          </div>
          {/* End of content */}
        </div>
      </section>
    </>
  );
}

OurValuesPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'ourvalues'])),
    },
  };
};