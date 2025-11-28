import { useRef, useEffect, useState } from 'react';
import usePrice from '@/lib/use-price';
import { useSettings } from '@/framework/settings';
import Image from 'next/image';
import dataImg from '../../../../public/img/data.svg';
import timeImg from '../../../../public/img/time.svg';
//import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import SwiperCore from 'swiper';
import { useTranslation } from 'next-i18next';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import dynamic from 'next/dynamic';
import { Product } from '@/types';
const Swiper = dynamic(() => import('swiper/react').then((mod) => mod.Swiper), {
  ssr: false,
});
const SwiperSlide = dynamic(
  () => import('swiper/react').then((mod) => mod.SwiperSlide),
  { ssr: false },
);
const AddToCart = dynamic(
  () =>
    import('@/components/products/add-to-cart/add-to-cart').then(
      (module) => module.AddToCart,
    ),
  { ssr: false },
);
interface Props {
  item: Product;
  variation_options: any[];
  openModal?: any;
  popup?: boolean;
  setIfFocused?: any;
  setFocusPrice?: any;
  subscriberId?: any;
  order_id?: any;
}

const chunk = <T,>(arr: T[] = [], size: number): T[][] =>
  Array.from({ length: Math.ceil((arr?.length || 0) / size) }, (_, i) =>
    (arr || []).slice(i * size, i * size + size)
  );

const OrderNewVariation: React.FC<Props> = ({ item,setFocusPrice, setIfFocused, popup, variation_options, subscriberId, order_id }) => {
  const { settings } = useSettings();
  const currency = settings?.user_currency ?? settings?.currency;
  const { t } = useTranslation('common');
  const swiperRef = useRef<SwiperCore | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | number | null>(null);
  const prevRef = useRef<HTMLButtonElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  if (!popup) return null;
  
  const safeOptions = Array.isArray(variation_options) ? variation_options : [];
  const chunked = chunk(safeOptions, 6);

  useEffect(() => {
    if (popup && swiperRef.current) {
      swiperRef.current.update();
      swiperRef.current.slideTo(0, 0); // ensure first slide is visible
    }
  }, [popup, variation_options?.length]);
  const simIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="34" viewBox="0 0 856 710" fill="none">
<path d="M682.005 1.77349C676.805 4.17349 671.338 10.0401 668.805 16.1735C664.271 26.8401 666.671 35.1068 678.005 48.0402C714.005 88.9735 731.738 114.307 752.671 155.24C786.938 222.307 803.338 295.507 800.938 370.573C798.538 443.107 779.871 508.307 743.338 571.907C725.605 602.973 708.138 626.707 684.138 652.44C677.471 659.64 670.805 667.773 669.338 670.707C662.805 683.507 669.205 700.173 683.338 706.707C698.538 713.773 708.671 707.907 736.538 676.04C765.205 643.24 787.205 609.773 808.005 567.24C832.005 518.307 845.605 472.173 852.805 415.24C855.871 392.04 856.271 324.307 853.605 302.573C843.738 221.64 818.138 151.507 773.605 82.5735C753.871 52.1735 716.671 7.64015 706.671 2.57348C700.538 -0.493184 688.138 -0.893172 682.005 1.77349Z" fill="#1f2937"/>
<path d="M608.671 84.8401C607.205 85.1068 604.671 85.6402 603.071 86.0402C598.538 86.9735 590.538 94.5735 587.871 100.573C582.405 112.573 584.671 118.707 602.805 139.507C645.871 189.373 673.338 250.84 682.005 316.573C684.405 335.373 684.805 374.173 682.671 391.373C675.205 451.773 652.405 505.64 612.805 556.573C607.071 563.907 599.471 572.84 595.871 576.573C585.338 587.507 582.805 597.64 587.871 608.573C592.405 618.44 602.671 625.24 612.938 625.24C624.671 625.107 632.671 618.574 655.871 589.907C727.205 501.507 754.405 390.84 732.005 279.64C719.338 216.84 682.405 145.64 638.405 99.1068C631.871 92.3068 626.271 87.6401 623.605 86.8401C617.738 84.9735 611.871 84.1735 608.671 84.8401Z" fill="#1f2937"/>
<path d="M68.6713 131.907C41.338 139.107 21.8713 154.84 10.0046 179.24C-0.528718 200.574 0.0046151 190.973 0.0046151 378.173C0.0046151 564.707 -0.528718 554.307 9.87128 575.24C21.738 599.107 42.938 617.107 68.6713 624.707C76.0046 626.84 86.6713 627.107 202.671 627.64C336.671 628.174 346.271 627.774 363.071 621.907C380.671 615.774 385.071 612.307 432.805 564.573C481.605 516.04 488.671 507.374 494.938 489.507L498.005 480.574V201.907L495.071 192.574C486.671 166.04 463.605 142.84 436.005 132.974L427.338 129.907L252.671 129.64C85.8713 129.374 77.6046 129.507 68.6713 131.907ZM416.538 192.04C419.871 192.974 424.271 196.04 428.671 200.44C434.405 206.174 436.005 208.707 437.205 214.707C438.405 220.04 438.671 254.574 438.405 344.574L438.005 467.24L434.805 473.907C430.005 483.64 357.071 555.774 346.671 560.974L339.338 564.573L215.471 564.974C78.2713 565.374 82.938 565.64 72.6713 556.84C69.738 554.307 65.8713 549.373 64.0046 545.773L60.6713 539.24L60.2713 378.974C60.0046 220.04 60.0046 218.707 62.6713 211.507C65.6046 203.64 72.9379 195.774 80.5379 192.44C84.0046 190.974 112.805 190.707 248.005 190.574C361.338 190.574 412.938 190.974 416.538 192.04Z" fill="#1f2937"/>
<path d="M129.605 246.174C127.071 247.374 124.138 250.44 122.538 253.374C120.138 258.04 120.005 261.507 120.005 300.174C120.005 359.507 116.805 355.907 169.338 355.907C208.138 355.907 210.671 355.507 216.538 347.507C219.205 343.907 219.338 341.774 219.738 306.174C220.138 259.374 219.871 255.774 214.005 249.374L209.605 244.574L171.738 244.174C138.805 243.907 133.471 244.174 129.605 246.174Z" fill="#1f2937"/>
<path d="M260.405 246.573C252.671 251.24 252.671 250.973 252.005 305.24C251.338 354.307 251.338 355.373 248.138 362.307C244.138 371.107 231.871 382.707 223.071 386.04C217.605 388.04 210.671 388.573 174.005 389.107C126.405 390.04 125.738 390.173 121.871 399.24C119.471 405.107 119.205 484.173 121.471 492.573C123.871 500.973 129.738 508.307 137.605 512.573L144.671 516.573L207.605 516.973C276.538 517.373 275.871 517.507 280.938 509.64C282.938 506.573 283.471 501.773 284.005 477.907C284.805 446.84 285.471 443.907 294.938 435.107C303.871 426.707 306.271 426.04 333.605 425.24C356.138 424.573 358.805 424.307 362.271 421.773C369.338 416.44 369.338 417.373 369.338 347.773C369.338 292.173 369.071 282.04 367.205 275.907C363.071 261.907 353.605 252.04 339.205 246.573C332.538 244.173 328.805 243.907 298.271 243.907C267.338 243.907 264.271 244.173 260.405 246.573Z" fill="#1f2937"/>
<path d="M320.538 456.973C315.338 461.107 314.671 464.307 314.671 486.44V507.907L318.538 512.173L322.405 516.573L339.605 516.973C355.738 517.373 356.938 517.24 361.338 514.307C368.538 509.373 369.338 506.707 369.338 485.507C369.338 456.04 368.005 454.573 341.338 454.573C326.271 454.573 322.805 454.973 320.538 456.973Z" fill="#1f2937"/>
</svg>`
const [isBeginning, setIsBeginning] = useState(true);
const [isEnd, setIsEnd] = useState(false);

  return (
  <>
    <Swiper
  modules={[Navigation, Pagination]}
  spaceBetween={30}
  slidesPerView={1}
  pagination={{ clickable: true }}
  navigation={{
    prevEl: prevRef.current,
    nextEl: nextRef.current,
  }}
  onBeforeInit={(swiper) => {
    if (swiper.params.navigation && typeof swiper.params.navigation === 'object') {
      swiper.params.navigation.prevEl = prevRef.current;
      swiper.params.navigation.nextEl = nextRef.current;
    }
  }}
  onSwiper={(swiper) => {
    swiperRef.current = swiper;
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  }}
  onSlideChange={(swiper) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  }}
>
      {chunked.map((group, index) => (
        <SwiperSlide key={index}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4 mb-6">
            {group.map((option: any) => {
              const isActive = selectedOptionId === option.id;

              const { price } = usePrice({
                amount: option.sale_price
                  ? parseFloat(option.sale_price)
                  : parseFloat(option.price),
                baseAmount: parseFloat(option.price),
              });

              return (
                <label key={option.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="variationOption"
                    className="peer hidden"
                    checked={isActive}
                    onChange={() => {
                      setIfFocused?.(option);
                      setFocusPrice?.(price);
                      setSelectedOptionId(option.id);
                    }}
                  />
                  <div className="prodct_card border rounded-xl p-4 peer-checked:border-blue-500 peer-checked:ring-2 peer-checked:ring-blue-200 transition">
                    {option?.is_popular == 1 && (
                      <div className="text-sm text-blue-500 font-semibold mb-1 most_popular_tag">
                        {t('most-popular')}
                      </div>
                    )}
                    {/* <div
                      className="simbox"
                      dangerouslySetInnerHTML={{ __html: simIcon }}
                    ></div> */}
               <div className='flex justify-start gap-2'>
                               
                                  <Image
                                  className='simboxFx'
                                    src={item ? item.image?.thumbnail : ""}
                                    alt={item.name}
                                    width={30}
                                    height={30}/> 
                                    </div>
                    <div
                      className={`mtrx-check w-6 h-6 border-2 rounded ${
                        isActive
                          ? 'bg-blue-600 border-blue-600'
                          : 'border-gray-400'
                      }`}
                    >
                      {isActive && (
                        <span className="mtrx-checked text-white text-sm font-bold flex justify-center items-center h-full">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="text-xl font-medium prdct_crd_validity">
                      {option.data} - {option.validity}
                    </div>
                    <div className="text-2xl font-bold prdct_crd_price">
                      {price} <span className="text-sm text-gray-500"></span>
                    </div>
                    <div className="mtrx-variation-details t_availableTopups">
                      <span>
                        <span className="mtrx-info-label">
                          <Image src={dataImg} alt="data" />{' '}
                          {t('product-popup-data')}
                        </span>
                        <span className="mtrx-info">{option.data}</span>
                      </span>
                      <span>
                        <span className="mtrx-info-label">
                          <Image src={timeImg} alt="time" />{' '}
                          {t('product-popup-validity')}
                        </span>
                        <span className="mtrx-info">{option.validity}</span>
                      </span>
                      <AddToCart
                        data={item}
                        variant="big"
                        variation={option}
                        disabled={option?.is_disable || !isActive}
                        isCustomButton={true}
                        subscriberId={subscriberId}
                        order_id={order_id}
                      />
                    </div>
                    
                    
                        {/* <button className="mt-4 w-full border border-gray-300 rounded-lg py-2 hover:bg-gray-100 prd_detail_btn">  Buy </button> */}
                    
                  </div>
                </label>
              );
            })}
          </div>
        </SwiperSlide>
      ))}
    </Swiper>

    {chunked.length>6&&(<div className="flex justify-center items-center mt-4 gap-3 swipper_nav_btn_grup">
  <button
    ref={prevRef}
    disabled={isBeginning} // disable instead of hiding
    className={`w-8 h-8 rounded-full bg-gray-100 text-lg swipper_prev_btn
      ${isBeginning ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"}`}
  >
    ←
  </button>

  <button
    ref={nextRef}
    disabled={isEnd} // disable instead of hiding
    className={`w-8 h-8 rounded-full bg-gray-100 text-lg swipper_next_btn
      ${isEnd ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"}`}
  >
    →
  </button>
</div>)}
  </>
);


};

export default OrderNewVariation;
