import { ChevronRight } from 'lucide-react';

export type PageHeaderVariant =
  | 'espresso'
  | 'linen'
  | 'charcoal'
  | 'sage'
  | 'beige'
  | 'terracotta'
  | 'white'
  | 'gold';

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  variant?: PageHeaderVariant;
  onNavigateHome: () => void;
}

const VARIANT_STYLES: Record<
  PageHeaderVariant,
  {
    wrapper: string;
    crumb: string;
    crumbActive: string;
    kicker: string;
    title: string;
    subtitle: string;
  }
> = {
  espresso: {
    wrapper: 'bg-[#3E2514] text-white border-b border-[#D8BFA3]/25',
    crumb: 'text-[#D8BFA3]',
    crumbActive: 'text-white',
    kicker: 'text-[#D9A441]',
    title: 'text-white',
    subtitle: 'text-[#FFF8EF]/85',
  },
  linen: {
    wrapper: 'bg-[#F3E6D3] text-[#30251F] border-b border-[#D8BFA3]',
    crumb: 'text-[#5C3A21]/75',
    crumbActive: 'text-[#30251F]',
    kicker: 'text-[#8C4A27]',
    title: 'text-[#30251F]',
    subtitle: 'text-[#30251F]/80',
  },
  charcoal: {
    wrapper: 'bg-[#231A15] text-white border-b border-[#D9A441]/30',
    crumb: 'text-[#D8BFA3]/80',
    crumbActive: 'text-[#D9A441]',
    kicker: 'text-[#D9A441]',
    title: 'text-white',
    subtitle: 'text-[#FFF8EF]/80',
  },
  sage: {
    wrapper: 'bg-[#2E3B30] text-white border-b border-[#D8BFA3]/25',
    crumb: 'text-[#D7E2D4]',
    crumbActive: 'text-white',
    kicker: 'text-[#E5B85B]',
    title: 'text-white',
    subtitle: 'text-[#F2F6F0]/85',
  },
  beige: {
    wrapper: 'bg-[#EAD6BE] text-[#30251F] border-b border-[#C9AD8B]',
    crumb: 'text-[#5C3A21]/80',
    crumbActive: 'text-[#30251F]',
    kicker: 'text-[#7A3B1E]',
    title: 'text-[#30251F]',
    subtitle: 'text-[#30251F]/85',
  },
  terracotta: {
    wrapper: 'bg-[#6B3522] text-white border-b border-[#D8BFA3]/25',
    crumb: 'text-[#F3D5C3]',
    crumbActive: 'text-white',
    kicker: 'text-[#F5C16C]',
    title: 'text-white',
    subtitle: 'text-[#FFF4EC]/85',
  },
  white: {
    wrapper: 'bg-white text-[#30251F] border-b border-[#D8BFA3]/70',
    crumb: 'text-[#5C3A21]/70',
    crumbActive: 'text-[#30251F]',
    kicker: 'text-[#5C3A21]',
    title: 'text-[#30251F]',
    subtitle: 'text-[#30251F]/75',
  },
  gold: {
    wrapper: 'bg-[#F6E4C1] text-[#30251F] border-b border-[#D9A441]/50',
    crumb: 'text-[#5C3A21]/80',
    crumbActive: 'text-[#30251F]',
    kicker: 'text-[#5C3A21]',
    title: 'text-[#30251F]',
    subtitle: 'text-[#30251F]/85',
  },
};

export function PageHeader({
  kicker,
  title,
  subtitle,
  breadcrumbLabel,
  variant = 'espresso',
  onNavigateHome,
}: PageHeaderProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <section className={`${styles.wrapper} py-12 lg:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className={`flex items-center gap-1.5 text-xs mb-4 ${styles.crumb}`}>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="hover:underline transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className={`font-medium ${styles.crumbActive}`}>{breadcrumbLabel}</span>
        </nav>

        <p className={`text-sm font-medium mb-2 ${styles.kicker}`}>{kicker}</p>
        <h1
          className={`font-heading font-bold tracking-tight max-w-3xl ${styles.title}`}
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', textWrap: 'balance' }}
        >
          {title}
        </h1>
        <p className={`mt-3 text-base sm:text-lg max-w-2xl leading-relaxed ${styles.subtitle}`}>
          {subtitle}
        </p>
      </div>
    </section>
  );
}
