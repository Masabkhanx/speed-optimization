import { useQuery } from 'react-query';
import { API_ENDPOINTS } from './client/api-endpoints';
import client from './client';

export interface CompanyDesign {
  id: number | null;
  company_id: string;
  headerBg: string | null;
  footerBg: string | null;
  mainBg: string | null;
  headerTextColor: string | null;
  footerTextColor: string | null;
  mainTextColor: string | null;
  buttonBg: string | null;
  buttonTextColor: string | null;
  fontFamily: string | null;
  fontSize: string | null;
  productbg: string | null;
  producttextcolor: string | null;
  productbuttonbg: string | null;
  productbuttontextcolor: string | null;
  headerfontSize: string | null;
  footerfontSize: string | null;
  mainfontSize: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export const useCompanyDesign = (shopId: string | number = '1') => {
  const { data, isLoading, error } = useQuery<CompanyDesign, Error>(
    ['company-design', shopId],
    async () => {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/${API_ENDPOINTS.COMPANY_DESIGN(shopId)}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch company design');
      }
      return response.json();
    },
    {
     staleTime: 0,   // always considered stale
      cacheTime: 0,   // remove cache immediately
      retry: 2,
    }
  );

  return {
    companyDesign: data,
    isLoading,
    error,
  };
};