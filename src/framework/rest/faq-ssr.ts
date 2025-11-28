import type { FaqsQueryOptions, ShopQueryOptions, TypeQueryOptions } from '@/types';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { QueryClient } from 'react-query';
import { dehydrate } from 'react-query/hydration';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';
import { SHOPS_PER_PAGE, TYPES_PER_PAGE } from './client/variables';
import { SettingsQueryOptions } from '@/types';
import { LIMIT } from '@/lib/constants';

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  try {
    const faqs = await client.faqs.all({
      faq_type: 'global',
      issued_by: 'Super Admin',
      limit: LIMIT,
      language: locale,
    });
    return {
      props: {
        faqs: faqs.data,
        ...(await serverSideTranslations(locale!, ['common'])),
      },
      //revalidate: 60,
    };
  } catch (error) {
    return {
      props: {
        faqs: [],
        error: JSON.parse(JSON.stringify(error)),
        ...(await serverSideTranslations(locale!, ['common'])),
      },
    };
  }
};