import Button from '@/components/ui/button';
import Scrollbar from '@/components/ui/scrollbar';
import { useTranslation } from 'next-i18next';
import OrderCard from './order-card';
import { atom, useAtom } from 'jotai';
import { useEffect } from 'react';
import type { Order } from '@/types';

const selectedOrderAtom = atom<Order | null>(null);
export function useSelectedOrder() {
  return useAtom(selectedOrderAtom);
}

export default function OrderList({
  orders,
  hasMore,
  isLoadingMore,
  loadMore,
}: {
  orders: Order[];
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
}) {
  const { t } = useTranslation('common');
  const [selectedOrder, setSelectedOrder] = useSelectedOrder();
  useEffect(() => {
    if (!orders?.length) return;

    // Normalize id type for comparison
    const isSelectedInList = selectedOrder
      ? orders.some((o: any) => String(o?.id) === String((selectedOrder as any)?.id))
      : false;

    // Select first when nothing selected, or when previous selection is not in current list
    if (!selectedOrder || !isSelectedInList) {
      setSelectedOrder(orders[0]);
    }
  }, [orders, selectedOrder, setSelectedOrder]);

  return (
    // <div className="h-[80vh] min-h-[670px] w-full ltr:pr-5 rtl:pl-5 md:w-1/3 md:shrink-0 ltr:lg:pr-8 rtl:lg:pl-8">
      <div className="md:w-[300px] w-full shrink-0 t_myOrders_left">
          <div className="t_myOrders_left_content md:sticky z-10 top-[6.75rem]">
        <h3 className="t_status_title mb-6 flex justify-between items-center">
          <strong>{t('profile-sidebar-orders')}</strong>
        </h3>
        {/* <Scrollbar className="w-full" style={{ height: 'calc(100% - 80px)' }}> */}
          <div className="t_myOrders_left_inner">
            {orders.map((order: any, index: number) => (
              <OrderCard
                key={index}
                order={order}
                onClick={() => setSelectedOrder(order)}
                isActive={order?.id === selectedOrder?.id}
              />
            ))}

            {hasMore && (
              <div className="mt-8 flex justify-center lg:mt-6 t_myOrders_left_loadeMore">
                <Button
                  loading={isLoadingMore}
                  onClick={loadMore}
                  className="h-11 text-sm font-semibold md:text-base"
                >
                  {t('text-load-more')}
                </Button>
              </div>
            )}
          </div>
        {/* </Scrollbar> */}
      </div>
    </div>
  );
}
