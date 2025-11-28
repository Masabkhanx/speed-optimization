import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { API_ENDPOINTS } from './client/api-endpoints';
import client from './client';

export interface NeedHelpItem {
  id: string;
  title: string;
  subtitle: string;
  icon: {
    id: number;
    file_name: string;
    original: string;
    thumbnail: string;
  } | null;
  link_text: string;
  fieldStatus: string;
}

export interface NeedHelpData {
  id: number;
  title: string;
  title_status: string;
  subtitle: string;
  subtitle_status: string;
  description: string;
  description_status: string;
  language: string;
  needHelpItems: NeedHelpItem[];
  created_at: string;
  updated_at: string;
}

export function useNeedHelp() {
  const { locale } = useRouter();
  
  const { data, isLoading, error } = useQuery<NeedHelpData, Error>(
    [API_ENDPOINTS.NEED_HELP, { language: locale }],
    () => client.needHelp.get({ language: locale! }),
    {
      enabled: !!locale,
    }
  );

  return {
    needHelpData: data,
    isLoading,
    error,
  };
}