import { getVariations } from '@/lib/get-variations';
import { Product } from '@/types';
import React, { useEffect, useMemo, useState, useRef } from 'react'
import { useAttributes } from './attributes.context';
import usePrice from '@/lib/use-price';
import NewVariationGroups from './newvariation-groups';
import NewVariationPopup from './newvariationpopup';
import { useTranslation } from 'next-i18next';
import { isVariationSelected } from '@/lib/is-variation-selected';
import isEqual from 'lodash/isEqual';
import isEmpty from 'lodash/isEmpty';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { Image } from '@/components/ui/image';
import axios from 'axios';
import Cookies from 'js-cookie';
import { makeTitleToDOMId } from '@/components/terms/terms';
import { Link } from 'react-scroll';
import singleDetails from '../../../../public/img/single-details.jpg'
import { relative } from 'path';
import HowToSimHome from '@/components/layouts/how-to-sim-home';
import HomeTestimonials from '@/components/layouts/home-testimonials';
import HomeDownloadApp from '@/components/layouts/home-downlaod-app';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { useSettings } from '@/framework/settings';
import { HomePageProps } from '@/types';
import sim from '../../../../public/img/sim.svg'
import dataImg from '../../../../public/img/data.svg'
import timeImg from '../../../../public/img/time.svg'
import ProductDetailsFAQ from './product-details-faq';

import productNetworkIcon from '../../../assets/product-icons/product-network-icon.svg'
import productPlanTypeIcon from '../../../assets/product-icons/product-plan-type-icon.svg'
import productRoutingIcon from '../../../assets/product-icons/product-routing-icon.svg'
import productValidityIcon from '../../../assets/product-icons/product-validity-icon.svg'
import productOptionIcon from '../../../assets/product-icons/product-option-icon.svg'
import tooltipInfoIcon from '../../../assets/info-icon.svg'
import earthicon from '../../../../public/earth.png'
import { useUser } from '@/framework/user';
type DeviceModel = {
  id: string;
  name: string;
  modelNumber?: string;
  year?: string;
  note?: string;

};

type DeviceCategory = {
  id: string;
  name: string;
  models: DeviceModel[];
  note?: string;
};

type Brand = {
  id: string;
  name: string;
  brandIcon: any;
  categories: DeviceCategory[];
  note?: string;
};

type DevicesData = {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  language: string;
  brands: Brand[];
};

type Faqcard = {
  id: number;
  question: string;
  answer: string;
};

type supportCrt = {
  flag: string;
  name: string;
  id: number;
};

type Card = {
  id: number;
  image: any;
  title: string;
  subtitle: string;
  ratingIcon: any;
  author: string;
  heading: string;
  content: string;
};

type downloadApp = {
  line1: string;
  line2: string;
  appStoreImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  googlePlayImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  qrCodeImage: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  scanText: string;
  apple_link: string;
  google_link: string;
  downloadbackground: string;
};

type homeTopApp = {
  main_title: string;
  top_image: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };

};

const AddToCart = dynamic(
  () =>
    import('@/components/products/add-to-cart/add-to-cart').then(
      (module) => module.AddToCart,
    ),
  { ssr: false },
);

type Props = {
  product: Product;
  backBtn?: boolean;
  isModal?: boolean;
  variables?: HomePageProps

};

type homeTestimonailBG = {
  testimonialbackground: string;
};

type OptionType = {
  label: string;
  value: string;
  data: string;
  validity: string;
  network: string;
  plan_type: string;
  ip_routing: string;
  validity_policy: string;
  top_up_option: string;
  other_Info: string;
  api_one_code: string;
  api_two_code: string;
  api_three_code: string;
  supported_countries: supportCrt[];
};

type HowTo = {
    how_to_backgronund: string;
};

const Newdetails: React.FC<Props> = ({
  product,
  backBtn = true,
  isModal = false,
  variables
}) => {


  const {
    id,
    name,
    image, //could only had image we need to think it also
    unit,
    categories,
    gallery,
    type,
    quantity,
    shop,
    slug,
    ratings,
    video,
    product_type,
    sku,
    variation_options,
    region_name
  } = product ?? {};

  const { t } = useTranslation('common');
  const { attributes } = useAttributes();
  const router = useRouter();
  const [data, setData] = useState<DevicesData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';


  const [cards, setCards] = useState<Card[]>([]);
  const [titleTestimonial, setTitleTestimonial] = useState('');
  const [downloadCards, setDownloadCards] = useState<downloadApp>();
  const [homeTop, setHomeTop] = useState<homeTopApp>();
  const [howTo, setHowTo] = useState<HowTo>();
  const [faqcards, setFaqcards] = useState<Faqcard[]>([]);
  const [faqTitle, setFaqTitle] = useState('');
  const [faqBg, setFaqBg] = useState('#ffffff');

  const [homeTestimonailBG, setHomeTestimonailBG] = useState<homeTestimonailBG>();

  const initialLanguage = language || 'en';

  const [isTooltipOpen, setIsTooltipOpen] = useState(null);
  
  const tooltipEvent = (id: Number) => {
    setIsTooltipOpen((prevId: Number) => (prevId === id ? null : id));
  };

  useEffect(() => {

    axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/faqsectiondesign?language=${initialLanguage}`)
      .then((response) => {
        setFaqcards(response.data.options?.faq_cards)
        setFaqTitle(response.data.options?.faq_title)
        setFaqBg(response.data.options?.faqbackground)
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      });

      axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/homedesign?language=${initialLanguage}`)
      .then((response) => {
        setHomeTop(response.data.options?.home_top_area)
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      });

      axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/downloadapp?language=${initialLanguage}&type_id=1`)
      .then((response) => {
        setDownloadCards(response.data.options?.downloadApp)
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      });

      axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/testimonial?language=${initialLanguage}&type_id=1`)
        .then((response) => {
        setCards(response.data.options.cards);
        setTitleTestimonial(response.data.title);
        setHomeTestimonailBG(response.data.options?.testimonialbackground)
        })
        .catch((error) => {
          console.error('Error fetching data:', error);
        });

  }, [language]);

   const { me } = useUser();
  const { settings, isLoading } = useSettings();
  const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;
  const currency = savedCurrency ?? me?.profile?.user_currency ?? "USD";
  //const currency = settings?.user_currency ?? settings?.currency;

  const variations = useMemo(
    () =>
      product_type?.toLowerCase() === 'variable' &&
      getVariations(product?.variations),
    [product?.variations, product_type],
  );

  const isSelected = isVariationSelected(variations, attributes);
  let selectedVariation: any = {};

  if (isSelected) {
    selectedVariation = product?.variation_options?.find((o: any) =>
      isEqual(
        o.options.map((v: any) => v.value).sort(),
        Object.values(attributes).sort(),
      ),
    );
  }

  //const isFocused= isVariationSelected(variations, attributes);
  const [ifFocused, setIfFocused] = useState<OptionType | null>(null);
  const [focusPrice, setFocusPrice] = useState<OptionType | null>(null);


  const hasVariations =
    !isEmpty(variations) && product_type?.toLowerCase() === 'variable';

  const { price, basePrice, discount } = usePrice({
    amount: product?.sale_price ? product?.sale_price : product?.price,
    baseAmount: product?.price,
  });

  const [popup, setPopup] = useState(false);
  const [activeTab, setactiveTab] = useState('tab1');


  const [popupDevice, setPopupDevice] = useState(false);


  const openModal = () => {
    setPopup(true);
    // document.body.style.overflow="hidden"

  }
  const closeModal = () => {
    setPopup(false);
    setIfFocused(null);
    document.body.style.overflow = "unset"
  }
  const modalClose = () => {
    setPopup(false);
  }

  const openModalDevice = () => {
    setPopupDevice(true);
    // document.body.style.overflow="hidden"

  }
  const closeModalDevice = () => {
    setPopupDevice(false);
    document.body.style.overflow = "unset"
  }
  const modalCloseDevice = () => {
    setPopupDevice(false);
  }


  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/supported-devices?language=` + language
        );

        if (response.data) {

          setData(response.data);
        }
      } catch (error) {
        console.error('Error fetching supported devices data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [language]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('text-loading')}</p>
      </div>
    );
  }

  

  const  brands  = data?.brands!=null ?data?.brands:null;

  let excerptlabel = '';
  if (product?.region_name != null && product?.region_name.length > 0) {
    excerptlabel = product?.region_name;
  }
  else {
    let vo = variation_options[0];
    excerptlabel = vo?.countries[0]?.name;
  }
  
  const banner = gallery != undefined && gallery?.original  ? gallery?.original : '/single-details.jpg';
    return (
    <section className="eSim-main product_detail_page _mt-8  product_detail_page_newDetails">
      <div className="relative" >
        <div className="top_banner_frame" style={{ backgroundImage: `url(${banner})` }}>
        </div>
        {/* <Image src={banner} alt='Home Page' className="w-full _h-[400px] h-[512px] object-cover" width="1000" height="500"/> */}
        <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col items-center justify-center text-white text-center px-4">
          <button className="prdct_bnnr_flag_box bg-yellow-400 text-black font-bold _px-5 _py-2 rounded-full _mb-4 mb-[20px]">
            <div className="flag_frame">

            
              <Image
                src={image?.original ?? '/product-placeholder.svg'}
                alt={name}
                width={50}
                height={50}
                className="mtrx-small-product-icon"
              /></div> <span>{t('product-explore-packs')} </span>
          </button>
          <h1 className="prdct_bannr_hdng text-4xl font-bold mb-2">{name}</h1>
          <p className="prdct_bannr_subhdng text-lg">{t('product-excerpt')} {excerptlabel}</p>
        </div>
      </div>

      <div className={`rounded-3xl mx-auto mt-[-100px] prduct_detail_page_grid_wrap ${popup == false ? "max-w-6xl bg-white shadow-xl p-8" : ""}`} style={{ position: 'relative' }}>
        {popup == false ? <>
          <NewVariationGroups setFocusPrice={setFocusPrice} setIfFocused={setIfFocused} variations={variations} variation_options={product?.variation_options} openModal={openModal} />
          <div className="checkout-buttons w-full flex flex-col ">
            <div className="shop-btn-sec flex flex-row gap-4 flex-wrap gap-4 justify-center">
              {/* {Number(quantity) > 0 ? ( */}
                <div className="shoping-btn-main">
                  <AddToCart
                    data={product}
                    variant="big"
                    variation={selectedVariation}
                    disabled={selectedVariation?.is_disable || !isSelected}
                  />
                </div>
              {/* ) : (
                ''
              )} */}

              {!product?.is_external
                ? !hasVariations && (
                  <>
                    {Number(quantity) > 0 ? (
                      <span className="whitespace-nowrap text-base text-body ltr:lg:ml-7 rtl:lg:mr-7">
                        {quantity} {t('text-pieces-available')}
                      </span>
                    ) : (
                      <div className="whitespace-nowrap text-base text-red-500">
                        {t('text-out-stock')}
                      </div>
                    )}
                  </>
                )
                : ''}

              <button
                onClick={openModalDevice}
                type="button"
                className="btn Compatibility bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 px-6 rounded-lg transition-colors mt-3"
              >
                {t('check-compatibility-text')}
              </button>
              {popupDevice && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 popupDevice-modal"
                  onClick={closeModalDevice}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="deviceModalLabel"
                >
                  <div
                    className="bg-white rounded-lg shadow-lg w-full max-w-5xl overflow-hidden"
                    onClick={(e) => e.stopPropagation()} // Prevent modal close on inside click
                  >
                    {/* Header */}
                    <div className="flex justify-between items-center px-6 py-4 border-b">
                      <h2 id="deviceModalLabel" className="text-lg font-semibold">
                        {t('device-compatibility-popup-title')}
                      </h2>
                      <button
                        className="text-gray-500 hover:text-red-500 btn-close close-modal-button"
                        onClick={closeModalDevice}
                        aria-label="Close modal"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Search Field */}
                    {/* <div className="px-6 pt-6">
        <div className="relative">
          <input
            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:border-gray-400 focus:ring-0"
            type="text"
            placeholder="Search for your device"
          />
          <i className="fa-solid fa-magnifying-glass absolute top-3 left-3 text-gray-400"></i>
        </div>
      </div> */}  {brands!=undefined && brands?.length>0 ?
                  <div className="w-full max-h-[85vh] overflow-y-auto" >
                    {/* Brands Content */}
                    <div className="px-6 py-6">
                      {brands?.map((brand) => (
                        <section key={brand.id} className="mb-3">
                          <h2 className="mb-3 text-xl font-bold text-heading">{brand.name}</h2>

                          {brand.categories?.map((category) => (
                            <div key={category.id} className="mb-8 pl-4 border-l-2 border-accent">
                              <h3 className="mb-2 text-lg font-semibold text-heading">{category.name}</h3>

                              {category.models?.length > 0 && (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                  {category.models.map((model) => (
                                    <div key={model.id} className="p-4 border rounded-lg bg-gray-50">
                                      <div className='flex'>
                                        {brand.brandIcon?.thumbnail && (
                                          <div className="relative w-6 h-6"> {/* Set height explicitly for fill to work */}
                                            <Image
                                              src={brand.brandIcon.thumbnail}
                                              alt={brand.name || 'Brand Icon'}
                                              fill
                                              quality={100}
                                              className="object-contain rounded"
                                              sizes="(max-width: 768px) 100vw"
                                            />
                                          </div>
                                        )}


                                        <h4 className="font-medium text-heading ml-1">{model.name}</h4>
                                      </div>

                                      {model.modelNumber && (
                                        <p className="text-sm text-body mt-1">
                                          <span className="font-medium">{t('popup-modal')}</span> {model.modelNumber}
                                        </p>
                                      )}

                                      {model.year && (
                                        <p className="text-sm text-body mt-1">
                                          <span className="font-medium">{t('year-popup')}</span> {model.year}
                                        </p>
                                      )}

                                      {model.note && (
                                        <p className="text-sm text-body mt-2 italic">{model.note}</p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {category.note && (
                                <div className="mb-2 mt-2 p-3 bg-gray-50 rounded">
                                  <p className="text-sm text-body">{category.note}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </section>
                      ))}
                    </div>
                    </div>
                  :null}
                  
                  </div>

                </div>
              )}

            </div>



          </div>
        </> : null}

        {popup && (
          <div
            className="_fixed inset-0 z-50 flex items-center justify-center _bg-black _bg-opacity-50"
            // onClick={modalClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="deviceModalLabel"
          >
            <div
              className="bg-white rounded-3xl shadow-lg w-full _max-w-5xl _max-h-[90vh] _overflow-y-auto prodct_detail_select_plan_full_box"
              onClick={(e) => e.stopPropagation()} // Prevent modal close on inside click
            >
              {/* Header area */}
              <div className="flex justify-between items-center px-6 py-4 border-b">
                <h2 className="text-xl font-semibold flex items-center gap-2 pop_hdng_flag_title">
                  <div className="flag_frame">
                   
                     <Image
                      src={image?.original ?? '/product-placeholder.svg'}
                      alt={name}
                      width={20}
                      height={20}
                      className="w-5 h-5"
                    /> </div> <div>{t('product-select-plan')}</div>
                </h2>
                <button className="text-gray-500 hover:text-gray-700 text-xl popup_close_btn" onClick={closeModal}>&times;</button>
              </div>
              {/* body area */}
              <div className="flex flex-col lg:flex-row px-6 py-4 gap-6">
                {/* left column */}
                <div className="lg:w-1/3 space-y-4">
                  {ifFocused != null ?

                    <>
                      <div className="prodct_card border rounded-lg p-4 text-center">
                        <Image
                          className="flex flex-wrap simboxFx"
                          src={
                            (ifFocused?.image?.thumbnail) ||
                            (ifFocused?.image?.original) ||
                            (image?.thumbnail) ||
                            (image?.original) ||
                            sim
                          }
                          alt={ifFocused?.name || name || 'eSIM plan'}
                          width={30}
                          height={30}
                        />
                        <div className={` mtrx-check checked w-6 h-6 border-2 rounded`}>
                          {/* ${isActive ? 'bg-blue-600 border-blue-600' : 'border-gray-400'} */}
                          {/* {isActive && ( )} */}
                          <span className="mtrx-checked text-white text-sm font-bold flex justify-center items-center h-full">✓</span>
                        </div>
                        <h3 className="text-xl font-medium prdct_crd_validity">{ifFocused.data} - {ifFocused.validity}</h3>
                        <div className="text-2xl font-bold prdct_crd_price">{focusPrice} <span className="text-xs text-gray-500">{currency}</span></div>
                        <div className='mtrx-variation-details'>
                          <span><span className='mtrx-info-label'><Image src={dataImg} alt='sim' /> {t('product-data')}</span> <span className='mtrx-info'>{ifFocused.data}</span></span>
                          <span><span className='mtrx-info-label'><Image src={timeImg} alt='sim' /> {t('product-validity')}</span> <span className='mtrx-info'>{ifFocused.validity}</span></span>
                        </div>
                        {/* <div className="text-sm text-gray-600 mt-1">Data: {ifFocused.data}</div>
                        <div className="text-sm text-gray-600">Validity: {ifFocused.validity}</div> */}
                      </div>
                      {/* plan overview */}
                      <div className="_border _rounded-lg _p-4 w-full plan_overview_box">
                        <h4 className="font-semibold _mb-2 text-sm popup_plan_overview_hdng">{t('productplan-overview')}</h4>
                        <ul className="text-sm text-gray-700 space-y-1 popup_plan_deatil_list">

                          {ifFocused?.network != null ? <li><div className="icn"><Image src={productNetworkIcon} alt="Network" /></div>
                            <div className="content_col">
                              {/* <div className={`tooltip_with_icn ${isTooltipOpen === 1 ? 'tooltip-open' : ''}`}>
                                <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(1)} />
                                <div className="tooltip_box">
                                  <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                  <button className="tooltip_button" onClick={() => tooltipEvent(1)}>{t('accept-txt')}</button>
                                </div>
                              </div> */}
                              <strong>{t('product-networking')}:</strong> <p>{ifFocused.network}</p>
                            </div></li> : null}

                          {ifFocused?.plan_type != null ? <li><div className="icn"><Image src={productPlanTypeIcon} alt="Plan Type" /></div>
                            <div className="content_col">
                              {/* <div className={`tooltip_with_icn ${isTooltipOpen === 2 ? 'tooltip-open' : ''}`}>
                                <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(2)} />
                                <div className="tooltip_box">
                                  <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                  <button className="tooltip_button" onClick={() => tooltipEvent(2)}>{t('accept-txt')}</button>
                                </div>
                              </div> */}
                              <strong>{t('product-plan-type')}:</strong> <p>{ifFocused.plan_type}</p></div>
                            </li> : null}
                          {ifFocused?.ip_routing != null ? <li><div className="icn"><Image src={productRoutingIcon} alt="IP Routing" /></div>
                            <div className="content_col"> 
                              {/* <div className={`tooltip_with_icn ${isTooltipOpen === 3 ? 'tooltip-open' : ''}`}>
                                <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(3)} />
                                <div className="tooltip_box">
                                  <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                  <button className="tooltip_button" onClick={() => tooltipEvent(3)}>{t('accept-txt')}</button>
                                </div>
                              </div> */}
                              <strong>{t('product-ip-routing')}:</strong> <p>{ifFocused.ip_routing}</p></div>
                            </li> : null}

                          {ifFocused?.validity_policy != null ? <li><div className="icn"><Image src={productValidityIcon} alt="Validity Policy" /></div><div className="content_col"> 
                            <div className={`tooltip_with_icn ${isTooltipOpen === 4 ? 'tooltip-open' : ''}`}>
                              <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(4)} />
                              <div className="tooltip_box">
                                {/* <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p> */}
                                {ifFocused?.validity_info}
                                <button className="tooltip_button" onClick={() => tooltipEvent(4)}>{t('accept-txt')}</button>
                              </div>
                            </div>
                            <strong>{t('product-validity-policy')}:</strong> <p>{ifFocused.validity_policy}</p></div></li> : null}

                          {ifFocused?.top_up_option != null ? <li><div className="icn"><Image src={productOptionIcon} alt="Top-up Option" /></div>
                          <div className="content_col"> 
                            {/* <div className={`tooltip_with_icn ${isTooltipOpen === 5 ? 'tooltip-open' : ''}`}>
                              <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(5)} />
                              <div className="tooltip_box">
                                <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                <button className="tooltip_button" onClick={() => tooltipEvent(5)}>{t('accept-txt')}</button>
                              </div>
                            </div> */}
                            <strong>{t('product-top-option')}:</strong> <p>{ifFocused.top_up_option}</p></div></li> : null}

                          {ifFocused?.eKYC!=null ? <li><div className="icn"><Image src={productOptionIcon} alt="eKYC" /></div>
                            <div className="content_col"> 
                              <div className={`tooltip_with_icn ${isTooltipOpen === 7 ? 'tooltip-open' : ''}`}>
                                  <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(7)} />
                                  <div className="tooltip_box">
                                    <p>{ifFocused.eKYC}</p>
                                    <button className="tooltip_button" onClick={() => tooltipEvent(7)}>{t('accept-txt')}</button>
                                  </div>
                                </div>
                              <strong>{t('ekyc')}:</strong> 
                              {/* <p>{ifFocused.eKYC}</p> */}
                              </div>
                            </li> : null}

                          {ifFocused?.other_Info != null ? <li><div className="icn"><Image src={productOptionIcon} alt="Other Info" /></div>
                          <div className="content_col"> 
                            <div className={`tooltip_with_icn ${isTooltipOpen === 6 ? 'tooltip-open' : ''}`}>
                              <Image src={tooltipInfoIcon} alt="tooltip icon" className="tooltip_icn" onClick={() => tooltipEvent(6)} />
                              <div className="tooltip_box">
                                <p>{ifFocused.other_Info}</p>
                                <button className="tooltip_button" onClick={() => tooltipEvent(6)}>{t('accept-txt')}</button>
                              </div>
                            </div>
                            <strong>{t('product-other')}:</strong> 
                            {/* <p>{ifFocused.other_Info}</p> */}
                            </div></li> : null}

                            
                        </ul>
                      </div>
                    </>
                    : null}
                </div>

                {/* right column */}
                <div className="lg:w-2/3 space-y-6">
                  {/* available packages */}
                  <div>
                    <h4 className="text-base font-semibold mb-3 popup_package_heading">{t('product-available')} ({variation_options.length})</h4>
                    <NewVariationPopup setFocusPrice={setFocusPrice} setIfFocused={setIfFocused} popup={popup} variations={variations} variation_options={product?.variation_options} openModal={openModal} />
                  </div>

                  <div className='mtrx-support-countries-box'>
                    {ifFocused?.supported_countries ?
                      <>
                        <span className='mtrx-support-countries'>{t('supported-countries')}</span>
                        <div className="mtrx-support-countries-loop-wrap">
                          {ifFocused.supported_countries.map((supportCrt: supportCrt) => (
                            <span className="mtrx-sp-card" key={supportCrt.id}>
                              <span className='mtrx-sp-icon'>
                                {/* {supportCrt?.flag != '' ? <img src={supportCrt?.flag} alt="flag-icon" /> : <img src='/earth.png' alt="tooltip icon" />} */}
                                {supportCrt?.flag != '' ? <Image src={supportCrt?.flag} alt="flag-icon" width={20} height={20} /> : <Image src='/earth.png' alt="tooltip icon" width={20} height={20} />}
                              </span>
                              {supportCrt.name}
                            </span>
                          ))}
                        </div>
                      </> : null}

                  </div>

                </div>

              </div>
              {ifFocused != null ?
                <>
                  <div className="border-t px-6 py-4 flex _justify-between items-center _bg-white sticky bottom-0 z-10 popup_stick_actn_footer">
                    <div className="text-lg font-semibold popup_foot_price">{focusPrice} {currency} <span className="text-sm font-normal text-gray-500 ml-2">{ifFocused.data} - {ifFocused.validity}</span></div>
                    <AddToCart
                      data={product}
                      variant="big"
                      variation={selectedVariation}
                      disabled={selectedVariation?.is_disable || !isSelected}
                    />
                  </div>
                </>
                : null}

            </div>
          </div>
        )}

      </div>
      <HowToSimHome layout="new_design" howTo={howTo}/>
      {cards && titleTestimonial ?
        <div className="home_testimonial_sctn" style={{ backgroundColor: `${homeTestimonailBG}` }}>
          <HomeTestimonials title={titleTestimonial} cards={cards} />
        </div>
        : null}
      {downloadCards && <HomeDownloadApp downloadCards={downloadCards} />}
      {faqcards && <ProductDetailsFAQ faqcards={faqcards} faqTitle={faqTitle} faqBg={faqBg} />}




    </section>
  );
}


export default Newdetails