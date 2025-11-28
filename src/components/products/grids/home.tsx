import { useEffect, useState } from 'react';
import { useProducts } from '@/framework/product';
import { PRODUCTS_PER_PAGE } from '@/framework/client/variables';
import { Grid } from '@/components/products/grid';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Cookies from 'js-cookie';
//import 'slick-carousel/slick/slick.css';
//import 'slick-carousel/slick/slick-theme.css';
import Link from 'next/link';
import Image from 'next/image';
const TABS = [
  { id: 1, name: 'all', label: 'All destinations' },
  { id: 2, name: 'country', label: 'All countries' },
  { id: 3, name: 'region', label: 'All regions' },
];
export default function ProductGridHome({ className, variables, column, gridClassName }: any) {
  const { query, locale } = useRouter();
  const { t } = useTranslation('common');
  //const language = Cookies.get('NEXT_LOCALE');
  const language = locale;
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [hasCountry, setHasCountry] = useState(0);
  const [hasRegion, setHasRegion] = useState(0);
  const [activeTabLabel, setActiveTabLabel] = useState('');
  const [activetabName, setActivetabName] = useState(t(`show-[COUNT]-country`));

  const [shop_id, setShopID] = useState(1);

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const { products, loadMore, isLoadingMore, isLoading, hasMore, error, loadMoreTxt } =
    useProducts({
      ...variables,
      ...(query.category && { categories: query.category }),
      ...(searchText && { name: searchText }),
      ...(hasCountry && { hasCountry: 1 }),
      ...(hasRegion && { hasRegion: 1 }),
      ...([1, 2, 3].includes(activeTab) ? {} : { someFilter: activeTab }),
    });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (searchText.length < 1) return;

    const timer = setTimeout(() => {
      const mockData = [
        { type: 'local', label: 'India', flag: '🇮🇳' },
        { type: 'regional', label: 'Asia', flag: '🌏' },
        { type: 'global', label: 'Global Plan', flag: '🌍' },
        { type: 'local', label: 'USA', flag: '🇺🇸' },
      ];
      setSuggestions(mockData);
      setShowDropdown(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText]);

  const searchIcon = `<svg width="28" height="27" viewBox="0 0 28 27" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.5938 0.480021C10.3894 0.480021 8.38047 0.996687 6.56713 2.03002C4.7538 3.06335 3.29602 4.47558 2.1938 6.26669C1.09158 8.0578 0.540466 10.0039 0.540466 12.105C0.540466 14.2061 1.09158 16.1522 2.1938 17.9434C3.29602 19.7345 4.7538 21.1467 6.56713 22.18C8.38047 23.2134 10.3894 23.73 12.5938 23.73C13.9449 23.73 15.2605 23.5061 16.5405 23.0584C17.8205 22.6106 18.9938 22.0078 20.0605 21.25L25.0738 26.0034C25.2871 26.2789 25.5894 26.4167 25.9805 26.4167C26.3716 26.4167 26.6916 26.2961 26.9405 26.055C27.1894 25.8139 27.3138 25.5039 27.3138 25.125C27.3138 24.7461 27.1716 24.4534 26.8871 24.2467L21.9805 19.39C22.7627 18.3567 23.3849 17.22 23.8471 15.98C24.3094 14.74 24.5405 13.4656 24.5405 12.1567C24.5405 10.0211 24.0071 8.0578 22.9405 6.26669C21.8738 4.47558 20.416 3.06335 18.5671 2.03002C16.7182 0.996687 14.7271 0.480021 12.5938 0.480021ZM12.5938 3.06335C14.3005 3.06335 15.8649 3.47669 17.2871 4.30335C18.7094 5.13002 19.8294 6.23224 20.6471 7.61002C21.4649 8.9878 21.8738 10.4861 21.8738 12.105C21.8738 13.7239 21.4649 15.2395 20.6471 16.6517C19.8294 18.0639 18.7094 19.1661 17.2871 19.9584C15.8649 20.7506 14.3005 21.1467 12.5938 21.1467C10.8871 21.1467 9.32269 20.7506 7.90047 19.9584C6.47824 19.1661 5.34047 18.0639 4.48713 16.6517C3.6338 15.2395 3.20713 13.7239 3.20713 12.105C3.20713 10.4861 3.6338 8.9878 4.48713 7.61002C5.34047 6.23224 6.47824 5.13002 7.90047 4.30335C9.32269 3.47669 10.8871 3.06335 12.5938 3.06335Z" fill="white"></path></svg>`;

  return (
    <div className="mtrx-home-top-search-area">
  {/* {mounted && ( */}
    <div className="_p-6">
      {/* Search Box */}
      <div className="home_search_box_sctn">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="mtrx-search-box-container">
            <div className="home_search_innr_wrap relative">
              <span
                className="mtrx-home-search-btn"
                dangerouslySetInnerHTML={{ __html: searchIcon }}
              />

              {/* Input Box */}
              <input
               id="home-text-search"
               name="home-text-search"
                type="text"
                placeholder={t("text-search")}
                value={searchText}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchText(val);
                  setShowDropdown(!!val);
                }}
                className="w-full p-3 border border-gray-300 rounded-md mtrx-home-search-box"
              />

              {/* Dropdown Suggestions */}
              {showDropdown && searchText.length > 0 && (
                <div
                  className="absolute z-50 w-full bg-white shadow-lg rounded-lg mt-1 max-h-60 overflow-y-auto transition-all duration-200"
                  style={{ minHeight: "80px" }} // prevents jump when it appears
                >
                  <div className="p-2">
                    {products.map((item, idx) => {
                      const lang = language || "en";
                      const productUrl = `/${lang}/products/${item.slug}`;

                      return (
                        <Link
                          key={idx}
                          href={productUrl}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded flex items-center gap-2 mb-1"
                        >
                             <div className="flex items-center gap-2">
  <div className="relative flex-shrink-0 w-16 h-16">
    <Image
      src={item?.image?.thumbnail}
      alt={item.name}
      width={64}
      height={64}
      className="rounded object-cover"
      loading="lazy"
    />
  </div>
  <span className="truncate">{item.name}</span>
</div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="home_tab_full_sctn">
        <div className="container mx-auto px-4 max-w-7xl">
          <div
            className={`flex flex-wrap space-x-2 sm:space-x-4 mb-4 mt-4 mtrx-home-product-grid tab-mtrx-${language}`}
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setActivetabName(tab.name === "region" ? "region" : "country");
                  setHasCountry(tab.id === 2 ? 1 : 0);
                  setHasRegion(tab.id === 3 ? 1 : 0);
                  setActiveTabLabel(tab.label);
                }}
                className={`px-4 py-2 rounded-full font-medium transition-all duration-150 ${
                  activeTab === tab.id
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {t(tab.name)}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="home_grid_sctn">
            <h3 className="home_all_destination_heading">{activeTabLabel}</h3>
            <div className="home_grid_wrap">
              <Grid
                products={products}
                loadMore={loadMore}
                isLoading={isLoading}
                isLoadingMore={isLoadingMore}
                hasMore={hasMore}
                error={error}
                limit={PRODUCTS_PER_PAGE}
                className={className}
                gridClassName={gridClassName}
                column={column}
                loadMoreTxt={loadMoreTxt}
                tabname={activetabName}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  {/* )} */}
</div>

  );
}
