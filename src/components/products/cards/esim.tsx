import Link from '@/components/ui/link';
import { Image } from '@/components/ui/image';
import cn from 'classnames';
import { useTranslation } from 'next-i18next';
import { Routes } from '@/config/routes';
import { Product } from '@/types';
import { productPlaceholder } from '@/lib/placeholders';
import usePrice from '@/lib/use-price';
import { useModalAction } from '@/components/ui/modal/modal.context';
import CartIcon from '@/components/icons/cart';
import { useSettings } from '@/framework/settings';
import { useRouter } from 'next/router';
type EsimProps = {
  product: Product;
  className?: string;
};

const Esim: React.FC<EsimProps> = ({ product, className }) => {
  const { t } = useTranslation('common');
   const { locale } = useRouter();
  const {
    name,
    slug,
    image,
    min_price,
    max_price,
    quantity,
    unit,
    product_type,
  } = product ?? {};
  const { openModal } = useModalAction();
  const { settings, isLoading } = useSettings();
  const { price, basePrice, discount } = usePrice({
    amount: product.sale_price ? product.sale_price : product.price!,
    baseAmount: product.price,
    //currencyCode: settings.user_currency,
  });
  const { price: minPrice } = usePrice({
    amount: min_price!,
    //currencyCode: settings.user_currency,
  });
  const { price: maxPrice } = usePrice({
    amount: max_price!,
    //currencyCode: settings.user_currency,
  });
  function handleProductQuickView() {
    return openModal('PRODUCT_DETAILS', product.slug);
  }

  
  const currency = settings?.user_currency ?? 'USD';
   

  return (<>
    {/* <Link href={Routes.product(slug)} className="block"> */}
     <Link href={Routes.product(slug,(locale as string))} className="block">
      <article
        className={cn(
          'product-card germany-esim flex bg-white rounded-lg shadow-sm hover:shadow-md border p-3 gap-4 productbgcolor', // Added horizontal gap
          className
        )}
      >
        {/* Product Image on the left */}
        <div className="w-24 h-24 flex-shrink-0 relative">
          <Link
            //href={Routes.product(slug)}
            href={Routes.product(slug, (locale as string))}
            className="relative w-full h-full block"
          >
           <Image
  src={image?.thumbnail ?? productPlaceholder}
  alt={name}
  fill
  quality={70}
  className="object-contain rounded"
  sizes="(max-width: 480px) 64px, (max-width: 768px) 96px, 128px"
/>

          </Link>
        </div>

        {/* Product Info on the right */}
        <div className="flex flex-col justify-between flex-grow">
          {/* Title and Unit */}


          <Link
            //href={Routes.product(slug)}
            href={Routes.product(slug, (locale as string))}
            className="block text-base font-semibold  hover:text-red-500 leading-tight"
            title={name}
          >
            <div><div className='mtrx-product-card-title'>{name || 'Germany eSIM'}</div>
              
                {product_type.toLowerCase() === 'variable' ? (
                  <div className='mtrx-product-card-small-txt'>
                    {t('product-from-txt')} {minPrice}

                    <span className="text-heading" style={{display:'none'}}> - </span>

                    <span style={{display:'none'}}>{maxPrice}</span>
                  </div>
                ) : (
                  <div className='mtrx-product-card-small-txt'>
                    <span className="text-base font-semibold text-orange-500">
                      {price}
                    </span>
                    {basePrice && (
                      <del className="text-xs font-semibold text-gray-400 ltr:mr-2 rtl:ml-2">
                        {basePrice}
                      </del>
                    )}
                    {discount && (
                      <div className="text-xs text-accent">
                        ({t('text-save')} {discount})
                      </div>
                    )}
                  </div>
                )}
                {product.region_name!=null && product?.variation_options!=null && product?.variation_options.length>0? 
                <div className='mtrx-product-card-small-txt'>
                  {product?.variation_options[0]?.countries.length} {product?.variation_options[0]?.countries.length==1?t('country-loadmore-singular'):t('country-loadmore')}
                </div>
                :null}
                
              
            </div>

          </Link>



        </div>
      </article>
    </Link>
  </>
  );
};

export default Esim;