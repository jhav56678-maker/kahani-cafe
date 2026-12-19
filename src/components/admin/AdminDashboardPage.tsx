import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Camera,
  Check,
  Coffee,
  ExternalLink,
  FileEdit,
  Film,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessageSquareQuote,
  PanelBottom,
  PanelTop,
  PhoneCall,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminUserProfile,
  CafeOrder,
  IntegrationStatus,
  MediaAsset,
  MenuCategory,
  MenuItem,
  Reservation,
  SiteConfig,
} from '../../types/cafe.ts';
import { KahaniLogoMark } from '../Navbar.tsx';
import { ResilientImage } from '../ResilientImage.tsx';
import {
  AboutEditorPanel,
  AdminProfilePanel,
  ContactEditorPanel,
  FooterEditorPanel,
  GalleryEditorPanel,
  HeaderEditorPanel,
  HeroEditorPanel,
  MediaLibraryPanel,
  PagesEditorPanel,
  SeoEditorPanel,
  TeamEditorPanel,
  TestimonialsEditorPanel,
  VideoEditorPanel,
  WebsiteSettingsPanel,
  WhyChooseEditorPanel,
} from './AdminSectionEditors.tsx';
import { ImageFieldEditor } from './MediaPickerModal.tsx';

export type AdminSectionId =
  | 'dashboard'
  | 'pages'
  | 'header'
  | 'hero'
  | 'about'
  | 'menu'
  | 'why-choose-us'
  | 'videos'
  | 'testimonials'
  | 'team'
  | 'gallery'
  | 'contact'
  | 'reservations'
  | 'footer'
  | 'seo'
  | 'media'
  | 'settings'
  | 'profile';

interface AdminDashboardPageProps {
  authToken: string | null;
  profile: AdminUserProfile;
  envManagedAuth: boolean;
  reservations: Reservation[];
  orders: CafeOrder[];
  menu: MenuItem[];
  media: MediaAsset[];
  siteConfig: SiteConfig;
  integrationStatus: IntegrationStatus;
  onUpdateReservations: (next: Reservation[]) => void;
  onUpdateOrders: (next: CafeOrder[]) => void;
  onUpdateMenu: (next: MenuItem[]) => void;
  onUpdateMedia: (next: MediaAsset[]) => void;
  onUpdateSiteConfig: (next: SiteConfig) => void;
  onUpdateProfile: (profile: AdminUserProfile, nextToken?: string) => void;
  onNavigatePublic: (path: string) => void;
  onLogout: () => Promise<void>;
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSectionId | 'logout';
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pages', label: 'Manage Website Pages', icon: FileEdit },
  { id: 'header', label: 'Header Management', icon: PanelTop },
  { id: 'hero', label: 'Hero Section', icon: Sparkles },
  { id: 'about', label: 'About Us', icon: BookOpen },
  { id: 'menu', label: 'Menu Management', icon: Coffee },
  { id: 'why-choose-us', label: 'Why Choose Us', icon: Award },
  { id: 'videos', label: 'Video Management', icon: Film },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'team', label: 'Team Management', icon: Users },
  { id: 'gallery', label: 'Gallery Management', icon: Camera },
  { id: 'contact', label: 'Contact Management', icon: PhoneCall },
  { id: 'reservations', label: 'Reservation Management', icon: CalendarCheck },
  { id: 'footer', label: 'Footer Management', icon: PanelBottom },
  { id: 'seo', label: 'SEO Settings', icon: Globe },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'profile', label: 'Admin Profile', icon: UserCog },
  { id: 'logout', label: 'Logout', icon: LogOut },
];

export function AdminDashboardPage({
  authToken,
  profile,
  envManagedAuth,
  reservations,
  orders,
  menu,
  media,
  siteConfig,
  integrationStatus,
  onUpdateReservations,
  onUpdateOrders,
  onUpdateMenu,
  onUpdateMedia,
  onUpdateSiteConfig,
  onUpdateProfile,
  onNavigatePublic,
  onLogout,
}: AdminDashboardPageProps) {
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [configDraft, setConfigDraft] = useState<SiteConfig>(siteConfig);
  const [savingConfig, setSavingConfig] = useState(false);
  const [toast, setToast] = useState('');

  // Menu Management state
  const [menuFilter, setMenuFilter] = useState<'All' | MenuCategory>('All');
  const [newItemName, setNewItemName] = useState('');
  const [newItemCat, setNewItemCat] = useState<MenuCategory>('Coffee');
  const [newItemPrice, setNewItemPrice] = useState('240');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemTag, setNewItemTag] = useState('');
  const [newItemImage, setNewItemImage] = useState(media[0]?.url || '');
  const [addingMenu, setAddingMenu] = useState(false);

  // Reservation Management filters
  const [resSubTab, setResSubTab] = useState<'reservations' | 'orders'>('reservations');
  const [resStatusFilter, setResStatusFilter] = useState<'All' | Reservation['status']>('All');

  useEffect(() => {
    setConfigDraft(siteConfig);
  }, [siteConfig]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const authHeaders = (json = true): Record<string, string> => {
    const h: Record<string, string> = {
      'X-Requested-With': 'KahaniAdmin',
    };
    if (json) h['Content-Type'] = 'application/json';
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  };

  const handleSaveConfig = async (nextConfig?: SiteConfig) => {
    const payload = nextConfig ?? configDraft;
    setSavingConfig(true);
    try {
      const res = await fetch('/api/site-config', {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { siteConfig: SiteConfig };
        onUpdateSiteConfig(data.siteConfig);
        setConfigDraft(data.siteConfig);
        showToast('Saved changes and published to live Kahani Cafe website.');
      } else {
        showToast('Failed to save changes. Please verify your session.');
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleUploadFile = async (
    file: File,
    category: MediaAsset['category'] = 'Uploaded'
  ): Promise<MediaAsset | null> => {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Read failed'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/media/upload', {
      method: 'POST',
      headers: authHeaders(true),
      body: JSON.stringify({
        name: file.name.replace(/\.[^.]+$/, ''),
        mimeType: file.type,
        dataBase64,
        category,
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as { asset: MediaAsset; media: MediaAsset[] };
    onUpdateMedia(data.media);
    showToast(`Uploaded "${data.asset.name}" to Media Library.`);
    return data.asset;
  };

  const handleDeleteMedia = async (id: string) => {
    const res = await fetch(`/api/media/${id}`, {
      method: 'DELETE',
      headers: authHeaders(false),
    });
    if (res.ok) {
      const data = (await res.json()) as { media: MediaAsset[] };
      onUpdateMedia(data.media);
      showToast('Removed image from Media Library.');
    }
  };

  const handleAddMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemDesc.trim()) return;
    setAddingMenu(true);
    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({
          name: newItemName.trim(),
          category: newItemCat,
          price: Number(newItemPrice),
          description: newItemDesc.trim(),
          tag: newItemTag.trim() || undefined,
          image: newItemImage || media[0]?.url || '',
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: MenuItem; menu: MenuItem[] };
        onUpdateMenu(data.menu);
        setNewItemName('');
        setNewItemDesc('');
        setNewItemTag('');
        showToast(`Added "${data.item.name}" to live Menu.`);
      }
    } finally {
      setAddingMenu(false);
    }
  };

  const handlePatchMenuItem = async (id: string, patch: Partial<MenuItem>) => {
    const res = await fetch(`/api/menu/${id}`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: MenuItem; menu: MenuItem[] };
      onUpdateMenu(data.menu);
      showToast(`Updated "${data.item.name}".`);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    const res = await fetch(`/api/menu/${id}`, {
      method: 'DELETE',
      headers: authHeaders(false),
    });
    if (res.ok) {
      const data = (await res.json()) as { menu: MenuItem[] };
      onUpdateMenu(data.menu);
      showToast('Removed menu item from live Menu.');
    }
  };

  const handleReservationPatch = async (
    id: string,
    patch: Partial<Pick<Reservation, 'status' | 'followUpStatus' | 'followUpNote'>>
  ) => {
    const res = await fetch(`/api/reservations/${id}`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { reservation: Reservation };
      onUpdateReservations(
        reservations.map((r) => (r.id === data.reservation.id ? data.reservation : r))
      );
      showToast(`Updated reservation ${data.reservation.id}.`);
    }
  };

  const handleDeleteReservation = async (id: string) => {
    const res = await fetch(`/api/reservations/${id}`, {
      method: 'DELETE',
      headers: authHeaders(false),
    });
    if (res.ok) {
      onUpdateReservations(reservations.filter((r) => r.id !== id));
      showToast(`Deleted inquiry ${id}.`);
    }
  };

  const handleOrderStatus = async (id: string, status: CafeOrder['status']) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: CafeOrder };
      onUpdateOrders(orders.map((o) => (o.id === data.order.id ? data.order : o)));
      showToast(`Updated order ${data.order.id} to ${status}.`);
    }
  };

  const newInquiriesCount = reservations.filter((r) => r.followUpStatus === 'New').length;
  const visiblePagesCount = Object.values(siteConfig.pages).filter((p) => p.showPrimarySection).length;

  const currentSidebarMeta = SIDEBAR_ITEMS.find((i) => i.id === activeSection);
  const filteredMenu =
    menuFilter === 'All' ? menu : menu.filter((item) => item.category === menuFilter);
  const filteredReservations =
    resStatusFilter === 'All'
      ? reservations
      : reservations.filter((r) => r.status === resStatusFilter);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#231A15] text-[#FFF8EF]">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <KahaniLogoMark className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="font-heading text-sm font-bold tracking-tight text-white truncate">
              KAHANI CAFE
            </p>
            <p className="text-[11px] text-[#D9A441]">Admin CMS</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/75 hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isLogout = item.id === 'logout';
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                if (isLogout) {
                  void onLogout();
                } else {
                  setActiveSection(item.id as AdminSectionId);
                }
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors text-left cursor-pointer ${
                isLogout
                  ? 'mt-4 text-red-300 hover:bg-red-500/15 hover:text-red-200 border border-red-400/20'
                  : isActive
                    ? 'bg-[#D9A441] text-[#30251F] font-semibold shadow-sm'
                    : 'text-[#FFF8EF]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 text-xs text-[#FFF8EF]/75">
        <p className="font-semibold text-white truncate">{profile.name}</p>
        <p className="truncate opacity-75">{profile.email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF3E8] text-[#30251F] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#D8BFA3]/60 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg text-[#5C3A21] hover:bg-[#FFF8EF] cursor-pointer"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-base sm:text-xl font-bold text-[#30251F] truncate">
                {currentSidebarMeta?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {toast && (
              <div
                role="status"
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{toast}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5C3A21] text-white text-xs font-semibold hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
          {toast && (
            <div
              role="status"
              className="md:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* 1. DASHBOARD OVERVIEW */}
          {activeSection === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <div className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <p className="text-xs font-medium text-[#8C4A27]">Total Reservations</p>
                  <p className="font-heading text-3xl font-bold text-[#30251F] tabular-nums mt-2">
                    {reservations.length}
                  </p>
                  <p className="text-xs text-[#30251F]/70 mt-1">
                    {reservations.filter((r) => r.status === 'Confirmed').length} Confirmed bookings
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <p className="text-xs font-medium text-[#8C4A27]">New Inquiries</p>
                  <p className="font-heading text-3xl font-bold text-[#30251F] tabular-nums mt-2">
                    {newInquiriesCount}
                  </p>
                  <p className="text-xs text-[#30251F]/70 mt-1">
                    Awaiting host follow-up
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <p className="text-xs font-medium text-[#8C4A27]">Total Menu Items</p>
                  <p className="font-heading text-3xl font-bold text-[#30251F] tabular-nums mt-2">
                    {menu.length}
                  </p>
                  <p className="text-xs text-[#30251F]/70 mt-1">
                    Across Coffee, Beverages, Fast Food &amp; Desserts
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <p className="text-xs font-medium text-[#8C4A27]">Total Gallery Images</p>
                  <p className="font-heading text-3xl font-bold text-[#30251F] tabular-nums mt-2">
                    {siteConfig.gallery.items.length}
                  </p>
                  <p className="text-xs text-[#30251F]/70 mt-1">
                    {media.length} total assets in Media Library
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <p className="text-xs font-medium text-[#8C4A27]">Total Reviews</p>
                  <p className="font-heading text-3xl font-bold text-[#30251F] tabular-nums mt-2">
                    {siteConfig.reviews.items.length}
                  </p>
                  <p className="text-xs text-[#30251F]/70 mt-1">
                    Displayed in Testimonials &amp; Reviews page
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-[#30251F] text-white border border-[#5C3A21] shadow-xs">
                  <p className="text-xs font-medium text-[#D9A441]">Website Content Status</p>
                  <p className="font-heading text-2xl font-bold text-white mt-2">
                    Live · {visiblePagesCount}/{Object.keys(siteConfig.pages).length} Pages Active
                  </p>
                  <p className="text-xs text-[#FFF8EF]/75 mt-1">
                    SEO City: {siteConfig.city} · {orders.length} Pre-Orders Logged
                  </p>
                </div>
              </div>

              {/* Recent Reservations & Inquiries Table */}
              <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 overflow-hidden shadow-xs">
                <div className="px-6 py-4 border-b border-[#D8BFA3]/40 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#30251F]">
                      Recent Reservations &amp; Guest Inquiries
                    </h2>
                    <p className="text-xs text-[#30251F]/70">
                      Live bookings and inquiries recorded in Kahani Cafe database.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('reservations')}
                    className="px-4 py-2 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-semibold text-[#5C3A21] hover:border-[#5C3A21] cursor-pointer"
                  >
                    Manage All Reservations
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FFF8EF] text-xs uppercase text-[#5C3A21] border-b border-[#D8BFA3]/50">
                      <tr>
                        <th className="py-3 px-4 font-semibold">ID</th>
                        <th className="py-3 px-4 font-semibold">Guest</th>
                        <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                        <th className="py-3 px-4 font-semibold">Party</th>
                        <th className="py-3 px-4 font-semibold">Inquiry</th>
                        <th className="py-3 px-4 font-semibold">Booking Status</th>
                        <th className="py-3 px-4 font-semibold">Follow-Up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8BFA3]/30">
                      {reservations.slice(0, 8).map((r) => (
                        <tr key={r.id} className="hover:bg-[#FFF8EF]/50">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#5C3A21]">
                            {r.id}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#30251F]">{r.name}</p>
                            <p className="text-xs text-[#30251F]/70">{r.phone}</p>
                          </td>
                          <td className="py-3 px-4 text-xs tabular-nums">
                            {r.date} · {r.time}
                          </td>
                          <td className="py-3 px-4 text-xs tabular-nums">{r.guests} Guests</td>
                          <td className="py-3 px-4 text-xs text-[#30251F]/80">{r.interest}</td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 rounded-md bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-medium text-[#5C3A21]">
                              {r.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-[#8C4A27]">
                            {r.followUpStatus}
                          </td>
                        </tr>
                      ))}
                      {reservations.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-sm text-[#30251F]/70">
                            No reservations logged yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. MANAGE WEBSITE PAGES */}
          {activeSection === 'pages' && (
            <PagesEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
              onPreviewRoute={onNavigatePublic}
            />
          )}

          {/* 3. HEADER MANAGEMENT */}
          {activeSection === 'header' && (
            <HeaderEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 4. HERO SECTION */}
          {activeSection === 'hero' && (
            <HeroEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 5. ABOUT US */}
          {activeSection === 'about' && (
            <AboutEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 6. MENU MANAGEMENT (ADD, EDIT, IMAGE UPLOAD, DELETE) */}
          {activeSection === 'menu' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddMenuItem}
                className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-4"
              >
                <h2 className="font-heading text-lg font-bold text-[#30251F]">
                  Add New Menu Item
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Item Name (e.g. Caramel Macchiato)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm"
                  />
                  <select
                    value={newItemCat}
                    onChange={(e) => setNewItemCat(e.target.value as MenuCategory)}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm"
                  >
                    <option value="Coffee">Coffee</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Fast Food">Fast Food</option>
                    <option value="Desserts">Desserts</option>
                  </select>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    placeholder="Price"
                    className="px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm"
                  />
                  <input
                    type="text"
                    value={newItemTag}
                    onChange={(e) => setNewItemTag(e.target.value)}
                    placeholder="Optional Tag (e.g. Chef Special)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm"
                />
                <ImageFieldEditor
                  label="Dish / Drink Photo"
                  value={newItemImage}
                  onChange={setNewItemImage}
                  media={media}
                  onUploadFile={handleUploadFile}
                />
                <button
                  type="submit"
                  disabled={addingMenu}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-semibold hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{addingMenu ? 'Adding...' : 'Add Item to Menu'}</span>
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-lg font-bold text-[#30251F]">
                    Manage Existing Menu ({filteredMenu.length})
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(['All', 'Coffee', 'Beverages', 'Fast Food', 'Desserts'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setMenuFilter(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            menuFilter === cat
                              ? 'bg-[#5C3A21] text-white'
                              : 'bg-[#FFF8EF] text-[#30251F]/80'
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="divide-y divide-[#D8BFA3]/40">
                  {filteredMenu.map((item) => (
                    <MenuRowEditor
                      key={item.id}
                      item={item}
                      currencySymbol={siteConfig.currencySymbol}
                      media={media}
                      onUploadFile={handleUploadFile}
                      onSave={(patch) => handlePatchMenuItem(item.id, patch)}
                      onDelete={() => handleDeleteMenuItem(item.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. WHY CHOOSE US */}
          {activeSection === 'why-choose-us' && (
            <WhyChooseEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 8. VIDEO MANAGEMENT */}
          {activeSection === 'videos' && (
            <VideoEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 9. TESTIMONIALS */}
          {activeSection === 'testimonials' && (
            <TestimonialsEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 10. TEAM MANAGEMENT */}
          {activeSection === 'team' && (
            <TeamEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 11. GALLERY MANAGEMENT */}
          {activeSection === 'gallery' && (
            <GalleryEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 12. CONTACT MANAGEMENT */}
          {activeSection === 'contact' && (
            <ContactEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 13. RESERVATION & PRE-ORDER MANAGEMENT */}
          {activeSection === 'reservations' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 p-1 rounded-xl bg-white border border-[#D8BFA3]/60">
                  <button
                    type="button"
                    onClick={() => setResSubTab('reservations')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      resSubTab === 'reservations'
                        ? 'bg-[#5C3A21] text-white'
                        : 'text-[#30251F]/80'
                    }`}
                  >
                    Table Reservations &amp; Inquiries ({reservations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResSubTab('orders')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      resSubTab === 'orders' ? 'bg-[#5C3A21] text-white' : 'text-[#30251F]/80'
                    }`}
                  >
                    Menu Pre-Orders ({orders.length})
                  </button>
                </div>

                {resSubTab === 'reservations' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['All', 'Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setResStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                            resStatusFilter === st
                              ? 'bg-[#D9A441] text-[#30251F] font-semibold'
                              : 'bg-white border border-[#D8BFA3]/60 text-[#30251F]/80'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              {resSubTab === 'reservations' && (
                <div className="space-y-4">
                  {filteredReservations.map((res) => (
                    <div
                      key={res.id}
                      className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-[#8C4A27] tabular-nums">
                            {res.id} · {res.date} at {res.time} · {res.guests} Guests · {res.interest}
                          </p>
                          <h3 className="font-heading text-lg font-bold text-[#30251F] mt-0.5">
                            {res.name}
                          </h3>
                          <p className="text-xs text-[#30251F]/75">
                            {res.email} · <span className="tabular-nums">{res.phone}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <select
                            aria-label="Booking Status"
                            value={res.status}
                            onChange={(e) =>
                              handleReservationPatch(res.id, {
                                status: e.target.value as Reservation['status'],
                              })
                            }
                            className="px-3 py-2 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-medium"
                          >
                            {(['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'] as const).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>

                          <select
                            aria-label="Follow-up Status"
                            value={res.followUpStatus}
                            onChange={(e) =>
                              handleReservationPatch(res.id, {
                                followUpStatus: e.target.value as Reservation['followUpStatus'],
                              })
                            }
                            className="px-3 py-2 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-medium"
                          >
                            {(['New', 'Contacted', 'Scheduled', 'Closed'] as const).map((fs) => (
                              <option key={fs} value={fs}>
                                Follow-up: {fs}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleDeleteReservation(res.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      {res.specialRequest && (
                        <p className="text-sm text-[#30251F]/85 bg-[#FFF8EF] rounded-lg px-4 py-2.5">
                          Guest Note: {res.specialRequest}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#D8BFA3]/40">
                        <input
                          type="text"
                          defaultValue={res.followUpNote}
                          placeholder="Add internal staff follow-up note (saves on blur)..."
                          onBlur={(e) => {
                            if (e.target.value !== res.followUpNote) {
                              void handleReservationPatch(res.id, {
                                followUpNote: e.target.value,
                              });
                            }
                          }}
                          className="flex-1 px-3.5 py-2 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-xs"
                        />
                        <p className="text-xs text-[#30251F]/65 whitespace-nowrap">
                          WhatsApp: {res.automationLog.whatsappStatus.replace('_', ' ')} · Email:{' '}
                          {res.automationLog.emailStatus.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {resSubTab === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="p-10 text-center rounded-2xl bg-white border border-[#D8BFA3]/60">
                      <p className="font-heading text-base font-semibold text-[#5C3A21]">
                        No menu pre-orders received yet.
                      </p>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-6 rounded-2xl bg-white border border-[#D8BFA3]/60 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-xs text-[#8C4A27] font-semibold">
                              {order.id} · {order.orderType}
                            </p>
                            <h3 className="font-heading text-lg font-bold text-[#30251F]">
                              {order.customerName} ({order.customerPhone})
                            </h3>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-heading text-lg font-bold text-[#5C3A21] tabular-nums">
                              {siteConfig.currencySymbol}
                              {Number.isInteger(order.total)
                                ? order.total
                                : order.total.toFixed(2)}
                            </span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleOrderStatus(
                                  order.id,
                                  e.target.value as CafeOrder['status']
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-medium"
                            >
                              {(['Received', 'Preparing', 'Ready', 'Completed'] as const).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                        </div>
                        <p className="text-sm text-[#30251F]/80">
                          {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* 14. FOOTER MANAGEMENT */}
          {activeSection === 'footer' && (
            <FooterEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 15. SEO SETTINGS */}
          {activeSection === 'seo' && (
            <SeoEditorPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 16. MEDIA LIBRARY */}
          {activeSection === 'media' && (
            <MediaLibraryPanel
              media={media}
              onUploadFile={handleUploadFile}
              onDeleteMedia={handleDeleteMedia}
            />
          )}

          {/* 17. WEBSITE SETTINGS */}
          {activeSection === 'settings' && (
            <WebsiteSettingsPanel
              draft={configDraft}
              setDraft={setConfigDraft}
              media={media}
              onUploadFile={handleUploadFile}
              integrationStatus={integrationStatus}
              onSaveConfig={handleSaveConfig}
              saving={savingConfig}
            />
          )}

          {/* 18. ADMIN PROFILE */}
          {activeSection === 'profile' && (
            <AdminProfilePanel
              profile={profile}
              envManagedAuth={envManagedAuth}
              onUpdateProfile={async (name, email) => {
                const res = await fetch('/api/admin/profile', {
                  method: 'PUT',
                  headers: authHeaders(true),
                  body: JSON.stringify({ name, email }),
                });
                const data = (await res.json()) as {
                  profile?: AdminUserProfile;
                  token?: string;
                  error?: string;
                };
                if (!res.ok || !data.profile) {
                  return { ok: false, error: data.error };
                }
                onUpdateProfile(data.profile, data.token);
                showToast('Updated administrator profile.');
                return { ok: true };
              }}
              onChangePassword={async (currentPassword, newPassword) => {
                const res = await fetch('/api/admin/change-password', {
                  method: 'POST',
                  headers: authHeaders(true),
                  body: JSON.stringify({ currentPassword, newPassword }),
                });
                const data = (await res.json()) as { ok?: boolean; error?: string };
                if (!res.ok) {
                  return { ok: false, error: data.error };
                }
                showToast('Administrator password changed.');
                return { ok: true };
              }}
              onGenerateClientPassword={async () => {
                const res = await fetch('/api/admin/generate-client-password', {
                  method: 'POST',
                  headers: authHeaders(true),
                });
                const data = (await res.json()) as {
                  ok?: boolean;
                  email?: string;
                  password?: string;
                  recoveryKey?: string;
                  message?: string;
                  error?: string;
                };
                if (!res.ok || !data.password || !data.recoveryKey) {
                  return { ok: false, error: data.error || 'Failed to generate password.' };
                }
                showToast('New client security password generated and activated.');
                return {
                  ok: true,
                  email: data.email,
                  password: data.password,
                  recoveryKey: data.recoveryKey,
                  message: data.message,
                };
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function MenuRowEditor({
  item,
  currencySymbol,
  media,
  onUploadFile,
  onSave,
  onDelete,
}: {
  item: MenuItem;
  currencySymbol: string;
  media: MediaAsset[];
  onUploadFile: (file: File, category?: MediaAsset['category']) => Promise<MediaAsset | null>;
  onSave: (patch: Partial<MenuItem>) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState<MenuCategory>(item.category);
  const [price, setPrice] = useState(String(item.price));
  const [description, setDescription] = useState(item.description);
  const [tag, setTag] = useState(item.tag || '');
  const [image, setImage] = useState(item.image);
  const [editingDetails, setEditingDetails] = useState(false);

  return (
    <div className="py-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#D8BFA3]/30 shrink-0">
            <ResilientImage
              src={image}
              alt={name}
              className="w-full h-full object-cover"
              fallbackLabel={name}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#8C4A27] font-medium">{category}</p>
            <p className="font-heading text-base font-bold text-[#30251F] truncate">{name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-medium text-[#5C3A21]">{currencySymbol}</span>
          <input
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label={`Price for ${item.name}`}
            className="w-24 px-3 py-1.5 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-sm tabular-nums"
          />
          <button
            type="button"
            onClick={() =>
              onSave({
                name,
                category,
                price: Number(price),
                description,
                tag,
                image,
              })
            }
            className="px-3.5 py-1.5 rounded-lg bg-[#5C3A21] text-white text-xs font-medium hover:bg-[#D9A441] hover:text-[#30251F] cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditingDetails((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-medium text-[#5C3A21] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 inline mr-1" />
            {editingDetails ? 'Hide' : 'Edit Details'}
          </button>
          <button
            type="button"
            onClick={() => onDelete()}
            className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {editingDetails && (
        <div className="p-4 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3]/60 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Item Name"
              className="px-3 py-2 rounded-lg bg-white border border-[#D8BFA3] text-xs"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MenuCategory)}
              className="px-3 py-2 rounded-lg bg-white border border-[#D8BFA3] text-xs"
            >
              <option value="Coffee">Coffee</option>
              <option value="Beverages">Beverages</option>
              <option value="Fast Food">Fast Food</option>
              <option value="Desserts">Desserts</option>
            </select>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Optional Badge Tag"
              className="px-3 py-2 rounded-lg bg-white border border-[#D8BFA3] text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#D8BFA3] text-xs"
          />
          <ImageFieldEditor
            label="Replace Dish Photo"
            value={image}
            onChange={setImage}
            media={media}
            onUploadFile={onUploadFile}
          />
        </div>
      )}
    </div>
  );
}
