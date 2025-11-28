import { DefaultSeo as NextDefaultSeo } from 'next-seo';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
//import axios from 'axios';
import { useShopDetails } from '@/framework/settings';
const DefaultSeo = () => {
  const router = useRouter();
  const shopId = (router.query.shop as string) || '1';
  const { shopDetails } = useShopDetails(shopId);
  /*
  const [shopDetails, setShopDetails] = useState<any>(undefined);

  useEffect(() => {
    const fetchShopDetails = async () => {
      try {
        const shopId = (router.query.shop as string) || '1';
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${shopId}`
        );
        setShopDetails(data);
      } catch (err) {
        // Silent fail: keep defaults if SEO fetch fails
        console.error('Error fetching shop details for SEO:', err);
      }
    };

    fetchShopDetails();
  }, [router.query.shop]);*/

  const settings: any = useMemo(() => shopDetails?.settings ?? {}, [shopDetails]);
  return (
    <NextDefaultSeo
      additionalMetaTags={[
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1 maximum-scale=1  viewport-fit=cover',
        },
        {
          name: 'mobile-web-app-capable',
          content: 'yes',
        },
        {
          name: 'theme-color',
          content: '#ffffff',
        },
      ]}
      additionalLinkTags={[
        {
          rel: 'manifest',
          href: '/manifest.json',
        },
      ]}
      title={settings?.seo?.metaTitle}
      titleTemplate={`${
        settings?.seo?.metaTitle || settings?.siteTitle || 'Esim'
      } | %s`}
      // defaultTitle="PickBazar"
      description={settings?.seo?.metaDescription || settings?.siteSubtitle}
      canonical={settings?.seo?.canonicalUrl}
      openGraph={{
        title: settings?.seo?.ogTitle,
        description: settings?.seo?.ogDescription,
        type: 'website',
        locale: 'en_US',
        site_name: settings?.siteTitle,
        images: [
          {
            url: settings?.seo?.ogImage?.original,
            width: 800,
            height: 600,
            alt: settings?.seo?.ogTitle,
          },
        ],
      }}
      twitter={{
        handle: settings?.seo?.twitterHandle,
        site: settings?.siteTitle,
        cardType: settings?.seo?.twitterCardType,
      }}
    />
  );
};

export default DefaultSeo;
