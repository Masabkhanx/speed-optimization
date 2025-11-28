import type { NextPageWithLayout } from '@/types';
import type { InferGetServerSidePropsType, InferGetStaticPropsType } from 'next';
import { getLayout } from '@/components/layouts/layout';
import { AttributesProvider } from '@/components/products/details/attributes.context';
import Seo from '@/components/seo/seo';
import isEmpty from 'lodash/isEmpty';
import dynamic from 'next/dynamic';
import { getServerSideProps } from '@/framework/product.ssr';
import Newdetails from '@/components/products/details/newdetails';
export { getServerSideProps };

const BookDetails = dynamic(
  () => import('@/components/products/details/book-details')
);
const RelatedProducts = dynamic(
  () => import('@/components/products/details/related-products')
);

const ProductPage = ({
  product,
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  if (!product) {
    return <div className="p-5">Product not found.</div>;
  }

  return (
    <>
      <Seo
        title={product.name}
        url={product.slug}
        images={!isEmpty(product?.image) ? [product.image] : []}
      />
      <AttributesProvider>
        <div className="min-h-screen main-sec-adjust">
          {product.type?.slug === 'books' ? (
            <BookDetails product={product} />
          ) : (
            <Newdetails product={product} />
          )}
          {product.type?.slug !== 'books' &&
            product?.related_products?.length > 1 && (
              <div className="p-5 lg:p-14 xl:p-16">
                <RelatedProducts
                  products={product.related_products}
                  currentProductId={product.id}
                  gridClassName="lg:grid-cols-4 2xl:grid-cols-5 !gap-3"
                />
              </div>
            )}
        </div>
      </AttributesProvider>
    </>
  );
};

ProductPage.getLayout = getLayout;
export default ProductPage;
