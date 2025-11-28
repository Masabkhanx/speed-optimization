import { Image } from '@/components/ui/image';
import axios from 'axios';
import Cookies from 'js-cookie';

import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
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
  ratingIcon: {
    thumbnail: string;
    original: string;
    id: number;
    file_name: string;
  };
  author: string;
  heading: string;
  content: string;
};
const WhyESIM = () => {
  const { t } = useTranslation('common'); 
   const [cards, setCards] = useState<Card[]>([]);
   const [title, settitle] = useState<Card[]>([]);
   const language = Cookies.get('NEXT_LOCALE');
   const initialLanguage = language || 'en';


  useEffect(() => {

    axios.get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/homedesign?language=${initialLanguage}`)
      .then((response) => {
        setCards(response.data.options.cards);
        settitle(response.data.title);
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
      });

  }, [language]);
 
console.log(cards);
  return (
    <section className="why-Airelo py-16 bg-white maincolorchangeback ">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="why-airelo-heading  mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">{title}</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cards&&cards.map((card) => (
            <div key={card.id} className="steam-col">
              <div className="why-airelo-card bg-white rounded-lg shadow-md overflow-hidden h-full flex flex-col">
                <div className="why-airelo-top p-6 text-center">
                  <div className="image-box flex justify-center mb-4">
                    <div className="w-32 h-32 relative">
                      <Image
                        src={card.image?.original}
                        alt={card.title}
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold mb-2">{card.title}</h2>
                  <p className="text-gray-600">{card.subtitle}</p>
                </div>
                
                <div className="airelo-inner-content p-6 bg-gray-50 flex-grow">
                  <div className="rating flex items-center justify-between mb-6">
                    <div className="icon flex items-center">
                      <div className="w-8 h-8 relative mr-2">
                        <Image
                          src={card.ratingIcon.original}
                          alt="Rating"
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div className="star flex text-yellow-400">
                        
                      </div>
                    </div>
                    <p className="text-gray-500 text-sm">{card.author}</p>
                  </div>
                  
                  <div className="card-content">
                    <div className="content-head mb-4">
                      <h2 className="text-xl font-bold">{card.heading}</h2>
                    </div>
                    <p className="text-gray-700">
                      <div dangerouslySetInnerHTML={{ __html: card.content }} />
                      </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyESIM;