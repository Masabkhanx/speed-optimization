import { useTranslation } from 'next-i18next';
import SuperAdminContactForm from '@/components/settings/super-admin-contact-form';
import { Image } from '@/components/ui/image';
import Seo from '@/components/seo/seo';
import Link from '@/components/ui/link';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import { getIcon } from '@/lib/get-icon';
import * as socialIcons from '@/components/icons/social';
import { Routes } from '@/config/routes';
import { useSettings, useShopDetails } from '@/framework/settings';
import { isObject } from 'lodash';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
export { getServerSideProps } from '@/framework/general.ssr';

export const ContactPage = () => {
  const { t } = useTranslation('common');
  const { settings }: any = useSettings();
  const router = useRouter();
  const { isReady, query } = router;

  const [resolvedShopId, setResolvedShopId] = useState<string>('1');
  const [resolvedShopSlug, setResolvedShopSlug] = useState<string | undefined>(undefined);

  // Detect current language
  const activeLanguage = router.locale || Cookies.get('NEXT_LOCALE') || 'en';

  // ✅ Resolve shop ID from slug or numeric ID
  useEffect(() => {
    if (!isReady) return;
    const val = query.shop as string | undefined;
    if (!val) {
      setResolvedShopId('1');
      return;
    }
    if (/^\d+$/.test(val)) {
      setResolvedShopId(val);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${encodeURIComponent(val)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.id) setResolvedShopId(String(data.id));
        setResolvedShopSlug(val);
      } catch (e) {
        console.error('Failed to resolve shop slug:', e);
      }
    })();
  }, [isReady, query.shop]);

  // ✅ Fetch shop settings
  const { shopDetails: shopsettings } = useShopDetails(resolvedShopId);
  const contactDetails = shopsettings?.settings?.contactDetails;

  // ✅ Fetch contact data via React Query
  const fetchContact = async () => {
    const { data } = await axios.get(
      `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shop-contact/${resolvedShopId}?language=${activeLanguage}`
    );
    return data;
  };

  const {
    data: contactData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['shop-contact', resolvedShopId, activeLanguage],
    queryFn: fetchContact,
    enabled: !!resolvedShopId && !!isReady,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });

  return (
    <>
      <Seo title={t('nav-menu-contact')} url={'contact'} />
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-0 py-10 pb-20 md:flex-row md:pb-10 xl:py-14 xl:px-0 xl:pb-14 2xl:px-0">
          {/* Sidebar */}
          <div className="order-2 w-full shrink-0 rounded-lg bg-light p-5 md:order-1 md:w-72 lg:w-96">
            {isLoading ? (
              <div className="h-40 w-full bg-gray-100 animate-pulse rounded-lg mb-6" />
            ) : (
              <div className="mb-8 flex w-full items-center justify-center overflow-hidden">
                {contactData?.image?.thumbnail || contactData?.image?.original ? (
                  <figure className="relative h-40 w-full">
                    <Image
                      src={contactData?.image?.thumbnail || contactData?.image?.original}
                      alt={t('nav-menu-contact')}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="h-auto w-auto t_contact_img"
                    />
                  </figure>
                ) : (
                  <div className="h-40 w-full bg-gray-100" />
                )}
              </div>
            )}

            {/* Address */}
            <div className="mb-8 flex flex-col">
              <span className="mb-3 font-semibold text-heading">{t('text-address')}</span>
              <span className="text-sm text-body">
                {contactDetails?.location?.formattedAddress ? (
                  <Link
                    title={contactDetails.location.formattedAddress}
                    target="_blank"
                    href={`https://www.google.com/maps/place/${encodeURIComponent(
                      contactDetails.location.formattedAddress
                    )}`}
                  >
                    {contactDetails.location.formattedAddress}
                  </Link>
                ) : (
                  t('common:text-no-address')
                )}
              </span>
            </div>

            {/* Phone */}
            <div className="mb-8 flex flex-col">
              <span className="mb-3 font-semibold text-heading">{t('text-phone')}</span>
              {contactDetails?.contact ? (
                <Link
                  href={`tel:${contactDetails.contact.replace(/\s+/g, '')}`}
                  className="text-sm text-body hover:text-accent focus:text-accent-hover"
                >
                  {contactDetails.contact.startsWith('+')
                    ? contactDetails.contact
                    : `+${contactDetails.contact}`}
                </Link>
              ) : (
                <span className="text-sm text-body">{t('text-no-contact')}</span>
              )}
            </div>

            {/* Email */}
            <div className="mb-8 flex flex-col">
              <span className="mb-3 font-semibold text-heading">{t('text-email-address')}</span>
              {contactDetails?.emailAddress ? (
                <Link
                  href={`mailto:${contactDetails.emailAddress}`}
                  className="text-sm text-body hover:text-accent focus:text-accent-hover"
                >
                  {contactDetails.emailAddress}
                </Link>
              ) : (
                <span className="text-sm text-body">{t('text-no-email-address')}</span>
              )}
            </div>

            {/* Website */}
            {contactDetails?.website && (
              <div className="mb-8 flex flex-col">
                <span className="mb-3 font-semibold text-heading">{t('text-website')}</span>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-body">{contactDetails.website}</span>
                  <Link
                    href={contactDetails.website ?? Routes.home}
                    target="_blank"
                    className="text-sm font-semibold text-accent hover:text-accent-hover focus:text-blue-500 focus:outline-none"
                  >
                    {t('text-visit-site')}
                  </Link>
                </div>
              </div>
            )}

            {/* Socials */}
            <div className="mb-8 flex flex-col">
              <span className="mb-4 font-semibold text-heading">{t('text-follow-us')}</span>
              <div className="flex items-center justify-start">
                {contactDetails?.socials?.map(
                  (item: any, index: number) =>
                    item?.url && (
                      <Link
                        key={index}
                        href={item.url}
                        target="_blank"
                        title={item.url}
                        className={`text-muted transition-colors duration-300 focus:outline-none ltr:mr-8 rtl:ml-8 hover:${item.hoverClass}`}
                      >
                        {getIcon({
                          iconList: socialIcons,
                          iconName: isObject(item.icon) ? item.icon.value : item.icon,
                          className: 'w-4 h-4',
                        })}
                      </Link>
                    )
                )}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="order-1 mb-8 w-full rounded-lg bg-light sm:p-0 md:order-2 md:mb-0 lg:p-5 ltr:md:ml-7 rtl:md:mr-7 ltr:lg:ml-9 rtl:lg:mr-9">
            <h1 className="mb-7 font-body text-xl font-bold text-heading md:text-2xl">
              { contactData?.main_text??'' }
            </h1>
            {/* {isError && <p className="text-red-500 mb-4">{t('text-error-loading')}</p>} */}
            <SuperAdminContactForm shopId={resolvedShopId} />
          </div>
        </div>
      </div>
    </>
  );
};

ContactPage.getLayout = getLayoutWithFooter;
export default ContactPage;
