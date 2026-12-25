import margheritaImg from '../assets/pizzas/margherita.jpg';
import truffleImg from '../assets/pizzas/truffle_mushroom.jpg';
import pepperoniImg from '../assets/pizzas/fiery_pepperoni.jpg';
import smokyBbqImg from '../assets/pizzas/smoky_bbq.jpg';
import pestoImg from '../assets/pizzas/pesto_garden.jpg';
import fourCheeseImg from '../assets/pizzas/four_cheese.jpg';

export const pizzaImages = {
  margherita: margheritaImg,
  truffle_mushroom: truffleImg,
  fiery_pepperoni: pepperoniImg,
  smoky_bbq: smokyBbqImg,
  pesto_garden: pestoImg,
  four_cheese: fourCheeseImg,
};

export const getPizzaImage = (pizza) => {
  if (pizza?.imageUrl && pizza.imageUrl.startsWith('http')) {
    return pizza.imageUrl;
  }
  return pizzaImages[pizza?.imageKey] || margheritaImg;
};

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
