import type {
  CategoryQueryOptions,
  HomePageProps,
  PopularProductQueryOptions,
  SettingsQueryOptions,
  TypeQueryOptions,
  BestSellingProductQueryOptions,
} from '@/types';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { QueryClient } from 'react-query';
import { dehydrate } from 'react-query/hydration';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';
import {
  CATEGORIES_PER_PAGE,
  PRODUCTS_PER_PAGE,
  TYPES_PER_PAGE,
} from './client/variables';
import { HttpClient } from './client/http-client';

type ParsedQueryParams = {
  pages: string[];
};

export const getServerSideProps: GetServerSideProps<HomePageProps> = async (ctx) => {
  const { locale, params, query } = ctx;
  const queryClient = new QueryClient();

  // Resolve a content language that the API supports to avoid crashes for locales without content
  const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE || 'en';
  const norm = (s?: string) => String(s || '').replace('_', '-');
  const lc = norm(locale);
  const candidates: string[] = [];
  if (lc) candidates.push(lc);
  // If primary tag only, try common regionals for PT
  if (!lc.includes('-') && lc.toLowerCase() === 'pt') {
    candidates.push('pt-PT', 'pt-BR');
  }
  // If regional, also try primary
  if (lc.includes('-')) {
    candidates.push(lc.split('-', 1)[0]);
  }
  // Finally, fall back to default
  if (!candidates.includes(defaultLocale)) candidates.push(norm(defaultLocale));

  let resolvedLanguage = lc || defaultLocale;

  // 1. Fetch Settings
  const fetchSettings = async (lang: string) => {
      return await queryClient.fetchQuery(
        [API_ENDPOINTS.SETTINGS, { language: lang }],
        () => client.settings.all({ language: lang }),
      );
  };

  for (const cand of candidates) {
    try {
      await fetchSettings(cand);
      resolvedLanguage = cand;
      break;
    } catch (e) {
      // continue
    }
  }

  const shopParam = (query?.shop as string) || '1';

  // 2. Parallelize Independent Fetches
  const [globalSettings, shopDetails, types] = await Promise.all([
    queryClient.fetchQuery(
      [API_ENDPOINTS.GLOBAL_SETTINGS],
      () => client.globalSettings.all(),
    ).catch(() => ({} as any)),

    queryClient.fetchQuery(
      [API_ENDPOINTS.SHOPS, { slug: shopParam }],
      () => client.shops.get(shopParam),
    ).catch(() => null),

    queryClient.fetchQuery(
      [API_ENDPOINTS.TYPES, { limit: TYPES_PER_PAGE, language: resolvedLanguage }],
      ({ queryKey }) => client.types.all(queryKey[1] as TypeQueryOptions),
    ).catch(async () => {
        return await queryClient.fetchQuery(
            [API_ENDPOINTS.TYPES, { limit: TYPES_PER_PAGE, language: defaultLocale }],
            ({ queryKey }) => client.types.all(queryKey[1] as TypeQueryOptions),
        ).catch(() => []);
    })
  ]);

  const shop_id = shopDetails?.id?.toString();

  const { pages } = params as ParsedQueryParams;
  let pageType: string | undefined;

  if (!pages) {
    pageType =
      types.find((type: any) => type?.settings?.isHome)?.slug ?? types?.[0]?.slug;
  } else {
    pageType = pages[0];
    if (pageType && !types?.some((t: any) => t.slug === pageType)) {
      return { notFound: true };
    }
  }

  // Define variables needed for queries and props
  const productVariables: any = {
    limit: PRODUCTS_PER_PAGE,
    ...(pageType ? { type: pageType } : {}),
    ...(shop_id ? { shop_id } : {}),
  };

  const categoryVariables: any = {
    limit: CATEGORIES_PER_PAGE,
    language: resolvedLanguage,
    parent:
      types.find((t: any) => t.slug === pageType)?.settings?.layoutType === 'minimal'
        ? 'all'
        : 'null',
    ...(pageType ? { type: pageType } : {}),
  };

  // 3. Parallelize Dependent Fetches
  
  const themeSettingsPromise = queryClient.fetchQuery(
      [API_ENDPOINTS.COMPANY_DESIGN(shop_id)],
      () => client.settings.getCompanyDesign(shop_id),
  ).catch(() => null);

  const homeDesignPromise = queryClient.fetchQuery(
      [API_ENDPOINTS.HOMEDESIGN, { language: resolvedLanguage, shop_id }],
      ({ queryKey }) => client.homeDesign.all(queryKey[1] as any),
  ).catch(() => null);

  const downloadAppPromise = queryClient.fetchQuery(
      [API_ENDPOINTS.DOWNLOADAPP, { language: resolvedLanguage, type_id: '1' }],
      ({ queryKey }) => client.downloadApp.all(queryKey[1] as any),
  ).catch(() => null);

  const testimonialPromise = queryClient.fetchQuery(
      [API_ENDPOINTS.TESTIMONIAL, { language: resolvedLanguage, type_id: '1' }],
      ({ queryKey }) => client.testimonial.all(queryKey[1] as any),
  ).catch(() => null);

  const translationsPromise = serverSideTranslations(locale!, ['common', 'banner']);

  // Prefetches (we don't need their return values, just populating cache)
  const prefetchPromises = [
      pageType ? queryClient.prefetchQuery(
        [API_ENDPOINTS.TYPES, { slug: pageType, language: resolvedLanguage }],
        ({ queryKey }: any) => client.types.get(queryKey[1]),
      ).catch(() => {}) : Promise.resolve(),

      queryClient.prefetchInfiniteQuery(
        [
          API_ENDPOINTS.PRODUCTS,
          {
            limit: PRODUCTS_PER_PAGE,
            ...(pageType ? { type: pageType } : {}),
            language: resolvedLanguage,
            ...(shop_id ? { shop_id } : {}),
          },
        ],
        ({ queryKey }) => client.products.all(queryKey[1] as any),
      ),

      queryClient.prefetchInfiniteQuery(
        [API_ENDPOINTS.CATEGORIES, categoryVariables],
        ({ queryKey }) =>
          client.categories.all(queryKey[1] as CategoryQueryOptions),
      )
  ];

  const [
      themeSettingsResult,
      homeData,
      downloadData,
      testimonialData,
      translations
  ] = await Promise.all([
      themeSettingsPromise,
      homeDesignPromise,
      downloadAppPromise,
      testimonialPromise,
      translationsPromise,
      ...prefetchPromises 
  ]);

  const homeTop = homeData?.options?.home_top_area ?? null;
  const downloadCards = downloadData?.options?.downloadApp ?? null;
  const cards = testimonialData?.options?.cards || [];
  const title = testimonialData?.title || '';
  const homeTestimonialBG = testimonialData?.options?.testimonialbackground ?? null;

  return {
    props: {
      variables: {
        products: productVariables,
        categories: categoryVariables,
        layoutSettings: types.find((t: any) => t.slug === pageType)?.settings ?? {},
        types: {
          type: pageType ?? null,
        },
      },
      layout:
        types.find((t: any) => t.slug === pageType)?.settings?.layoutType ??
        'default',
      ...translations,
      dehydratedState: JSON.parse(JSON.stringify(dehydrate(queryClient))),
      globalSettings,
      shopDetails,
      themeSettings: themeSettingsResult,
      homeTop,
      downloadCards,
      cards,
      title,
      homeTestimonialBG,
      howTo: null,
    },
  };
};