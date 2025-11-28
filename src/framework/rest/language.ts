import type { Language } from '@/types';
import { useQuery } from 'react-query';
import client from './client';
import { API_ENDPOINTS } from './client/api-endpoints';

export function useLanguages() {
    const {
        data,
        isLoading,
        error,
        isFetching,
    } = useQuery<Language[], Error>(
        [API_ENDPOINTS.LANGUAGES],
        () => client.languages.all()
    );

    return {
        languages: data ?? [],
        isLoading,
        error,
        isFetching,
    };
}
