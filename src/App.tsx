import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Camera,
  Coffee,
  Film,
  MessageSquareQuote,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { CAFE_IMAGES, INITIAL_STORE_DATA } from './data/cafeSeed.ts';
import type {
  AdminUserProfile,
  CafeOrder,
  IntegrationStatus,
  MediaAsset,
  MenuItem,
  Reservation,
  SiteConfig,
} from './types/cafe.ts';
import { sanitizeSafeUrl } from './utils/urlSafety.ts';
import { Navbar } from './components/Navbar.tsx';
import { PageHeader } from './components/PageHeader.tsx';
import { HeroSlider } from './components/HeroSlider.tsx';
import { AboutSection, TrustStrip, WhyChooseUsSection } from './components/AboutSection.tsx';
import { MenuSection } from './components/MenuSection.tsx';
import { VideoExperience } from './components/VideoExperience.tsx';
import { ReviewsSection } from './components/ReviewsSection.tsx';
import { TeamSection } from './components/TeamSection.tsx';
import { GallerySection } from './components/GallerySection.tsx';
import { ReservationSection } from './components/ReservationSection.tsx';
import { Footer } from './components/Footer.tsx';
import { OrderDrawer } from './components/OrderDrawer.tsx';
import type { BagLineItem } from './components/OrderDrawer.tsx';
import { FloatingWidgets } from './components/FloatingWidgets.tsx';
import { LegalPage } from './components/LegalPages.tsx';
import { CustomSectionsRenderer } from './components/CustomSectionsRenderer.tsx';
import { AdminLoginPage } from './components/AdminLoginPage.tsx';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage.tsx';
import { ResilientImage } from './components/ResilientImage.tsx';

const DEFAULT_INTEGRATION_STATUS: IntegrationStatus = {
  geminiConfigured: false,
  whatsappWebhookConfigured: false,
  emailWebhookConfigured: false,
};

const HOME_PAGE_DIRECTORY = [
  {
    path: '/about',
    number: '01',
    kicker: 'Our Heritage',
    title: 'About Kahani Cafe',
    description: 'Read our origin story, roasting mission, daily cafe rhythm, and vision.',
    cta: 'Read Our Story',
    icon: BookOpen,
    cardBg: 'bg-[#F3E6D3] border-[#D8BFA3] text-[#30251F]',
    iconBg: 'bg-[#5C3A21] text-[#D9A441]',
    kickerColor: 'text-[#8C4A27]',
    ctaColor: 'text-[#5C3A21]',
  },
  {
    path: '/menu',
    number: '02',
    kicker: 'Coffee, Kitchen & Sweets',
    title: 'Explore Our Menu',
    description: 'Browse signature coffees, fresh beverages, wood-fired plates, and desserts.',
    cta: 'Browse Full Menu',
    icon: Coffee,
    cardBg: 'bg-[#231A15] border-[#3E2514] text-white',
    iconBg: 'bg-[#D9A441] text-[#231A15]',
    kickerColor: 'text-[#D9A441]',
    ctaColor: 'text-[#D9A441]',
  },
  {
    path: '/why-choose-us',
    number: '03',
    kicker: 'The Kahani Standard',
    title: 'Why Guests Choose Us',
    description: 'Six pillars of fresh ingredients, single-origin beans, hygiene, and warmth.',
    cta: 'View Our Standards',
    icon: ShieldCheck,
    cardBg: 'bg-[#2E3B30] border-[#425344] text-white',
    iconBg: 'bg-[#E5B85B] text-[#1E261F]',
    kickerColor: 'text-[#E5B85B]',
    ctaColor: 'text-[#E5B85B]',
  },
  {
    path: '/experience',
    number: '04',
    kicker: 'Cinema Lounge Tour',
    title: 'Watch the Experience',
    description: 'Play our interactive multi-chapter visual tour of brewing, kitchen prep, and lounge.',
    cta: 'Watch Video Tour',
    icon: Film,
    cardBg: 'bg-[#3E2514] border-[#5C3A21] text-white',
    iconBg: 'bg-white/15 text-[#D9A441]',
    kickerColor: 'text-[#D9A441]',
    ctaColor: 'text-[#D9A441]',
  },
  {
    path: '/reviews',
    number: '05',
    kicker: 'Guest Voices',
    title: 'Customer Reviews',
    description: 'Explore guest stories from morning espresso regulars and brunch hosts.',
    cta: 'Read Guest Stories',
    icon: MessageSquareQuote,
    cardBg: 'bg-[#EAD6BE] border-[#C9AD8B] text-[#30251F]',
    iconBg: 'bg-[#8C4A27] text-white',
    kickerColor: 'text-[#7A3B1E]',
    ctaColor: 'text-[#7A3B1E]',
  },
  {
    path: '/team',
    number: '06',
    kicker: 'Leadership & Craft',
    title: 'Founders & Team',
    description: 'Meet the head roaster, general manager, and executive pastry chef.',
    cta: 'Meet the Team',
    icon: Users,
    cardBg: 'bg-[#6B3522] border-[#82452E] text-white',
    iconBg: 'bg-[#F5C16C] text-[#30251F]',
    kickerColor: 'text-[#F5C16C]',
    ctaColor: 'text-[#F5C16C]',
  },
  {
    path: '/gallery',
    number: '07',
    kicker: 'Visual Exhibition',
    title: 'Cafe Photo Gallery',
    description: 'Filter through dining room architecture, coffee pours, and celebration plates.',
    cta: 'Open Photo Gallery',
    icon: Camera,
    cardBg: 'bg-white border-[#D8BFA3] text-[#30251F]',
    iconBg: 'bg-[#30251F] text-[#D9A441]',
    kickerColor: 'text-[#5C3A21]',
    ctaColor: 'text-[#5C3A21]',
  },
  {
    path: '/reserve',
    number: '08',
    kicker: 'Visit or Book Online',
    title: 'Reserve & Contact',
    description: 'Find directions on Google Maps, opening hours, or book a table online.',
    cta: 'Book or Contact',
    icon: CalendarCheck,
    cardBg: 'bg-[#F6E4C1] border-[#D9A441]/60 text-[#30251F]',
    iconBg: 'bg-[#5C3A21] text-white',
    kickerColor: 'text-[#5C3A21]',
    ctaColor: 'text-[#30251F]',
  },
] as const;

function normalizePath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

function isAdminRoute(path: string): boolean {
  return (
    path === '/admin' ||
    path === '/admin/login' ||
    path === '/admin/dashboard' ||
    path === '/crm'
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [menu, setMenu] = useState<MenuItem[]>(INITIAL_STORE_DATA.menu);
  const [media, setMedia] = useState<MediaAsset[]>(INITIAL_STORE_DATA.media);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [orders, setOrders] = useState<CafeOrder[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(INITIAL_STORE_DATA.siteConfig);
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus>(
    DEFAULT_INTEGRATION_STATUS
  );

  // Admin auth state held exclusively in JS memory (never localStorage/sessionStorage)
  const [authChecked, setAuthChecked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile | null>(null);

  const [bag, setBag] = useState<BagLineItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [toastText, setToastText] = useState('');

  const loadAdminDashboard = useCallback(async (token: string | null) => {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/admin/dashboard', { headers });
    if (!res.ok) return;
    const data = (await res.json()) as {
      menu?: MenuItem[];
      reservations?: Reservation[];
      orders?: CafeOrder[];
      media?: MediaAsset[];
      siteConfig?: SiteConfig;
      integrationStatus?: IntegrationStatus;
      profile?: AdminUserProfile;
      envManagedAuth?: boolean;
    };
    if (Array.isArray(data.menu)) setMenu(data.menu);
    if (Array.isArray(data.reservations)) setReservations(data.reservations);
    if (Array.isArray(data.orders)) setOrders(data.orders);
    if (Array.isArray(data.media)) setMedia(data.media);
    if (data.siteConfig) setSiteConfig(data.siteConfig);
    if (data.integrationStatus) setIntegrationStatus(data.integrationStatus);
    if (data.profile) setAdminProfile(data.profile);
    if (typeof data.envManagedAuth === 'boolean') setEnvConfigured(data.envManagedAuth);
  }, []);

  // Load public CMS bootstrap & verify whether a Remember-Me cookie session already exists
  useEffect(() => {
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.menu)) setMenu(data.menu);
        if (Array.isArray(data.media)) setMedia(data.media);
        if (data.siteConfig) setSiteConfig(data.siteConfig);
        if (data.integrationStatus) setIntegrationStatus(data.integrationStatus);
      })
      .catch(() => {
        // Fallback to initial seed state if server temporarily unavailable
      });

    fetch('/api/admin/auth-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((status: {
        needsSetup?: boolean;
        envConfigured?: boolean;
        authenticated?: boolean;
        profile?: AdminUserProfile | null;
      } | null) => {
        if (!status) return;
        setNeedsSetup(Boolean(status.needsSetup));
        setEnvConfigured(Boolean(status.envConfigured));
        if (status.authenticated && status.profile) {
          setAdminProfile(status.profile);
          void loadAdminDashboard(null);
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadAdminDashboard]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic SEO Title, Description, Keywords, OG & Schema.org sync per page & CMS settings
  useEffect(() => {
    const city = siteConfig.city;
    const seo = siteConfig.seo;
    const pageMeta: Record<string, { title: string; desc: string }> = {
      '/': {
        title: (seo.siteTitleTemplate || `Kahani Cafe – Best Cafe in {city}`).replace(/\{city\}/g, city),
        desc: seo.defaultDescription,
      },
      '/about': {
        title: `${siteConfig.pages.about.bannerTitle} | Kahani Cafe ${city}`,
        desc: siteConfig.pages.about.bannerSubtitle,
      },
      '/menu': {
        title: `${siteConfig.pages.menu.bannerTitle} | Kahani Cafe ${city}`,
        desc: siteConfig.pages.menu.bannerSubtitle,
      },
      '/why-choose-us': {
        title: `${siteConfig.whyChooseUs.heading} | Kahani Cafe`,
        desc: siteConfig.whyChooseUs.subtitle,
      },
      '/experience': {
        title: `${siteConfig.videos.heading} | Kahani Cafe`,
        desc: siteConfig.videos.subtitle,
      },
      '/reviews': {
        title: `${siteConfig.reviews.heading} | Kahani Cafe ${city}`,
        desc: siteConfig.reviews.subtitle,
      },
      '/team': {
        title: `Meet the Founder & Team | Kahani Cafe ${city}`,
        desc: `Meet the founder, general manager, and executive pastry chef behind Kahani Cafe.`,
      },
      '/gallery': {
        title: `${siteConfig.pages.gallery.bannerTitle} | Kahani Cafe ${city}`,
        desc: siteConfig.pages.gallery.bannerSubtitle,
      },
      '/reserve': {
        title: `Reserve a Table Online | Kahani Cafe ${city}`,
        desc: `Book your table online at Kahani Cafe in ${city} for coffee dates, brunches, or private celebrations.`,
      },
      '/contact': {
        title: `${siteConfig.pages.contact.bannerTitle} | Kahani Cafe ${city}`,
        desc: siteConfig.pages.contact.bannerSubtitle,
      },
      '/privacy-policy': {
        title: `${siteConfig.pages.privacy.sectionHeading} | Kahani Cafe`,
        desc: siteConfig.pages.privacy.bannerSubtitle,
      },
      '/terms-and-conditions': {
        title: `${siteConfig.pages.terms.sectionHeading} | Kahani Cafe`,
        desc: siteConfig.pages.terms.bannerSubtitle,
      },
      '/refund-policy': {
        title: `${siteConfig.pages.refund.sectionHeading} | Kahani Cafe`,
        desc: siteConfig.pages.refund.bannerSubtitle,
      },
      '/admin': {
        title: `Admin Panel | Kahani Cafe CMS`,
        desc: `Authorized CMS Dashboard for managing Kahani Cafe pages, menu, reservations, and SEO.`,
      },
      '/admin/login': {
        title: `Admin Sign In | Kahani Cafe CMS`,
        desc: `Sign in to Kahani Cafe Admin Panel.`,
      },
      '/admin/dashboard': {
        title: `Admin Dashboard | Kahani Cafe CMS`,
        desc: `Manage Kahani Cafe website pages, menu, gallery, reviews, reservations, and settings.`,
      },
      '/crm': {
        title: `Admin Panel | Kahani Cafe CMS`,
        desc: `Manage Kahani Cafe operations and website content.`,
      },
    };

    const meta = pageMeta[currentPath] || pageMeta['/'];
    document.title = meta.title;

    const setMetaTag = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el && content) el.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', meta.desc);
    setMetaTag('meta[name="keywords"]', seo.keywords);
    setMetaTag('meta[property="og:title"]', seo.ogTitle || meta.title);
    setMetaTag('meta[property="og:description"]', seo.ogDescription || meta.desc);

    const schemaEl = document.getElementById('kahani-schema-ld');
    if (schemaEl) {
      schemaEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': ['CafeOrCoffeeShop', 'Restaurant', 'LocalBusiness'],
        name: siteConfig.brandName,
        description: meta.desc,
        telephone: siteConfig.phone,
        email: siteConfig.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteConfig.address,
          addressLocality: siteConfig.city,
        },
        servesCuisine: seo.cuisineTypes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        priceRange: seo.priceRange || '₹₹',
      });
    }
  }, [currentPath, siteConfig]);

  const navigate = (rawPath: string, sectionId?: string) => {
    const clean = normalizePath(sanitizeSafeUrl(rawPath, '/'));
    if (clean !== currentPath) {
      window.history.pushState({}, '', clean);
      setCurrentPath(clean);
    }

    window.setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  };

  const handleAdminAuthenticated = ({
    token,
    profile,
  }: {
    token: string;
    profile: AdminUserProfile;
  }) => {
    setAdminToken(token);
    setAdminProfile(profile);
    setNeedsSetup(false);
    void loadAdminDashboard(token);
    navigate('/admin/dashboard');
  };

  const handleAdminLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAdminToken(null);
    setAdminProfile(null);
    setReservations([]);
    setOrders([]);
    navigate('/admin/login');
  };

  const handleOrderItem = (item: MenuItem) => {
    setBag((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    setToastText(`Added ${item.name} to your order bag.`);
    window.setTimeout(() => setToastText(''), 3200);
  };

  // --- PROTECTED ADMIN ROUTES ---
  if (isAdminRoute(currentPath)) {
    if (!authChecked) {
      return (
        <div className="min-h-screen bg-[#1F1611] text-[#FFF8EF] flex items-center justify-center p-6">
          <div className="text-center space-y-2">
            <p className="font-heading text-lg font-bold text-[#D9A441]">KAHANI CAFE ADMIN</p>
            <p className="text-sm text-[#FFF8EF]/75">Verifying secure administrator session...</p>
          </div>
        </div>
      );
    }

    if (!adminProfile) {
      return (
        <AdminLoginPage
          needsSetup={needsSetup}
          envConfigured={envConfigured}
          onAuthenticated={handleAdminAuthenticated}
          onBackToSite={() => navigate('/')}
        />
      );
    }

    return (
      <AdminDashboardPage
        authToken={adminToken}
        profile={adminProfile}
        envManagedAuth={envConfigured}
        reservations={reservations}
        orders={orders}
        menu={menu}
        media={media}
        siteConfig={siteConfig}
        integrationStatus={integrationStatus}
        onUpdateReservations={setReservations}
        onUpdateOrders={setOrders}
        onUpdateMenu={setMenu}
        onUpdateMedia={setMedia}
        onUpdateSiteConfig={setSiteConfig}
        onUpdateProfile={(nextProfile, nextToken) => {
          setAdminProfile(nextProfile);
          if (nextToken) setAdminToken(nextToken);
        }}
        onNavigatePublic={(path) => navigate(path)}
        onLogout={handleAdminLogout}
      />
    );
  }

  const totalBagItems = bag.reduce((sum, line) => sum + line.quantity, 0);
  const homePage = siteConfig.pages.home;
  const aboutPage = siteConfig.pages.about;
  const menuPage = siteConfig.pages.menu;
  const galleryPage = siteConfig.pages.gallery;
  const contactPage = siteConfig.pages.contact;

  return (
    <div
      style={{ backgroundColor: siteConfig.settings.creamBackground || '#FFF8EF' }}
      className="min-h-screen flex flex-col text-[#30251F]"
    >
      {siteConfig.settings.maintenanceBannerEnabled && siteConfig.settings.maintenanceBannerText && (
        <div className="bg-[#5C3A21] text-[#FFF8EF] text-center px-4 py-2 text-xs sm:text-sm font-medium border-b border-[#D9A441]/40">
          {siteConfig.settings.maintenanceBannerText}
        </div>
      )}

      <Navbar
        currentPath={currentPath}
        headerConfig={siteConfig.header}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {currentPath === '/' && (
          <>
            <HeroSlider
              heroConfig={siteConfig.hero}
              address={siteConfig.address}
              weekdayHours={siteConfig.weekdayHours}
              onNavigate={(p) => navigate(p)}
            />
            <TrustStrip />

            {/* Craft & Culinary Editorial Spotlight */}
            {homePage.showPrimarySection && (
              <section
                style={{ backgroundColor: homePage.sectionBackground || '#FFFFFF' }}
                className="py-16 lg:py-24 border-b border-[#D8BFA3]/40"
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    <div className="lg:col-span-6 grid grid-cols-2 gap-5">
                      <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#D8BFA3]/60 shadow-md">
                        <ResilientImage
                          src={homePage.heroImage || CAFE_IMAGES.beverages}
                          alt="Artisan beverages and specialty creations at Kahani Cafe"
                          className="w-full h-full object-cover"
                          fallbackLabel="Signature Beverages"
                        />
                      </div>
                      <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#D8BFA3]/60 shadow-md mt-8">
                        <ResilientImage
                          src={CAFE_IMAGES.desserts}
                          alt="Handcrafted brownies, berry waffles, and cheesecake at Kahani Cafe"
                          className="w-full h-full object-cover"
                          fallbackLabel="Artisan Desserts"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-6 space-y-6">
                      <p className="text-sm font-medium text-[#8C4A27]">
                        {homePage.bannerKicker || `Welcome to Kahani Cafe · ${siteConfig.city}`}
                      </p>
                      <h2
                        className="font-heading font-bold text-[#30251F] tracking-tight leading-tight"
                        style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.75rem)', textWrap: 'balance' }}
                      >
                        {homePage.bannerTitle}
                      </h2>
                      <p className="text-base sm:text-lg text-[#30251F]/85 leading-relaxed">
                        {homePage.bodyParagraph}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#D8BFA3]/50">
                        <div>
                          <p className="font-heading text-2xl font-bold text-[#5C3A21] tabular-nums">
                            {menu.length}+
                          </p>
                          <p className="text-xs text-[#30251F]/75 mt-0.5">Menu Creations</p>
                        </div>
                        <div>
                          <p className="font-heading text-2xl font-bold text-[#5C3A21] tabular-nums">
                            100%
                          </p>
                          <p className="text-xs text-[#30251F]/75 mt-0.5">Arabica Roast</p>
                        </div>
                        <div>
                          <p className="font-heading text-2xl font-bold text-[#5C3A21] tabular-nums">
                            7 Days
                          </p>
                          <p className="text-xs text-[#30251F]/75 mt-0.5">Open Weekly</p>
                        </div>
                        <div>
                          <p className="font-heading text-2xl font-bold text-[#5C3A21] tabular-nums">
                            12+
                          </p>
                          <p className="text-xs text-[#30251F]/75 mt-0.5">Group Seating</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        <button
                          type="button"
                          onClick={() => navigate(homePage.primaryButtonLink || '/about')}
                          className="px-6 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#3E2514] transition-colors cursor-pointer"
                        >
                          {homePage.primaryButtonText || 'Read Our Full Story'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('/menu')}
                          className="px-6 py-3 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors cursor-pointer"
                        >
                          View Complete Menu
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <CustomSectionsRenderer sections={homePage.customSections} onNavigate={navigate} />

            {/* Color-Coded Editorial Directory — Distinct Visual Identity per Page */}
            <section className="py-16 lg:py-24 bg-[#FFF8EF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mb-12">
                  <p className="text-sm font-medium text-[#5C3A21] mb-2">
                    Explore Kahani Cafe · {siteConfig.city}
                  </p>
                  <h2
                    className="font-heading font-bold text-[#30251F] tracking-tight"
                    style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
                  >
                    {homePage.sectionHeading}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#30251F]/80">
                    {homePage.sectionSubheading}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {HOME_PAGE_DIRECTORY.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.path}
                        type="button"
                        onClick={() => navigate(card.path)}
                        className={`group text-left rounded-2xl border p-7 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between min-h-[260px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441] ${card.cardBg}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-4 mb-6">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
                              <Icon className="w-6 h-6" />
                            </div>
                            <span className="font-heading text-xl font-bold opacity-35 tabular-nums">
                              {card.number}
                            </span>
                          </div>

                          <p className={`text-xs font-medium mb-1.5 ${card.kickerColor}`}>
                            {card.kicker}
                          </p>
                          <h3 className="font-heading text-xl font-bold tracking-tight">
                            {card.title}
                          </h3>
                          <p className="mt-2.5 text-sm opacity-80 leading-relaxed">
                            {card.description}
                          </p>
                        </div>

                        <div className={`mt-6 pt-4 border-t border-current/15 inline-flex items-center gap-1.5 text-sm font-medium ${card.ctaColor}`}>
                          <span>{card.cta}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Big Dark Coffee Call-To-Action Banner */}
            <section className="py-20 lg:py-28 bg-[#5C3A21] text-white">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <p className="text-sm sm:text-base font-medium text-[#D9A441] mb-3">
                  {siteConfig.brandName} · {siteConfig.city}
                </p>
                <h2
                  className="font-heading font-bold text-white tracking-tight"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', textWrap: 'balance' }}
                >
                  Let&apos;s Make Your Next Coffee Moment Special!
                </h2>
                <p className="mt-4 text-base sm:text-lg text-[#FFF8EF]/85 max-w-2xl mx-auto leading-relaxed">
                  Good food, great coffee and beautiful memories are waiting for you. Reserve your table online in seconds or visit us at {siteConfig.address}.
                </p>
                <div className="mt-9">
                  <button
                    type="button"
                    onClick={() => navigate('/reserve')}
                    className="px-9 py-4 rounded-lg bg-[#D9A441] text-[#30251F] font-semibold text-base shadow-lg hover:bg-white transition-colors duration-200 cursor-pointer"
                  >
                    Reserve Your Table
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {currentPath === '/about' && (
          <>
            <PageHeader
              variant="linen"
              kicker={aboutPage.bannerKicker}
              title={aboutPage.bannerTitle}
              subtitle={aboutPage.bannerSubtitle}
              breadcrumbLabel="About Us"
              onNavigateHome={() => navigate('/')}
            />
            {aboutPage.showPrimarySection && (
              <AboutSection
                city={siteConfig.city}
                aboutConfig={siteConfig.about}
                expanded
                onReserveClick={() => navigate('/reserve')}
              />
            )}
            <CustomSectionsRenderer sections={aboutPage.customSections} onNavigate={navigate} />
            <TrustStrip />
          </>
        )}

        {currentPath === '/menu' && (
          <>
            <PageHeader
              variant="charcoal"
              kicker={menuPage.bannerKicker}
              title={menuPage.bannerTitle}
              subtitle={menuPage.bannerSubtitle}
              breadcrumbLabel="Menu"
              onNavigateHome={() => navigate('/')}
            />
            {menuPage.showPrimarySection && (
              <MenuSection
                items={menu}
                currencySymbol={siteConfig.currencySymbol}
                onOrderItem={handleOrderItem}
                showSearch
                onOpenBag={() => setBagOpen(true)}
                bagCount={totalBagItems}
              />
            )}
            <CustomSectionsRenderer sections={menuPage.customSections} onNavigate={navigate} />
          </>
        )}

        {currentPath === '/why-choose-us' && (
          <>
            <PageHeader
              variant="sage"
              kicker={siteConfig.whyChooseUs.eyebrow}
              title={siteConfig.whyChooseUs.heading}
              subtitle={siteConfig.whyChooseUs.subtitle}
              breadcrumbLabel="Why Choose Us"
              onNavigateHome={() => navigate('/')}
            />
            <WhyChooseUsSection whyConfig={siteConfig.whyChooseUs} expanded />
            <TrustStrip />
          </>
        )}

        {currentPath === '/experience' && (
          <>
            <PageHeader
              variant="espresso"
              kicker={siteConfig.videos.eyebrow}
              title={siteConfig.videos.heading}
              subtitle={siteConfig.videos.subtitle}
              breadcrumbLabel="Experience"
              onNavigateHome={() => navigate('/')}
            />
            <VideoExperience
              videoConfig={siteConfig.videos}
              expanded
              cinemaMode={siteConfig.videos.cinemaModeDefault}
            />
          </>
        )}

        {currentPath === '/reviews' && (
          <>
            <PageHeader
              variant="beige"
              kicker="Guest Testimonials"
              title={siteConfig.reviews.heading}
              subtitle={siteConfig.reviews.subtitle}
              breadcrumbLabel="Reviews"
              onNavigateHome={() => navigate('/')}
            />
            <ReviewsSection
              reviewsConfig={siteConfig.reviews}
              showAllGrid
              onReserveClick={() => navigate('/reserve')}
            />
          </>
        )}

        {currentPath === '/team' && (
          <>
            <PageHeader
              variant="terracotta"
              kicker="Leadership & Culinary Artisans"
              title="Meet the People Behind Kahani Cafe"
              subtitle="Our founder, cafe manager, and executive pastry chef bring decades of craft coffee and kitchen expertise."
              breadcrumbLabel="Founders & Team"
              onNavigateHome={() => navigate('/')}
            />
            <TeamSection
              team={siteConfig.team}
              expanded
              onReserveClick={() => navigate('/reserve')}
            />
          </>
        )}

        {currentPath === '/gallery' && (
          <>
            <PageHeader
              variant="white"
              kicker={galleryPage.bannerKicker}
              title={galleryPage.bannerTitle}
              subtitle={galleryPage.bannerSubtitle}
              breadcrumbLabel="Gallery"
              onNavigateHome={() => navigate('/')}
            />
            {galleryPage.showPrimarySection && (
              <GallerySection galleryConfig={siteConfig.gallery} enableFilter />
            )}
            <CustomSectionsRenderer sections={galleryPage.customSections} onNavigate={navigate} />
          </>
        )}

        {currentPath === '/reserve' && (
          <>
            <PageHeader
              variant="gold"
              kicker={`Book Online · ${siteConfig.city}`}
              title="Reserve Your Table at Kahani Cafe"
              subtitle="Choose your preferred date, time, and party size—whether for morning espresso, brunch, or an evening celebration."
              breadcrumbLabel="Reserve a Table"
              onNavigateHome={() => navigate('/')}
            />
            <ReservationSection
              siteConfig={siteConfig}
              onReservationCreated={(res) => setReservations((prev) => [res, ...prev])}
            />
          </>
        )}

        {currentPath === '/contact' && (
          <>
            <PageHeader
              variant="espresso"
              kicker={contactPage.bannerKicker}
              title={contactPage.bannerTitle}
              subtitle={contactPage.bannerSubtitle}
              breadcrumbLabel="Contact Us"
              onNavigateHome={() => navigate('/')}
            />
            {contactPage.showPrimarySection && (
              <ReservationSection
                siteConfig={siteConfig}
                onReservationCreated={(res) => setReservations((prev) => [res, ...prev])}
              />
            )}
            <CustomSectionsRenderer sections={contactPage.customSections} onNavigate={navigate} />
          </>
        )}

        {currentPath === '/privacy-policy' && (
          <LegalPage type="privacy" siteConfig={siteConfig} onNavigate={navigate} />
        )}

        {currentPath === '/terms-and-conditions' && (
          <LegalPage type="terms" siteConfig={siteConfig} onNavigate={navigate} />
        )}

        {currentPath === '/refund-policy' && (
          <LegalPage type="refund" siteConfig={siteConfig} onNavigate={navigate} />
        )}
      </main>

      <Footer siteConfig={siteConfig} onNavigate={navigate} />

      {/* Subtle Order Added Notification Toast */}
      {toastText && (
        <div
          role="status"
          className="fixed bottom-20 left-4 sm:left-6 z-40 px-4 py-3 rounded-xl bg-[#30251F] text-white text-xs sm:text-sm shadow-xl border border-[#D9A441]/50 flex items-center gap-3"
        >
          <span>{toastText}</span>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-1 font-semibold text-[#D9A441] hover:underline cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>View Bag ({totalBagItems})</span>
          </button>
        </div>
      )}

      <OrderDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        bag={bag}
        currencySymbol={siteConfig.currencySymbol}
        onUpdateQty={(id, delta) => {
          setBag((prev) =>
            prev
              .map((line) =>
                line.item.id === id
                  ? { ...line, quantity: line.quantity + delta }
                  : line
              )
              .filter((line) => line.quantity > 0)
          );
        }}
        onRemoveItem={(id) =>
          setBag((prev) => prev.filter((line) => line.item.id !== id))
        }
        onClearBag={() => setBag([])}
        onOrderCreated={(order) => setOrders((prev) => [order, ...prev])}
      />

      <FloatingWidgets siteConfig={siteConfig} />
    </div>
  );
}
