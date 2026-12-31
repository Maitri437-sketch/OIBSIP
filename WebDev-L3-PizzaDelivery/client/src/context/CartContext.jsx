import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  addServerCartItem,
  clearServerCart,
  fetchServerCart,
  mergeServerCart,
  removeServerCartItem,
  updateServerCartCustomItem,
  updateServerCartQuantity,
} from '../services/api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'crust_craft_cart_v2';

const CartContext = createContext(null);

const calculateSummary = (items) => {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 699 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;
  return { count, subtotal, deliveryFee, tax, total };
};

const readLocalCart = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const writeLocalCart = (items) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota issues
  }
};

/**
 * Dual-mode Cart Context:
 * - Guest users: seamless localStorage cart (including custom pizzas & edit flow)
 * - Signed-in users: automatically merges guest items into MongoDB and syncs every action
 */
export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState(readLocalCart);
  const [isOpen, setIsOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncedUserId, setSyncedUserId] = useState(null);
  const prevAuthRef = useRef(false);

  // Sync guest cart with MongoDB cart when signing in
  useEffect(() => {
    const syncOnLogin = async () => {
      if (isAuthenticated && user?.id) {
        if (syncedUserId === user.id) return;
        setSyncing(true);
        try {
          const guestItems = readLocalCart();
          const res =
            guestItems.length > 0
              ? await mergeServerCart(guestItems)
              : await fetchServerCart();
          setItems(res.data?.items || []);
          writeLocalCart([]);
          setSyncedUserId(user.id);
        } catch {
          // Keep current local items if backend temporarily unreachable
        } finally {
          setSyncing(false);
        }
      } else if (prevAuthRef.current && !isAuthenticated) {
        // User signed out — return to clean guest cart
        setItems([]);
        setSyncedUserId(null);
        writeLocalCart([]);
      }
      prevAuthRef.current = isAuthenticated;
    };

    syncOnLogin();
  }, [isAuthenticated, user?.id, syncedUserId]);

  // Persist guest cart locally
  useEffect(() => {
    if (!isAuthenticated) {
      writeLocalCart(items);
    }
  }, [items, isAuthenticated]);

  const addItem = useCallback(
    async (pizza, quantity = 1) => {
      const slug = pizza.slug || pizza._id;
      if (isAuthenticated) {
        const res = await addServerCartItem({
          itemType: 'standard',
          slug,
          quantity,
        });
        setItems(res.data?.items || []);
        return;
      }

      setItems((prev) => {
        const existing = prev.find((item) => item.key === slug);
        if (existing) {
          return prev.map((item) =>
            item.key === slug ? { ...item, quantity: Math.min(25, item.quantity + quantity) } : item
          );
        }
        return [
          ...prev,
          {
            key: slug,
            itemType: 'standard',
            pizzaId: pizza._id,
            slug,
            name: pizza.name,
            price: pizza.price,
            imageKey: pizza.imageKey || 'margherita',
            imageUrl: pizza.imageUrl || '',
            size: pizza.size || '12" Artisan Hand-Stretched',
            isVeg: pizza.isVeg,
            quantity,
          },
        ];
      });
    },
    [isAuthenticated]
  );

  const addCustomPizza = useCallback(
    async ({ label, base, sauce, cheeses, veggies, unitPrice, quantity = 1 }) => {
      if (isAuthenticated) {
        const res = await addServerCartItem({
          itemType: 'custom',
          label,
          quantity,
          customization: {
            baseId: base.id,
            sauceId: sauce.id,
            cheeseIds: cheeses.map((c) => c.id),
            veggieIds: veggies.map((v) => v.id),
          },
        });
        setItems(res.data?.items || []);
        return;
      }

      const key = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setItems((prev) => [
        ...prev,
        {
          key,
          itemType: 'custom',
          name: label || `Custom ${base.name}`,
          price: unitPrice,
          imageKey: 'margherita',
          imageUrl: '',
          size: '12" Custom Hand-Crafted',
          isVeg: true,
          quantity,
          customization: {
            base: { id: base.id, name: base.name, price: base.price },
            sauce: { id: sauce.id, name: sauce.name, price: sauce.price },
            cheeses: cheeses.map(({ id, name, price }) => ({ id, name, price })),
            veggies: veggies.map(({ id, name, price }) => ({ id, name, price })),
          },
        },
      ]);
    },
    [isAuthenticated]
  );

  const updateCustomPizza = useCallback(
    async (itemKey, { label, base, sauce, cheeses, veggies, unitPrice, quantity = 1 }) => {
      if (isAuthenticated) {
        const res = await updateServerCartCustomItem(itemKey, {
          label,
          quantity,
          customization: {
            baseId: base.id,
            sauceId: sauce.id,
            cheeseIds: cheeses.map((c) => c.id),
            veggieIds: veggies.map((v) => v.id),
          },
        });
        setItems(res.data?.items || []);
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.key === itemKey
            ? {
                ...item,
                name: label || `Custom ${base.name}`,
                price: unitPrice,
                quantity,
                customization: {
                  base: { id: base.id, name: base.name, price: base.price },
                  sauce: { id: sauce.id, name: sauce.name, price: sauce.price },
                  cheeses: cheeses.map(({ id, name, price }) => ({ id, name, price })),
                  veggies: veggies.map(({ id, name, price }) => ({ id, name, price })),
                },
              }
            : item
        )
      );
    },
    [isAuthenticated]
  );

  const updateQuantity = useCallback(
    async (key, delta) => {
      const target = items.find((i) => i.key === key);
      if (!target) return;
      const nextQty = target.quantity + delta;

      if (isAuthenticated) {
        const res = await updateServerCartQuantity(key, nextQty);
        setItems(res.data?.items || []);
        return;
      }

      setItems((prev) =>
        prev
          .map((item) => (item.key === key ? { ...item, quantity: Math.min(25, nextQty) } : item))
          .filter((item) => item.quantity > 0)
      );
    },
    [items, isAuthenticated]
  );

  const removeItem = useCallback(
    async (key) => {
      if (isAuthenticated) {
        const res = await removeServerCartItem(key);
        setItems(res.data?.items || []);
        return;
      }
      setItems((prev) => prev.filter((item) => item.key !== key));
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      const res = await clearServerCart();
      setItems(res.data?.items || []);
      return;
    }
    setItems([]);
  }, [isAuthenticated]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchServerCart();
      setItems(res.data?.items || []);
    } catch {
      // Ignore transient errors
    }
  }, [isAuthenticated]);

  const summary = useMemo(() => calculateSummary(items), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        syncing,
        syncedToServer: Boolean(isAuthenticated && syncedUserId === user?.id),
        addItem,
        addCustomPizza,
        updateCustomPizza,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
