import React from 'react';
//import Slider from 'react-slick';
import { FaStar } from 'react-icons/fa';
import { IoLogoAppleAppstore } from 'react-icons/io5';
import Image from 'next/image';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
import dynamic from "next/dynamic";
import { useInView } from "react-intersection-observer";
const Slider = dynamic(() => import("react-slick"), {
  ssr: false,
  loading: () => <div className="h-32 bg-gray-100 rounded-xl animate-pulse" />
});
const TypedSlider = Slider as unknown as React.ComponentType<any>;




const starRating = (length:number) => {
  const stars = [];
  for (let i = 1; i <= length; i++) {
    stars.push(<FaStar key={i} />);
  }

  return stars;
}

type HomeTestimonialsProps = {
  title: string;      
  cards: Card[];      
};

type Card = {
  id: number;
  image: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  title: string;
  subtitle: string;
  ratingIcon: any;
  author: string;
  heading: string;
  content: string;
};


export default function HomeTestimonials({ cards, title }: HomeTestimonialsProps) {
  useEffect(() => {
    import('slick-carousel/slick/slick.css');
    import('slick-carousel/slick/slick-theme.css');
  }, []);

  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: "300px" // start loading a bit before it appears
  });

  const settings = {
    dots: false,
    infinite: false,
    speed: 700,
    slidesToShow: 2.6,
    slidesToScroll: 1,
    responsive: [
      { breakpoint: 1199, settings: { slidesToShow: 2 } },
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  const { t } = useTranslation('common');
  const language = Cookies.get('NEXT_LOCALE');
  const initialLanguage = language || 'en';

  let c=0;

  return (
    <div ref={ref} className="max-w-7xl mx-auto _py-16 _px-4 mtrx-home-testimonial-section">
      <div className="w-full flex justify-center">
        <div className="testimonial_users_pic_title">
          <div className="testimonial_users_pic_grp">
            {cards?.slice(0,3).map((card) => (
              <div key={card.id} className="testimonial_users_pic relative">
                <Image
                  src={card.image?.original}
                  fill
                  alt={card.author}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
          <div className="testTitle">{title}</div>
        </div>
      </div>

      <h2 className="text-3xl font-bold mb-10 text-center mtrx-home-testimonial-section-title">{title}</h2>

      {/* Only render slider when inView */}
      {inView && (
        <TypedSlider {...settings} className="home_testimonial_slider">
          {cards?.map((card) => {
            const rating = starRating(4);
            return (
              <div key={card.id} className="px-4">
                <div className="bg-white rounded-2xl shadow-lg p-6 h-full flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{card.heading}</h3>
                    <p dangerouslySetInnerHTML={{ __html: card.content }} className="text-gray-600 text-sm" />
                  </div>

                  <div className="testimonial_avater_row">
                    <div className="testimonial_avater_card flex items-center mt-6 gap-3">
                      <div className="testimonial_avater">
                        <Image
                          src={card.image?.original}
                          alt={card.author}
                          width={48}
                          height={48}
                          className="rounded-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div>
                        <p className="font-medium">{card.author}</p>
                        <p className="text-gray-500 text-sm">{card.subtitle}</p>
                      </div>
                    </div>

                    <div className="testtimonial_star_sctn flex justify-between items-center mt-4">
                      <IoLogoAppleAppstore className="text-xl text-blue-500" />
                      <div className="flex text-yellow-400">{rating}</div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </TypedSlider>
      )}
    </div>
  );
}
