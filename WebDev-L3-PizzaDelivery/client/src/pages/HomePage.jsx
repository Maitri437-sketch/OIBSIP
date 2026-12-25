import { useCallback, useEffect, useState } from 'react';
import HeroSection from '../components/home/HeroSection';
import FeaturedPizzasSection from '../components/home/FeaturedPizzasSection';
import CraftStorySection from '../components/home/CraftStorySection';
import BuilderTeaserSection from '../components/home/BuilderTeaserSection';
import PizzaQuickViewModal from '../components/pizza/PizzaQuickViewModal';
import { fetchPizzas } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const HomePage = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');
  const [notice, setNotice] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedPizza, setSelectedPizza] = useState(null);

  const { addItem } = useCart();
  const { showToast } = useToast();

  const loadPizzas = useCallback(async (category = 'All') => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchPizzas(
        category === 'All' ? { featured: 'true' } : { category }
      );
      setPizzas(response.data || []);
      setSource(response.source || '');
      setNotice(response.notice || '');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPizzas(activeCategory);
  }, [activeCategory, loadPizzas]);

  const handleAddToCart = (pizza, qty = 1) => {
    addItem(pizza, qty);
    showToast(`Added ${qty}× ${pizza.name} to your box`, 'success');
  };

  return (
    <>
      <HeroSection />
      <FeaturedPizzasSection
        pizzas={pizzas}
        loading={loading}
        error={error}
        source={source}
        notice={notice}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onRetry={() => loadPizzas(activeCategory)}
        onQuickView={setSelectedPizza}
        onAddToCart={handleAddToCart}
      />
      <BuilderTeaserSection />
      <CraftStorySection />

      <PizzaQuickViewModal
        pizza={selectedPizza}
        onClose={() => setSelectedPizza(null)}
        onAddToCart={handleAddToCart}
      />
    </>
  );
};

export default HomePage;
