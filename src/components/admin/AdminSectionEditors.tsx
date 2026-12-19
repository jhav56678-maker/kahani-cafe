import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { generateClientSecurityPassword } from '../../utils/passwordGenerator.ts';
import type {
  AdminUserProfile,
  CustomPageSection,
  EditablePageKey,
  GalleryCategory,
  IntegrationStatus,
  MediaAsset,
  SiteConfig,
  WhyChoosePillar,
} from '../../types/cafe.ts';
import { ResilientImage } from '../ResilientImage.tsx';
import { ImageFieldEditor } from './MediaPickerModal.tsx';

interface SharedEditorProps {
  draft: SiteConfig;
  setDraft: (next: SiteConfig) => void;
  media: MediaAsset[];
  onUploadFile: (file: File, category?: MediaAsset['category']) => Promise<MediaAsset | null>;
  onSaveConfig: (next?: SiteConfig) => Promise<void>;
  saving: boolean;
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]';
const LABEL_CLASS = 'block text-xs font-medium text-[#5C3A21] mb-1.5';

function SaveBar({
  saving,
  onSave,
  label = 'Save Changes to Live Website',
  onPreview,
}: {
  saving: boolean;
  onSave: () => void;
  label?: string;
  onPreview?: () => void;
}) {
  return (
    <div className="pt-4 border-t border-[#D8BFA3]/50 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-semibold hover:bg-[#D9A441] hover:text-[#30251F] transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : label}</span>
      </button>
      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] text-xs font-semibold hover:border-[#5C3A21] cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Preview Live Page</span>
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. MANAGE WEBSITE PAGES (8 SEPARATE PAGE EDITORS + CUSTOM SECTIONS)       */
/* -------------------------------------------------------------------------- */
const PAGE_KEYS: EditablePageKey[] = [
  'home',
  'about',
  'menu',
  'gallery',
  'contact',
  'privacy',
  'terms',
  'refund',
];

export function PagesEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
  onPreviewRoute,
}: SharedEditorProps & { onPreviewRoute: (path: string) => void }) {
  const [selectedKey, setSelectedKey] = useState<EditablePageKey>('home');
  const page = draft.pages[selectedKey];

  const updatePage = (patch: Partial<typeof page>) => {
    setDraft({
      ...draft,
      pages: {
        ...draft.pages,
        [selectedKey]: { ...page, ...patch },
      },
    });
  };

  const addCustomSection = () => {
    const newSec: CustomPageSection = {
      id: `sec-${Date.now().toString(36)}`,
      heading: 'New Featured Section',
      subheading: 'Freshly Added Highlight',
      paragraph: 'Describe your seasonal coffee specials, acoustic events, or hospitality offerings here.',
      image: media[0]?.url || '',
      buttonText: 'Reserve a Table',
      buttonLink: '/reserve',
      backgroundColor: '#FFF8EF',
      visible: true,
    };
    updatePage({ customSections: [...page.customSections, newSec] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-white border border-[#D8BFA3]/60">
        {PAGE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedKey(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              selectedKey === key
                ? 'bg-[#5C3A21] text-white'
                : 'text-[#30251F]/80 hover:bg-[#FFF8EF]'
            }`}
          >
            {draft.pages[key].pageLabel}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8BFA3]/40 pb-4">
          <div>
            <p className="text-xs font-medium text-[#8C4A27]">Route: {page.routePath}</p>
            <h2 className="font-heading text-xl font-bold text-[#30251F]">
              Editing: {page.pageLabel}
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C3A21] cursor-pointer">
            <input
              type="checkbox"
              checked={page.showPrimarySection}
              onChange={(e) => updatePage({ showPrimarySection: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Show Primary Page Content</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Banner Kicker / Eyebrow</label>
            <input
              type="text"
              value={page.bannerKicker}
              onChange={(e) => updatePage({ bannerKicker: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Banner Heading</label>
            <input
              type="text"
              value={page.bannerTitle}
              onChange={(e) => updatePage({ bannerTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Banner Subheading</label>
            <input
              type="text"
              value={page.bannerSubtitle}
              onChange={(e) => updatePage({ bannerSubtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Main Section Heading</label>
            <input
              type="text"
              value={page.sectionHeading}
              onChange={(e) => updatePage({ sectionHeading: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Main Section Subheading</label>
            <input
              type="text"
              value={page.sectionSubheading}
              onChange={(e) => updatePage({ sectionSubheading: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Page Body Paragraph</label>
            <textarea
              rows={4}
              value={page.bodyParagraph}
              onChange={(e) => updatePage({ bodyParagraph: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Primary Button Text</label>
            <input
              type="text"
              value={page.primaryButtonText}
              onChange={(e) => updatePage({ primaryButtonText: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Button Link</label>
            <input
              type="text"
              value={page.primaryButtonLink}
              onChange={(e) => updatePage({ primaryButtonLink: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Section Background Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={page.sectionBackground}
                onChange={(e) => updatePage({ sectionBackground: e.target.value })}
                className="w-11 h-10 rounded-lg border border-[#D8BFA3] cursor-pointer"
              />
              <input
                type="text"
                value={page.sectionBackground}
                onChange={(e) => updatePage({ sectionBackground: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <ImageFieldEditor
              label="Featured Page Image (Replace / Upload)"
              value={page.heroImage}
              onChange={(url) => updatePage({ heroImage: url })}
              media={media}
              onUploadFile={onUploadFile}
            />
          </div>
        </div>

        {/* Custom Dynamic Sections Builder */}
        <div className="pt-6 border-t border-[#D8BFA3]/50 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-base font-bold text-[#30251F]">
                Custom Page Sections ({page.customSections.length})
              </h3>
              <p className="text-xs text-[#30251F]/70">
                Add new blocks to this page, toggle visibility, customize background color, or delete them anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={addCustomSection}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Section</span>
            </button>
          </div>

          {page.customSections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-5 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/70 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-heading text-sm font-bold text-[#5C3A21]">
                  Custom Section #{idx + 1}
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, visible: !sec.visible };
                      updatePage({ customSections: next });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#D8BFA3] text-xs font-medium text-[#30251F] cursor-pointer"
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{sec.visible ? 'Visible' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePage({
                        customSections: page.customSections.filter((item) => item.id !== sec.id),
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, heading: e.target.value };
                      updatePage({ customSections: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Subheading</label>
                  <input
                    type="text"
                    value={sec.subheading}
                    onChange={(e) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, subheading: e.target.value };
                      updatePage({ customSections: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Paragraph Content</label>
                  <textarea
                    rows={3}
                    value={sec.paragraph}
                    onChange={(e) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, paragraph: e.target.value };
                      updatePage({ customSections: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Button Text</label>
                  <input
                    type="text"
                    value={sec.buttonText}
                    onChange={(e) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, buttonText: e.target.value };
                      updatePage({ customSections: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Button Link</label>
                  <input
                    type="text"
                    value={sec.buttonLink}
                    onChange={(e) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, buttonLink: e.target.value };
                      updatePage({ customSections: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Background Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sec.backgroundColor}
                      onChange={(e) => {
                        const next = [...page.customSections];
                        next[idx] = { ...sec, backgroundColor: e.target.value };
                        updatePage({ customSections: next });
                      }}
                      className="w-10 h-9 rounded border border-[#D8BFA3]"
                    />
                    <input
                      type="text"
                      value={sec.backgroundColor}
                      onChange={(e) => {
                        const next = [...page.customSections];
                        next[idx] = { ...sec, backgroundColor: e.target.value };
                        updatePage({ customSections: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <ImageFieldEditor
                    label="Section Image"
                    value={sec.image}
                    onChange={(url) => {
                      const next = [...page.customSections];
                      next[idx] = { ...sec, image: url };
                      updatePage({ customSections: next });
                    }}
                    media={media}
                    onUploadFile={onUploadFile}
                    allowClear
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <SaveBar
          saving={saving}
          onSave={() => onSaveConfig()}
          onPreview={() => onPreviewRoute(page.routePath)}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. HEADER MANAGEMENT                                                       */
/* -------------------------------------------------------------------------- */
export function HeaderEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const header = draft.header;
  const updateHeader = (patch: Partial<typeof header>) =>
    setDraft({ ...draft, header: { ...header, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Cafe Name in Header</label>
          <input
            type="text"
            value={header.cafeName}
            onChange={(e) => updateHeader({ cafeName: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={header.sticky}
              onChange={(e) => updateHeader({ sticky: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Sticky Header on Scroll</span>
          </label>
        </div>

        <div>
          <label className={LABEL_CLASS}>Header Background Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={header.backgroundColor}
              onChange={(e) => updateHeader({ backgroundColor: e.target.value })}
              className="w-11 h-10 rounded border border-[#D8BFA3]"
            />
            <input
              type="text"
              value={header.backgroundColor}
              onChange={(e) => updateHeader({ backgroundColor: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Brand / Link Text Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={header.textColor}
              onChange={(e) => updateHeader({ textColor: e.target.value })}
              className="w-11 h-10 rounded border border-[#D8BFA3]"
            />
            <input
              type="text"
              value={header.textColor}
              onChange={(e) => updateHeader({ textColor: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>CTA Button Text</label>
          <input
            type="text"
            value={header.ctaText}
            onChange={(e) => updateHeader({ ctaText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>CTA Button Link</label>
          <input
            type="text"
            value={header.ctaLink}
            onChange={(e) => updateHeader({ ctaLink: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-3">
        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#30251F] cursor-pointer">
          <input
            type="checkbox"
            checked={header.useCustomLogo}
            onChange={(e) => updateHeader({ useCustomLogo: e.target.checked })}
            className="w-4 h-4 accent-[#5C3A21]"
          />
          <span>Use Custom Uploaded Logo Image (uncheck to show signature Kahani Coffee SVG mark)</span>
        </label>

        <ImageFieldEditor
          label="Cafe Logo Upload / Replacement"
          value={header.logoUrl}
          onChange={(url) => updateHeader({ logoUrl: url, useCustomLogo: Boolean(url) })}
          media={media}
          onUploadFile={onUploadFile}
          allowClear
        />
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Navigation Menu Links
          </h3>
          <button
            type="button"
            onClick={() =>
              updateHeader({
                navLinks: [
                  ...header.navLinks,
                  { id: `nav-${Date.now().toString(36)}`, label: 'New Link', path: '/menu' },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Nav Item</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {header.navLinks.map((nav, idx) => (
            <div key={nav.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <input
                type="text"
                value={nav.label}
                placeholder="Label"
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...nav, label: e.target.value };
                  updateHeader({ navLinks: next });
                }}
                className={`sm:col-span-5 ${INPUT_CLASS}`}
              />
              <input
                type="text"
                value={nav.path}
                placeholder="/menu"
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...nav, path: e.target.value };
                  updateHeader({ navLinks: next });
                }}
                className={`sm:col-span-5 ${INPUT_CLASS}`}
              />
              <button
                type="button"
                onClick={() =>
                  updateHeader({ navLinks: header.navLinks.filter((l) => l.id !== nav.id) })
                }
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. HERO SECTION MANAGEMENT                                                 */
/* -------------------------------------------------------------------------- */
export function HeroEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const hero = draft.hero;
  const updateHero = (patch: Partial<typeof hero>) =>
    setDraft({ ...draft, hero: { ...hero, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Eyebrow / Top Tagline</label>
          <input
            type="text"
            value={hero.eyebrow}
            onChange={(e) => updateHero({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Main Hero Heading</label>
          <input
            type="text"
            value={hero.heading}
            onChange={(e) => updateHero({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Hero Subheading</label>
          <textarea
            rows={3}
            value={hero.subheading}
            onChange={(e) => updateHero({ subheading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Primary CTA Text</label>
          <input
            type="text"
            value={hero.primaryCtaText}
            onChange={(e) => updateHero({ primaryCtaText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Primary CTA Link</label>
          <input
            type="text"
            value={hero.primaryCtaLink}
            onChange={(e) => updateHero({ primaryCtaLink: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Secondary CTA Text</label>
          <input
            type="text"
            value={hero.secondaryCtaText}
            onChange={(e) => updateHero({ secondaryCtaText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Secondary CTA Link</label>
          <input
            type="text"
            value={hero.secondaryCtaLink}
            onChange={(e) => updateHero({ secondaryCtaLink: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Hero Background Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={hero.backgroundColor}
              onChange={(e) => updateHero({ backgroundColor: e.target.value })}
              className="w-11 h-10 rounded border border-[#D8BFA3]"
            />
            <input
              type="text"
              value={hero.backgroundColor}
              onChange={(e) => updateHero({ backgroundColor: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Auto-Slide Interval (Seconds)</label>
          <input
            type="number"
            min={2}
            max={20}
            value={hero.autoSlideSeconds}
            onChange={(e) => updateHero({ autoSlideSeconds: Number(e.target.value) || 5 })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Hero Photography Slider ({hero.slides.length} slides)
          </h3>
          <button
            type="button"
            onClick={() =>
              updateHero({
                slides: [
                  ...hero.slides,
                  {
                    id: `slide-${Date.now().toString(36)}`,
                    src: media[0]?.url || '',
                    alt: 'Kahani Cafe featured moment',
                    caption: 'New Featured Highlight',
                    detail: 'Freshly crafted espresso and artisan kitchen dishes.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Hero Slide</span>
          </button>
        </div>

        {hero.slides.map((slide, idx) => (
          <div key={slide.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-bold text-[#5C3A21]">Slide #{idx + 1}</p>
              {hero.slides.length > 1 && (
                <button
                  type="button"
                  onClick={() => updateHero({ slides: hero.slides.filter((s) => s.id !== slide.id) })}
                  className="text-xs text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Slide</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Slide Caption</label>
                <input
                  type="text"
                  value={slide.caption}
                  onChange={(e) => {
                    const next = [...hero.slides];
                    next[idx] = { ...slide, caption: e.target.value };
                    updateHero({ slides: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Alt Description (SEO)</label>
                <input
                  type="text"
                  value={slide.alt}
                  onChange={(e) => {
                    const next = [...hero.slides];
                    next[idx] = { ...slide, alt: e.target.value };
                    updateHero({ slides: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLASS}>Slide Subtitle</label>
                <input
                  type="text"
                  value={slide.detail}
                  onChange={(e) => {
                    const next = [...hero.slides];
                    next[idx] = { ...slide, detail: e.target.value };
                    updateHero({ slides: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <ImageFieldEditor
                  label="Slide Photo"
                  value={slide.src}
                  onChange={(url) => {
                    const next = [...hero.slides];
                    next[idx] = { ...slide, src: url };
                    updateHero({ slides: next });
                  }}
                  media={media}
                  onUploadFile={onUploadFile}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ABOUT US MANAGEMENT                                                     */
/* -------------------------------------------------------------------------- */
export function AboutEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const about = draft.about;
  const updateAbout = (patch: Partial<typeof about>) =>
    setDraft({ ...draft, about: { ...about, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Section Eyebrow</label>
          <input
            type="text"
            value={about.eyebrow}
            onChange={(e) => updateAbout({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>About Heading</label>
          <input
            type="text"
            value={about.heading}
            onChange={(e) => updateAbout({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Lead Story Paragraph</label>
          <textarea
            rows={3}
            value={about.introParagraph}
            onChange={(e) => updateAbout({ introParagraph: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Origin &amp; Craft Paragraph</label>
          <textarea
            rows={3}
            value={about.storyParagraph}
            onChange={(e) => updateAbout({ storyParagraph: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Mission Heading</label>
          <input
            type="text"
            value={about.missionTitle}
            onChange={(e) => updateAbout({ missionTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Vision Heading</label>
          <input
            type="text"
            value={about.visionTitle}
            onChange={(e) => updateAbout({ visionTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Mission Statement</label>
          <textarea
            rows={3}
            value={about.missionText}
            onChange={(e) => updateAbout({ missionText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Vision Statement</label>
          <textarea
            rows={3}
            value={about.visionText}
            onChange={(e) => updateAbout({ visionText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <ImageFieldEditor
            label="Primary Cafe Interior Photo"
            value={about.primaryImage}
            onChange={(url) => updateAbout({ primaryImage: url })}
            media={media}
            onUploadFile={onUploadFile}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <h3 className="font-heading text-base font-bold text-[#30251F]">
          Roasting &amp; Kitchen Craft Block
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Craft Eyebrow</label>
            <input
              type="text"
              value={about.craftEyebrow}
              onChange={(e) => updateAbout({ craftEyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Craft Heading</label>
            <input
              type="text"
              value={about.craftHeading}
              onChange={(e) => updateAbout({ craftHeading: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Craft Paragraph 1</label>
            <textarea
              rows={2}
              value={about.craftParagraph1}
              onChange={(e) => updateAbout({ craftParagraph1: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <ImageFieldEditor
            label="Craft Photo Left"
            value={about.craftImage1}
            onChange={(url) => updateAbout({ craftImage1: url })}
            media={media}
            onUploadFile={onUploadFile}
          />
          <ImageFieldEditor
            label="Craft Photo Right"
            value={about.craftImage2}
            onChange={(url) => updateAbout({ craftImage2: url })}
            media={media}
            onUploadFile={onUploadFile}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Daily Rhythm Timeline ({about.dailyRhythm.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              updateAbout({
                dailyRhythm: [
                  ...about.dailyRhythm,
                  {
                    id: `rhythm-${Date.now().toString(36)}`,
                    time: '06:00 PM – 08:00 PM',
                    title: 'Acoustic Coffee Hour',
                    detail: 'Live acoustic music paired with fresh pour-overs and pastries.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Time Slot</span>
          </button>
        </div>

        {about.dailyRhythm.map((slot, idx) => (
          <div key={slot.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={slot.time}
              onChange={(e) => {
                const next = [...about.dailyRhythm];
                next[idx] = { ...slot, time: e.target.value };
                updateAbout({ dailyRhythm: next });
              }}
              className={`md:col-span-4 ${INPUT_CLASS}`}
            />
            <input
              type="text"
              value={slot.title}
              onChange={(e) => {
                const next = [...about.dailyRhythm];
                next[idx] = { ...slot, title: e.target.value };
                updateAbout({ dailyRhythm: next });
              }}
              className={`md:col-span-6 ${INPUT_CLASS}`}
            />
            <button
              type="button"
              onClick={() =>
                updateAbout({ dailyRhythm: about.dailyRhythm.filter((s) => s.id !== slot.id) })
              }
              className="md:col-span-2 px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-medium cursor-pointer"
            >
              Delete
            </button>
            <textarea
              rows={2}
              value={slot.detail}
              onChange={(e) => {
                const next = [...about.dailyRhythm];
                next[idx] = { ...slot, detail: e.target.value };
                updateAbout({ dailyRhythm: next });
              }}
              className={`md:col-span-12 ${INPUT_CLASS}`}
            />
          </div>
        ))}
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. WHY CHOOSE US MANAGEMENT                                                */
/* -------------------------------------------------------------------------- */
const ICON_OPTIONS: WhyChoosePillar['iconName'][] = [
  'Leaf',
  'Coffee',
  'Award',
  'Armchair',
  'ShieldCheck',
  'HeartHandshake',
  'Flame',
  'Sparkles',
];

export function WhyChooseEditorPanel({
  draft,
  setDraft,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const why = draft.whyChooseUs;
  const updateWhy = (patch: Partial<typeof why>) =>
    setDraft({ ...draft, whyChooseUs: { ...why, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Section Kicker</label>
          <input
            type="text"
            value={why.eyebrow}
            onChange={(e) => updateWhy({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Section Heading</label>
          <input
            type="text"
            value={why.heading}
            onChange={(e) => updateWhy({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Subtitle</label>
          <input
            type="text"
            value={why.subtitle}
            onChange={(e) => updateWhy({ subtitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Quality Pillars ({why.pillars.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              updateWhy({
                pillars: [
                  ...why.pillars,
                  {
                    id: `why-${Date.now().toString(36)}`,
                    iconName: 'Sparkles',
                    title: 'New Quality Pillar',
                    description: 'Describe what sets Kahani Cafe apart for every guest.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Pillar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {why.pillars.map((pillar, idx) => (
            <div key={pillar.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <select
                  value={pillar.iconName}
                  onChange={(e) => {
                    const next = [...why.pillars];
                    next[idx] = { ...pillar, iconName: e.target.value as WhyChoosePillar['iconName'] };
                    updateWhy({ pillars: next });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#D8BFA3] text-xs font-medium"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      Icon: {ic}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    updateWhy({ pillars: why.pillars.filter((p) => p.id !== pillar.id) })
                  }
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => {
                  const next = [...why.pillars];
                  next[idx] = { ...pillar, title: e.target.value };
                  updateWhy({ pillars: next });
                }}
                className={INPUT_CLASS}
              />
              <textarea
                rows={3}
                value={pillar.description}
                onChange={(e) => {
                  const next = [...why.pillars];
                  next[idx] = { ...pillar, description: e.target.value };
                  updateWhy({ pillars: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. VIDEO MANAGEMENT                                                        */
/* -------------------------------------------------------------------------- */
export function VideoEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const videos = draft.videos;
  const updateVideos = (patch: Partial<typeof videos>) =>
    setDraft({ ...draft, videos: { ...videos, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Section Kicker</label>
          <input
            type="text"
            value={videos.eyebrow}
            onChange={(e) => updateVideos({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Section Heading</label>
          <input
            type="text"
            value={videos.heading}
            onChange={(e) => updateVideos({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Subtitle</label>
          <input
            type="text"
            value={videos.subtitle}
            onChange={(e) => updateVideos({ subtitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Video Chapters ({videos.chapters.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              updateVideos({
                chapters: [
                  ...videos.chapters,
                  {
                    id: `vid-${Date.now().toString(36)}`,
                    title: 'New Cafe Chapter',
                    subtitle: 'Freshly brewed espresso and customer moments.',
                    durationSec: 12,
                    image: media[0]?.url || '',
                    videoUrl: '',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Video Chapter</span>
          </button>
        </div>

        {videos.chapters.map((ch, idx) => (
          <div key={ch.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-bold text-[#5C3A21]">Chapter 0{idx + 1}</p>
              {videos.chapters.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    updateVideos({ chapters: videos.chapters.filter((c) => c.id !== ch.id) })
                  }
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={ch.title}
                placeholder="Chapter Title"
                onChange={(e) => {
                  const next = [...videos.chapters];
                  next[idx] = { ...ch, title: e.target.value };
                  updateVideos({ chapters: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={ch.videoUrl || ''}
                placeholder="Optional MP4 / Direct Video URL"
                onChange={(e) => {
                  const next = [...videos.chapters];
                  next[idx] = { ...ch, videoUrl: e.target.value };
                  updateVideos({ chapters: next });
                }}
                className={INPUT_CLASS}
              />
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={ch.subtitle}
                  placeholder="Subtitle"
                  onChange={(e) => {
                    const next = [...videos.chapters];
                    next[idx] = { ...ch, subtitle: e.target.value };
                    updateVideos({ chapters: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <ImageFieldEditor
                  label="Chapter Visual Frame / Poster"
                  value={ch.image}
                  onChange={(url) => {
                    const next = [...videos.chapters];
                    next[idx] = { ...ch, image: url };
                    updateVideos({ chapters: next });
                  }}
                  media={media}
                  onUploadFile={onUploadFile}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. TESTIMONIALS MANAGEMENT                                                 */
/* -------------------------------------------------------------------------- */
export function TestimonialsEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const reviews = draft.reviews;
  const updateReviews = (patch: Partial<typeof reviews>) =>
    setDraft({ ...draft, reviews: { ...reviews, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Eyebrow</label>
          <input
            type="text"
            value={reviews.eyebrow}
            onChange={(e) => updateReviews({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Section Heading</label>
          <input
            type="text"
            value={reviews.heading}
            onChange={(e) => updateReviews({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Subtitle</label>
          <input
            type="text"
            value={reviews.subtitle}
            onChange={(e) => updateReviews({ subtitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Customer Reviews ({reviews.items.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              updateReviews({
                items: [
                  {
                    id: `rev-${Date.now().toString(36)}`,
                    name: 'New Customer',
                    initials: 'NC',
                    context: 'Cafe Regular',
                    orderedItem: 'Cappuccino & Brownie',
                    rating: 5,
                    feedback: 'Warm atmosphere, aromatic coffee, and lovely service.',
                  },
                  ...reviews.items,
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Testimonial</span>
          </button>
        </div>

        {reviews.items.map((rev, idx) => (
          <div key={rev.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-bold text-[#5C3A21]">{rev.name}</p>
              <button
                type="button"
                onClick={() =>
                  updateReviews({ items: reviews.items.filter((r) => r.id !== rev.id) })
                }
                className="text-xs text-red-700 hover:underline cursor-pointer"
              >
                Delete Review
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={rev.name}
                placeholder="Customer Name"
                onChange={(e) => {
                  const next = [...reviews.items];
                  const val = e.target.value;
                  const initials = val
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() || '')
                    .join('');
                  next[idx] = { ...rev, name: val, initials: initials || 'KC' };
                  updateReviews({ items: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={rev.context}
                placeholder="Visit Context"
                onChange={(e) => {
                  const next = [...reviews.items];
                  next[idx] = { ...rev, context: e.target.value };
                  updateReviews({ items: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={rev.orderedItem}
                placeholder="Favourite Order"
                onChange={(e) => {
                  const next = [...reviews.items];
                  next[idx] = { ...rev, orderedItem: e.target.value };
                  updateReviews({ items: next });
                }}
                className={INPUT_CLASS}
              />
              <select
                value={rev.rating}
                onChange={(e) => {
                  const next = [...reviews.items];
                  next[idx] = { ...rev, rating: Number(e.target.value) };
                  updateReviews({ items: next });
                }}
                className={INPUT_CLASS}
              >
                {[5, 4, 3, 2, 1].map((s) => (
                  <option key={s} value={s}>
                    {s} Stars
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={rev.feedback}
              onChange={(e) => {
                const next = [...reviews.items];
                next[idx] = { ...rev, feedback: e.target.value };
                updateReviews({ items: next });
              }}
              className={INPUT_CLASS}
            />
            <ImageFieldEditor
              label="Optional Customer Photo"
              value={rev.avatarImage || ''}
              onChange={(url) => {
                const next = [...reviews.items];
                next[idx] = { ...rev, avatarImage: url };
                updateReviews({ items: next });
              }}
              media={media}
              onUploadFile={onUploadFile}
              allowClear
            />
          </div>
        ))}
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. TEAM MANAGEMENT                                                        */
/* -------------------------------------------------------------------------- */
export function TeamEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-lg font-bold text-[#30251F]">
            Founders, Managers &amp; Chefs ({draft.team.length})
          </h3>
          <p className="text-xs text-[#30251F]/70">
            Update portraits, roles, experience, achievements, and bios shown on /team.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setDraft({
              ...draft,
              team: [
                ...draft.team,
                {
                  id: `team-${Date.now().toString(36)}`,
                  name: 'New Team Member',
                  role: 'Senior Barista',
                  experience: '5+ Years Experience',
                  achievements: 'Specialty Coffee Artisans Guild',
                  bio: 'Passionate about pour-overs and warm hospitality.',
                  image: media[5]?.url || media[0]?.url || '',
                  imagePosition: '50% 30%',
                },
              ],
            })
          }
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      <div className="space-y-4">
        {draft.team.map((member, idx) => (
          <div key={member.id} className="p-5 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-heading text-base font-bold text-[#5C3A21]">{member.name}</p>
              {draft.team.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, team: draft.team.filter((t) => t.id !== member.id) })
                  }
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Remove Member
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Full Name</label>
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, name: e.target.value };
                    setDraft({ ...draft, team: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Role / Title</label>
                <input
                  type="text"
                  value={member.role}
                  onChange={(e) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, role: e.target.value };
                    setDraft({ ...draft, team: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Experience</label>
                <input
                  type="text"
                  value={member.experience}
                  onChange={(e) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, experience: e.target.value };
                    setDraft({ ...draft, team: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Achievements</label>
                <input
                  type="text"
                  value={member.achievements}
                  onChange={(e) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, achievements: e.target.value };
                    setDraft({ ...draft, team: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLASS}>Short Bio</label>
                <textarea
                  rows={2}
                  value={member.bio}
                  onChange={(e) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, bio: e.target.value };
                    setDraft({ ...draft, team: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <ImageFieldEditor
                  label="Team Portrait"
                  value={member.image}
                  onChange={(url) => {
                    const next = [...draft.team];
                    next[idx] = { ...member, image: url };
                    setDraft({ ...draft, team: next });
                  }}
                  media={media}
                  onUploadFile={onUploadFile}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. GALLERY MANAGEMENT                                                     */
/* -------------------------------------------------------------------------- */
const GALLERY_CATEGORIES: GalleryCategory[] = ['Interior', 'Coffee', 'Food & Desserts', 'Moments'];

export function GalleryEditorPanel({
  draft,
  setDraft,
  media,
  onUploadFile,
  onSaveConfig,
  saving,
}: SharedEditorProps) {
  const gallery = draft.gallery;
  const updateGallery = (patch: Partial<typeof gallery>) =>
    setDraft({ ...draft, gallery: { ...gallery, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Gallery Eyebrow</label>
          <input
            type="text"
            value={gallery.eyebrow}
            onChange={(e) => updateGallery({ eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Gallery Heading</label>
          <input
            type="text"
            value={gallery.heading}
            onChange={(e) => updateGallery({ heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={gallery.exhibitionDark}
              onChange={(e) => updateGallery({ exhibitionDark: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Dark Exhibition Wall Backdrop on /gallery</span>
          </label>
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">
            Gallery Photos ({gallery.items.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              updateGallery({
                items: [
                  {
                    id: `gal-${Date.now().toString(36)}`,
                    title: 'New Cafe Moment',
                    category: 'Moments',
                    src: media[0]?.url || '',
                    alt: 'Kahani Cafe photograph',
                  },
                  ...gallery.items,
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Photo to Gallery</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gallery.items.map((item, idx) => (
            <div key={item.id} className="p-4 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5C3A21]">Photo #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateGallery({ items: gallery.items.filter((g) => g.id !== item.id) })
                  }
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <input
                type="text"
                value={item.title}
                placeholder="Photo Title"
                onChange={(e) => {
                  const next = [...gallery.items];
                  next[idx] = { ...item, title: e.target.value };
                  updateGallery({ items: next });
                }}
                className={INPUT_CLASS}
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={item.category}
                  onChange={(e) => {
                    const next = [...gallery.items];
                    next[idx] = { ...item, category: e.target.value as GalleryCategory };
                    updateGallery({ items: next });
                  }}
                  className={INPUT_CLASS}
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={item.alt}
                  placeholder="Alt text"
                  onChange={(e) => {
                    const next = [...gallery.items];
                    next[idx] = { ...item, alt: e.target.value };
                    updateGallery({ items: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <ImageFieldEditor
                label="Gallery Image"
                value={item.src}
                onChange={(url) => {
                  const next = [...gallery.items];
                  next[idx] = { ...item, src: url };
                  updateGallery({ items: next });
                }}
                media={media}
                onUploadFile={onUploadFile}
              />
            </div>
          ))}
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 12. CONTACT MANAGEMENT                                                     */
/* -------------------------------------------------------------------------- */
export function ContactEditorPanel({ draft, setDraft, onSaveConfig, saving }: SharedEditorProps) {
  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Brand Name</label>
          <input
            type="text"
            value={draft.brandName}
            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Tagline</label>
          <input
            type="text"
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Target City / Region</label>
          <input
            type="text"
            value={draft.city}
            onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Street Address</label>
          <input
            type="text"
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Display Phone Number</label>
          <input
            type="text"
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>WhatsApp Number (with Country Code)</label>
          <input
            type="text"
            value={draft.whatsappNumber}
            onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Contact Email</label>
          <input
            type="email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Google Maps Query</label>
          <input
            type="text"
            value={draft.googleMapsQuery}
            onChange={(e) => setDraft({ ...draft, googleMapsQuery: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Weekday Hours</label>
          <input
            type="text"
            value={draft.weekdayHours}
            onChange={(e) => setDraft({ ...draft, weekdayHours: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Weekend Hours</label>
          <input
            type="text"
            value={draft.weekendHours}
            onChange={(e) => setDraft({ ...draft, weekendHours: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Instagram URL</label>
          <input
            type="url"
            value={draft.instagramUrl}
            onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Facebook URL</label>
          <input
            type="url"
            value={draft.facebookUrl}
            onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>YouTube URL</label>
          <input
            type="url"
            value={draft.youtubeUrl}
            onChange={(e) => setDraft({ ...draft, youtubeUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 14. FOOTER MANAGEMENT                                                      */
/* -------------------------------------------------------------------------- */
export function FooterEditorPanel({ draft, setDraft, onSaveConfig, saving }: SharedEditorProps) {
  const footer = draft.footer;
  const updateFooter = (patch: Partial<typeof footer>) =>
    setDraft({ ...draft, footer: { ...footer, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Footer Brand Introduction</label>
          <textarea
            rows={2}
            value={footer.brandIntro}
            onChange={(e) => updateFooter({ brandIntro: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Copyright Notice</label>
          <input
            type="text"
            value={footer.copyrightText}
            onChange={(e) => updateFooter({ copyrightText: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Footer Background Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={footer.backgroundColor}
              onChange={(e) => updateFooter({ backgroundColor: e.target.value })}
              className="w-11 h-10 rounded border border-[#D8BFA3]"
            />
            <input
              type="text"
              value={footer.backgroundColor}
              onChange={(e) => updateFooter({ backgroundColor: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Quick Links Column Title</label>
          <input
            type="text"
            value={footer.quickLinksTitle}
            onChange={(e) => updateFooter({ quickLinksTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Menu Column Title</label>
          <input
            type="text"
            value={footer.menuColumnTitle}
            onChange={(e) => updateFooter({ menuColumnTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8BFA3]/40 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#30251F]">Footer Quick Links</h3>
          <button
            type="button"
            onClick={() =>
              updateFooter({
                quickLinks: [
                  ...footer.quickLinks,
                  { id: `fl-${Date.now().toString(36)}`, label: 'Specials', path: '/menu' },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Quick Link</span>
          </button>
        </div>

        <div className="space-y-2">
          {footer.quickLinks.map((ql, idx) => (
            <div key={ql.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <input
                type="text"
                value={ql.label}
                onChange={(e) => {
                  const next = [...footer.quickLinks];
                  next[idx] = { ...ql, label: e.target.value };
                  updateFooter({ quickLinks: next });
                }}
                className={`sm:col-span-5 ${INPUT_CLASS}`}
              />
              <input
                type="text"
                value={ql.path}
                onChange={(e) => {
                  const next = [...footer.quickLinks];
                  next[idx] = { ...ql, path: e.target.value };
                  updateFooter({ quickLinks: next });
                }}
                className={`sm:col-span-5 ${INPUT_CLASS}`}
              />
              <button
                type="button"
                onClick={() =>
                  updateFooter({
                    quickLinks: footer.quickLinks.filter((item) => item.id !== ql.id),
                  })
                }
                className="sm:col-span-2 px-3 py-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 15. SEO SETTINGS                                                           */
/* -------------------------------------------------------------------------- */
export function SeoEditorPanel({ draft, setDraft, onSaveConfig, saving }: SharedEditorProps) {
  const seo = draft.seo;
  const updateSeo = (patch: Partial<typeof seo>) =>
    setDraft({ ...draft, seo: { ...seo, ...patch } });

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8BFA3]/40 pb-4">
        <div>
          <h3 className="font-heading text-lg font-bold text-[#30251F]">
            Search Engine Optimization &amp; Schema.org
          </h3>
          <p className="text-xs text-[#30251F]/70">
            Use <code>{'{city}'}</code> inside the Title Template to dynamically inject your target city ({draft.city}).
          </p>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-xs font-semibold text-[#5C3A21] hover:border-[#5C3A21]"
        >
          <span>View XML Sitemap</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Home SEO Title Template</label>
          <input
            type="text"
            value={seo.siteTitleTemplate}
            onChange={(e) => updateSeo({ siteTitleTemplate: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Default Meta Description</label>
          <textarea
            rows={2}
            value={seo.defaultDescription}
            onChange={(e) => updateSeo({ defaultDescription: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>SEO Keywords (comma separated)</label>
          <input
            type="text"
            value={seo.keywords}
            onChange={(e) => updateSeo({ keywords: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>OpenGraph Social Share Title</label>
          <input
            type="text"
            value={seo.ogTitle}
            onChange={(e) => updateSeo({ ogTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Schema.org Price Range</label>
          <input
            type="text"
            value={seo.priceRange}
            onChange={(e) => updateSeo({ priceRange: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>OpenGraph Social Description</label>
          <textarea
            rows={2}
            value={seo.ogDescription}
            onChange={(e) => updateSeo({ ogDescription: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="md:col-span-2">
          <label className={LABEL_CLASS}>Schema.org Cuisine Categories</label>
          <input
            type="text"
            value={seo.cuisineTypes}
            onChange={(e) => updateSeo({ cuisineTypes: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <SaveBar saving={saving} onSave={() => onSaveConfig()} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 16. MEDIA LIBRARY PANEL                                                    */
/* -------------------------------------------------------------------------- */
export function MediaLibraryPanel({
  media,
  onUploadFile,
  onDeleteMedia,
}: {
  media: MediaAsset[];
  onUploadFile: (file: File, category?: MediaAsset['category']) => Promise<MediaAsset | null>;
  onDeleteMedia: (id: string) => Promise<void>;
}) {
  const [filterCat, setFilterCat] = useState<'All' | MediaAsset['category']>('All');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const visible = filterCat === 'All' ? media : media.filter((m) => m.category === filterCat);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const created = await onUploadFile(file, 'Uploaded');
      if (!created) {
        setError('Upload failed. Use JPG, PNG, WebP, or GIF under 4 MB.');
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Uploaded', 'Coffee', 'Interior', 'Kitchen', 'Desserts', 'Team'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterCat === cat
                    ? 'bg-[#5C3A21] text-white'
                    : 'bg-[#FFF8EF] text-[#30251F]/80'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload New Image'}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {visible.map((asset) => (
          <div key={asset.id} className="rounded-xl border border-[#D8BFA3]/60 overflow-hidden bg-[#FFF8EF]/50 flex flex-col">
            <div className="aspect-[4/3] w-full bg-[#30251F]/10 overflow-hidden">
              <ResilientImage
                src={asset.url}
                alt={asset.name}
                className="w-full h-full object-cover"
                fallbackLabel={asset.name}
              />
            </div>
            <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between bg-white">
              <div>
                <p className="font-heading text-xs font-bold text-[#30251F] truncate">{asset.name}</p>
                <p className="text-[11px] text-[#5C3A21]/75">{asset.category}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D8BFA3]/40">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(asset.url);
                      setCopiedId(asset.id);
                      window.setTimeout(() => setCopiedId(''), 2000);
                    } catch {
                      // ignore clipboard restriction
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5C3A21] hover:underline cursor-pointer"
                >
                  {copiedId === asset.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                </button>
                {asset.url.startsWith('/uploads/') && (
                  <button
                    type="button"
                    onClick={() => onDeleteMedia(asset.id)}
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 17. WEBSITE SETTINGS & AUTOMATION                                          */
/* -------------------------------------------------------------------------- */
export function WebsiteSettingsPanel({
  draft,
  setDraft,
  integrationStatus,
  onSaveConfig,
  saving,
}: SharedEditorProps & { integrationStatus: IntegrationStatus }) {
  const settings = draft.settings;
  const updateSettings = (patch: Partial<typeof settings>) =>
    setDraft({ ...draft, settings: { ...settings, ...patch } });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
        <h3 className="font-heading text-lg font-bold text-[#30251F]">
          Currency, Widgets &amp; Theme Tokens
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Currency Symbol</label>
            <input
              type="text"
              value={draft.currencySymbol}
              onChange={(e) => setDraft({ ...draft, currencySymbol: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Coffee Accent</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.primaryColor}
                onChange={(e) => updateSettings({ primaryColor: e.target.value })}
                className="w-11 h-10 rounded border border-[#D8BFA3]"
              />
              <input
                type="text"
                value={settings.primaryColor}
                onChange={(e) => updateSettings({ primaryColor: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Golden Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.accentColor}
                onChange={(e) => updateSettings({ accentColor: e.target.value })}
                className="w-11 h-10 rounded border border-[#D8BFA3]"
              />
              <input
                type="text"
                value={settings.accentColor}
                onChange={(e) => updateSettings({ accentColor: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#D8BFA3]/40">
          <label className="flex items-center gap-3 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showWhatsAppWidget}
              onChange={(e) => updateSettings({ showWhatsAppWidget: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Show Floating WhatsApp Concierge Button on Public Site</span>
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showAiConcierge}
              onChange={(e) => updateSettings({ showAiConcierge: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Show Floating AI Cafe Concierge Widget</span>
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.maintenanceBannerEnabled}
              onChange={(e) => updateSettings({ maintenanceBannerEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Display Top Announcement Bar Across Website</span>
          </label>
          {settings.maintenanceBannerEnabled && (
            <input
              type="text"
              value={settings.maintenanceBannerText}
              onChange={(e) => updateSettings({ maintenanceBannerText: e.target.value })}
              placeholder="Announcement bar text..."
              className={INPUT_CLASS}
            />
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-6">
        <h3 className="font-heading text-lg font-bold text-[#30251F]">
          Integrations &amp; Reservation Automation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#FFF8EF] border border-[#D8BFA3]/60">
            <p className="text-xs text-[#5C3A21] font-medium">AI Concierge (Gemini)</p>
            <p className="font-heading text-sm font-bold text-[#30251F] mt-1">
              {integrationStatus.geminiConfigured
                ? 'Active (Server Secret Configured)'
                : 'Requires GEMINI_API_KEY in Secrets'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF8EF] border border-[#D8BFA3]/60">
            <p className="text-xs text-[#5C3A21] font-medium">WhatsApp Webhook</p>
            <p className="font-heading text-sm font-bold text-[#30251F] mt-1">
              {integrationStatus.whatsappWebhookConfigured
                ? 'Configured (WHATSAPP_WEBHOOK_URL)'
                : 'Ready for External Webhook Config'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF8EF] border border-[#D8BFA3]/60">
            <p className="text-xs text-[#5C3A21] font-medium">Email Webhook</p>
            <p className="font-heading text-sm font-bold text-[#30251F] mt-1">
              {integrationStatus.emailWebhookConfigured
                ? 'Configured (EMAIL_WEBHOOK_URL)'
                : 'Ready for External Webhook Config'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.automation.whatsappAutoReplyEnabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  automation: { ...draft.automation, whatsappAutoReplyEnabled: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Enable WhatsApp Auto-Reply Webhook on New Reservations</span>
          </label>
          <textarea
            rows={2}
            value={draft.automation.whatsappGreetingTemplate}
            onChange={(e) =>
              setDraft({
                ...draft,
                automation: { ...draft.automation, whatsappGreetingTemplate: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />

          <label className="flex items-center gap-3 text-sm font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.automation.emailConfirmationEnabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  automation: { ...draft.automation, emailConfirmationEnabled: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#5C3A21]"
            />
            <span>Enable Email Confirmation Webhook</span>
          </label>
          <input
            type="text"
            value={draft.automation.emailSubjectTemplate}
            onChange={(e) =>
              setDraft({
                ...draft,
                automation: { ...draft.automation, emailSubjectTemplate: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </div>

        <SaveBar saving={saving} onSave={() => onSaveConfig()} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 18. ADMIN PROFILE & PASSWORD MANAGEMENT                                    */
/* -------------------------------------------------------------------------- */
export function AdminProfilePanel({
  profile,
  envManagedAuth,
  onUpdateProfile,
  onChangePassword,
  onGenerateClientPassword,
}: {
  profile: AdminUserProfile;
  envManagedAuth: boolean;
  onUpdateProfile: (name: string, email: string) => Promise<{ ok: boolean; error?: string }>;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onGenerateClientPassword: () => Promise<{
    ok: boolean;
    email?: string;
    password?: string;
    recoveryKey?: string;
    message?: string;
    error?: string;
  }>;
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [copiedNewPass, setCopiedNewPass] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [generatingClientPass, setGeneratingClientPass] = useState(false);
  const [clientError, setClientError] = useState('');
  const [issuedCreds, setIssuedCreds] = useState<{
    email: string;
    password: string;
    recoveryKey: string;
    message?: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<'url' | 'email' | 'password' | 'recovery' | 'all' | null>(null);

  const copyText = async (
    value: string,
    field: 'url' | 'email' | 'password' | 'recovery' | 'all' | 'newPass'
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      if (field === 'newPass') {
        setCopiedNewPass(true);
        setTimeout(() => setCopiedNewPass(false), 2000);
      } else {
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
      }
    } catch {
      // Fallback if clipboard API is blocked
    }
  };

  const handleGenerateInForm = () => {
    const generated = generateClientSecurityPassword();
    setNewPassword(generated);
    setShowNewPassword(true);
  };

  const handleGenerateClientHandover = async () => {
    setClientError('');
    setGeneratingClientPass(true);
    try {
      const result = await onGenerateClientPassword();
      if (result.ok && result.password && result.recoveryKey) {
        setIssuedCreds({
          email: result.email || profile.email,
          password: result.password,
          recoveryKey: result.recoveryKey,
          message: result.message,
        });
      } else {
        setClientError(result.error || 'Could not generate client security password.');
      }
    } finally {
      setGeneratingClientPass(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    const result = await onUpdateProfile(name.trim(), email.trim());
    if (result.ok) {
      setStatusMsg('Administrator profile updated.');
    } else {
      setErrorMsg(result.error || 'Could not update profile.');
    }
  };

  const handlePassSave = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    const result = await onChangePassword(currentPassword, newPassword);
    if (result.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setShowNewPassword(false);
      setStatusMsg('Administrator password changed securely.');
    } else {
      setErrorMsg(result.error || 'Could not change password.');
    }
  };

  const loginUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : '/admin/login';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-5"
        >
          <div>
            <h3 className="font-heading text-lg font-bold text-[#30251F]">Administrator Profile</h3>
            <p className="text-xs text-[#30251F]/70 mt-1">
              Role: {profile.role}
              {profile.lastLoginAt ? ` · Last Login: ${new Date(profile.lastLoginAt).toLocaleString()}` : ''}
            </p>
          </div>

          {statusMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div>
            <label className={LABEL_CLASS}>Display Name</label>
            <input
              type="text"
              required
              disabled={envManagedAuth}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Admin Email Address</label>
            <input
              type="email"
              required
              disabled={envManagedAuth}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={envManagedAuth}
            className="px-6 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] disabled:opacity-50 cursor-pointer"
          >
            Save Profile
          </button>
        </form>

        <form
          onSubmit={handlePassSave}
          className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-6 sm:p-8 space-y-5"
        >
          <div>
            <h3 className="font-heading text-lg font-bold text-[#30251F]">Change Password</h3>
            <p className="text-xs text-[#30251F]/70 mt-1">
              {envManagedAuth
                ? 'Managed via ADMIN_PASSWORD environment secret.'
                : 'Enter your current password and choose a strong replacement (8+ characters).'}
            </p>
          </div>

          <div>
            <label className={LABEL_CLASS}>Current Password</label>
            <input
              type="password"
              required
              disabled={envManagedAuth}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#30251F]/70">
                New Password
              </label>
              {!envManagedAuth && (
                <button
                  type="button"
                  onClick={handleGenerateInForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C3A21] hover:text-[#D9A441] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Generate Strong Password
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                required
                minLength={8}
                disabled={envManagedAuth}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`${INPUT_CLASS} pr-20 ${showNewPassword ? 'font-mono' : ''}`}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {newPassword && (
                  <button
                    type="button"
                    onClick={() => copyText(newPassword, 'newPass')}
                    aria-label="Copy new password"
                    className="p-1.5 text-[#30251F]/60 hover:text-[#5C3A21] cursor-pointer"
                  >
                    {copiedNewPass ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="p-1.5 text-[#30251F]/60 hover:text-[#5C3A21] cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={envManagedAuth}
            className="px-6 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] disabled:opacity-50 cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* CLIENT HANDOVER SECURITY PASSWORD GENERATOR */}
      <div className="rounded-2xl bg-white border border-[#D8BFA3]/70 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[#5C3A21]">
              <KeyRound className="w-5 h-5 text-[#D9A441]" />
              <h3 className="font-heading text-lg font-bold text-[#30251F]">
                Client Handover Security Password
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#30251F]/70 max-w-2xl">
              {envManagedAuth
                ? 'Admin authentication is currently controlled by the ADMIN_PASSWORD secret in Settings → Secrets. Remove that secret if you want to rotate client passwords from the dashboard.'
                : 'Generate a fresh, high-entropy security password and recovery key ready to share with your client. Generating replaces the previous password immediately.'}
            </p>
          </div>
          <button
            type="button"
            disabled={envManagedAuth || generatingClientPass}
            onClick={handleGenerateClientHandover}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-semibold hover:bg-[#D9A441] hover:text-[#30251F] disabled:opacity-50 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${generatingClientPass ? 'animate-spin' : ''}`} />
            {generatingClientPass ? 'Generating...' : 'Generate New Client Security Password'}
          </button>
        </div>

        {clientError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {clientError}
          </div>
        )}

        {issuedCreds && (
          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9A441]/60 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#30251F]">
                  New Client Login Details Ready (Shown Once)
                </p>
                <p className="text-xs text-[#30251F]/70">
                  Only encrypted salted hashes are saved on the server. Copy these details now before closing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIssuedCreds(null)}
                className="self-start sm:self-auto text-xs font-semibold text-[#30251F]/60 hover:text-[#5C3A21] cursor-pointer"
              >
                Hide &amp; Clear
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-white border border-[#D8BFA3]/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#30251F]/50">
                    Admin Login URL
                  </span>
                  <span className="font-mono text-[#30251F] break-all">{loginUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(loginUrl, 'url')}
                  className="shrink-0 p-1.5 rounded-md border border-[#D8BFA3]/60 text-[#5C3A21] hover:bg-[#F5EBD8] cursor-pointer"
                  aria-label="Copy login URL"
                >
                  {copiedField === 'url' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-white border border-[#D8BFA3]/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#30251F]/50">
                    Admin Email
                  </span>
                  <span className="font-mono text-[#30251F] break-all">{issuedCreds.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(issuedCreds.email, 'email')}
                  className="shrink-0 p-1.5 rounded-md border border-[#D8BFA3]/60 text-[#5C3A21] hover:bg-[#F5EBD8] cursor-pointer"
                  aria-label="Copy admin email"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-white border border-[#D9A441]/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#5C3A21]">
                    Security Password
                  </span>
                  <span className="font-mono font-bold text-[#30251F] break-all">
                    {issuedCreds.password}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(issuedCreds.password, 'password')}
                  className="shrink-0 p-1.5 rounded-md border border-[#D8BFA3]/60 text-[#5C3A21] hover:bg-[#F5EBD8] cursor-pointer"
                  aria-label="Copy security password"
                >
                  {copiedField === 'password' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-white border border-[#D8BFA3]/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#30251F]/50">
                    One-Time Recovery Key
                  </span>
                  <span className="font-mono font-semibold text-[#30251F] break-all">
                    {issuedCreds.recoveryKey}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(issuedCreds.recoveryKey, 'recovery')}
                  className="shrink-0 p-1.5 rounded-md border border-[#D8BFA3]/60 text-[#5C3A21] hover:bg-[#F5EBD8] cursor-pointer"
                  aria-label="Copy recovery key"
                >
                  {copiedField === 'recovery' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-[#30251F]/65">
                {issuedCreds.message ||
                  'Your previous password and recovery key have been replaced.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    `Kahani Cafe Admin Panel Login Details\n\nLogin URL: ${loginUrl}\nEmail: ${issuedCreds.email}\nSecurity Password: ${issuedCreds.password}\nRecovery Key (save safely): ${issuedCreds.recoveryKey}\n\nNote: You can change your password anytime from Admin Profile inside the dashboard.`,
                    'all'
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#30251F] text-white text-xs font-semibold hover:bg-[#5C3A21] cursor-pointer transition-colors"
              >
                {copiedField === 'all' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    Copied Full Message
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Full Message for Client
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
