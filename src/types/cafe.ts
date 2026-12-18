export type MenuCategory = 'Coffee' | 'Beverages' | 'Fast Food' | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  image: string;
  imagePosition?: string;
  imageScale?: number;
  featured?: boolean;
  tag?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  experience: string;
  achievements: string;
  bio: string;
  image: string;
  imagePosition: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
}

export interface HeaderConfig {
  cafeName: string;
  logoUrl: string;
  useCustomLogo: boolean;
  backgroundColor: string;
  textColor: string;
  ctaText: string;
  ctaLink: string;
  sticky: boolean;
  navLinks: NavLinkItem[];
}

export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  detail: string;
}

export interface HeroConfig {
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  backgroundColor: string;
  autoSlideSeconds: number;
  slides: HeroSlide[];
}

export interface DailyRhythmSlot {
  id: string;
  time: string;
  title: string;
  detail: string;
}

export interface AboutConfig {
  eyebrow: string;
  heading: string;
  introParagraph: string;
  storyParagraph: string;
  expandedParagraph: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  primaryImage: string;
  craftEyebrow: string;
  craftHeading: string;
  craftParagraph1: string;
  craftParagraph2: string;
  craftImage1: string;
  craftImage2: string;
  rhythmHeading: string;
  rhythmSubheading: string;
  dailyRhythm: DailyRhythmSlot[];
}

export interface WhyChoosePillar {
  id: string;
  iconName: 'Leaf' | 'Coffee' | 'Award' | 'Armchair' | 'ShieldCheck' | 'HeartHandshake' | 'Flame' | 'Sparkles';
  title: string;
  description: string;
}

export interface WhyChooseConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  backgroundColor: string;
  pillars: WhyChoosePillar[];
  callout1Title: string;
  callout1Text: string;
  callout2Title: string;
  callout2Text: string;
}

export interface VideoChapter {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  image: string;
  videoUrl?: string;
}

export interface VideoConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  cinemaModeDefault: boolean;
  chapters: VideoChapter[];
}

export interface ReviewItem {
  id: string;
  name: string;
  initials: string;
  avatarImage?: string;
  context: string;
  orderedItem: string;
  rating: number;
  feedback: string;
}

export interface ReviewsConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  backgroundColor: string;
  items: ReviewItem[];
}

export type GalleryCategory = 'Interior' | 'Coffee' | 'Food & Desserts' | 'Moments';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  src: string;
  alt: string;
}

export interface GalleryConfig {
  eyebrow: string;
  heading: string;
  exhibitionDark: boolean;
  items: GalleryItem[];
}

export interface CustomPageSection {
  id: string;
  heading: string;
  subheading: string;
  paragraph: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  backgroundColor: string;
  visible: boolean;
}

export type EditablePageKey =
  | 'home'
  | 'about'
  | 'menu'
  | 'gallery'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'refund';

export interface PageContentConfig {
  pageKey: EditablePageKey;
  pageLabel: string;
  routePath: string;
  bannerKicker: string;
  bannerTitle: string;
  bannerSubtitle: string;
  sectionHeading: string;
  sectionSubheading: string;
  bodyParagraph: string;
  heroImage: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  sectionBackground: string;
  showPrimarySection: boolean;
  customSections: CustomPageSection[];
}

export interface FooterConfig {
  brandIntro: string;
  quickLinksTitle: string;
  quickLinks: NavLinkItem[];
  menuColumnTitle: string;
  copyrightText: string;
  backgroundColor: string;
  textColor: string;
  privacyLabel: string;
  termsLabel: string;
  refundLabel: string;
}

export interface SeoConfig {
  siteTitleTemplate: string;
  defaultDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  cuisineTypes: string;
  priceRange: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  category: 'Uploaded' | 'Coffee' | 'Interior' | 'Kitchen' | 'Desserts' | 'Team';
  mimeType: string;
  sizeBytes?: number;
  createdAt: string;
}

export interface WebsiteSettingsConfig {
  primaryColor: string;
  accentColor: string;
  creamBackground: string;
  showWhatsAppWidget: boolean;
  showAiConcierge: boolean;
  maintenanceBannerEnabled: boolean;
  maintenanceBannerText: string;
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  interest: string;
  specialRequest: string;
  status: 'Pending' | 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';
  followUpStatus: 'New' | 'Contacted' | 'Scheduled' | 'Closed';
  followUpNote: string;
  automationLog: {
    whatsappStatus: 'not_configured' | 'dispatched' | 'failed';
    emailStatus: 'not_configured' | 'dispatched' | 'failed';
  };
  createdAt: string;
}

export interface CafeOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderType: 'Dine-In Pre-Order' | 'Takeaway Pickup';
  items: Array<{ id: string; name: string; price: number; quantity: number }>;
  total: number;
  notes: string;
  status: 'Received' | 'Preparing' | 'Ready' | 'Completed';
  createdAt: string;
}

export interface AutomationConfig {
  whatsappAutoReplyEnabled: boolean;
  whatsappGreetingTemplate: string;
  emailConfirmationEnabled: boolean;
  emailSubjectTemplate: string;
  followUpReminderHours: number;
}

export interface IntegrationStatus {
  geminiConfigured: boolean;
  whatsappWebhookConfigured: boolean;
  emailWebhookConfigured: boolean;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  city: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  weekdayHours: string;
  weekendHours: string;
  googleMapsQuery: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  currencySymbol: string;
  team: TeamMember[];
  automation: AutomationConfig;
  header: HeaderConfig;
  hero: HeroConfig;
  about: AboutConfig;
  whyChooseUs: WhyChooseConfig;
  videos: VideoConfig;
  reviews: ReviewsConfig;
  gallery: GalleryConfig;
  pages: Record<EditablePageKey, PageContentConfig>;
  footer: FooterConfig;
  seo: SeoConfig;
  settings: WebsiteSettingsConfig;
}

export interface AdminUserProfile {
  name: string;
  email: string;
  role: string;
  lastLoginAt?: string;
}

export interface CrmStoreData {
  menu: MenuItem[];
  reservations: Reservation[];
  orders: CafeOrder[];
  media: MediaAsset[];
  siteConfig: SiteConfig;
}
