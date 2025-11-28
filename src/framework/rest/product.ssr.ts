import type { Product } from '@/types';
import type { GetStaticPaths, GetStaticProps,GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import invariant from 'tiny-invariant';
import client from './client';
import { dehydrate } from 'react-query/hydration';
import { API_ENDPOINTS } from '@/framework/client/api-endpoints';
import { QueryClient } from 'react-query';
import { SettingsQueryOptions } from '@/types';

type QueryParams = {
  slug: string;
};

// This function gets called at build time
type ParsedQueryParams = {
  slug: string;
};

type PageProps = {
  product: Product;
  dehydratedState: unknown;
};

export const getServerSideProps: GetServerSideProps<PageProps, ParsedQueryParams> = async ({
  params,
  locale,
}) => {
  const { slug } = params!;

  const queryClient = new QueryClient();

  try {
    // Prefetch settings and get product in parallel
    const [_, productData] = await Promise.all([
      queryClient.prefetchQuery(
        [API_ENDPOINTS.SETTINGS, { language: locale }],
        ({ queryKey }) =>
          client.settings.all(queryKey[1] as SettingsQueryOptions)
      ),
      client.products.get({ slug, language: locale })
    ]);

    let product = productData;

    if (!product) {
      if (locale !== 'en') {
        product = await client.products.get({ slug, language: 'en' });
        if (!product) throw new Error('Product not found');
      } else {
        throw new Error('Product not found');
      }
    }

    return {
      props: {
        product,
        ...(await serverSideTranslations(locale!, ['common'])),
        dehydratedState: JSON.parse(JSON.stringify(dehydrate(queryClient))),
      },
    };
  } catch (error) {
    console.error('Product fetch failed:', error);
    return {
      notFound: true,
    };
  }
};