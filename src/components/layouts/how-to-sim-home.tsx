import { useType } from '@/framework/type';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter } from 'next/router';
const ErrorMessage = dynamic(() => import('@/components/ui/error-message'));
const BannerWithSearch = dynamic(
  () => import('@/components/banners/banner-with-search') 
);
const NewdesignBanner = dynamic(
  () => import('@/components/banners/new_designbanner')
);
const BannerShort = dynamic(() => import('@/components/banners/banner-short'));
const BannerWithoutSlider = dynamic(
  () => import('@/components/banners/banner-without-slider')
);
const BannerWithPagination = dynamic(
  () => import('@/components/banners/banner-with-pagination')
);

const MAP_BANNER_TO_GROUP: Record<string, any> = {
  classic: BannerWithSearch,
  modern: BannerShort,
  minimal: BannerWithoutSlider,
  standard: BannerWithSearch,
  new_design: NewdesignBanner,
  compact: BannerWithPagination,
  default: BannerWithSearch,
};

type BannerApp = {
};

type RawBanner = {
  id: number;
  title: string;
  image: Attachment | string; // API may return stringified JSON or an object
  bannerbg?: string;
  bannersectionbg?: string;
  bannernumberbg?: string;
  // other fields...
};

type Attachment = {
  thumbnail: string;
  original: string;
  id: number;
  file_name: string;
};

interface HowToSimHomeProps {
  layout: any;
  howTo: any;
}

const HowToSimHome: React.FC<HowToSimHomeProps>=({layout,howTo})=>
{   
    const [errorMsg,setSerrorMsg]=useState(null);
  
    const { t } = useTranslation('common');
    const [banners, setBanners] = useState<CleanBanner[]>();
    const router = useRouter();

    type CleanBanner = Omit<RawBanner, 'image'> & { image: Attachment };

    useEffect(() => {
        axios
            .get(
                `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/banners?language=${router.locale || router.defaultLocale}&type_id=1`,
            )
            .then((response) => {
              const d: RawBanner[] = response.data?.data;
              let cleanedData: CleanBanner[] = d.map((i: RawBanner) => ({
                ...i,
                image: typeof i.image === 'string' ? JSON.parse(i.image) : i.image
              }));
              setBanners(cleanedData)
            
            })
            .catch((error) => {
                setSerrorMsg(error);
                console.error('Error fetching data:', error);
            });
        
    }, [router.locale]);
    

    if (errorMsg) return <ErrorMessage message={errorMsg} />;
    const Component = MAP_BANNER_TO_GROUP[layout];
    const backgroundUrl = '/img/Frame-33844.png';
    

    return (
       <div
  className="mtrx-how-to-section relative overflow-hidden"
  style={
    banners?.[0]?.bannersectionbg
      ? { backgroundColor: banners[0].bannersectionbg as string }
      : undefined
  }
>
  {/* Background Layer */}
  {howTo?.how_to_bakground?.original && (
    <div className="absolute inset-0 -z-10">
      <Image
        src={howTo.how_to_bakground.original}
        alt="How To Section Background"
        fill
        className="object-cover"
        priority={true}
      />
    </div>
  )}

  {/* Foreground Content */}
  <div className="relative z-10 mtrx-how-to-section-full-box">
    <div className="mtrx-how-to-section-cards-wrap-box py-20 container mx-auto px-4">
      <Component banners={banners} layout={layout} />
    </div>
  </div>
</div>

    )
}

export default HowToSimHome
