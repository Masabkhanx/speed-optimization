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
  downloadbackground: string;
};

type Props = {
  downloadCards: downloadApp;
};

export default function HomeDownloadApp({ downloadCards }: Props) {
  const { t } = useTranslation('common');
  const language = Cookies.get('NEXT_LOCALE');
  const initialLanguage = language || 'en';
  const [isIos, setIsIos] = useState(false);

  const bck = downloadCards?.downloadbackground || '#F0FAFF';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
    }
  }, []);
  return (
    <div className="mtrx-home-downlaod-section">
      <div className="container w-full max-w-none mx-auto px-4 lg:max-w-7xl">
        <div
          className="flex flex-col md:flex-row items-end justify-between gap-12 card-qr-links"
          style={{ backgroundColor: bck }}
        >
          {/* Content Section */}
          <div className="flex-1 text-center md:text-left card-qr-item">
            <div className="mb-8">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                {downloadCards && t(downloadCards.line1)}
              </h2>
              <p className="mtrx-download-section-subtext">
                {downloadCards && t(downloadCards.line2)}
              </p>
            </div>

            <div className="flex flex-row sm:flex-row justify-center md:justify-start gap-2 sm:gap-6 mb-0 sm:mb-8 w-full">
              {downloadCards?.appStoreImage?.original && (
                <div className="relative w-[50%] h-14 sm:w-48 sm:h-14 flex-shrink-0 hover:scale-105 transition-transform">
                  <a
                    href={downloadCards.apple_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      src={downloadCards.appStoreImage.original}
                      alt={t("app-store-alt")}
                      width={192}   // 48 * 4px
                      height={56}   // 14 * 4px
                      className="object-contain"
                      loading="lazy"
                    />
                  </a>
                </div>
              )}

              {!isIos && downloadCards?.googlePlayImage?.original && (
                <div className="relative w-[50%] h-14 sm:w-48 sm:h-14 flex-shrink-0 hover:scale-105 transition-transform">
                  <a
                    href={downloadCards.google_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      src={downloadCards.googlePlayImage.original}
                      alt={t("google-play-alt")}
                      width={192}
                      height={56}
                      className="object-contain"
                      loading="lazy"
                    />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* QR Code Section */}
          {downloadCards?.qrCodeImage?.original && (
            <div className="flex-1 flex justify-center md:justify-end">
              <div className="relative w-56 h-56 flex-shrink-0">
                <Image
                  src={downloadCards.qrCodeImage.original}
                  alt={t("qr-code-alt")}
                  width={224}   // 56 * 4px
                  height={224}
                  className="object-contain"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>

  )
}