import React, { useEffect, useMemo, useState } from 'react';
import Seo from '@/components/seo/seo';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import ErrorMessage from '@/components/ui/error-message';
import { useOrders, useMyEsimsRest } from '@/framework/order';
import { useTranslation } from 'next-i18next';
import { getLayout as getSiteLayout } from '@/components/layouts/layout';
import NotFound from '@/components/ui/not-found';
import { useModalAction } from '@/components/ui/modal/modal.context';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { AUTH_TOKEN_KEY } from '@/lib/constants';
import dayjs from 'dayjs';

import { IoSaveOutline, IoCloseOutline } from 'react-icons/io5';
import { MdOutlineEdit } from 'react-icons/md';
import { GoPackageDependencies } from 'react-icons/go';
import { BsQrCodeScan } from 'react-icons/bs';
import { useQueryClient } from 'react-query';
import { API_ENDPOINTS } from '@/framework/client/api-endpoints';

import OrderNewVariation from '@/components/products/details/ordernewvariation';
import EsimList, { useSelectedEsim } from '@/components/esims/esim-list';

export { getServerSideProps } from '@/framework/general.ssr';

type EsimItem = {
  orderId: number | string;
  trackingNumber: string;
  product: any;
  detail: any; // order_esim_details row
};

function NoEsimFound() {
  return (
    <div className="my-auto flex h-[80vh] w-full items-center justify-center rounded bg-light p-5 md:p-8">
      <NotFound text="text-no-order-found" />
    </div>
  );
}

const formatLocalizedDate = (dateString: string, locale: string): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
};

export default function MyEsimsPage() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const queryClient = useQueryClient();
  // Prefer API-level my-esims endpoint; fallback to flattening orders if needed
  const { esims: esimsFromApi, isLoading: isLoadingEsims, error: esimsError } = useMyEsimsRest();
  const shouldEnableOrders =
    Boolean(esimsError) ||
    (!isLoadingEsims && (!Array.isArray(esimsFromApi) || esimsFromApi.length === 0));
  const {
    orders,
    isLoading: isOrdersLoading,
    error: ordersError,
  } = useOrders({ enabled: shouldEnableOrders });
  const { openModal } = useModalAction();
  // Must be called unconditionally before any early returns
  const [selectedEsim, setSelectedEsim] = useSelectedEsim();

  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editingName, setEditingName] = useState<string>('');
  const [isSavingName, setIsSavingName] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [topupSubscriberId, setTopupSubscriberId] = useState<string | number | null>(null);
  const [topupOrderId, setTopupOrderId] = useState<string | number | null>(null);
  const [topupProduct, setTopupProduct] = useState<any>(null);

  const esims: EsimItem[] = useMemo(() => {
    // Helper to dedupe by ICCID and sort
    const dedupeAndSort = (arr: any[]): EsimItem[] => {
      const seen = new Set<string>();
      const unique = arr.filter((item: any) => {
        const iccid = String(item?.detail?.iccid || '');
        if (seen.has(iccid)) return false;
        seen.add(iccid);
        return true;
      });
      return unique.sort((a: any, b: any) => {
        const orderA = Number(a?.orderId) || 0;
        const orderB = Number(b?.orderId) || 0;
        if (orderA !== orderB) {
          return orderB - orderA;
        }
        const detailA = Number(a?.detail?.id) || 0;
        const detailB = Number(b?.detail?.id) || 0;
        return detailB - detailA;
      });
    };

    if (Array.isArray(esimsFromApi) && esimsFromApi.length) {
      return dedupeAndSort(esimsFromApi as any[]);
    }
    if (!orders?.length) return [];
    const list: EsimItem[] = [];
    for (const o of orders as any[]) {
      const details = Array.isArray(o?.order_esim_details) ? o.order_esim_details : [];
      for (const d of details) {
        const product = Array.isArray(o?.products)
          ? o.products.find((p: any) => String(p.id) === String(d.product_id))
          : null;
        // No items relation in orders payload; rely on product
        const productName = product?.name || '';
        const isAvailable = product ? !product?.deleted_at : false;

        // Build a minimal product-like object for downstream usage
        const productForList = product || (productName
          ? { id: d.product_id, name: productName }
          : null);

        list.push({ orderId: o.id, trackingNumber: o.tracking_number, product: { ...(productForList || {}), isAvailable }, detail: d } as any);
      }
    }
    return dedupeAndSort(list as any[]);
  }, [esimsFromApi, orders]);

  const productLookup = useMemo(() => {
    const map = new Map<string, any>();
    if (!Array.isArray(orders)) return map;
    for (const order of orders as any[]) {
      const productList = Array.isArray(order?.products) ? order.products : [];
      for (const product of productList) {
        const id = product?.id;
        if (!id) continue;
        const key = String(id);
        if (map.has(key)) continue;
        map.set(key, product);
      }
    }
    return map;
  }, [orders]);

  // Helper: find enriched product (with variation_options) from orders by id
  const resolveFullProduct = (productId: any) => {
    if (!productId) return null;
    const cached = productLookup.get(String(productId));
    if (cached && Array.isArray(cached?.variation_options) && cached.variation_options.length) {
      return cached;
    }
    return null;
  };

  async function refreshAllPackages() {
    if (!esims.length) return;
    setIsRefreshing(true);
    try {
      const token = Cookies.get(AUTH_TOKEN_KEY);
      await Promise.all(
        esims
          .filter((e) => e?.detail?.subscriberId)
          .map((e) =>
            fetch(
              `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/subscriber/${e.detail.subscriberId}`,
              { headers: { Authorization: token ? `Bearer ${token}` : '' } }
            )
          )
      );
      // Refetch orders so packageDetail is up to date
      await queryClient.invalidateQueries([API_ENDPOINTS.ORDERS]);
      await queryClient.invalidateQueries([API_ENDPOINTS.MY_ESIMS]);
    } catch (_) {
      // noop; UI stays usable
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSaveEsimName(esimDetailId: string | number, trackingNumber: string) {
    if (!esimDetailId) return;
    setIsSavingName(true);
    try {
      const token = Cookies.get(AUTH_TOKEN_KEY);
      const res = await fetch(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/orders/updateesim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ id: esimDetailId, name: editingName }),
      });
      if (!res.ok) throw new Error(await res.text());
      // Optimistically update selected item name
      if (selectedEsim?.detail?.id === esimDetailId) {
        setSelectedEsim({
          ...(selectedEsim as any),
          detail: { ...(selectedEsim as any).detail, name: editingName },
        } as any);
      }
      // Invalidate caches so lists refresh
      await queryClient.invalidateQueries([API_ENDPOINTS.MY_ESIMS]);
      await queryClient.invalidateQueries([API_ENDPOINTS.ORDERS]);
      setEditingId(null);
      setEditingName('');
    } catch (_) {
      // swallow; page still usable
    } finally {
      setIsSavingName(false);
    }
  }

  // Keep top-up section in sync with current selection — show packages by default
  useEffect(() => {
    const item = (selectedEsim || esims[0]) as any;
    if (!item) return;
    setTopupSubscriberId(item?.detail?.subscriberId || null);
    setTopupOrderId(item?.orderId || null);
    const available = (item?.product as any)?.isAvailable !== false;
    const enriched = available ? resolveFullProduct(item?.product?.id) : null;
    setTopupProduct(available ? (enriched || item?.product || null) : null);
  }, [selectedEsim, esims]);

  function onEsimDeleted() {
    openModal('MOVE_TO_HOMEPAGE_MODAL', {});
  }

  function showQrCode(url: string) {
    openModal('OPEN_QRCODE_MODAL', { qrCodeUrl: url });
  }

  const hasApiEsims = Array.isArray(esimsFromApi) && esimsFromApi.length > 0;
  const hasOrderFallback = Array.isArray(orders) && orders.length > 0;
  const isPageLoading = isLoadingEsims || (shouldEnableOrders && isOrdersLoading);
  const blockingError =
    !isPageLoading && !hasApiEsims && !hasOrderFallback ? esimsError || ordersError : null;

  if (blockingError) return <ErrorMessage message={blockingError.message} />;
  if (isPageLoading) {
    return (
      <div className="my-auto flex h-[80vh] w-full items-center justify-center rounded bg-light p-5 md:p-8">
        <Spinner simple className="w-10 h-10" />
      </div>
    );
  }
  if (!esims.length) return <NoEsimFound />;
  const active = selectedEsim || esims[0];

  return (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="t_myOrdersWrapper">
        <div className="t_myOrdersWrapper_main md:flex gap-3 py-6">
          <EsimList items={esims} />
          <div className="t_ordersWrapper t_myOrders_right w-full">
          <div className="t_help_card_box bg-white t_usage_sec">
            <div className="t_status_title mb-6 flex justify-between items-center">
              <h4 className="text-xl font-semibold text-heading">{t('common:my-packages') || 'My eSIMs'}</h4>
              {/* <button
                className="t_btn t_btn_outlined t_btn_small text-xs"
                onClick={refreshAllPackages}
                disabled={isRefreshing}
              >
                {isRefreshing ? 'Refreshing...' : t('common:refresh') || 'Refresh'}
              </button> */}
            </div>
            {(() => {
              const item = active;
              if (!item) return null;
              let pkgDetail: any = {};
              try {
                pkgDetail = JSON.parse(item?.detail?.packageDetail || '{}');
              } catch (_) {}
              let esimStatusDetail: any = [];
              try {
                const parsed = JSON.parse(item?.detail?.esimStatus || '[]');
                esimStatusDetail = Array.isArray(parsed) ? parsed : [];
              } catch (_) {}
              const packages = pkgDetail?.packages || [];
              let simStatusText = (esimStatusDetail[0]?.status as string) || 'Active';
              simStatusText = simStatusText.toLowerCase();
              const s = simStatusText;
              const simStatusClass = s.includes('active') || s.includes('completed')
                ? 'active'
                : s.includes('processing')
                ? 'processing'
                : s.includes('pending')
                ? 'pending'
                : s.includes('delete') || s.includes('expired') || s.includes('failed') || s.includes('cancel')
                ? 'expired'
                : 'active';
                if(simStatusText){
                  simStatusText ='text-'+simStatusText;
                }

              return (
                <div className="t_usage_content border-b pt-0 last:border-0">
                  <div className="flex justify-between flex-wrap items-center gap-2 md:gap-4">
                    <div className="t_orderPrice">
                      <span>{t('common:esim-no')}</span>
                      <strong>{item?.detail?.iccid}</strong>
                    </div>
                    {/* Product name will be shown per package instead of here */}
                    <div className="t_orderPrice">
                      <span>{t('common:text-status')}</span>
                      <div>
                      <span className={`t_orderStatus ${simStatusClass}`}> {t(simStatusText)} </span>
                      </div>
                    </div>

                    <div className="t_orderPrice t_renameSimNameCell">
                      <span>{t('common:text-name')}</span>
                      <div className="t_renameSimNameSec">
                        {editingId === item.detail?.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              className="border rounded px-2 py-1 text-sm t_renameSimInput"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              placeholder={t('text-my-esims')}
                            />
                            <button
                              className="t_btn t_btn_outlined t_btn_small text-xs"
                              onClick={() => handleSaveEsimName(item.detail?.id, item.trackingNumber)}
                              disabled={isSavingName}
                            >
                              <IoSaveOutline />
                            </button>
                            <button
                              className="t_btn t_btn_outlined t_btn_small text-xs"
                              onClick={() => {
                                setEditingId(null);
                                setEditingName('');
                              }}
                              disabled={isSavingName}
                            >
                              <IoCloseOutline />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <strong>{item?.detail?.name || 'My eSIM'}</strong>
                            <span
                              className="text-xs p-1 bg-transparent cursor-pointer"
                              onClick={() => {
                                setEditingId(item.detail?.id);
                                setEditingName(item?.detail?.name || '');
                              }}
                            >
                              <MdOutlineEdit />
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="t_orderPrice t_qrTopup_cell">
                      <div className="flex justify-end items-center gap-2">
                        <div>
                        <span className='pb-[4px]'>{t('text-recharge')}</span>
                        <button
                          className="t_btn t_btn_outlined capitalize t_btn_small text-xs"
                          onClick={() => {
                            if (esimStatusDetail[0]?.status === 'Delete') {
                              onEsimDeleted();
                              return;
                            }
                            // Prevent recharge if product is no longer available
                            if ((item?.product as any)?.isAvailable === false) {
                              onEsimDeleted();
                              return;
                            }
                            setTopupSubscriberId(item.detail?.subscriberId);
                            setTopupOrderId(item.orderId);
                            const enriched = resolveFullProduct(item?.product?.id);
                            setTopupProduct(enriched || item.product);
                            document.getElementById('topup-section')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          <GoPackageDependencies />
                        </button>
                        </div>
                        <div>
                        <span className='pb-[4px]'>{t('text-qr-code')}</span>
                        <button
                          className="t_btn t_btn_outlined t_btn_small text-xs capitalize"
                          onClick={() => showQrCode(item?.detail?.urlQrCode)}
                        >
                          <BsQrCodeScan />
                        </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    {packages.length > 0
                      ? packages.map((pkg: any, pIndex: number) => {
                          const totalData = pkg?.pckdatabyte || 0;
                          const usedData = pkg?.useddatabyte || 0;
                          const percentage = totalData > 0 ? ((usedData / totalData) * 100).toFixed(0) : '0';
                          const expiryDate = dayjs(pkg?.tsassigned).add(pkg?.perioddays, 'days');
                          const formattedDate = formatLocalizedDate(
                            expiryDate.toDate().toISOString(),
                            router.locale || 'en'
                          );

                          return (
                            <div
                              key={pIndex}
                              className="flex flex-wrap justify-between gap-2 md:gap-4 pb-4 mb-4 last:mb-0 border-b last:border-0 first:pt-6"
                            >
                              <div className="t_orderPrice w-full">
                                <strong>
                                  {item?.product?.name || ''}
                                  {(item?.product as any)?.isAvailable === false ? (
                                    <span className="ml-2 text-xs text-red-500">(t('common:text-not-available-anymore'))</span>
                                  ) : null}
                                </strong>
                              </div>
                              <div className="t_orderPrice">
                                <span>{t('common:text-status')}</span>
                                <div>
                                  <span className={`t_orderStatus ${pkg?.active ? 'active' : 'expired'}`}>
                                    {pkg?.active ? t('common:text-active') : t('common:text-inactive')}
                                  </span>
                                </div>
                              </div>
                              <div className="t_orderPrice">
                                <span>{t('common:product-data')}</span>
                                <strong>{pkg ? `${(totalData / 1024 / 1024 / 1024).toFixed(0)} GB` : '-'}</strong>
                              </div>
                              <div className="t_orderPrice">
                                <span>{t('text-card-expiry')}</span>
                                <strong>{formattedDate}</strong>
                              </div>
                              <div className="t_orderPrice w-full md:w-auto">
                                <span>
                                  {t('common:text-data-used')}
                                </span>
                                <div className="t_dataUsage_mbs_box">
                                  <div className="t_dataUsage_progress">
                                    <div className="t_dataUsage_progress_bar" style={{ width: `${percentage}%` }}></div>
                                  </div>
                                  <div className="t_dataUsage_mbs_row pt-1 flex justify-between items-center">
                                    <small className="text-xs">
                                      {(usedData / 1024 / 1024).toFixed(0)}/{(totalData / 1024 / 1024).toFixed(0)} MBs
                                    </small>
                                    <em className="text-xs not-italic">{percentage}% {t('text-used')}</em>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      : null}
                  </div>
                </div>
              );
            })()}
          </div>
          <div id="topup-section" className="t_help_card_box pb-3">
            <h4 className="text-base font-semibold mb-3 popup_package_heading border-none pb-0 mb-0">
              {t('product-available')}
            </h4>
            {topupProduct && topupSubscriberId && (
             <div>
              <OrderNewVariation
                item={topupProduct}
                popup={true}
                variation_options={topupProduct?.variation_options || []}
                subscriberId={topupSubscriberId as any}
                order_id={topupOrderId as any}
              />
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </>
  );
}

const getLayout = (page: React.ReactElement) =>
  getSiteLayout(
    <div>
      {page}
    </div>
  );

MyEsimsPage.getLayout = getLayout;
