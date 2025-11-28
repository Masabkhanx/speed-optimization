import { useEffect } from 'react';
import axios from 'axios';
import { setFavicon } from '@/lib/setFavicon';
import { API_ENDPOINTS } from '../../framework/rest/client/api-endpoints';

export const useLoadFavicon = (locale: string) => {
    useEffect(() => {
        const loadFavicon = async () => {
            try {
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}${API_ENDPOINTS.SETTINGS}`,
                    { params: { language: locale } }
                );

                const settingsData = response.data;
                const faviconUrl = settingsData?.options?.favicon?.thumbnail;

                if (faviconUrl) {
                    setFavicon(faviconUrl);
                }
            } catch (error) {
                console.error('Failed to load favicon:', error);
            }
        };

        loadFavicon();
    }, [locale]);
};
