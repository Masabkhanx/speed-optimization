import { Element } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import Button from '@/components/ui/button';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { Link } from 'react-scroll';

type SectionItem = {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  name?: string;
  role?: string;
  quote?: string;
  avatar?: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
};

type Section = {
  id: string;
  title: string;
  type: 'text' | 'benefits' | 'testimonials' | 'cta';
  content: string | null;
  items: SectionItem[];
  buttonText?: string;
};

type WorkingAtEsimData = {
  title: string;
  description: string;
  content: Section[];
};

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

export default function WorkingAtEsimPage() {
  const { t } = useTranslation('workingAtEsim');
  const router = useRouter();
  const [data, setData] = useState<WorkingAtEsimData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/working-at-esim?language=${language}`,
        );

        if (response.data) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching working at esim data:', error);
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

   const { title, description, content } = data;
  //const { title, description, sections } = data;

  return (
    <>
      <Seo title="Working at ESIM" url="working-at-esim" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        {/* Hero Section */}
        <div className="mb-16 rounded-xl bg-gradient-to-r to-blue-800 px-8 py-12 text-white">
          <h1 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl">
            {t(title)}
          </h1>
          <p className=" max-w-2xl text-lg text-blue-100">
              <div dangerouslySetInnerHTML={{ __html: description }} />
          </p>
        </div>

        <div className="flex flex-col md:flex-row">
          {/* Side Navigation */}
          <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
            <ol className="sticky z-10 md:top-16 lg:top-22">
              {content?.map((section) => (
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
            </ol>
          </nav>

          {/* Main Content */}
          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {content?.map((section) => (
              <Element
                key={section.id}
                name={makeTitleToDOMId(section.title)}
                className="mb-16"
              >
                <h2 className="mb-6 text-2xl font-bold text-heading">
                  {t(section.title)}
                </h2>

                {section.type === 'text' && section.content && (
                  <div
                    className="prose max-w-none text-body-dark"
                    dangerouslySetInnerHTML={{ __html: t(section.content) }}
                  />
                )}

                {section.type === 'benefits' && (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {section.items?.map((benefit, index) => (
                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 p-6"
                      >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                          {benefit.icon && (
                            <span className="text-xl">{benefit.icon}</span>
                          )}
                        </div>
                        <h3 className="mb-2 text-lg font-semibold text-heading">
                          {t(benefit.title)}
                        </h3>
                        <div className="text-body-dark">
                           <div dangerouslySetInnerHTML={{ __html: benefit.description }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {section.type === 'testimonials' && (
                  <div className="space-y-6">
                    {section.items?.map((testimonial, index) => (
                      <div key={index} className="rounded-lg bg-gray-50 p-6">
                        <div className="mb-4 flex items-center">
                          <div className="mr-4 h-12 w-12 overflow-hidden rounded-full bg-gray-200">
                            {testimonial.avatar && (
                              <img
                                src={testimonial.avatar.original}
                                alt={t(testimonial.name || '')}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium text-heading">
                              {t(testimonial.name || '')}
                            </h4>
                            <p className="text-sm text-body">
                              {t(testimonial.role || '')}
                            </p>
                          </div>
                        </div>
                        <p className="italic text-body-dark">
                          "{t(testimonial.quote || '')}"
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {section.type === 'cta' && section.content && (
                  <div className="rounded-xl bg-blue-50 p-8 text-center">
                    <h3 className="mb-4 text-xl font-semibold text-heading">
                      {t(section.title)}
                    </h3>
                    <p className="mx-auto mb-6 max-w-2xl text-body-dark">
                       <div dangerouslySetInnerHTML={{ __html: section.content }} />
                    </p>
                    <Button size="medium">
                      {t(section.buttonText || '')}
                    </Button>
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

WorkingAtEsimPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'workingAtEsim'])),
    },
  };
};
