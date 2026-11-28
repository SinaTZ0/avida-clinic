import React, { useEffect } from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from '@tanstack/react-router';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BlackFridayModal } from './components/BlackFridayModal';
import { LabkhandyarChat } from './components/LabkhandyarChat';
import { LuxuryBackdrop } from './components/LuxuryBackdrop';
import { FallingBalloons } from './components/FallingBalloons';
import { HomePage } from './routes/HomePage';
import { BlackFridayPage } from './routes/BlackFridayPage';
import { ServicesPage } from './routes/ServicesPage';
import { ServiceDetailPage } from './routes/ServiceDetailPage';
import { TestimonialsPage } from './routes/TestimonialsPage';
import { GalleryPage } from './routes/GalleryPage';
import { AboutPage } from './routes/AboutPage';
import { ContactPage } from './routes/ContactPage';
import { PrivacyPage } from './routes/PrivacyPage';
import { AuthPage } from './routes/AuthPage';
import { AdminCampaignPage } from './routes/AdminCampaignPage';
import {
  captureUrlTrackingSource,
  loadCampaignState,
  saveCampaignState,
} from './data/campaignStore';

const RootLayout: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    captureUrlTrackingSource();
  }, [location.search]);
  const isAdminChromeHidden =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/auth') ||
    (typeof window !== 'undefined' && window.location.hostname.startsWith('admin.'));

  return (
    <div className="relative min-h-screen text-[#F5F0E6]">
      {!isAdminChromeHidden && <LuxuryBackdrop />}
      {!isAdminChromeHidden && <FallingBalloons />}
      <div className="relative z-10">
        {!isAdminChromeHidden && <Navbar />}
        <Outlet />
        {!isAdminChromeHidden && <Footer />}
      </div>
      {!isAdminChromeHidden && <BlackFridayModal />}
      {!isAdminChromeHidden && <LabkhandyarChat />}
    </div>
  );
};

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const blackFridayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/black-friday',
  component: BlackFridayPage,
});

const servicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/services',
  component: ServicesPage,
});

const serviceDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/services/$serviceId',
  component: ServiceDetailPage,
});

const testimonialsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/testimonials',
  component: TestimonialsPage,
});

const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/gallery',
  component: GalleryPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
});

const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact',
  component: ContactPage,
});

const contactUsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact-us',
  component: ContactPage,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy',
  component: PrivacyPage,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth',
  component: AuthPage,
});

const adminCampaignRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/campaign',
  component: AdminCampaignPage,
});

const AdRedirectComponent: React.FC = () => {
  const { code } = useParams({ from: '/go/ad/$code' });
  const navigate = useNavigate();

  useEffect(() => {
    const state = loadCampaignState();
    saveCampaignState({
      ...state,
      ads: state.ads.map((a) => (a.code === code ? { ...a, clicks: a.clicks + 1 } : a)),
    });
    fetch(`/api/campaign/ad-click/${encodeURIComponent(code)}`, { method: 'POST' }).catch(() => {});
    window.location.replace(`/black-friday?utm_source=${encodeURIComponent(code)}&utm_medium=banner`);
  }, [code, navigate]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[#EAD8B0]">
      در حال انتقال به صفحه جشنواره بلک فرایدی...
    </div>
  );
};

const adRedirectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/go/ad/$code',
  component: AdRedirectComponent,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  blackFridayRoute,
  servicesRoute,
  serviceDetailRoute,
  testimonialsRoute,
  galleryRoute,
  aboutRoute,
  contactRoute,
  contactUsRoute,
  privacyRoute,
  authRoute,
  adminCampaignRoute,
  adRedirectRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
