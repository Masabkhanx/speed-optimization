import OrderList, { useSelectedOrder } from '@/components/orders/order-list';
import Seo from '@/components/seo/seo';
import ErrorMessage from '@/components/ui/error-message';
import { useOrders } from '@/framework/order';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import isEmpty from 'lodash/isEmpty';
import OrderDetails from '@/components/orders/order-details';
import OrderListMobile from '@/components/orders/order-list-mobile';
import NotFound from '@/components/ui/not-found';
import { getLayout as getSiteLayout } from '@/components/layouts/layout';
import DashboardSidebar from '@/components/dashboard/sidebar';
import { useRouter } from 'next/router';

export { getServerSideProps } from '@/framework/general.ssr';

function NoOrderFound() {
  return (
    <div className="my-auto flex h-[80vh] w-full items-center justify-center rounded bg-light p-5 md:p-8">
      <NotFound text="text-no-order-found" />
    </div>
  );
}
export default function OrdersPage() {
  const router = useRouter();
  const trackingNumberQuery = typeof router.query?.token === 'string' ? router.query.token : undefined;

  const {
    orders,
    isLoading,
    error,
    hasMore,
    loadMore,
    isLoadingMore,
    isFetching,
  } = useOrders({ trackingNumber: trackingNumberQuery });
  const [selectedOrder] = useSelectedOrder();
  const isLoadingStatus = !isLoading;  // Type-safe orders handling
    const ordersItem: any = orders;

  if (error) return <ErrorMessage message={error.message} />;

  if (isLoading && isEmpty(ordersItem)) {
    return (
      <div className="my-auto flex h-[80vh] w-full items-center justify-center rounded bg-light p-5 md:p-8">
        <Spinner simple className="w-10 h-10" />
      </div>
    );
  }

  if (!isLoading && isEmpty(ordersItem)) {
    return <NoOrderFound />;
  }
  return (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="t_myOrdersWrapper">
      <div className="t_myOrdersWrapper_main md:flex gap-3 py-6">
        {/* <div className="md:w-[300px] w-full shrink-0 t_myOrders_left"> */}
        <OrderList
          orders={ordersItem}
          isLoadingMore={isLoadingMore}
          loadMore={loadMore}
          hasMore={hasMore}
        />
        {/* </div> */}
        <div className="t_ordersWrapper t_myOrders_right">
          <div className="">
        {selectedOrder && (
          <OrderDetails
            order={
              ordersItem.find(
                (order: any) => String(order.id) === String(selectedOrder.id)
              ) || ordersItem[0]
            }
            loadingStatus={isLoadingStatus}
          />
        )}
      </div>
      </div>
      {/* <OrderListMobile
        isLoadingMore={isLoadingMore}
        onLoadMore={loadMore}
        hasNextPage={hasMore}
        orders={ordersItem}
        loadingStatus={isLoadingStatus}
      /> */}
      </div>

      </div>
    </>
  );
}

const getLayout = (page: React.ReactElement) =>
  getSiteLayout(
    <div >
      {/* <DashboardSidebar className="hidden shrink-0 ltr:mr-8 rtl:ml-8 xl:block xl:w-80" /> */}
      {page}
    </div>
  );

// OrdersPage.authenticationRequired = true;

OrdersPage.getLayout = getLayout;
