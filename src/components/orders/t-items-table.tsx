import React from "react";
import { useTranslation } from "next-i18next";
import usePrice from "@/lib/use-price";
import Image from 'next/image';
type TItemsTableProps = {
  order: any;
};

type ProductItemProps = {
  product: any;
};

const ProductItem: React.FC<ProductItemProps> = ({ product }) => {
  const { t } = useTranslation("common");

  const { price: itemPrice } = usePrice({
    amount:
      product.pivot?.unit_price || product.sale_price || product.price || 0,
          currencyCode : product?.currency ?? 0,
  });

  const { price: totalPrice } = usePrice({
    amount:
      (product.pivot?.unit_price ||
        product.sale_price ||
        product.price ||
        0) * (product.pivot?.order_quantity || 1),
         currencyCode : product?.currency ?? 0,
  });

  let name = product.name;
  if (product?.pivot?.variation_option_id) {
    const variationTitle = product?.variation_options?.find(
      (vo: any) => vo?.id === product?.pivot?.variation_option_id
    )?.title;
    if (variationTitle) {
      name = `${name} - ${variationTitle}`;
    }
  }

  return (
    <label className="t_dataCard">
      <div className="t_dataCard_title flex flex-col justify-center items-center gap-1 pb-3">
        <span className="block mb-2">
          {product.image?.thumbnail ? (
            <div className="relative flex h-16 w-16 shrink-0 overflow-hidden">
              <Image
              className="trelo-image-fx"
                src={product.image.thumbnail}
                alt={product.name}
                fill
               
              />
            </div>
          ) : (
            <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="M10 2L3 7V18H17V7L10 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </span>

        <strong className="text-base font-bold whitespace-nowrap overflow-hidden text-ellipsis block max-w-full">
          {name}
        </strong>
        <div className="t_dataCard_price text-2xl font-bold">
          {itemPrice}
          <span className="font-normal text-xs"></span>
        </div>
      </div>

      <div className="t_dataCard_dataVal flex flex-col justify-beteen gap-1">
        <div className="flex justify-between gap-3 items-center">
          <span className="font-normal text-xs flex gap-2 items-center">
            {t("text-quantity")}:
          </span>
          <span className="text-sm font-bold">
            {product.pivot?.order_quantity || 1}
          </span>
        </div>
        <div className="flex justify-between gap-3 items-center">
          <span className="font-normal text-xs flex gap-2 items-center">
            {t("text-price")}:
          </span>
          <span className="text-sm font-bold">{itemPrice}</span>
        </div>
      </div>
    </label>
  );
};

const TItemsTable: React.FC<TItemsTableProps> = ({ order }) => {
  if (!order?.products || order.products.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No items found in this order.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {order.products.map((product: any, index: number) => (
        <ProductItem key={index} product={{ ...product, currency: order?.currency }} />
      ))}
    </div>
  );
};

export default TItemsTable;
