import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import ErrorBoundary from './components/common/ErrorBoundary';
import PresentationBar from './components/common/PresentationBar';
import { LoadingSkeleton } from './components/common/StatusStates';
import { PresentationProvider } from './context/PresentationContext';
import { checkHealth } from './services/api';

// Route-level code splitting for optimal bundle performance (Part 11)
const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const NationalMapPage = lazy(() => import('./pages/NationalMapPage'));
const MaharashtraPage = lazy(() => import('./pages/MaharashtraPage'));
const DistrictDetailPage = lazy(() => import('./pages/DistrictDetailPage'));
const PuneAnalysisPage = lazy(() => import('./pages/PuneAnalysisPage'));
const SamruddhiPage = lazy(() => import('./pages/SamruddhiPage'));
const HighwayRouteSimulatorPage = lazy(() => import('./pages/HighwayRouteSimulatorPage'));
const ForecastingPage = lazy(() => import('./pages/ForecastingPage'));
const SiteRecommendationsPage = lazy(() => import('./pages/SiteRecommendationsPage'));
const GridAndCleanEnergyPage = lazy(() => import('./pages/GridAndCleanEnergyPage'));
const DataManagementPage = lazy(() => import('./pages/DataManagementPage'));
const MethodologyPage = lazy(() => import('./pages/MethodologyPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

export function App() {
  const [backendStatus, setBackendStatus] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const verifyBackend = async () => {
      try {
        const status = await checkHealth();
        setBackendStatus(status);
      } catch (err) {
        console.warn('Backend health check notice:', err);
      }
    };
    verifyBackend();
  }, []);

  return (
    <PresentationProvider>
      <div className="flex flex-col min-h-screen bg-canvas text-ink">
        <ScrollToTop />

        {/* Sticky Government Header */}
        <Navbar
          backendStatus={backendStatus}
          isSynthetic={backendStatus?.data_mode?.is_synthetic_demo ?? false}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />

        {/* Workspace Container: Sidebar Rail + Scrollable Analytical Canvas */}
        <div className="flex flex-1 min-w-0 relative">
          <Sidebar
            mobileMenuOpen={mobileMenuOpen}
            onCloseMobileMenu={() => setMobileMenuOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col justify-between bg-canvas">
            <main className="flex-1 min-w-0">
              <ErrorBoundary>
                <Suspense fallback={<LoadingSkeleton cards={4} showMap={false} message="Loading analytical module..." />}>
                  <Routes>
                    <Route path="/" element={<OverviewPage backendStatus={backendStatus} />} />
                    <Route path="/national-map" element={<NationalMapPage />} />
                    <Route path="/maharashtra" element={<MaharashtraPage />} />
                    <Route path="/districts" element={<MaharashtraPage />} />
                    <Route path="/districts/:districtName" element={<DistrictDetailPage />} />
                    <Route path="/maharashtra/districts/:districtName" element={<DistrictDetailPage />} />
                    <Route path="/pune-grid" element={<PuneAnalysisPage />} />
                    <Route path="/pune" element={<PuneAnalysisPage />} />
                    <Route path="/samruddhi-corridor" element={<SamruddhiPage />} />
                    <Route path="/samruddhi" element={<SamruddhiPage />} />
                    <Route path="/route-planner" element={<HighwayRouteSimulatorPage />} />
                    <Route path="/simulator" element={<HighwayRouteSimulatorPage />} />
                    <Route path="/forecasting" element={<ForecastingPage />} />
                    <Route path="/site-recommendations" element={<SiteRecommendationsPage />} />
                    <Route path="/recommendations" element={<SiteRecommendationsPage />} />
                    <Route path="/grid-and-clean-energy" element={<GridAndCleanEnergyPage />} />
                    <Route path="/clean-energy" element={<GridAndCleanEnergyPage />} />
                    <Route path="/data-management" element={<DataManagementPage />} />
                    <Route path="/methodology" element={<MethodologyPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>

            <PresentationBar />
            <Footer backendStatus={backendStatus} />
          </div>
        </div>
      </div>
    </PresentationProvider>
  );
}

export default App;
