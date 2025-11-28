import type { Currency } from '@/types';
import { useQuery } from 'react-query';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';

export function useCurrencies() {
    const {
        data,
        isLoading,
        error,
        isFetching,
    } = useQuery<Currency[], Error>(
        [API_ENDPOINTS.CURRENCIES],
        () => client.currencies.all()
    );

    return {
        currencies: data ?? [],
        isLoading,
        error,
        isFetching,
    };
}
