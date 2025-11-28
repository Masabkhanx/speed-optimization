import { Element, Link } from 'react-scroll';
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

type JobPosition = {
  id: number;
  title: string;
  type: string;
  location: string;
  description: string;
  requirements: string[];
};

type Department = {
  id: number;
  name: string;
  positions: JobPosition[];
};

type JobVacanciesData = {
  title: string;
  description: string;
  departments: Department[];
};

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

export default function JobVacanciesPage() {
  const { t } = useTranslation('jobs');
  const router = useRouter();
  const [data, setData] = useState<JobVacanciesData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/job-vacancies?language=${language}`
        );

        if (response.data) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching job vacancies:', error);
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

  const { title, description, departments } = data;

  return (
    <>
      <Seo title="Job Vacancies" url="jobs" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          <p className="text-lg text-body-dark">
              <div dangerouslySetInnerHTML={{ __html: description }} />
          </p>
        </header>

        <div className="flex flex-col md:flex-row">
          {/* Side Navigation */}
          <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
            <ol className="sticky z-10 md:top-16 lg:top-22">
              {departments?.map((department) => (
                <li key={department.id}>
                  <Link
                    spy={true}
                    offset={-120}
                    smooth={true}
                    duration={500}
                    to={makeTitleToDOMId(department.name)}
                    activeClass="text-sm lg:text-base text-heading font-semibold"
                    className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                  >
                    {t(department.name)}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          {/* Main Content */}
          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {departments?.map((department) => (
              <Element
                key={department.id}
                name={makeTitleToDOMId(department.name)}
                className="mb-16"
              >
                <h2 className="mb-6 text-lg font-bold text-heading md:text-xl lg:text-2xl">
                  {t(department.name)}
                </h2>

                <div className="space-y-6">
                  {department.positions?.map((position) => (
                    <div
                      key={position.id}
                      className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col justify-between md:flex-row md:items-center">
                        <div>
                          <h3 className="text-lg font-semibold text-heading">
                            {t(position.title)}
                          </h3>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded bg-gray-100 px-3 py-1 text-sm text-body">
                              {t(position.type)}
                            </span>
                            <span className="rounded bg-gray-100 px-3 py-1 text-sm text-body">
                              {t(position.location)}
                            </span>
                          </div>
                        </div>
                        <Button className="mt-4 md:mt-0">
                          {t('jobs-apply-now')}
                        </Button>
                      </div>

                      <div className="mt-4">
                        <h4 className="mb-2 font-medium text-heading">
                          {t('jobs-description-title')}
                        </h4>
                        <div
                          className="text-body-dark"
                          dangerouslySetInnerHTML={{
                            __html: t(position.description),
                          }}
                        />
                      </div>

                      <div className="mt-4">
                        <h4 className="mb-2 font-medium text-heading">
                          {t('jobs-requirements-title')}
                        </h4>
                        <ul className="list-disc pl-5 text-body-dark">
                          {position?.requirements?.map((req, i) => (
                            <li key={i}>{t(req)}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </Element>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

JobVacanciesPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'jobs'])),
    },
  };
};
