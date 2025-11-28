import { useRef, useEffect } from 'react';
import { useAttributes } from './attributes.context';
import usePrice from '@/lib/use-price';
import { useSettings } from '@/framework/settings';
import Image from 'next/image';
import sim from '../../../assets/sim.png'
import dataImg from '../../../../public/img/data.svg'
import timeImg from '../../../../public/img/time.svg'
//import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import SwiperCore from 'swiper';
import { useTranslation } from 'next-i18next';
import dynamic from 'next/dynamic';

const Swiper = dynamic(() => import('swiper/react').then((mod) => mod.Swiper), {
  ssr: false,
});
const SwiperSlide = dynamic(
  () => import('swiper/react').then((mod) => mod.SwiperSlide),
  { ssr: false },
);

interface Props {
  variations: any;
  variation_options?: any;
  openModal?: any;
  popup?: any;
  setIfFocused?: any;
  setFocusPrice?: any;
}



const chunk = <T,>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

const NewVariationPopup: React.FC<Props> = ({ setFocusPrice, setIfFocused, popup, variations, variation_options, openModal }) => {
  const { attributes, setAttributes } = useAttributes();
  const { settings, isLoading } = useSettings();
  const currency = settings?.user_currency ?? settings?.currency;

  const { t } = useTranslation('common');
  const swiperRef = useRef<SwiperCore | null>(null);

  if (!popup) return null;

  let block: any[] = [];
  let attributeKey = '';
  let loop=0;

  let c = 0;
  {
    Object.keys(variations).map((variationName: any, index) => (
      variations[variationName].map((attribute: any, index1: any) => {
        block.push(attribute);
        attributeKey = variationName;
      })
    ))
  }

  const chunked = chunk(block, 6);

  useEffect(() => {
    // 🔧 When modal opens, update swiper layout
    if (popup && swiperRef.current) {
      setTimeout(() => {
        setTimeout(() => swiperRef.current?.update(), 50);
      }, 50); // slight delay helps after transition
    }
  }, [popup]);

  return (
    <>

      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={30}
        slidesPerView={1}
        pagination={{ clickable: true }}
      >
        {chunked.map((group, index) => (
          <SwiperSlide key={index}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {group.map((attribute: any, index1: any) => {
                const isActive = attributes[attributeKey] === attribute.value;
                // if(attributes[attributeKey] === attribute.value)
                // {
                //   setIfFocused(attribute);
                // }
                c=c+1;
                const variation_option = variation_options[loop];
                loop=loop+1;
                const { price, basePrice } = usePrice({
                  amount: variation_option.sale_price ? parseFloat(variation_option.sale_price) : parseFloat(variation_option.price)!,
                  baseAmount: parseFloat(variation_option.price),
                });
                return (
                  <label key={attribute.id} className="cursor-pointer">
                    <input type="radio" name={attributeKey} value="plan1" className="peer hidden" checked={isActive} onClick={() => {
                      setIfFocused(variation_option);
                      setFocusPrice(price);
                      setAttributes((prev: any) => ({
                        ...prev,
                        [attributeKey]: attribute.value,
                      }))
                    }

                    } />
                    <div className="prodct_card border rounded-xl p-4 peer-checked:border-blue-500 peer-checked:ring-2 peer-checked:ring-blue-200 transition">
                      {variation_option?.is_popular==1? <div className="text-sm text-blue-500 font-semibold mb-1 mtrx-label most_popular_tag">{t('most-popular')}</div> :null}
                      
                      <Image
                        className="flex flex-wrap simboxFx"
                        src={(variation_option && variation_option.image?.thumbnail) || (variation_option && variation_option.image?.original) || sim}
                        alt={variation_option?.name || 'eSIM plan'}
                        width={30}
                        height={30}
                      />
                      <div className={` mtrx-check w-6 h-6 border-2 rounded ${isActive ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                        {isActive && (
                          <span className="mtrx-checked text-white text-sm font-bold flex justify-center items-center h-full">✓</span>
                        )}
                      </div>
                      <div className="text-xl font-medium prdct_crd_validity">{variation_option.data} - {variation_option.validity}</div>
                      <div className="text-2xl font-bold prdct_crd_price">{price} <span className="text-sm text-gray-500"></span></div>
                      <div className='mtrx-variation-details'>
                        <span><span className='mtrx-info-label'><Image src={dataImg} alt='sim' /> {t('product-popup-data')}</span> <span className='mtrx-info'>{variation_option.data}</span></span>
                        <span><span className='mtrx-info-label'><Image src={timeImg} alt='sim' /> {t('product-popup-validity')}</span> <span className='mtrx-info'>{variation_option.validity}</span></span>

                      </div>
                      {/* <button onClick={() => {
                        setIfFocused(variation_option);
                        setFocusPrice(price);
                        setAttributes((prev: any) => ({
                          ...prev,
                          [attributeKey]: attribute.value,
                        }))
                        openModal()
                      }} type="button" className="mt-4 w-full border border-gray-300 rounded-lg py-2 hover:bg-gray-100 prd_detail_btn">
                        View Details
                      </button> */}
                    </div>
                  </label>
                )
              })}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>


    </>
  );
};

export default NewVariationPopup;
