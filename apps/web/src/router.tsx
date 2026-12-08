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

  const isCampaignRoute =
    location.pathname.startsWith('/black-friday') ||
    location.pathname.startsWith('/campaign/') ||
    location.pathname.startsWith('/c/') ||
    location.pathname.startsWith('/offer');

  return (
    <div className="relative min-h-screen text-[#F2EFE9]">
      {!isAdminChromeHidden && <LuxuryBackdrop />}
      <div className="relative z-10">
        {!isAdminChromeHidden && <Navbar />}
        <Outlet />
        {!isAdminChromeHidden && <Footer />}
      </div>
      {!isAdminChromeHidden && isCampaignRoute && <BlackFridayModal />}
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

const campaignSlugRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/campaign/$slug',
  component: BlackFridayPage,
});

const campaignShortRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/c/$slug',
  component: BlackFridayPage,
});

const offerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/offer',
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
    const activeCmp =
      (state.campaigns || []).find((c) => c.status === 'فعال') || state.campaigns?.[0];
    const targetPath =
      activeCmp && activeCmp.slug && activeCmp.slug !== 'black-friday-1405'
        ? `/campaign/${encodeURIComponent(activeCmp.slug)}`
        : '/offer';
    window.location.replace(
      `${targetPath}?utm_source=${encodeURIComponent(code)}&utm_medium=banner${
        activeCmp?.slug ? `&utm_campaign=${encodeURIComponent(activeCmp.slug)}` : ''
      }`
    );
  }, [code, navigate]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[#EAD8B0]">
      در حال انتقال به صفحه طرح ویژه کلینیک آویدا...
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
  campaignSlugRoute,
  campaignShortRoute,
  offerRoute,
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
