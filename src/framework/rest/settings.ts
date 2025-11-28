import type { GlobalSettings, Settings, Shop } from '@/types';
import { useMutation, useQuery } from 'react-query';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';
import { useEffect, useState } from 'react';
import { FileWithPath } from 'react-dropzone';
import { getPreviewImage } from '@/lib/get-preview-image';
import { useAtom } from 'jotai';
import { couponAtom } from '@/store/checkout';
import { toast } from 'react-toastify';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
//import { setMaintenanceDetails } from './utils/maintenance-utils';
import { useSetMaintenanceDetails } from './utils/maintenance-utils';
import axios from 'axios';
import Cookie from 'js-cookie';
import { GLOBAL_SETTINGS, SETTINGS } from './utils/constants';

// export function useSettings() {
//   const { locale } = useRouter();

//   const formattedOptions = {
//     language: locale,
//   };

//   // const { data, isLoading, error, isFetching } = useQuery<Settings, Error>(
//   //   [API_ENDPOINTS.SETTINGS, formattedOptions],
//   //   ({ queryKey, pageParam }) =>
//   //     client.settings.all(Object.assign({}, queryKey[1], pageParam)),
//   // );
//   const { data, isLoading, error, isFetching } = useQuery<Settings, Error>(
//     [API_ENDPOINTS.SETTINGS, formattedOptions],
//     ({ queryKey, pageParam }) =>
//       client.settings.all({ ...queryKey, ...pageParam }),
//     {
//       staleTime: 0, // Immediately consider stale, always refetch
//       cacheTime: 0, // Optional: clear cache immediately
//       refetchOnMount: 'always', // Always refetch on component mount
//       refetchOnWindowFocus: false,
//       refetchOnReconnect: false,
//     }
//   );

//   const { isUnderMaintenance = false, maintenance = {} } = data?.options! ?? {};
//   setMaintenanceDetails(isUnderMaintenance, maintenance);

//   return {
//     settings: data?.options ?? {},
//     isLoading,
//     error,
//     isFetching,
//   };
// }


export function useShopDetails(shopSlugOrId: string) {
  const { data, isLoading, error } = useQuery<Shop, Error>(
    [API_ENDPOINTS.SHOPS, { slug: shopSlugOrId }],
    () => client.shops.get(shopSlugOrId),
    {
      enabled: !!shopSlugOrId,
    },
  );
  return {
    shopDetails: data,
    isLoading,
    error,
  };
}

export function useThemeSettings(shopId: string | number) {
  const { data, isLoading, error } = useQuery<any, Error>(
    [API_ENDPOINTS.COMPANY_DESIGN(shopId)],
    () => client.settings.getCompanyDesign(shopId),
    {
      enabled: !!shopId,
    },
  );
  return {
    themeSettings: data,
    isLoading,
    error,
  };
}

export function useSettings() {
  const { locale } = useRouter();

  const formattedOptions = {
    language: locale,
  };

  const { data, isLoading, error, isFetching } = useQuery<Settings, Error>(
    [API_ENDPOINTS.SETTINGS, formattedOptions],
    ({ queryKey, pageParam }) =>
      client.settings.all(Object.assign({}, queryKey[1], pageParam)),
    {
      /*staleTime: 0,
      cacheTime: 0,
      refetchOnMount: 'always',
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,*/
      // 1 minute
      staleTime: 60 * 1000, 
    }
  );

  const { isUnderMaintenance = false, maintenance = {} } = data?.options! ?? {};
  /*
  useEffect(() => {
    setMaintenanceDetails(isUnderMaintenance, maintenance);
  }, [isUnderMaintenance, maintenance]);*/
  useSetMaintenanceDetails(isUnderMaintenance, maintenance);

  return {
    settings: data?.options ?? {},
    isLoading,
    error,
    isFetching,
  };
}

/*
export function useSettings() {

   const { locale } = useRouter();

  const formattedOptions = {
    language: locale,
  };

  const { data, isLoading, error, isFetching } = useQuery<Settings, Error>(
    [API_ENDPOINTS.SETTINGS, formattedOptions],
    ({ queryKey, pageParam }) =>
      client.settings.all(Object.assign({}, queryKey[1], pageParam)),
    {
      staleTime: 0,
    }
  );

  const { isUnderMaintenance = false, maintenance = {} } = data?.options! ?? {};
  useEffect(() => {
    setMaintenanceDetails(isUnderMaintenance, maintenance);
  }, [isUnderMaintenance, maintenance]);

  return {
    settings: data?.options ?? {},
    isLoading,
    error,
    isFetching,
  };
  */
  /*
  const { locale } = useRouter();
  const [settings, setSettings] = useState<Settings['options'] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);
  const CACHE_DURATION = 1 * 60 * 1000; // 1 minutes in milliseconds

  useEffect(() => {
  const loadSettings = async () => {
    setIsLoading(true);

    try {
        const cached = localStorage.getItem(SETTINGS);
        if (cached) {
          const parsed = JSON.parse(cached);
          const now = Date.now();
          // Check if cached data is expired
          if (parsed.timestamp && now - parsed.timestamp < CACHE_DURATION) {
            setSettings(parsed.data);
            setMaintenanceDetails(
             
                parsed.data?.isUnderMaintenance ?? false,
              parsed.data?.maintenance ?? {}
            );
            setIsLoading(false);
            return;
          } else {
            // Cache expired: remove it
            localStorage.removeItem(SETTINGS);
          }
        }

      // No cache or expired cache: fetch fresh
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}${API_ENDPOINTS.SETTINGS}`,
        { params: { language: locale } }
      );

      const settingsData = response.data as Settings;
      const options = settingsData.options;

      setSettings(options);
      localStorage.setItem(
        SETTINGS,
        JSON.stringify({ data: options, timestamp: Date.now() })
      );

      setMaintenanceDetails(
        options?.isUnderMaintenance ?? false,
        options?.maintenance ?? {}
      );
    } catch (err) {
      setError(err);
      console.error('Error loading settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  loadSettings();
}, [locale]);

  // useEffect(() => {
  //   const loadSettings = async () => {
  //     setIsLoading(true);
  //     try {
  //       const cached = localStorage.getItem(SETTINGS);
  //       if (cached) {
  //         const parsed = JSON.parse(cached);
  //         setSettings(parsed);

  //         // Optional: Set maintenance state from cached
  //         setMaintenanceDetails(
  //           parsed.isUnderMaintenance ?? false,
  //           parsed.maintenance ?? {}
  //         );

  //         setIsLoading(false);
  //         return;
  //       }

  //       // No cache: Fetch from API
  //       const response = await axios.get(
  //         `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}${API_ENDPOINTS.SETTINGS}`,
  //         { params: { language: locale } }
  //       );

  //       const settingsData = response.data as Settings;
  //       const options = settingsData.options;

  //       setSettings(options);
  //       localStorage.setItem(SETTINGS, JSON.stringify(options));
  //       setMaintenanceDetails(
  //         options?.isUnderMaintenance ?? false,
  //         options?.maintenance ?? {}
  //       );
  //     } catch (err) {
  //       setError(err);
  //       console.error('Error loading settings:', err);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   loadSettings();
  // }, [locale]);

  /*
  return {
    settings: settings ?? {},
    isLoading,
    error,
  };
}*/

export function useGlobalSettings() {
  const { data, isLoading, error } = useQuery<GlobalSettings, Error>(
    [API_ENDPOINTS.GLOBAL_SETTINGS],
    () => client.globalSettings.all(),
  );
  return {
    globalSettings: data?.options ?? {},
    isLoading,
    error,
  };
}

export function useFooterTitles() {
  const { locale } = useRouter();
  const { data, isLoading, error } = useQuery<any, Error>(
    [API_ENDPOINTS.FOOTER_HEADER_TITLES, { language: locale }],
    () => client.getFooterTitles({ language: locale! }),
    {
      enabled: !!locale,
    }
  );
  return {
    footerTitles: data?.[0]?.content ?? {},
    isLoading,
    error,
  };
}

export const useUploads = ({ onChange, defaultFiles }: any) => {
  const [files, setFiles] = useState<FileWithPath[]>(
    getPreviewImage(defaultFiles)
  );

  const { mutate: upload, isLoading } = useMutation(client.settings.upload, {
    onSuccess: (data) => {
      if (onChange) {
        const dataAfterRemoveTypename = data?.map(
          ({ __typename, ...rest }: any) => rest
        );
        onChange(dataAfterRemoveTypename);
        setFiles(getPreviewImage(dataAfterRemoveTypename));
      }
    },
  });

  function handleSubmit(data: File[]) {
    upload(data);
  }

  return { mutate: handleSubmit, isLoading, files };
};

export function useSubscription() {
  let [isSubscribed, setIsSubscribed] = useState(false);

  const subscription = useMutation(client.users.subscribe, {
    onSuccess: () => {
      setIsSubscribed(true);
    },
    onError: () => {
      setIsSubscribed(false);
    },
  });

  return {
    ...subscription,
    isSubscribed,
  };
}

export function useVerifyCoupon() {
  const { t } = useTranslation();
  const [_, applyCoupon] = useAtom(couponAtom);
  let [formError, setFormError] = useState<any>(null);
  const { mutate, isLoading } = useMutation(client.coupons.verify, {
    onSuccess: (data: any) => {
      if (!data.is_valid) {
        setFormError({
          code: t(`common:${data?.message}`),
        });
      }
      applyCoupon(data?.coupon);
    },
    onError: (error) => {
      const {
        response: { data },
      }: any = error ?? {};

      toast.error(data?.message);
    },
  });

  return { mutate, isLoading, formError, setFormError };
}
