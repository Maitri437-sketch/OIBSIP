import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import CartDrawer from '../components/pizza/CartDrawer';

const MainLayout = () => (
  <div className="relative flex min-h-screen flex-col overflow-x-clip bg-charcoal-900 text-cream-100">
    <div className="noise-overlay pointer-events-none fixed inset-0 -z-10 opacity-35" />
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <CartDrawer />
  </div>
);

export default MainLayout;
