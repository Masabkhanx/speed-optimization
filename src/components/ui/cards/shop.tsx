import { Image } from '@/components/ui/image';
import { MapPin } from '@/components/icons/map-pin';
import { useTranslation } from 'next-i18next';
import { formatAddress } from '@/lib/format-address';
import { Routes } from '@/config/routes';
import Link from '@/components/ui/link';
import isEmpty from 'lodash/isEmpty';
import { productPlaceholder } from '@/lib/placeholders';
import { useRouter } from 'next/router';
// No cookies or context needed; shop selection is driven by URL query only

type ShopCardProps = {
  shop: any;
};

const ShopCard: React.FC<ShopCardProps> = ({ shop }) => {
  const { t } = useTranslation();
  const isNew = false;
  const { query, push, pathname } = useRouter();
   const handleShopSelect = (slug: string, shopId: string|number) => {
     if (shopId === 1) {
       // Go to base route without shop param
       push({ pathname: '/', query: {} });
       return;
     }
     // Go to base route with selected shop slug
     push({ pathname: '/', query: { shop: slug } });
   };

  return (
    <span onClick={() => handleShopSelect(shop.slug,shop.id)}>
      <div className="t_allshops_box h-full relative flex cursor-pointer items-center rounded border border-gray-200 p-5 bg-white hover:shadow-lg transition-shadow duration-300">
        {isNew && (
          <span className="absolute top-2 rounded bg-blue-500 px-2 py-1 text-xs text-light ltr:right-2 rtl:left-2">
            {t('common:text-new')}
          </span>
        )}
        <div className=" relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-300">
          <Image
            alt={t('common:text-logo')}
            src={shop?.logo?.thumbnail ?? productPlaceholder}
            fill
            sizes="(max-width: 768px) 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col ltr:ml-4 rtl:mr-4">
          <span className="mb-2 text-lg font-semibold text-heading">
            {shop?.name}
          </span>
          <span className="flex text-xs text-body t_line_clamp_row">
            <MapPin className="h-5 w-5 shrink-0 text-gray-500 ltr:mr-1 rtl:ml-1" />
              <span className="t_line_clamp" title={(shop as any)?.settings?.contactDetails?.location
                    ?.formattedAddress as string||
                  t('common:text-no-address')}>
                {(shop as any)?.settings?.contactDetails?.location
                    ?.formattedAddress as string||
                  t('common:text-no-address')}
              </span>
          </span>
        </div>
      </div>
    </span>
  );
};

export default ShopCard;
