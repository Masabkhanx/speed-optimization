import cn from 'classnames';
import { Image } from '@/components/ui/image';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
import { Banner } from '@/types';
interface BannerProps {
  banners: Banner[] | undefined;
  layout?: string;
}
const NewdesignBanner: React.FC<BannerProps> = ({ banners, layout }) => {
  
  const { t } = useTranslation('common');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const steps = banners
  // const steps = [
  //   {
  //     id: 1,
  //     title: t('download-app'),
  //     image: '/img/How-Airalo-Works-LTR-1.svg',
  //     alt: 'Download app'
  //   },
  //   {
  //     id: 2,
  //     title: t('choose-package'),
  //     image: '/img/How-Airalo-Works-LTR-2.svg',
  //     alt: 'Choose package'
  //   },
  //   {
  //     id: 3,
  //     title: t('install-esim'),
  //     image: '/img/How-Airalo-Works-LTR-3.svg',
  //     alt: 'Install eSIM'
  //   },
  //   {
  //     id: 4,
  //     title: t('activate-esim'),
  //     image: '/img/How-Airalo-Works-LTR-4.svg',
  //     alt: 'Activate eSIM'
  //   }
  // ];


  if (!isMounted) return null;
  const sectionStyle = banners?.[0]?.bannersectionbg
    ? { backgroundColor: banners[0].bannersectionbg as string }
    : undefined;

  return (
    <section className="_py-12 _md:py-16 _lg:py-20 _bg-gray-50 maincolorchangeback " style={sectionStyle}>
      <div className="_w-full _px-4 _mx-auto _max-w-7xl steps_cards_full_wrap">
        {/* Header Section */}
        {/* <div className="w-full  mb-16 mt-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            {t('how-esim-works')}
          </h2>
        
        </div> */}

        {/* Steps Grid - Full Width */}
        {/* <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"> */}
        <div className="steps_cards_collection_row">
          {steps?.map((step, index) => {
            
            return (
              <div
                key={index + 1}
                className="_w-full _flex _flex-col _items-center cards_img_holder"
                style={
    step?.bannerbg
      ? { backgroundColor: step?.bannerbg as string }
      : undefined
  }
              >
                {/* Image Container */}
                {/* <div className="_w-[520px] _h-[420px] _mb-6 _relative"> */}
                <div className="top_sctn">
                  <div className="step_count_box"  style={
    step?.bannernumberbg
      ? { backgroundColor: step?.bannernumberbg as string }
      : undefined
  }>{index+1}</div>
                  <div className="step_heading"> {step.title}</div>
                </div>
                {/* <div className="step_para">There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form</div> */}
                <div className="btm_sctn">
                <Image
                  src={step.image.original
                  }
                  alt={step.title}
                  fill
                  className="object-contain"
                />
                </div>
                
                {/* </div> */}

                {/* Text with Number */}
                {/* <div className="w-full flex justify-center items-center">
                <span className="text-primary font-bold text-xl mr-2">{index+1}.</span>
                <h3 className="text-xl font-semibold text-gray-800">
                  {step.title}
                </h3>
              </div> */}
              </div>
            )
          }
          )}
        </div>
      </div>
    </section>
  );
};

export default NewdesignBanner;
