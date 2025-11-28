import { Image } from '@/components/ui/image';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';

type homeTopApp = {
    main_title: string;
    top_image: {
        thumbnail: string;
        original: string;
        id: number;
        file_name: string;
    };
    
};

type Props = {
  homeTop: homeTopApp;
};

export default function HomeTopImage({ homeTop }: Props){
    const { t } = useTranslation('common');
    const language = Cookies.get('NEXT_LOCALE');
    const initialLanguage = language || 'en';
    
    return (
        <div className="mtrx-home-top-image-container">
          <div className="mtrx-home-top-image">
                {homeTop?.top_image ? 
                    <Image
            src={homeTop.top_image.original}
            alt={homeTop.main_title || 'Home banner'}
             width={600}
            height={400}
            priority // 👈 Important for LCP optimization
            loading="eager" // Ensures this image loads immediately
            className="rounded-2xl object-cover shadow-lg max-w-full"
            
            />
                :null}
                
            </div>
            <div className="mtrx-home-top-txt"><h1>{homeTop?.main_title}</h1></div>
        </div>
    )
}