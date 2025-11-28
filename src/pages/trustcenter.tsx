import { Link, Element } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import Badge from '@/components/ui/badge';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

type TrustCenterData = {
  title: string;
  content: {
    id: string;
    title: string;
    status?: string;
    compliance?: string[];
    description: string;
    docs?: {
      label: string;
      url: string;
    }[];
  }[];
};

export default function TrustCenterPage() {
  const { t } = useTranslation('trustcenter');
  const [trustCenterData, setTrustCenterData] = useState<TrustCenterData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchTrustCenterData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/trustcenter?language=${language}`
        );
        if (response.data) {
          setTrustCenterData(response.data);
        }
      } catch (error) {
        console.error('Error fetching trust center data:', error);
        toast.error(t('common:error-fetching-data'));
      } finally {
        setLoading(false);
      }
    };

    fetchTrustCenterData();
  }, [language, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:loading')}</p>
      </div>
    );
  }

  if (!trustCenterData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:no-data-found')}</p>
      </div>
    );
  }

  const { title, content } = trustCenterData;

  return (
    <>
      <Seo title="Trust Center" url="trust-center" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          <p className="text-lg text-body-dark">
            {t('Your security and trust are our top priorities')}
          </p>
        </header>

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

          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {content?.map((item) => (
              <Element
                key={item.id}
                name={makeTitleToDOMId(item.title)}
                className="mb-16"
              >
                <div className="flex items-center justify-between">
                  <h2 className="mb-6 text-lg font-bold text-heading md:text-xl lg:text-2xl">
                    {t(item.title)}
                  </h2>
                  {item.status && (
                    <Badge
                      text={t(item.status)}
                      color={item.status === 'trustcenter-status-complete' ? 'bg-green-500' : 'bg-yellow-500'}
                    />
                  )}
                </div>
                
                {item.compliance && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {item.compliance.map((badge, index) => (<>
                    {console.log(badge)}
                      <Badge 
                        key={index}
                        text={t(badge?.text)}
                        color="bg-blue-100 text-blue-800"
                      />
                      </>
                    ))}
                  </div>
                )}

                <div
                  className="leading-loose text-body-dark"
                  dangerouslySetInnerHTML={{ __html: t(item.description) }}
                />

                {/* {item.docs && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-md font-semibold text-heading">
                      {t('trustcenter-resources')}
                    </h3>
                    <ul className="space-y-3">
                      {item.docs.map((doc, index) => (
                        <li key={index}>
                          <a 
                            href={doc.url} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-accent hover:underline"
                          >
                            <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            {t(doc.label)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )} */}
              </Element>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

TrustCenterPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'trustcenter'])),
    },
  };
};