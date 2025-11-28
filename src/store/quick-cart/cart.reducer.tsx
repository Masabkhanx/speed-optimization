import {
  Item,
  UpdateItemInput,
  addItemWithQuantity,
  removeItemOrQuantity,
  addItem,
  updateItem,
  removeItem,
  calculateUniqueItems,
  calculateItemTotals,
  calculateTotalItems,
  calculateTotal,
} from './cart.utils';
import { useGlobalSettings } from '@/framework/settings'; // Import hook

// Helper: Get max quantity from global settings or fallback
const getMaxQuantity = (): number => {
  try {
    // @ts-ignore - We'll access global settings safely
    const { globalSettings } = useGlobalSettings || {};
    console.log(globalSettings);
    return globalSettings?.maxQuantityPerItem ?? 5;
  } catch {
    return 3; // Fallback
  }
};

// Or if not using Jotai, pass via context or use a constant
const MAX_QUANTITY_PER_ITEM = 5; // Override with dynamic if needed

interface Metadata {
  [key: string]: any;
}

// ADD maxQuantity to these action types - NO REMOVALS
type Action =
  | { type: 'ADD_ITEMS_WITH_QUANTITY'; items: Item[]; maxQuantity?: number } // ADD maxQuantity
  | { type: 'ADD_ITEM_WITH_QUANTITY'; item: Item; quantity: number; maxQuantity?: number } // ADD maxQuantity
  | { type: 'REMOVE_ITEM_OR_QUANTITY'; id: Item['id']; quantity?: number }
  | { type: 'ADD_ITEM'; id: Item['id']; item: Item }
  | { type: 'UPDATE_ITEM'; id: Item['id']; item: UpdateItemInput }
  | { type: 'UPDATE_ITEM_QUANTITY'; id: Item['id']; quantity: number; maxQuantity?: number } // ADD maxQuantity
  | { type: 'REMOVE_ITEM'; id: Item['id'] }
  | { type: 'RESET_CART' }
  | { type: 'UPDATE_CART_LANGUAGE'; language: string };

export interface State {
  items: Item[];
  isEmpty: boolean;
  totalItems: number;
  totalUniqueItems: number;
  total: number;
  meta?: Metadata | null;
  language: string;
}

export const initialState: State = {
  items: [],
  isEmpty: true,
  totalItems: 0,
  totalUniqueItems: 0,
  total: 0,
  meta: null,
  language: 'en',
};

// Helper: Find item by cartItemId or id
const findItem = (items: Item[], id: string): Item | undefined => {
  return items.find(
    (item) => item.cartItemId === id || (!item.cartItemId && item.id === id)
  );
};

// Helper: Cap quantity
const capQuantity = (qty: number, max: number): number => {
  return Math.max(0, Math.min(qty, max));
};

export function cartReducer(state: State, action: Action): State {
  // ADD this helper function - NO REMOVALS
  const getMaxQuantity = (actionMaxQuantity?: number): number => {
    return actionMaxQuantity ?? (typeof useGlobalSettings === 'function' ? getMaxQuantity() : MAX_QUANTITY_PER_ITEM);
  };

  switch (action.type) {
    case 'ADD_ITEMS_WITH_QUANTITY': {
      // ADD this line - NO REMOVALS
      const MAX_QTY = getMaxQuantity(action.maxQuantity);
      let items = [...state.items];

      action.items.forEach((newItem:any) => {
        const existing = findItem(items, newItem.id);
        const currentQty = existing?.quantity || 0;
        const addQty = capQuantity(newItem.quantity, MAX_QTY);
        const totalQty = capQuantity(currentQty + addQty, MAX_QTY);

        if (existing) {
          items = items.map((i) =>
            findItem([i], newItem.id) ? { ...i, quantity: totalQty } : i
          );
        } else if (totalQty > 0) {
          items.push({ ...newItem, quantity: totalQty });
        }
      });

      return generateFinalState(state, items);
    }
    case 'ADD_ITEM_WITH_QUANTITY': {
      // ADD this line - NO REMOVALS
      const MAX_QTY = getMaxQuantity(action.maxQuantity);
      const existing = findItem(state.items, action.item.id);
      const currentQty = existing?.quantity || 0;
      const addQty = capQuantity(action.quantity, MAX_QTY);
      const totalQty = capQuantity(currentQty + addQty, MAX_QTY);

      let items: Item[];
      if (existing) {
        items = state.items.map((i) =>
          findItem([i], action.item.id) ? { ...i, quantity: totalQty } : i
        );
      } else {
        items = totalQty > 0
          ? [...state.items, { ...action.item, quantity: totalQty }]
          : state.items;
      }

      return generateFinalState(state, items);
    }

    case 'UPDATE_ITEM_QUANTITY': {
      // ADD this line - NO REMOVALS
      const MAX_QTY = getMaxQuantity(action.maxQuantity);
      const targetId = action.id;
      const rawQty = action.quantity;
      const cappedQty = capQuantity(rawQty, MAX_QTY);

      let items = state.items
        .map((item) => {
          const matches =
            item.cartItemId === targetId ||
            (!item.cartItemId && item.id === targetId);
          return matches ? { ...item, quantity: cappedQty } : item;
        })
        .filter((item:any) => item.quantity > 0); // Remove if 0

      return generateFinalState(state, items);
    }

    case 'REMOVE_ITEM_OR_QUANTITY': {
      const items = removeItemOrQuantity(
        state.items,
        action.id,
        action.quantity ?? 1
      );
      return generateFinalState(state, items);
    }

    case 'ADD_ITEM': {
      const items = addItem(state.items, action.item);
      return generateFinalState(state, items);
    }

    case 'REMOVE_ITEM': {
      const items = removeItem(state.items, action.id);
      return generateFinalState(state, items);
    }

    case 'UPDATE_ITEM': {
      const items = updateItem(state.items, action.id, action.item);
      return generateFinalState(state, items);
    }

    case 'UPDATE_CART_LANGUAGE': {
      return {
        ...initialState,
        language: action.language,
      };
    }

    case 'RESET_CART':
      return initialState;

    default:
      return state;
  }
}

const generateFinalState = (state: State, items: Item[]) => {
  const totalUniqueItems = calculateUniqueItems(items);
  return {
    ...state,
    items: calculateItemTotals(items),
    totalItems: calculateTotalItems(items),
    totalUniqueItems,
    total: calculateTotal(items),
    isEmpty: totalUniqueItems === 0,
  };
};