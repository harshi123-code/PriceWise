import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "./components/AppShell";
import LoadingSpinner from "./components/LoadingSpinner";
import "./App.css";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProductComparisonPage = lazy(() => import("./pages/ProductComparisonPage"));
const PricePredictionPage = lazy(() => import("./pages/PricePredictionPage"));
const AlternativeFinderPage = lazy(() => import("./pages/AlternativeFinderPage"));
const ReviewIntelligencePage = lazy(() => import("./pages/ReviewIntelligencePage"));
const SmartBasketPage = lazy(() => import("./pages/SmartBasketPage"));
const LocationPricingPage = lazy(() => import("./pages/LocationPricingPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));

function WorkspaceRoute() {
  const location = useLocation();
  if (localStorage.getItem("pricewise.demoSession") !== "active") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Suspense fallback={<LoadingSpinner label="Opening workspace..." />}><AppShell /></Suspense>;
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Suspense fallback={<LoadingSpinner label="Opening sign-in..." />}><LoginPage /></Suspense>} />
      <Route element={<WorkspaceRoute />}>
        <Route index element={<DashboardPage />} />
        <Route path="comparison" element={<ProductComparisonPage />} />
        <Route path="prediction" element={<PricePredictionPage />} />
        <Route path="alternatives" element={<AlternativeFinderPage />} />
        <Route path="reviews" element={<ReviewIntelligencePage />} />
        <Route path="basket" element={<SmartBasketPage />} />
        <Route path="location-pricing" element={<LocationPricingPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
