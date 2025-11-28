import type {
  PopularProductQueryOptions,
  Product,
  ProductPaginator,
  ProductQueryOptions,
  QuestionPaginator,
  QuestionQueryOptions,
  BestSellingProductQueryOptions,
  GetParams,
} from '@/types';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from 'react-query';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';
import { mapPaginatorData } from '@/framework/utils/data-mappers';
import { formatProductsArgs } from '@/framework/utils/format-products-args';
import { useTranslation } from 'next-i18next';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';

// export function useProducts(options?: Partial<ProductQueryOptions>) {
//   const { locale } = useRouter();

//   const formattedOptions = {
//     ...formatProductsArgs(options),
//     language: locale,
//   };

//   const {
//     data,
//     isLoading,
//     error,
//     fetchNextPage,
//     hasNextPage,
//     isFetching,
//     isFetchingNextPage,
//   } = useInfiniteQuery<ProductPaginator, Error>(
//     [API_ENDPOINTS.PRODUCTS, formattedOptions],
//     ({ queryKey, pageParam }) =>
//       client.products.all(Object.assign({}, queryKey[1], pageParam)),
//     {
//       getNextPageParam: ({ current_page, last_page }) =>
//         last_page > current_page && { page: current_page + 1 },
//     },
//   );

//   function handleLoadMore() {
//     fetchNextPage();
//   }

//   return {
//     products: data?.pages?.flatMap((page) => page.data) ?? [],
//     paginatorInfo: Array.isArray(data?.pages)
//       ? mapPaginatorData(data?.pages[data.pages.length - 1])
//       : null,
//     isLoading,
//     error,
//     isFetching,
//     isLoadingMore: isFetchingNextPage,
//     loadMore: handleLoadMore,
//     hasMore: Boolean(hasNextPage),
//   };
// }

export function useProducts(options?: Partial<ProductQueryOptions>) {
  const { locale, query, isReady } = useRouter();
  const [shopId, setShopId] = useState<string | undefined>(undefined);
  const [shopSlug, setShopSlug] = useState<string | undefined>(undefined);

  // Resolve shop slug -> id when present (or accept numeric id directly)
  useEffect(() => {
    if (!isReady) return; // wait for router to be ready to avoid flashing defaults
    const val = query.shop as string | undefined;
    if (!val) {
      // Default to primary shop when no query provided
      setShopId('1');
      setShopSlug(undefined);
      return;
    }
    if (/^\d+$/.test(val)) {
      setShopId(val);
      setShopSlug(undefined);
      return;
    }
    let aborted = false;
    (async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${encodeURIComponent(val)}`
        );
        if (!aborted && res.ok) {
          const data = await res.json();
          if (data?.id) setShopId(String(data.id));
          setShopSlug(val);
        }
      } catch (_) {}
    })();
    return () => {
      aborted = true;
    };
  }, [isReady, query.shop]);

  const formattedOptions = useMemo(
    () => {
      const base: any = {
        ...formatProductsArgs(options),
        language: locale,
      };
      if (shopId) base.shop_id = shopId;
      if (shopSlug) base.shops = shopSlug;
      return base;
    },
    [options, locale, shopId, shopSlug]
  );
  formattedOptions.type = '';
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteQuery<ProductPaginator, Error>(
    [API_ENDPOINTS.PRODUCTS, formattedOptions],
    ({ queryKey, pageParam }) =>
      client.products.all(Object.assign({}, queryKey[1], pageParam)),
    {
      enabled: !!locale && isReady && !!shopId, // fetch only when router ready and shop decided
      getNextPageParam: ({ current_page, last_page }) =>
        last_page > current_page && { page: current_page + 1 },
    }
    
  );
  // console.log([API_ENDPOINTS.PRODUCTS, formattedOptions]);

  function handleLoadMore() {
    fetchNextPage();
  }
  const { t } = useTranslation('common');  

  let tot=data?.pages?.flatMap((page) => page.total) ?? [];
  let per_page_arr=data?.pages?.flatMap((page) => page.per_page) ?? [];
  let current_page_arr=data?.pages?.flatMap((page) => page.current_page) ?? [];

  let count=(tot.length>0 ? tot[0] : 0);
  let per_page=(per_page_arr.length>0 ? per_page_arr[0] : 0);
  let current_page=(current_page_arr.length>0 ? current_page_arr[current_page_arr.length-1] : 0);

  
  count=(count>per_page ? count - (per_page*current_page):0);
  let tab=options?.hasRegion==1? 'region' :'country';
  
  
  let translatedText =t('show-[COUNT]-'+tab);
  let txtreplace=translatedText.replace('[COUNT]', count);
  

  const productsList = data?.pages?.flatMap((page) => page.data) ?? [];
  const computedIsLoading = !isReady || !shopId || isLoading;

  return {
    products: productsList,
    paginatorInfo: Array.isArray(data?.pages)
      ? mapPaginatorData(data?.pages[data.pages.length - 1])
      : null,
    isLoading: computedIsLoading,
    error,
    isFetching,
    isLoadingMore: isFetchingNextPage,
    loadMore: handleLoadMore,
    hasMore: Boolean(hasNextPage),
    loadMoreTxt: txtreplace,
  };
}



export function usemvtrxProducts(options?: Partial<ProductQueryOptions>) {
  
  const { locale } = useRouter();

  const formattedOptions = useMemo(
    () => ({
      ...formatProductsArgs(options),
      //language: 'en',
    }),
    [options, locale]
  );
  formattedOptions.type = '';
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteQuery<ProductPaginator, Error>(['http://127.0.0.1:8000/mvtrx-poducts', formattedOptions],
    ({ queryKey, pageParam }) => client.products.all(Object.assign({}, queryKey[1], pageParam)),
    {
      enabled: !!locale, // Or refine based on what options are required
      getNextPageParam: ({ current_page, last_page }) =>
        last_page > current_page && { page: current_page + 1 },
    }
  );




  console.log(API_ENDPOINTS.MTRX_PRODUCTS);

  function handleLoadMore() {
    fetchNextPage();
  }
  
  // return {
  //   products: data?.pages?.flatMap((page) => page.data) ?? [],
  //   paginatorInfo: Array.isArray(data?.pages)
  //     ? mapPaginatorData(data?.pages[data.pages.length - 1])
  //     : null,
  //   isLoading,
  //   error,
  //   isFetching,
  //   isLoadingMore: isFetchingNextPage,
  //   loadMore: handleLoadMore,
  //   hasMore: Boolean(hasNextPage),
  // };
}


export const usePopularProducts = (
  options?: Partial<PopularProductQueryOptions>,
) => {
  const { locale } = useRouter();

  const formattedOptions = {
    ...options,
    //language: 'en',
  };

  const { data, isLoading, error } = useQuery<Product[], Error>(
    [API_ENDPOINTS.PRODUCTS_POPULAR, formattedOptions],
    ({ queryKey }) =>
      client.products.popular(queryKey[1] as PopularProductQueryOptions),
  );

  return {
    products: data ?? [],
    isLoading,
    error,
  };
};

export const useBestSellingProducts = (
  options?: Partial<BestSellingProductQueryOptions>,
) => {
  const { locale } = useRouter();

  const formattedOptions = {
    ...options,
    //language: 'en',
  };

  const { data, isLoading, error } = useQuery<Product[], Error>(
    [API_ENDPOINTS.BEST_SELLING_PRODUCTS, formattedOptions],
    ({ queryKey }) =>
      client.products.bestSelling(
        queryKey[1] as BestSellingProductQueryOptions,
      ),
  );

  return {
    products: data ?? [],
    isLoading,
    error,
  };
};

export function useProduct({ slug }: { slug: string }) {
  const { locale: language } = useRouter();

  const { data, isLoading, error } = useQuery<Product, Error>(
    [API_ENDPOINTS.PRODUCTS, { slug, language }],
    () => client.products.get({ slug, language }),
  );
  return {
    product: data,
    isLoading,
    error,
  };
}

export function useQuestions(options?: Partial<QuestionQueryOptions>) {
  const {
    data: response,
    isLoading,
    error,
    isFetching,
  } = useQuery<QuestionPaginator, Error>(
    [API_ENDPOINTS.PRODUCTS_QUESTIONS, options],
    ({ queryKey }) =>
      client.products.questions(
        Object.assign({}, queryKey[1] as QuestionQueryOptions),
      ),
    {
      keepPreviousData: true,
    },
  );
  return {
    questions: response?.data ?? [],
    paginatorInfo: mapPaginatorData(response),
    isLoading,
    error,
    isFetching,
  };
}

export function useCreateFeedback() {
  const { t } = useTranslation('common');
  const queryClient = useQueryClient();
  const { mutate: createFeedback, isLoading } = useMutation(
    client.products.createFeedback,
    {
      onSuccess: (res) => {
        toast.success(`${t('text-feedback-submitted')}`);
        queryClient.refetchQueries(API_ENDPOINTS.PRODUCTS_QUESTIONS);
        queryClient.refetchQueries(API_ENDPOINTS.PRODUCTS_REVIEWS);
      },
    },
  );
  return {
    createFeedback,
    isLoading,
  };
}

export function useCreateAbuseReport() {
  const { t } = useTranslation('common');
  const { closeModal } = useModalAction();
  const { mutate: createAbuseReport, isLoading } = useMutation(
    client.products.createAbuseReport,
    {
      onSuccess: () => {
        toast.success(`${t('text-abuse-report-submitted')}`);
      },
      onError: (error) => {
        const {
          response: { data },
        }: any = error ?? {};

        toast.error(`${t(data?.message)}`);
      },
      onSettled: () => {
        closeModal();
      },
    },
  );
  return {
    createAbuseReport,
    isLoading,
  };
}

export function useCreateQuestion() {
  const { t } = useTranslation('common');
  const { closeModal } = useModalAction();
  const queryClient = useQueryClient();
  const { mutate: createQuestion, isLoading } = useMutation(
    client.products.createQuestion,
    {
      onSuccess: () => {
        toast.success(`${t('text-question-submitted')}`);
      },
      onError: (error) => {
        const {
          response: { data },
        }: any = error ?? {};

        toast.error(`${t(data?.message)}`);
      },
      onSettled: () => {
        queryClient.refetchQueries(API_ENDPOINTS.PRODUCTS_QUESTIONS);
        closeModal();
      },
    },
  );
  return {
    createQuestion,
    isLoading,
  };
}
