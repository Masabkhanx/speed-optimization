// cart.context.tsx
import React, { useCallback } from 'react';
import { cartReducer, State, initialState } from './cart.reducer';
import { Item, getItem, inStock } from './cart.utils';
import { useLocalStorage } from '@/lib/use-local-storage';
import { CART_KEY } from '@/lib/constants';
import { useAtom } from 'jotai';
import { verifiedResponseAtom } from '@/store/checkout';
import { useGlobalSettings } from '@/framework/settings'; // Import here

interface CartProviderState extends State {
  addItemsToCart: (items: Item[]) => void;
  addItemToCart: (item: Item, quantity: number) => void;
  removeItemFromCart: (id: Item['id']) => void;
  clearItemFromCart: (id: Item['id']) => void;
  getItemFromCart: (id: Item['id']) => any | undefined;
  isInStock: (id: Item['id']) => boolean;
  resetCart: () => void;
  updateCartLanguage: (language: string) => void;
  updateItemQuantity: (id: Item['id'], quantity: number) => void;
  maxQuantityPerItem: number; // Add this
}

export const cartContext = React.createContext<CartProviderState | undefined>(
  undefined
);

cartContext.displayName = 'CartContext';

export const useCart = () => {
  const context = React.useContext(cartContext);
  if (context === undefined) {
    throw new Error(`useCart must be used within a CartProvider`);
  }
  return React.useMemo(() => context, [context]);
};

export const CartProvider: React.FC<{ children?: React.ReactNode; shopId?: string | number }> = (
  props
) => {
  const { shopId, ...rest } = props as any;
  const storageKey = `${CART_KEY}:${shopId ?? '1'}`;
  const [savedCart, saveCart] = useLocalStorage(
    storageKey,
    JSON.stringify(initialState)
  );
  
  // Get maxQuantity from global settings HERE, where hooks are allowed
  const { globalSettings } = useGlobalSettings();
  const maxQuantityPerItem = globalSettings?.maxQuantityPerItem ?? 5;
  
  const [state, dispatch] = React.useReducer(
    cartReducer,
    savedCart ? JSON.parse(savedCart) : initialState
  );
  const [, emptyVerifiedResponse] = useAtom(verifiedResponseAtom);
  
  React.useEffect(() => {
    emptyVerifiedResponse(null);
  }, [emptyVerifiedResponse, state]);

  React.useEffect(() => {
    saveCart(JSON.stringify(state));
  }, [state, saveCart]);

  // Pass maxQuantityPerItem to all actions that need it
  const addItemsToCart = (items: Item[]) =>
    dispatch({ type: 'ADD_ITEMS_WITH_QUANTITY', items, maxQuantity: maxQuantityPerItem });
  
  const addItemToCart = (item: Item, quantity: number) =>
    dispatch({ type: 'ADD_ITEM_WITH_QUANTITY', item, quantity, maxQuantity: maxQuantityPerItem });
  
  const removeItemFromCart = (id: Item['id']) =>
    dispatch({ type: 'REMOVE_ITEM_OR_QUANTITY', id });
  
  const clearItemFromCart = (id: Item['id']) =>
    dispatch({ type: 'REMOVE_ITEM', id });
  
  const getItemFromCart = useCallback(
    (id: Item['id']) => getItem(state.items, id),
    [state.items]
  );
  
  const isInStock = useCallback(
    (id: Item['id']) => inStock(state.items, id),
    [state.items]
  );
  
  const updateItemQuantity = (id: Item['id'], quantity: number) =>
    dispatch({ type: 'UPDATE_ITEM_QUANTITY', id, quantity, maxQuantity: maxQuantityPerItem });
  
  const updateCartLanguage = (language: string) =>
    dispatch({ type: 'UPDATE_CART_LANGUAGE', language });
  
  const resetCart = () => dispatch({ type: 'RESET_CART' });
  
  const value = React.useMemo(
    () => ({
      ...state,
      addItemsToCart,
      addItemToCart,
      removeItemFromCart,
      clearItemFromCart,
      getItemFromCart,
      isInStock,
      resetCart,
      updateCartLanguage,
      updateItemQuantity,
      maxQuantityPerItem, // Expose it
    }),
    [getItemFromCart, isInStock, state, maxQuantityPerItem]
  );
  
  return <cartContext.Provider value={value} {...rest} />;
};