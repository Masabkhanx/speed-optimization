//import ProductGridHome from '@/components/products/grids/home';
import type { HomePageProps } from '@/types';
import HomeDownloadApp from './home-downlaod-app';
//import HomeTestimonials from './home-testimonials';
import HomeTopImage from './home-top-image';
import HowToSimHome from './how-to-sim-home';
import dynamic from "next/dynamic";
const ProductGridHome = dynamic(
  () => import("@/components/products/grids/home"),
  { ssr: false }
);
const HomeTestimonials = dynamic(
  () => import("./home-testimonials"),
  { ssr: false }
);
// ---------- TYPES ----------
type Card = {
  id: number;
  image: { thumbnail: string; original: string; id: number; file_name: string };
  title: string;
  subtitle: string;
  ratingIcon: any;
  author: string;
  heading: string;
  content: string;
};

type DownloadApp = {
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

type HomeTopApp = {
  main_title: string;
  top_image: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  hometopbackground: string;
};

type HowTo = {
  how_to_backgronund: string;
};

type HomeTestimonialBG = {
  testimonialbackground: string;
};

interface NewdesignProps extends HomePageProps {
/*homeTop: HomeTopApp;
  downloadCards: DownloadApp;
  cards: Card[];
  title: string;
  homeTestimonialBG: HomeTestimonialBG;
  howTo: HowTo;*/
  homeTop: HomeTopApp | null;
  downloadCards: DownloadApp | null;
  cards: Card[];
  title: string;
  homeTestimonialBG: HomeTestimonialBG | null;
  howTo: HowTo | null;
}

// ---------- COMPONENT ----------
export default function Newdesign({
  variables,
  homeTop,
  downloadCards,
  cards,
  title,
  homeTestimonialBG,
  howTo,
}: NewdesignProps) {
  // ---------- RENDER ----------
  return (
    <>
      <main className="main-sec-adjust flex-1 px-0 pt-8 maincolorchangeback lg:pt-16">
        <div
          className="w-full transition-colors duration-300"
          style={{ backgroundColor: homeTop?.hometopbackground || '#ffffff' }}
        >
          {/* HOME TOP IMAGE */}
          {homeTop && (
            <div className="home_top_image_sctn">
              <div className="container mx-auto max-w-7xl px-4">
                <HomeTopImage homeTop={homeTop} />
              </div>
            </div>
          )}

          {/* PRODUCTS GRID */}
          { <ProductGridHome
            className="pb-20 pt-8 lg:pb-24 lg:pt-12"
            variables={variables?.products}
          /> }
        </div>
      </main>

      {/* HOW TO SECTION */}
     {howTo && <HowToSimHome layout="new_design" howTo={howTo} />}

      {/* TESTIMONIALS */}

       {cards?.length > 0 && title && (
        <div
          className="home_testimonial_sctn"
          style={{
            backgroundColor:
              homeTestimonialBG?.testimonialbackground || '#f9fafb',
          }}
        >
          <HomeTestimonials title={title} cards={cards} />
        </div>
      )} 

      {/* DOWNLOAD APP SECTION */}
      {downloadCards && <HomeDownloadApp downloadCards={downloadCards} />}
    </>
  );
}
