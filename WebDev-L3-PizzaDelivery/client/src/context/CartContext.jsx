import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'crust_craft_day1_cart_v1';

const CartContext = createContext(null);

/**
 * Day 1 Cart Preview Context (persisted in localStorage).
 * In Day 2 this will sync seamlessly with the authenticated MongoDB Cart API.
 */
export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const addItem = (pizza, quantity = 1) => {
    const key = pizza.slug || pizza._id;
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          _id: pizza._id,
          slug: pizza.slug,
          name: pizza.name,
          price: pizza.price,
          imageKey: pizza.imageKey,
          imageUrl: pizza.imageUrl || '',
          size: pizza.size || '12" Artisan',
          isVeg: pizza.isVeg,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 699 ? 0 : 49;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax;
    return { count, subtotal, deliveryFee, tax, total };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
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
