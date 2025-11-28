export interface Item {
  id: string | number;
  price: number;
  quantity?: number;
  stock?: number;
  sku?: number;
  cartItemId?: string | number; // Unique identifier for cart items
  productId?: string | number; // Original product ID for variations
  variationId?: string | number; // Variation ID if applicable
  actual_price?: number;
  api_one_code: string | number;
  api_two_code: string | number;
  api_three_code: string | number;
  [key: string]: any;
  subscriberId? : any;
  order_id? : any;
}

export interface UpdateItemInput extends Partial<Omit<Item, "id">> {}

// Helper function to check if two items are identical (same product with same variations)
function areItemsIdentical(item1: Item, item2: Item): boolean {
  // Compare the main ID (which includes variation for variation products)
  if (item1.id !== item2.id) return false;
  
  // For variation products, also compare productId and variationId
  if (item1.productId && item2.productId) {
    if (item1.productId !== item2.productId) return false;
    if (item1.variationId !== item2.variationId) return false;
  }
  
  // Compare other relevant properties that make items unique
  const relevantProps = ['unit', 'language', 'is_digital', 'sku', 'shop_id'];
  for (const prop of relevantProps) {
    if (item1[prop] !== item2[prop]) return false;
  }
  
  return true;
}

export function addItemWithQuantity(
  items: Item[],
  item: Item,
  quantity: number
) {
  if (quantity <= 0)
    throw new Error("cartQuantity can't be zero or less than zero");
  
  // Find existing identical item
  const existingItemIndex = items.findIndex(existingItem => 
    areItemsIdentical(existingItem, item)
  );

  /*console.log('Adding item to cart:', {
    itemId: item.id,
    itemName: item.name,
    quantity,
    existingItemIndex,
    existingItems: items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity }))
  });*/

  if (existingItemIndex > -1) {
    // Update quantity of existing item
    const newItems = [...items];
    const oldQuantity = newItems[existingItemIndex].quantity!;
    newItems[existingItemIndex] = {
      ...newItems[existingItemIndex],
      quantity: oldQuantity + quantity
    };
    
    /*console.log('Updated existing item quantity:', {
      oldQuantity,
      newQuantity: newItems[existingItemIndex].quantity,
      itemName: item.name
    });*/
    
    return newItems;
  }
  
  // Add as new item if no identical item found
  const newItem = { ...item, quantity, cartItemId: Date.now() + Math.random() };
  /*
  console.log('Added new item to cart:', {
    itemId: newItem.id,
    itemName: newItem.name,
    cartItemId: newItem.cartItemId,
    quantity: newItem.quantity
  });*/
  
  return [...items, newItem];
}

export function removeItemOrQuantity(
  items: Item[],
  id: Item["id"],
  quantity: number
) {
  return items.reduce((acc: Item[], item) => {
    if (item.cartItemId === id || (item.id === id && !item.cartItemId)) {
      const newQuantity = item.quantity! - quantity;

      return newQuantity > 0
        ? [...acc, { ...item, quantity: newQuantity }]
        : [...acc];
    }
    return [...acc, item];
  }, []);
}

// Simple CRUD for Item
export function addItem(items: Item[], item: Item) {
  return [...items, item];
}

export function getItem(items: Item[], id: Item["id"]) {
  return items.find((item) => item.cartItemId === id || (item.id === id && !item.cartItemId));
}

export function updateItem(
  items: Item[],
  id: Item["id"],
  item: UpdateItemInput
) {
  return items.map((existingItem) =>
    existingItem.cartItemId === id || (existingItem.id === id && !existingItem.cartItemId) 
      ? { ...existingItem, ...item } 
      : existingItem
  );
}

export function removeItem(items: Item[], id: Item["id"]) {
  return items.filter((existingItem) => 
    existingItem.cartItemId !== id && !(existingItem.id === id && !existingItem.cartItemId)
  );
}

export function inStock(items: Item[], id: Item["id"]) {
  const item = getItem(items, id);
  if (item) return item["quantity"]! < item["stock"]!;
  return false;
}

export const calculateItemTotals = (items: Item[]) =>
  items.map((item) => ({
    ...item,
    itemTotal: item.price * item.quantity!,
  }));

export const calculateTotal = (items: Item[]) =>
  items.reduce((total, item) => total + item.quantity! * item.price, 0);

export const calculateTotalItems = (items: Item[]) =>
  items.reduce((sum, item) => sum + item.quantity!, 0);

export const calculateUniqueItems = (items: Item[]) => items.length;

interface PriceValues {
  totalAmount: number;
  tax: number;
  shipping_charge: number;
}

export const calculatePaidTotal = (
  { totalAmount, tax, shipping_charge }: PriceValues,
  discount?: number
) => {
  let paidTotal = totalAmount + tax + shipping_charge;
  if (discount) {
    paidTotal = paidTotal - discount;
  }
  return paidTotal;
};