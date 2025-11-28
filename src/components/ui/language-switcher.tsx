import { useState, useEffect, Fragment } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { useLanguages } from '@/framework/language';
import { Language } from '@/types';
import { SVGLoaderIcon } from '../icons/svg-loader';
import Image from 'next/image';
export default function LanguageSwitcher() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { asPath, locale, locales } = router;
  const { languages, isLoading } = useLanguages(); // ✅ FIXED

  const [selectedItem, setSelectedItem] = useState<Language | null>(null);
  const [filteredLanguages, setFilteredLanguages] = useState<Language[]>([]);

  useEffect(() => {
    if (!languages?.length || !locales?.length) return;

    // Parse flag string to object
    const parsed = languages.filter(x=>x.is_active_frontend == true).map((lang) => ({
      ...lang,
      flag: typeof lang.flag === 'string' ? JSON.parse(lang.flag) : lang.flag,
    }));

    const filtered = parsed.filter((lang) => locales.includes(lang.value));
    setFilteredLanguages(filtered);

    const current = filtered.find((lang) => lang.value === locale) ?? filtered[0];
    setSelectedItem(current);
  }, [languages, locale, locales]);
  

  function handleItemClick(lang: Language) {
    Cookies.set('NEXT_LOCALE', lang.value, { expires: 365 });
    localStorage.removeItem('SETTINGS');
    setSelectedItem(lang);
    router.push(asPath, undefined, { locale: lang.value });
  }

  if (isLoading) {
    return (
      <div className="relative z-10 h-[39px] flex items-center justify-center text-sm text-gray-500">
        <SVGLoaderIcon className="text-2xl" />
      </div>
    );
  }

  if (!selectedItem || filteredLanguages.length === 0) return null;

  return (
    <Listbox value={selectedItem} onChange={handleItemClick}>
      {({ open }) => (
        <div className="lg:ms-0 relative z-10" style={{ height: '39px' }}>
          <Listbox.Button className="mtrx-header-btn relative flex h-full w-full cursor-pointer items-center rounded-full border border-border-200 bg-light p-1 text-[13px] font-semibold">
            <span className="relative block w-7 overflow-hidden">
              <span className="relative top-0 block">
                {selectedItem.flag?.thumbnail && (
                //<img src={selectedItem.flag?.thumbnail} width="24" alt={selectedItem.name} style={{ display: 'inline-flex', margin: '0px' }} />
                     <Image
                    src={selectedItem.flag?.thumbnail}
                    width={24}
                    height={24}
                    alt={selectedItem.name}
                    priority
                    style={{ display: 'inline-flex', margin: '0px' }}
                  />
                )}
              </span>
            </span>
            <span className="items-center hidden truncate 2xl:flex" style={{ margin: '0px 5px' }}>
              {t(selectedItem.name)}
            </span>
          </Listbox.Button>

          <Transition
            show={open}
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options
              static
              style={{ width: '200px' }}
              className="absolute mt-3.5 max-h-60 w-[130px] overflow-auto rounded-md bg-white py-1 text-sm shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-0 ltr:right-0 rtl:left-0 lg:mt-6"
            >
              {filteredLanguages.map((lang, index) => (
                <Listbox.Option
                  key={index}
                  value={lang}
                  className={({ active }) =>
                    `${active ? 'bg-gray-100 text-amber-900' : 'text-gray-900'}
                     relative cursor-pointer select-none py-2 px-3`
                  }
                >
                  {({ selected }) => (
                    <span className="flex items-center">
                      <span className="text-xl">
                        {lang.flag?.thumbnail && (
                          <Image
                            src={lang.flag?.thumbnail}
                            width={24}
                            height={24}
                            alt={lang.name}
                            priority
                            style={{ display: 'inline-flex', margin: '0px' }}
                          />
                        )}
                      </span>
                      <span
                        className={`${selected ? 'font-medium' : 'font-normal'
                          } block truncate ltr:ml-1.5 rtl:mr-1.5`}
                      >
                        {t(lang.name)}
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
