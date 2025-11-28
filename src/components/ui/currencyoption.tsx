import { useState, Fragment, useEffect, useCallback } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { useSettings } from '../../framework/rest/settings';
import axios from 'axios';
import { useCurrencies } from '@/framework/currency';
import { Currency } from '@/types';
import { useTranslation } from 'next-i18next';
import { SVGLoaderIcon } from '../icons/svg-loader';
import { useQueryClient } from 'react-query';
import { API_ENDPOINTS } from '../../framework/rest/client/api-endpoints';
import { useUser } from '@/framework/user';
import { useLanguages } from '@/framework/language';
// type CurrencyItem = {
//   id: string;
//   name: string;
//   symbol: string;
//   value: string;
//   icon: string;
//   iconMobile: string;
// };

// const currencyMenu = [
//   { id: 'usd', name: 'USD', symbol: '$', value: 'usd', icon: '$', iconMobile: '$' },
//   { id: 'eur', name: 'EUR', symbol: '€', value: 'eur', icon: '€', iconMobile: '€' },
//   { id: 'gbp', name: 'GBP', symbol: '£', value: 'gbp', icon: '£', iconMobile: '£' },
//   { id: 'jpy', name: 'JPY', symbol: '¥', value: 'jpy', icon: '¥', iconMobile: '¥' },
//   { id: 'inr', name: 'INR', symbol: '₹', value: 'inr', icon: '₹', iconMobile: '₹' },
//   { id: 'aud', name: 'AUD', symbol: 'A$', value: 'aud', icon: 'A$', iconMobile: 'A$' },
//   { id: 'cad', name: 'CAD', symbol: 'C$', value: 'cad', icon: 'C$', iconMobile: 'C$' },
//   { id: 'chf', name: 'CHF', symbol: 'CHF', value: 'chf', icon: 'CHF', iconMobile: 'CHF' },
//   { id: 'cny', name: 'CNY', symbol: '¥', value: 'cny', icon: '¥', iconMobile: '¥' },
//   { id: 'hkd', name: 'HKD', symbol: 'HK$', value: 'hkd', icon: 'HK$', iconMobile: 'HK$' },
//   { id: 'sgd', name: 'SGD', symbol: 'S$', value: 'sgd', icon: 'S$', iconMobile: 'S$' },
//   { id: 'nzd', name: 'NZD', symbol: 'NZ$', value: 'nzd', icon: 'NZ$', iconMobile: 'NZ$' },
//   { id: 'zar', name: 'ZAR', symbol: 'R', value: 'zar', icon: 'R', iconMobile: 'R' },
//   { id: 'brl', name: 'BRL', symbol: 'R$', value: 'brl', icon: 'R$', iconMobile: 'R$' },
//   { id: 'rub', name: 'RUB', symbol: '₽', value: 'rub', icon: '₽', iconMobile: '₽' },
//   { id: 'mxn', name: 'MXN', symbol: '$', value: 'mxn', icon: '$', iconMobile: '$' },
//   { id: 'sek', name: 'SEK', symbol: 'kr', value: 'sek', icon: 'kr', iconMobile: 'kr' },
//   { id: 'nok', name: 'NOK', symbol: 'kr', value: 'nok', icon: 'kr', iconMobile: 'kr' },
//   { id: 'dkk', name: 'DKK', symbol: 'kr', value: 'dkk', icon: 'kr', iconMobile: 'kr' },
//   { id: 'try', name: 'TRY', symbol: '₺', value: 'try', icon: '₺', iconMobile: '₺' },
//   { id: 'krw', name: 'KRW', symbol: '₩', value: 'krw', icon: '₩', iconMobile: '₩' },
//   { id: 'thb', name: 'THB', symbol: '฿', value: 'thb', icon: '฿', iconMobile: '฿' },
//   { id: 'pln', name: 'PLN', symbol: 'zł', value: 'pln', icon: 'zł', iconMobile: 'zł' },
//   { id: 'twd', name: 'TWD', symbol: 'NT$', value: 'twd', icon: 'NT$', iconMobile: 'NT$' },
//   { id: 'idr', name: 'IDR', symbol: 'Rp', value: 'idr', icon: 'Rp', iconMobile: 'Rp' },
//   { id: 'myr', name: 'MYR', symbol: 'RM', value: 'myr', icon: 'RM', iconMobile: 'RM' },
//   { id: 'php', name: 'PHP', symbol: '₱', value: 'php', icon: '₱', iconMobile: '₱' },
//   { id: 'vnd', name: 'VND', symbol: '₫', value: 'vnd', icon: '₫', iconMobile: '₫' },
//   { id: 'egp', name: 'EGP', symbol: 'E£', value: 'egp', icon: 'E£', iconMobile: 'E£' },
//   { id: 'sar', name: 'SAR', symbol: '﷼', value: 'sar', icon: '﷼', iconMobile: '﷼' },
//   { id: 'aed', name: 'AED', symbol: 'د.إ', value: 'aed', icon: 'د.إ', iconMobile: 'د.إ' }
// ];

export default function CurrencySwitcher() {
  const { locale } = useRouter();
  const { t } = useTranslation('common');
  const cookielang = Cookies.get('NEXT_LOCALE');
  const { settings, isLoading } = useSettings();
  const { currencies, isLoading: currencyLoading } = useCurrencies();
  const [selectedItem, setSelectedItem] = useState<Currency | null>(null);
  const queryClient = useQueryClient();
  const { me } = useUser();
  const { languages } = useLanguages();
  useEffect(() => {
    //if (!currencies?.length) return;

    if (!currencies?.length || !languages?.length) return;

    //get currency when user switch
    const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;

    //console.log('currency options ' + savedCurrency);

    const currencyFromAdmin = languages.find((i) => i.value === locale)?.currency ?? "USD";
    //const currencyCode = settings?.user_currency ?? settings?.currency;
    const currencyCode =  savedCurrency ?? me?.profile?.user_currency ?? currencyFromAdmin;
     
    const foundCurrency = currencies.filter(x => x.is_active == true).find(
      (currency) => currency?.code?.toLowerCase() === currencyCode?.toLowerCase()
    );

    setSelectedItem(foundCurrency || currencies[0]); // Fallback to the first currency if not found
    //localStorage.setItem("user_currency", currencyCode);
   
  }, [settings?.user_currency, settings?.currency, currencies, languages, locale, me?.profile?.user_currency]);
  

  const handleItemClick = useCallback((values: Currency) => {
    setSelectedItem(values);
    localStorage.setItem("user_currency", values.code);
    //console.log(values.code);
    axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/settings/update-currency?language=${cookielang}&currency=${values.code}`)
      .then((response) => {
        //console.log(response.data);
        //localStorage.removeItem('SETTINGS');
        //window.location.reload();
        queryClient.invalidateQueries(API_ENDPOINTS.SETTINGS);
      })
      .catch((error) => {
        console.error('Error updating currency:', error);
      });
  //}, [cookielang]);
  }, [cookielang, queryClient]);

  if (isLoading) {
    return (
      <div className="ms-2 lg:ms-0">
        <div className="h-10 w-[130px] animate-pulse rounded-full bg-gray-200" />
      </div>
    );
  }

  if (currencyLoading) {
    return (
      <div className="relative z-10 h-[39px] flex items-center justify-center text-sm text-gray-500">
         <SVGLoaderIcon className="text-2xl" />
      </div>
    );
  }

  return (
    <Listbox value={selectedItem} onChange={handleItemClick}>
      {({ open }) => (
        <div className="relative z-10 ms-2 lg:ms-0">
          <Listbox.Button className="mtrx-header-btn relative flex h-full w-full cursor-pointer items-center rounded-full border border-border-200 bg-light p-1 text-[13px] font-semibold focus:outline-0 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 xl:border-solid xl:text-sm xl:text-heading">
            <span className="relative block h-7 lg:h-7 w-5 lg:w-7 overflow-hidden rounded-full currency-link pt-1 ">
              <span className="relative top-0 block">{selectedItem?.sign}</span>
            </span>
            <span className="items-center hidden truncate 2xl:flex ml-2">
              {selectedItem?.name}
            </span>
          </Listbox.Button>
          <Transition
            show={open}
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute mt-3.5 max-h-60 w-[130px] -translate-y-0.5 overflow-auto rounded-md bg-white py-1 text-sm shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-0 ltr:right-0 rtl:left-0 lg:mt-6">
              {currencies.filter(x => x.is_active == true).map((option, index) => (
                <Listbox.Option
                  key={index}
                  value={option}
                  className={({ active }) =>
                    `${active ? 'bg-gray-100 text-amber-900' : 'text-gray-900'} cursor-pointer select-none py-2 px-3`
                  }
                >
                  {({ selected }) => (
                    <span className="flex items-center">
                      <span className="text-xl">{option.sign}</span>
                      <span className={`${selected ? 'font-medium' : 'font-normal'} block truncate ml-1.5`}>
                        {option.name}
                      </span>
                    </span>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      )}
    </Listbox>
  );
}