import { Link, Element } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps  } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import Switch from '@/components/ui/switch';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

function makeTitleToDOMId(title: string) {
  return title.toLowerCase().split(' ').join('_');
}

type CookieCategory = {
  id: string;
  title: string;
  description: string;
  required: boolean;
  cookies?: Array<{
    name: string;
    purpose: string;
    duration: string;
  }>;
};

type CookieData = {
  title: string;
  description: string;
  content: CookieCategory[];
  buttons: {
    save: string;
    acceptAll: string;
    learnMore: string;
  };
  messages: string;
};

export default function CookiePreferencesPage() {
  const { t } = useTranslation('cookies');
  const [cookieData, setCookieData] = useState<CookieData | null>(null);
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useState<{id: string; enabled: boolean}[]>([]);
  const router = useRouter();
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchCookieData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/cookies?language=${language}`
        );
        if (response.data) {
          setCookieData(response.data);
          // Initialize preferences
          const initialPrefs = response.data.content.map((cat:any) => ({
            id: cat.id,
            enabled: cat.required || false
          }));
          setPreferences(initialPrefs);
        }
      } catch (error) {
        console.error('Error fetching cookie data:', error);
        toast.error(t('common:error-fetching-data'));
      } finally {
        setLoading(false);
      }
    };

    fetchCookieData();
  }, [language, t]);

  const handleToggle = (id: string) => {
    setPreferences(prev =>
      prev.map(item =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  const savePreferences = () => {
    const prefs = preferences.reduce((acc, curr) => {
      return { ...acc, [curr.id]: curr.enabled };
    }, {} as Record<string, boolean>);

    Cookies.set('cookie_prefs', JSON.stringify(prefs), {
      expires: 365,
      path: '/',
      sameSite: 'Lax'
    });
    toast.success(t(cookieData?.messages || 'Preferences saved'));
  };

  const acceptAll = () => {
    setPreferences(prev =>
      prev.map(item => ({ ...item, enabled: true }))
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:loading')}</p>
      </div>
    );
  }

  if (!cookieData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:no-data-found')}</p>
      </div>
    );
  }

  const { title, description, content, buttons, messages } = cookieData;

  return (
    <>
      <Seo title="Cookie Preferences" url="cookie-preferences" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          <p className="px-0.5 text-sm text-body-dark md:text-base 2xl:text-lg">
              <div dangerouslySetInnerHTML={{ __html: description }} />
          </p>
        </header>

        <div className="flex flex-col md:flex-row">
          <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
            <ol className="sticky z-10 md:top-16 lg:top-22">
              {content?.map((category) => (
                <li key={category.id}>
                  <Link
                    spy={true}
                    offset={-120}
                    smooth={true}
                    duration={500}
                    to={makeTitleToDOMId(category.title)}
                    activeClass="text-sm lg:text-base text-heading font-semibold"
                    className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                  >
                    {t(category.title)}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
            {content?.map((category) => {
              const isEnabled = preferences.find(p => p.id === category.id)?.enabled || false;
              
              return (
                <Element
                  key={category.id}
                  name={makeTitleToDOMId(category.title)}
                  className="mb-10"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="mb-4 text-lg font-bold text-heading md:text-xl lg:text-2xl">
                      {t(category.title)}
                    </h2>
                    <Switch
                      checked={isEnabled}
                      onChange={() => handleToggle(category.id)}
                      disabled={category.required}
                      className={category.required ? 'opacity-50' : ''}
                    />
                  </div>
                  <div
                    className="leading-loose text-body-dark"
                    dangerouslySetInnerHTML={{ __html: t(category.description) }}
                  />
                  
                  {category.cookies && (
                    <div className="mt-6 rounded-lg bg-gray-50 p-4">
                      <h3 className="mb-3 text-md font-semibold text-heading">
                        {t('cookies-details-title')}
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead>
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                {t('cookies-table-name')}
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                {t('cookies-table-purpose')}
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                {t('cookies-table-duration')}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {category.cookies.map((cookie, idx) => (
                              <tr key={idx}>
                                <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-900">
                                  {cookie.name}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-900">
                                  {t(cookie.purpose)}
                                </td>
                                <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-900">
                                  {t(cookie.duration)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </Element>
              );
            })}

            <div className="mt-12 flex flex-wrap justify-between gap-4">
              <div className="flex gap-4">
                <button
                  onClick={savePreferences}
                  className="rounded bg-accent px-6 py-2 text-white hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {t(buttons.save)}
                </button>
                <button
                  onClick={acceptAll}
                  className="rounded border border-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
                >
                  {t(buttons.acceptAll)}
                </button>
              </div>
              <button className="rounded border border-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200">
                {t(buttons.learnMore)}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

CookiePreferencesPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'cookies'])),
    },
  };
};