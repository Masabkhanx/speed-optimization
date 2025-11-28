import { useState, useEffect } from 'react';
import { Image } from '@/components/ui/image';
import cn from 'classnames';
import Link from '@/components/ui/link';
import { useSettings, useGlobalSettings,  useShopDetails } from '@/framework/settings';
import { SVGLoaderIcon } from '../icons/svg-loader';
import axios from 'axios';
import { useRouter } from 'next/router';

import { toast } from 'react-toastify';

const Logo: React.FC<React.AnchorHTMLAttributes<{}>> = ({ className, ...props }) => {
  const { settings: { siteTitle } }: any = useSettings();
  const { globalSettings: { logo } }: any = useGlobalSettings();

  //const [shopDetails, setShopDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const shopId = (router.query.shop as string) || '1';
  const { shopDetails } = useShopDetails(shopId);
  /*
  // Fetch shop details
  useEffect(() => {
    const fetchShopDetails = async () => {
      try {
        const shopParam = (router.query.shop as string) || '1';
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${shopParam}`
        );
        if (data) setShopDetails(data);
      } catch (err: any) {
        console.error('Error fetching shop details:', err);
        toast.error('Error fetching shop details');
      }
    };

    fetchShopDetails();
  }, []);
*/
  const logoSrc = shopDetails?.logo?.original;

  if (!logoSrc) return null;

  return (
    <Link href="/" className={cn('inline-flex', className)} {...props}>
      <span className="relative h-[2.5rem] lg:h-[3.5rem] w-32 md:w-[8.625rem] overflow-hidden t_sn_logo">
        {/* Loader */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <SVGLoaderIcon className="text-2xl animate-spin" />
          </div>
        )}

        {/* Image */}
        <Image
          src={logoSrc}
          alt={siteTitle}
          fill
          sizes="(max-width: 768px) 100vw"
          loading="eager"
          className={cn(
            'object-contain transition-opacity duration-500 ease-in-out',
            {
              'opacity-0': isLoading,  // hide until loaded
              'opacity-100': !isLoading // fade in
            }
          )}
          onLoad={() => setIsLoading(false)}
        />
      </span>
    </Link>
  );
};

export default Logo;


