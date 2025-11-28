// pages/thank-you.js or .tsx
import Logo from '@/components/ui/logo';
import { cn } from '@/lib/cn';
import { isMultiLangEnable } from '@/lib/constants';
// Removed QR import since QR sections are removed
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React, { useEffect, useMemo, useState } from 'react';
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';
import { useRouter } from 'next/router';
import { HomeIconNew } from '@/components/icons/home-icon-new';
import Cookies from 'js-cookie';
import axios from 'axios';
import { useOrder, useOrderPayment } from '@/framework/order';
import Image from 'next/image';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import { toast } from 'react-toastify';
import { useSettings } from '@/framework/settings';
// import type { Order } from '@/types';
// Removed client-side affiliate postback fallback
import { GetServerSideProps } from 'next';
type thankyouApp = {
  thankyou_title: string;
  download_txt_one: string;
  download_txt_two: string;
  apple_link: string;
  google_link: string;
  thankyou_image: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  appStoreImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  googlePlayImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  qrCodeImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  thankyouonebackground: string;
  thankyoutwobackground: string;

};

const ThankYouPage = () => {
  const { settings } = useSettings();
  const { t } = useTranslation('common');
  const router = useRouter();
  const [thankyou, setThankyou] = useState<thankyouApp>();
  // Load order via hook instead of manual fetch
  const { query } = router;
  const { order, isLoading, isFetching } = useOrder({
    tracking_number: query.tracking_number!.toString(),
  });
  const { createOrderPayment } = useOrderPayment();
  const language = Cookies.get('NEXT_LOCALE');
  const initialLanguage = language || 'en';
  const thankYouTopBg = thankyou?.thankyouonebackground || "";
  const thankYouBtmBg = thankyou?.thankyoutwobackground || "#F0FAFF";
  const shopParam = router.query?.shop;
  const shopSlug = Array.isArray(shopParam) ? shopParam[0] : shopParam;
  const homeHref = useMemo(
    () => (shopSlug ? { pathname: Routes.home, query: { shop: shopSlug } } : Routes.home),
    [shopSlug]
  );
  // Removed client-side affiliate S2S; server posts on payment/refund


  useEffect(() => {
    // switch (order?.payment_status) {
    //   case 'payment-pending':
    //     toast.success(`${t('payment-pending')}`);
    //     break;

    //   case 'payment-awaiting-for-approval':
    //     toast.success(`${t('payment-awaiting-for-approval')}`);
    //     break;

    //   case 'payment-processing':
    //     toast.success(`${t('payment-processing')}`);
    //     break;

    //   case 'payment-success':
    //     toast.success(`${t('payment-success')}`);
    //     break;

    //   case 'payment-reversal':
    //     toast.error(`${t('payment-reversal')}`);
    //     break;

    //   case 'payment-failed':
    //     toast.error(`${t('payment-failed')}`);
    //     break;
    // }
  }, [order?.payment_status]);

  useEffect(() => {
    if (!isLoading && order?.payment_gateway.toLowerCase()) {
      createOrderPayment({
        tracking_number: query?.tracking_number as string,
        payment_gateway: order?.payment_gateway.toLowerCase() as string,
      });
    }
  }, [order?.payment_status]);

  useEffect(() => {

    axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/thankyousectiondesign?language=${initialLanguage}`)
      .then((response) => {
        setThankyou(response.data.options?.thankyou);
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      });

  }, [language]);

  // Auto-redirect to home after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push(homeHref);
    }, 6000);
    return () => clearTimeout(timer);
  }, [router, homeHref]);

  // Removed manual axios fetch in favor of useOrder hook

  // Client-side affiliate S2S removed; server handles tracking

  if (isLoading) {
    return <Spinner showText={false} />;
  }

  return (
    <div className="flex-1 _py-16 _px-4 pb-[63px] maincolorchangeback main-sec-adjust thankyoupage">
      <div className="home_top_image_sctn" style={{ backgroundColor: `${thankYouTopBg}` }}>
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="mb-5">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2  hover:text-accent-hover"
            >
              <HomeIconNew className="w-7 h-7" />
              {/* {t('text-back-to-home')} */}
            </Link>
          </div>
          <div className="mtrx-home-top-image-container">
            
            <div className="mtrx-home-top-image">
              {thankyou?.thankyou_image ?
                <Image src={thankyou && thankyou.thankyou_image?.original} alt='Home Page' width="445" height="230" />
                : null}

            </div>
            <div className="mtrx-home-top-txt"><h1>{thankyou?.thankyou_title}</h1></div>
          </div>

        {/* Removed QR code section */}


        </div>
      </div>
      <div className="mtrx-home-downlaod-section">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row items-end justify-between gap-12 card-qr-links" style={{ backgroundColor: `${thankYouBtmBg}` }}>
            {/* Content Section */}
            <div className="flex-1 text-center md:text-left card-qr-item">
              <div className="mb-8">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  {thankyou && t(thankyou.download_txt_one)}
                </h2>
                <p className='mtrx-download-section-subtext'>{thankyou && t(thankyou.download_txt_two)}</p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-6 mb-8">
                {thankyou && thankyou.appStoreImage?.original ?
                  <div className="w-48 h-14 relative hover:scale-105 transition-transform">
                    <a
                      href={thankyou.apple_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline"
                    >
                      <Image
                        src={thankyou && thankyou.appStoreImage?.original}
                        alt={t('app-store-alt')}
                        fill
                        className="object-contain"
                      />
                    </a>
                  </div>
                  : null}


                {thankyou && thankyou.googlePlayImage?.original ?
                  <div className="w-48 h-14 relative hover:scale-105 transition-transform">

                    <a
                      href={thankyou.google_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline"
                    ><Image
                        src={thankyou && thankyou.googlePlayImage?.original}
                        alt={t('google-play-alt')}
                        fill
                        className="object-contain"
                      /></a>
                  </div> : null}

              </div>
            </div>

            {/* QR Code Section */}
            {/* {thankyou && thankyou.qrCodeImage?.original ?
              <div className="flex-1 flex justify-center">
                <div className="w-56 h-56 relative">
                  <Image
                    src={thankyou && thankyou.qrCodeImage?.original}
                    alt={t('qr-code-alt')}
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
              : null} */}

          </div>
        </div>
      </div>
      
      
    </div>
  );
};

/*export async function getStaticProps({ locale }: any) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
    },
  };
}*/
export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common'])),
    },
  };
};
export default ThankYouPage;
