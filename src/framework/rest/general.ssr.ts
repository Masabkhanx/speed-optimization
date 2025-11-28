import type { TypeQueryOptions } from '@/types';
import type { GetServerSideProps, GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { QueryClient } from 'react-query';
import { dehydrate } from 'react-query/hydration';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';
import { TYPES_PER_PAGE } from './client/variables';
import { SettingsQueryOptions } from '@/types';

export const getServerSideProps : GetServerSideProps = async ({ locale }) => {
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery(
      [API_ENDPOINTS.SETTINGS, { language: locale }],
      ({ queryKey }) => client.settings.all(queryKey[1] as SettingsQueryOptions)
    ),
    queryClient.prefetchQuery(
      [API_ENDPOINTS.TYPES, { limit: TYPES_PER_PAGE, language: locale }],
      ({ queryKey }) => client.types.all(queryKey[1] as TypeQueryOptions)
    )
  ]);
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common'])),
      dehydratedState: JSON.parse(JSON.stringify(dehydrate(queryClient))),
    },
  };
};
