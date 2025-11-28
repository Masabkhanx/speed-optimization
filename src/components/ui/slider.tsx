import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
export { Navigation, Thumbs, Pagination, FreeMode } from 'swiper/modules';
//export { Swiper, SwiperSlide } from 'swiper/react';
import dynamic from 'next/dynamic';

export const Swiper = dynamic(() => import('swiper/react').then((mod) => mod.Swiper), {
  ssr: false,
});
export const SwiperSlide = dynamic(
  () => import('swiper/react').then((mod) => mod.SwiperSlide),
  { ssr: false },
);
export type { SwiperOptions } from 'swiper/types';
