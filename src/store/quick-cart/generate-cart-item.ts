import { Shop } from '@/types';
import isEmpty from 'lodash/isEmpty';
interface Item {
  id: string | number;
  name: string;
  slug: string;
  image: {
    thumbnail: string;
    [key: string]: unknown;
  };
  price: number;
  sale_price?: number;
  quantity?: number;
  sku?: number;
  [key: string]: unknown;
  language: string;
  in_flash_sale: boolean;
  shop: Shop;
  shop_id?: string;
}
interface Variation {
  id: string | number;
  title: string;
  price: number;
  sale_price?: number;
  quantity: number;
  [key: string]: unknown;
}
export function generateCartItem(item: Item, variation: Variation) {
  const {
    id,
    name,
    slug,
    image,
    price,
    sale_price,
    quantity,
    sku,
    unit,
    is_digital,
    language,
    in_flash_sale,
    shop,
    shop_id,
    actual_price,
    subscriberId,
    order_id,
  } = item;
  if (!isEmpty(variation)) {
    return {
      id: `${id}.${variation.id}`,
      productId: id,
      name: `${name} - ${variation.title}`,
      slug,
      unit,
      sku: variation?.sku,
      is_digital: variation?.is_digital,
      stock: variation.quantity,
      price: Number(
        variation.sale_price ? variation.sale_price : variation.price,
      ),
      image: image?.thumbnail,
      variationId: variation.id,
      api_one_code: variation?.api_one_code,
      api_two_code: variation?.api_two_code,
      api_three_code: variation?.api_three_code,
      language,
      in_flash_sale,
      shop_id: shop?.id || shop_id ,
      actual_price,
      subscriberId,
      order_id,
    };
  }
  return {
    id,
    name,
    slug,
    unit,
    sku: variation?.sku,
    is_digital,
    image: image?.thumbnail,
    stock: quantity,
    price: Number(sale_price ? sale_price : price),
    language,
    in_flash_sale,
    shop_id: shop?.id||shop_id,
    actual_price,
    subscriberId,
    order_id,
  };
}
