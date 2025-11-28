
import { ArrowDownIcon } from '@/components/icons/arrow-down';
import { useEffect, useRef, useState } from 'react';

type HomeTestimonialsProps = {
  faqTitle: string;      
  faqBg: string;      
  faqcards: Card[];      
};

type Card = {
  id: number;
  question:string;
  answer:string;
};

const ProductDetailsFAQ = ({ faqcards, faqTitle, faqBg }: HomeTestimonialsProps) => {

const [activeId, setActiveId] = useState(null);
const contentRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const toggleAccordion = (id: any) => {
    setActiveId(prevId => (prevId === id ? null : id));
  };

  useEffect(() => {
    faqcards.forEach(({ id }) => {
      const content = contentRefs.current[id];
      if (content) {
        if (activeId === id) {
          content.style.maxHeight = content.scrollHeight + "px";
        } else {
          content.style.maxHeight = "0px";
        }
      }
    });
  }, [activeId]);

    return(
        <section className="product_faq_section" style={{ backgroundColor: `${faqBg}` }}>
            <div className="product_faq_main_wrap">
                <h3 className="product_faq_sctn_hdng">{faqTitle}</h3>
                <div className="product_faq_list_box">
                    <div className="product_faq_accro_grp">

                        { faqcards.map((accro)=> 
                            <div key={accro.id} className={`product_faq_accro_row ${activeId === accro.id ? 'expand' : ''}`}>
                                <div className="product_faq_accro_hd" onClick={() => toggleAccordion(accro.id)}>
                                    <div className="product_faq_accro_hd_text_row">
                                        <h3 className="product_faq_accro_hdng_text">{accro?.question}</h3>
                                    </div>
                                    <span className="product_faq_accro_arrow"><ArrowDownIcon className="mt-1" /></span>
                                </div>
                                <div className="product_faq_accro_content" ref={(el) => (contentRefs.current[accro.id] = el)}>
                                    <div className="product_faq_accro_content_inner">
                                        <p>{accro?.answer}</p>
                                    </div>
                                </div>
                            </div>
                        
                        ) }


                    </div>
                </div>
            </div>
        </section>
    )

}


export default ProductDetailsFAQ;