import { useTranslation } from 'next-i18next';
import { siteSettings } from '@/config/site';
import Link from '@/components/ui/link';
import { useRouter } from 'next/router';
import { useState, useMemo } from 'react';
import Cookies from 'js-cookie';
import { SVGLoaderIcon } from '@/components/icons/svg-loader';
import { Routes } from '@/config/routes';
import { getIcon } from '@/lib/get-icon';
import * as socialIcons from '@/components/icons/social';
import { languageMenu } from '@/lib/locals';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/cn';
import {
  useGlobalSettings,
  useSettings,
  useFooterTitles,
  useShopDetails,
} from '@/framework/settings';
import { StripeIcon } from '@/components/icons/payment-gateways/stripe';
import { PayPalIcon } from '@/components/icons/payment-gateways/paypal';
import { MollieIcon } from '@/components/icons/payment-gateways/mollie';
import { RazorPayIcon } from '@/components/icons/payment-gateways/razorpay';
import { SSLComerz } from '@/components/icons/payment-gateways/sslcomerz';
import { PayStack } from '@/components/icons/payment-gateways/paystack';
import { IyzicoIcon } from '@/components/icons/payment-gateways/iyzico';
import { XenditIcon } from '@/components/icons/payment-gateways/xendit';
import { BkashIcon } from '@/components/icons/payment-gateways/bkash';
import { PaymongoIcon } from '@/components/icons/payment-gateways/paymongo';
import { FlutterwaveIcon } from '@/components/icons/payment-gateways/flutterwave';
import { ApplePayIcon } from '@/components/icons/payment-gateways/applepay';
import { GooglePayIcon } from '@/components/icons/payment-gateways/googlepay';
import { VisaIcon } from '@/components/icons/payment-gateways/visa';
import { MasterCardIcon } from '@/components/icons/payment-gateways/mastercard';
import { AmericanExpressIcon } from '@/components/icons/payment-gateways/americanexpress';
import { DiscoverIcon } from '@/components/icons/payment-gateways/discover';

export const icon: any = {
  stripe: <StripeIcon />,
  paypal: <PayPalIcon />,
  razorpay: <RazorPayIcon />,
  mollie: <MollieIcon />,
  sslcommerz: <SSLComerz />,
  paystack: <PayStack />,
  iyzico: <IyzicoIcon />,
  xendit: <XenditIcon />,
  bkash: <BkashIcon />,
  paymongo: <PaymongoIcon />,
  flutterwave: <FlutterwaveIcon />,
  applepay: <ApplePayIcon />,
  googlepay: <GooglePayIcon />,
  visa: <VisaIcon />,
  mastercard: <MasterCardIcon />,
  americanexpress: <AmericanExpressIcon />,
  discover: <DiscoverIcon />,
};

const linkRoutes: Record<string, string> = {
  faqs: Routes.help,
  terms: Routes.terms,
  trustCenter: Routes.trustcenter,
  blog: Routes.blogs,
  referral: Routes.referral,
  manageCookies: Routes.managecookies,
  workingAtESIM: Routes.workingatesim,
  jobVacancies: Routes.jobs,
  privacy: Routes.privacy,
  ourCoreValue: Routes.ourValues,
  aboutUs: Routes.aboutUs,
  apiPartnerPage: Routes.apipartnerpage,
  partnerPlatform: Routes.partnerplatform,
  impact: Routes.Impact,
  supportedDevice: Routes.supportedDevices,
};

const Footer = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { locale, locales } = router;

  const { settings, isLoading: settingsLoading } = useSettings();
  const {
    globalSettings: { logo },
    isLoading: isGlobalLoading,
  }: any = useGlobalSettings();

  const { footerTitles } = useFooterTitles();
  const shopId = (router.query.shop as string) || '1';
  const { shopDetails } = useShopDetails(shopId);

  const resolvedSettings = useMemo(() => shopDetails?.settings, [shopDetails, settings]);
  const { siteTitle, siteLink, copyrightText, externalText, externalLink, contactDetails } :any =
    resolvedSettings || {};
  const date = new Date();
  const filterItem = languageMenu?.filter((e) => locales?.includes(e?.id));
  const currentSelectedItem = locale
    ? filterItem?.find((o) => o?.value === locale)!
    : filterItem[2];
  const [selectedItem, setSelectedItem] = useState(currentSelectedItem);

  const sectionData = footerTitles?.sectionData || {};

  // Filter enabled items in each section
  const enabledSections = useMemo(() => {
    const sections: Record<string, any[]> = {};
    Object.keys(sectionData).forEach((sectionKey) => {
      sections[sectionKey] = sectionData[sectionKey]
        .filter((item:any) => item.enabled)
        .sort((a:any, b:any) => a.position - b.position);
    });
    return sections;
  }, [sectionData]);

  // Map footer menus to header titles dynamically
  const sectionMap = {
    'partner-with-us': { section: 'section1', headerKey: 'headerTitle1' },
    'about-us': { section: 'section2', headerKey: 'headerTitle2' },
    'more-info': { section: 'section3', headerKey: 'headerTitle3' },
    'esim-careers': { section: 'section4', headerKey: 'headerTitle4' },
  };

  return (
    <footer className="border-t border-gray-200 foote-sec">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap">
          <div className="t_footer_grids grid w-full grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6 pt-14 md:grid-cols-5 lg:pt-20 pb-4 lg:pb-14 xl:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] xl:gap-8 2xl:grid-cols-5">
            {/* LEFT LOGO & CONTACT */}
            <div className="flex flex-col text-start">
              <div className="footer_logo relative flex h-[110px] items-start mt-[-25px] mb-3">
                {isGlobalLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <SVGLoaderIcon className="text-2xl" />
                  </div>
                )}
                {shopDetails && (
                  <Image
                    src={shopDetails?.logo?.original}
                    alt={siteTitle || 'Site Logo'}
                    fill
                    sizes="(max-width: 768px) 100vw"
                    loading="eager"
                    className={cn('object-contain transition-opacity duration-300', {
                      'opacity-0': isGlobalLoading,
                      'opacity-100': !isGlobalLoading,
                    })}
                  />
                )}
              </div>

              {/* CONTACT DETAILS */}
              {!settingsLoading && contactDetails && (
                <>
                  {contactDetails?.location?.companyName && (
                    <span className="mb-1 text-sm text-heading">
                      {contactDetails?.location?.companyName}
                    </span>
                  )}
                  {contactDetails?.location?.formattedAddress && (
                    <Link
                      href={`https://www.google.com/maps/place/${contactDetails?.location?.formattedAddress}`}
                      className="text-sm mb-7 text-heading"
                      target="_blank"
                    >
                      {contactDetails?.location?.formattedAddress
                        .split(',')
                        .map((part: string, i: number) => (
                          <span key={i}>
                            {part.trim()}
                            <br />
                          </span>
                        ))}
                    </Link>
                  )}
                  {contactDetails?.emailAddress && (
                    <Link
                      className="mb-1 text-sm text-heading"
                      href={`mailto:${contactDetails?.emailAddress}`}
                    >
                      {contactDetails?.emailAddress}
                    </Link>
                  )}
                  {contactDetails?.contact && (
                    <Link className="text-sm text-heading" href={`tel:${contactDetails?.contact}`}>
                      +{contactDetails?.contact}
                    </Link>
                  )}
                </>
              )}
            </div>

            {/* DYNAMIC FOOTER MENUS */}
            {siteSettings?.footer?.menus?.map((menu, idx) => {
              const mapping = sectionMap[menu.title as keyof typeof sectionMap];
              if (!mapping) return null;

              const menuSectionKey = mapping.section;
              const headerKey = mapping.headerKey;

              // Check if the header is enabled
              const headerItem = sectionData[menuSectionKey]?.find(
                (item: any) => item.key === headerKey
              );
              if (!headerItem?.enabled) return null; // Skip rendering if header is disabled

              const sectionItems = enabledSections[menuSectionKey] || [];
              let title = t(menu.title);
              if (headerItem?.title) {
                title = headerItem.title;
              }

              return (
                <div className="flex flex-col" key={menu.title + idx}>
                  <h3 className="mt-0 mb-4 font-semibold text-heading lg:mb-7">{title}</h3>
                  <ul className="space-y-3">
                    {sectionItems.map((item: any) => {
                      if (!item.title || item.key === headerKey) return null; // Skip header item
                      const href = linkRoutes[item.key] || '#';
                      return (
                        <li key={item.key}>
                          <Link
                            href={href}
                            className="text-sm transition-colors text-heading hover:text-orange-500"
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* FOOTER BOTTOM */}
          <div className="border-t border-gray-200 py-6 w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="footer_copyright_row flex flex-wrap items-center gap-4 mb-4 md:mb-0 payment-link-adjust">
                {!settingsLoading && (
                  <>
                    <Link href={siteLink ?? Routes.home}>
                      &copy;{date.getFullYear()} {siteTitle}.
                    </Link>
                    {copyrightText && <span>{copyrightText}</span>}
                    {externalText && externalLink && (
                      <Link className="font-bold" href={externalLink}>
                        {externalText}
                      </Link>
                    )}
                    <div className="flex items-center gap-1 footerPymentLogos">
                      {[
                        'applepay',
                        'googlepay',
                        'visa',
                        'mastercard',
                        'americanexpress',
                        'discover',
                        'paypal',
                      ].map((name) => (
                        <div key={name} className="flex items-center w-auto h-5 overflow-hidden">
                          {icon[name]}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* SOCIAL ICONS */}
              <div className="flex items-center gap-4 footer-social-adjust">
                 {!settingsLoading &&
  contactDetails?.socials?.length > 0 && (
    <span className="text-sm">{t('follow-us')}:</span>
  )}
                <div className="flex gap-3">
                  {!settingsLoading &&
                    contactDetails?.socials?.map((social:any, index:any) =>
                      social?.url ? (
                        <Link
                          href={social?.url}
                          key={index}
                          target="_blank"
                          className="text-accent hover:text-accent-hover"
                        >
                          {getIcon({
                            iconList: socialIcons,
                            iconName: social?.icon,
                            className: 'w-[20px] h-[20px]',
                          })}
                        </Link>
                      ) : null
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;