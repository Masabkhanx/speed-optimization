import { roundPrice } from './use-price';
export function formatOrderedProduct(product: any, settings: any, globalSettings:any, userCurrency:any) {

  const currencySettings = settings?.currencySettings;
  const currency_change = globalSettings?.currency_change;
  const actual_unit_price = currency_change && userCurrency
    ? roundPrice(product?.actual_price, userCurrency)
    : product?.actual_price;
  const actual_price = currency_change && userCurrency
    ? roundPrice(product?.actual_price * product?.quantity, userCurrency)
    : product?.actual_price * product?.quantity;

  return {
    product_id: product?.productId ? product?.productId : product?.id,
    ...(product?.variationId
      ? { variation_option_id: product?.variationId }
      : {}),
    order_quantity: product?.quantity,
    unit_price: product?.price,
    subtotal: product?.itemTotal,
    actual_price: actual_price,
    actual_unit_price: actual_unit_price,
    api_one_code: product?.api_one_code,
    api_two_code: product?.api_two_code,
    api_three_code: product?.api_three_code,
    subscriberId: product?.subscriberId,
   // order_id: product?.order_id,
  };
}
