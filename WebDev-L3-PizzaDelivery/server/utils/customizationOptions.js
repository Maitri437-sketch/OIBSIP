/**
 * Single source of truth for Custom Pizza Builder options.
 * Both the frontend studio UI and server-side price validation read from here
 * so clients can NEVER tamper with ingredient prices.
 */
export const CUSTOMIZATION_OPTIONS = {
  bases: [
    {
      id: 'base-sourdough',
      name: '48h Sourdough Neapolitan',
      price: 219,
      tag: 'Chef Pick',
      description: 'Slow-fermented blistered dough with airy cornicione rim',
      crustColor: '#C98A4B',
      rimColor: '#9E5B24',
    },
    {
      id: 'base-thin-crispy',
      name: 'Thin Crispy Artisan',
      price: 199,
      tag: 'Light',
      description: 'Roman-style crisp cracker crust that folds cleanly',
      crustColor: '#D6A469',
      rimColor: '#B57B3E',
    },
    {
      id: 'base-cheese-burst',
      name: 'Cheese Burst Rim',
      price: 279,
      tag: 'Indulgent',
      description: 'Molten cheddar-mozzarella cream tucked inside the crust',
      crustColor: '#C8843F',
      rimColor: '#A96223',
    },
    {
      id: 'base-multigrain',
      name: 'Whole Multigrain Hearth',
      price: 229,
      tag: 'Wholesome',
      description: 'Nutty flax, oat & stone-ground whole wheat blend',
      crustColor: '#9E6E44',
      rimColor: '#764D29',
    },
    {
      id: 'base-gluten-free',
      name: 'Gluten-Free Almond Crust',
      price: 269,
      tag: 'GF',
      description: 'Crisp almond-flour & herb base baked on a dedicated deck',
      crustColor: '#C7A06E',
      rimColor: '#9B7445',
    },
    {
      id: 'base-hand-tossed',
      name: 'Classic Hand-Tossed',
      price: 189,
      tag: 'Classic',
      description: 'Soft, pillowy everyday favorite with brushed garlic butter',
      crustColor: '#CFA063',
      rimColor: '#A8753B',
    },
  ],

  sauces: [
    {
      id: 'sauce-san-marzano',
      name: 'San Marzano Tomato',
      price: 45,
      spice: 0,
      description: 'Bright crushed Italian plum tomatoes with sweet basil',
      color: '#B91C1C',
    },
    {
      id: 'sauce-garlic-white',
      name: 'Roasted Garlic White',
      price: 65,
      spice: 0,
      description: 'Velvety parmesan-bechamel infused with caramelized garlic',
      color: '#EFE3C8',
    },
    {
      id: 'sauce-basil-pesto',
      name: 'Genovese Basil Pesto',
      price: 79,
      spice: 0,
      description: 'Stone-ground basil, pine nuts, olive oil & aged hard cheese',
      color: '#2F6F37',
    },
    {
      id: 'sauce-smoky-bbq',
      name: 'Smoky Ember BBQ',
      price: 59,
      spice: 1,
      description: 'Rich amber smoked-paprika glaze with a tangy finish',
      color: '#7C2D12',
    },
    {
      id: 'sauce-arrabbiata',
      name: 'Spicy Arrabbiata',
      price: 55,
      spice: 3,
      description: 'Fiery Calabrian chili-tomato reduction with toasted garlic',
      color: '#991B1B',
    },
    {
      id: 'sauce-truffle-cream',
      name: 'Black Truffle Cream',
      price: 99,
      spice: 0,
      description: 'Decadent earthy mushroom velouté with white pepper',
      color: '#D6C7B2',
    },
  ],

  cheeses: [
    {
      id: 'cheese-mozzarella',
      name: 'Buffalo Mozzarella',
      price: 65,
      description: 'Signature creamy stretch that blisters golden',
      color: '#FFF6D8',
    },
    {
      id: 'cheese-burrata',
      name: 'Fresh Burrata',
      price: 109,
      description: 'Rich stracciatella-filled Italian cream center',
      color: '#FFFDF5',
    },
    {
      id: 'cheese-smoked-gouda',
      name: 'Smoked Gouda',
      price: 85,
      description: 'Buttery wood-smoked richness with golden melt',
      color: '#F5C469',
    },
    {
      id: 'cheese-fontina',
      name: 'Aged Fontina',
      price: 89,
      description: 'Nutty alpine melting cheese with delicate aroma',
      color: '#F9DFA0',
    },
    {
      id: 'cheese-parmesan',
      name: 'Parmigiano Crisps',
      price: 75,
      description: 'Sharp 24-month aged umami crunch finished warm',
      color: '#EAD29B',
    },
  ],

  veggies: [
    { id: 'veg-mushroom', name: 'Cremini Mushrooms', price: 49, color: '#9C7B5C' },
    { id: 'veg-jalapeno', name: 'Charred Jalapeños', price: 39, color: '#2F855A' },
    { id: 'veg-olive', name: 'Kalamata Olives', price: 45, color: '#231F26' },
    { id: 'veg-cherry-tomato', name: 'Cherry Tomatoes', price: 45, color: '#E11D48' },
    { id: 'veg-red-onion', name: 'Caramelized Onions', price: 35, color: '#9D4EDD' },
    { id: 'veg-bell-pepper', name: 'Roasted Bell Peppers', price: 39, color: '#F59E0B' },
    { id: 'veg-spinach', name: 'Baby Spinach', price: 35, color: '#22543D' },
    { id: 'veg-sweet-corn', name: 'Charred Sweet Corn', price: 35, color: '#FACC15' },
    { id: 'veg-artichoke', name: 'Marinated Artichokes', price: 69, color: '#A3B18A' },
    { id: 'veg-basil', name: 'Fresh Sweet Basil', price: 29, color: '#16A34A' },
  ],
};

/**
 * Validates selected ingredient IDs against the trusted server catalog
 * and computes the authoritative unit price.
 */
export function resolveCustomPizzaSelection({ baseId, sauceId, cheeseIds = [], veggieIds = [] }) {
  const base = CUSTOMIZATION_OPTIONS.bases.find((item) => item.id === baseId);
  if (!base) {
    return { valid: false, message: 'Please select a valid pizza base.' };
  }

  const sauce = CUSTOMIZATION_OPTIONS.sauces.find((item) => item.id === sauceId);
  if (!sauce) {
    return { valid: false, message: 'Please select a valid sauce.' };
  }

  const uniqueCheeseIds = [...new Set(Array.isArray(cheeseIds) ? cheeseIds : [])];
  if (uniqueCheeseIds.length === 0) {
    return { valid: false, message: 'Please select at least one cheese option.' };
  }

  const cheeses = uniqueCheeseIds
    .map((id) => CUSTOMIZATION_OPTIONS.cheeses.find((item) => item.id === id))
    .filter(Boolean);

  if (cheeses.length !== uniqueCheeseIds.length) {
    return { valid: false, message: 'One or more selected cheeses are invalid.' };
  }

  const uniqueVeggieIds = [...new Set(Array.isArray(veggieIds) ? veggieIds : [])];
  const veggies = uniqueVeggieIds
    .map((id) => CUSTOMIZATION_OPTIONS.veggies.find((item) => item.id === id))
    .filter(Boolean);

  if (veggies.length !== uniqueVeggieIds.length) {
    return { valid: false, message: 'One or more selected vegetables are invalid.' };
  }

  const stripOption = ({ id, name, price }) => ({ id, name, price });

  const unitPrice =
    base.price +
    sauce.price +
    cheeses.reduce((sum, item) => sum + item.price, 0) +
    veggies.reduce((sum, item) => sum + item.price, 0);

  return {
    valid: true,
    base: stripOption(base),
    sauce: stripOption(sauce),
    cheeses: cheeses.map(stripOption),
    veggies: veggies.map(stripOption),
    unitPrice,
  };
}
