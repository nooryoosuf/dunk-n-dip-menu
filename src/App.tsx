import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { BottomOrderBar } from './components/BottomOrderBar';
import { Footer } from './components/Footer';
import { SearchOverlay } from './components/SearchOverlay';
import { ProductBottomSheet } from './components/ProductBottomSheet';
import { OrderSheet } from './components/OrderSheet';
import { ProductSheetProvider } from './context/ProductSheetContext';
import { MenuFilterProvider } from './context/MenuFilterContext';
import { MenuDataProvider } from './context/MenuDataContext';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { ProductPage } from './pages/ProductPage';
import { HalfAndHalfPage } from './pages/HalfAndHalfPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  const [searchOpen, setSearchOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);

  useEffect(() => {
    if (isAdmin) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAdmin]);

  if (isAdmin) {
    return (
      <>
        <ScrollToTop />
        <AdminPage />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#2A1810]">
      <ScrollToTop />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:categorySlug" element={<MenuPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/half-and-half" element={<HalfAndHalfPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />

      <BottomOrderBar onOpenOrder={() => setOrderOpen(true)} />

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ProductBottomSheet />
      <OrderSheet open={orderOpen} onClose={() => setOrderOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MenuDataProvider>
        <MenuFilterProvider>
          <ProductSheetProvider>
            <AppShell />
          </ProductSheetProvider>
        </MenuFilterProvider>
      </MenuDataProvider>
    </BrowserRouter>
  );
}
