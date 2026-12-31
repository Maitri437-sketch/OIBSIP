import { CUSTOMIZATION_OPTIONS } from './customizationOptions.js';

/**
 * Generates initial inventory records matching every Pizza Base, Sauce, Cheese,
 * and Vegetable used in our Custom Pizza Builder and Signature Pizza recipes.
 */
export const buildSeedInventory = () => [
  ...CUSTOMIZATION_OPTIONS.bases.map((item) => ({
    sku: item.id,
    name: item.name,
    category: 'base',
    stock: 45,
    unit: 'dough balls',
    lowStockThreshold: 12,
    unitPrice: item.price,
    isAvailable: true,
    alertSent: false,
  })),
  ...CUSTOMIZATION_OPTIONS.sauces.map((item) => ({
    sku: item.id,
    name: item.name,
    category: 'sauce',
    stock: 50,
    unit: 'ladles',
    lowStockThreshold: 15,
    unitPrice: item.price,
    isAvailable: true,
    alertSent: false,
  })),
  ...CUSTOMIZATION_OPTIONS.cheeses.map((item) => ({
    sku: item.id,
    name: item.name,
    category: 'cheese',
    stock: 42,
    unit: 'portions',
    lowStockThreshold: 12,
    unitPrice: item.price,
    isAvailable: true,
    alertSent: false,
  })),
  ...CUSTOMIZATION_OPTIONS.veggies.map((item, idx) => ({
    sku: item.id,
    name: item.name,
    category: 'vegetable',
    // Keep 2 items near threshold so admins immediately see low-stock visualization
    stock: idx === 0 ? 8 : idx === 8 ? 6 : 38,
    unit: 'servings',
    lowStockThreshold: 10,
    unitPrice: item.price,
    isAvailable: true,
    alertSent: false,
  })),
];
