import { Image } from '@/components/ui/image';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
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
};
const DownloadAppSection = () => {
  const { t } = useTranslation('common');
  const [cards, setCards] = useState<downloadApp>();
  const language = Cookies.get('NEXT_LOCALE');
  const initialLanguage = language || 'en';
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
    }
  }, []);


  useEffect(() => {
    axios
      .get(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/downloadapp?language=${initialLanguage}`,
      )
      .then((response) => setCards(response.data.options?.downloadApp))
      .catch((error) => {
        console.error('Error fetching data:', error);
      });
    console.log(cards);
  }, [language]);
  return (
    <section className="download py-16 bg-white maincolorchangeback ">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col md:flex-row items-end justify-between gap-12 card-qr-links">
          {/* Content Section */}
          <div className="flex-1 text-center md:text-left card-qr-item">
            <div className="mb-8">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                {cards && t(cards.line1)}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-6 mb-8">
              <div className="w-48 h-14 relative hover:scale-105 transition-transform">
                <Image
                  src={cards && cards.appStoreImage.original}
                  alt={t('app-store-alt')}
                  fill
                  className="object-contain"
                />
              </div>
              {
                !isIos && cards?.googlePlayImage.original && (

                  <div className="w-48 h-14 relative hover:scale-105 transition-transform">
                    <Image
                      src={cards && cards.googlePlayImage.original}
                      alt={t('google-play-alt')}
                      fill
                      className="object-contain"
                    />
                  </div>
                )
              }
            </div>

            <p className="text-gray-600 text-lg">
              {cards && t(cards.scanText)}
            </p>
          </div>

          {/* QR Code Section */}
          <div className="flex-1 flex justify-center">
            <div className="w-56 h-56 relative">
              <Image
                src={cards && cards.qrCodeImage.original}
                alt={t('qr-code-alt')}
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DownloadAppSection;
