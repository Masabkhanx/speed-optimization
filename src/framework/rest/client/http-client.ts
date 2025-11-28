import { Routes } from '@/config/routes';
import { AUTH_TOKEN_KEY } from '@/lib/constants';
import type { SearchParamOptions } from '@/types';
///import axios from 'axios';
import axios, { AxiosRequestHeaders } from 'axios';
import Cookies from 'js-cookie';
import Router from 'next/router';
const API_SHARED_KEY = process.env.NEXT_PUBLIC_API_SECRET;

// Fail fast if not set
if (!API_SHARED_KEY) {
  throw new Error("500 - API_SECRET not set in environment");
}
//const API_SHARED_KEY = "9Kf$LkzN!xC7@wQe*VmRt&yU#2hBpZa%";
const Axios = axios.create({
  baseURL: process.env.NEXT_PUBLIC_REST_API_ENDPOINT,
  timeout: 5000000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Change request data/error here
Axios.interceptors.request.use(async (config) => {
  
  const token = Cookies.get(AUTH_TOKEN_KEY);
  
  
  const timestamp = Date.now().toString();
  // Generate SHA256 hash using Node's crypto
  /*const signature = createHash("sha256")
    .update(timestamp + API_SHARED_KEY)
    .digest("hex");*/
  // Generate SHA256 hash using Web Crypto API
  const textEncoder = new TextEncoder();
  const data = textEncoder.encode(timestamp + API_SHARED_KEY);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  //@ts-ignore
  //config.headers = {
  const headers: AxiosRequestHeaders = {
    ...config.headers,
    Authorization: `Bearer ${token ? token : ''}`,
    "X-Api-Timestamp": timestamp,
    "X-Api-Signature": signature,
    //"X-Api-Secret": 'a3f9c4d12b6e8f4c9a0d2e3b7f8a1c4d6e9b2f1c4a3d5e6f7b8c9d0a1e2f3b4',
  };
  
  // Ensure config.url exists and respect requested language
  if (config.url) {
    try {
      // Separate base URL from query string
      const [baseUrl, queryString] = config.url.split('?');
      if (queryString) {
        const params = new URLSearchParams(queryString);
        // If caller provided language, keep it; otherwise default from cookie
        if (!params.has('language') || !params.get('language')) {
          const cookieLang = Cookies.get('NEXT_LOCALE');
          if (cookieLang) {
            params.set('language', cookieLang);
          }
        }
        config.url = `${baseUrl}?${params.toString()}`;
      }
    } catch (e) {
      console.warn('Error parsing URL in Axios interceptor:', e);
    }
  }
  // Also pass Content-Language header for backend localization fallbacks
  const cookieLang = Cookies.get('NEXT_LOCALE');
  if (cookieLang && !headers['Content-Language']) {
    headers['Content-Language'] = cookieLang;
  }
 config.headers = headers;
  return config;
});

// Change response data/error here
Axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      (error.response && error.response.status === 401) ||
      (error.response && error.response.status === 403) ||
      (error.response &&
        error.response.data.message === 'PICKBAZAR_ERROR.NOT_AUTHORIZED')
    ) {
      Cookies.remove(AUTH_TOKEN_KEY);
      Router.replace(Routes.home);
    }
    return Promise.reject(error);
  }
);

export class HttpClient {
    static async get<T>(url: string, params?: unknown) {
    const response = await Axios.get<T>(url, { params });
    return response.data;
  }

  static async post<T>(url: string, data: unknown, options?: any) {
    const response = await Axios.post<T>(url, data, options);
    return response.data;
  }

  static async put<T>(url: string, data: unknown) {
    const response = await Axios.put<T>(url, data);
    return response.data;
  }

  static async delete<T>(url: string) {
    const response = await Axios.delete<T>(url);
    return response.data;
  }

  static formatSearchParams(params: Partial<SearchParamOptions>) {
    return Object.entries(params)
      .filter(([, value]) => Boolean(value))
      .map(([k, v]) =>
        ['type', 'categories', 'tags', 'author', 'manufacturer','shops'].includes(k)
          ? `${k}.slug:${v}`
          : `${k}:${v}`
      )
      .join(';');
  }
}
