import type { NextPageWithLayout, Settings } from '@/types';
import type { InferGetServerSidePropsType } from 'next';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { scroller } from 'react-scroll';
import HomeLayout from '@/components/layouts/_home';
import Seo from '@/components/seo/seo';
import { useWindowSize } from '@/lib/use-window-size';
import { getServerSideProps } from '@/framework/home-pages.ssr';
import { useType } from '@/framework/type';
import { useTranslation } from 'next-i18next';
import Button from '@/components/ui/button';

export { getServerSideProps };

const CartCounterButton = dynamic(
  () => import('@/components/cart/cart-counter-button'),
  { ssr: false },
);
const Classic = dynamic(() => import('@/components/layouts/classic'));
const Standard = dynamic(() => import('@/components/layouts/standard'));
const Newdesign = dynamic(() => import('@/components/layouts/new_design'));
const Modern = dynamic(() => import('@/components/layouts/modern'));
const Minimal = dynamic(() => import('@/components/layouts/minimal'));
const Compact = dynamic(() => import('@/components/layouts/compact'));

const MAP_LAYOUT_TO_GROUP: Record<string, any> = {
  classic: Classic,
  modern: Modern,
  standard: Standard,
  new_design: Newdesign,
  minimal: Minimal,
  compact: Compact,
  default: Classic,
};

const ShopHomePage: NextPageWithLayout<
  InferGetServerSidePropsType<typeof getServerSideProps>
> = ({ variables, layout }) => {
  const { query, locale, push } = useRouter();
  const { width } = useWindowSize();
  const { type } = useType(variables.types.type);
  const { t } = useTranslation('common');
  const shopId = query.id as string;

  useEffect(() => {
    if (query.text || query.category) {
      scroller.scrollTo('grid', {
        smooth: true,
        offset: -110,
      });
    }
  }, [query.text, query.category]);

  const Component = MAP_LAYOUT_TO_GROUP[layout];
  return (
    <>
      <Seo title={type?.name} url={type?.slug} images={type?.banners} />
      {/* Shop design indicator with back to default button */}
      <div className="bg-blue-50 border-b border-blue-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-sm text-blue-800">
            Viewing with Shop {shopId} design theme
          </span>
          <Button
            variant="outline"
            size="small"
            onClick={() => push('/')}
            className="text-xs"
          >
            {t('text-reset-to-default')}
          </Button>
        </div>
      </div>
      <Component variables={variables} />
      {/* {!['compact', 'minimal'].includes(layout) && width > 1023 && (
        <CartCounterButton />
      )} */}
    </>
  );
};

ShopHomePage.getLayout = function getLayout(page) {
  return <HomeLayout layout={page.props.layout}>{page}</HomeLayout>;
};

export default ShopHomePage;