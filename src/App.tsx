import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './components/AppLayout';
import { WelcomePage } from './pages/WelcomePage';
import { HomePage } from './pages/HomePage';
import { ScannerPage } from './pages/ScannerPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductBattlePage } from './pages/ProductBattlePage';
import { BetterPicksPage } from './pages/BetterPicksPage';
import { ReceiptScannerPage } from './pages/ReceiptScannerPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const HomeOrWelcome: React.FC = () => {
  const { settings } = useApp();
  if (!settings.hasCompletedOnboarding) {
    return <Navigate to="/welcome" replace />;
  }
  return <HomePage />;
};

const AppRoutes: React.FC = () => (
  <BrowserRouter>
    <ScrollToTop />
    <Routes>
      <Route path="/welcome" element={<WelcomePage />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomeOrWelcome />} />
        <Route path="/scan" element={<ScannerPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/compare" element={<ProductBattlePage />} />
        <Route path="/better-picks" element={<BetterPicksPage />} />
        <Route path="/receipt" element={<ReceiptScannerPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
