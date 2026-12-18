import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Check, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import type { MediaAsset } from '../../types/cafe.ts';
import { ResilientImage } from '../ResilientImage.tsx';

interface MediaPickerModalProps {
  open: boolean;
  media: MediaAsset[];
  currentUrl?: string;
  onSelect: (url: string) => void;
  onUploadFile: (file: File, category?: MediaAsset['category']) => Promise<MediaAsset | null>;
  onClose: () => void;
}

export function MediaPickerModal({
  open,
  media,
  currentUrl,
  onSelect,
  onUploadFile,
  onClose,
}: MediaPickerModalProps) {
  const [filterCat, setFilterCat] = useState<'All' | MediaAsset['category']>('All');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const filtered = filterCat === 'All' ? media : media.filter((m) => m.category === filterCat);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const uploaded = await onUploadFile(file, 'Uploaded');
      if (uploaded) {
        onSelect(uploaded.url);
        onClose();
      } else {
        setError('Could not upload image. Ensure it is JPG, PNG, WebP, or GIF under 4 MB.');
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose or Upload Media"
      className="fixed inset-0 z-50 bg-[#1B1410]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[86vh] flex flex-col overflow-hidden border border-[#D8BFA3] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#D8BFA3]/60 flex items-center justify-between gap-4 bg-[#FFF8EF]">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#30251F]">
              Kahani Cafe Media Library
            </h3>
            <p className="text-xs text-[#5C3A21]">
              Select an existing cafe asset or upload a new photo (JPG, PNG, WebP, GIF up to 4 MB).
            </p>
          </div>
          <button
            type="button"
            aria-label="Close media library"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-white border border-[#D8BFA3] text-[#30251F] flex items-center justify-center hover:bg-[#5C3A21] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[#D8BFA3]/40 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Uploaded', 'Coffee', 'Interior', 'Kitchen', 'Desserts', 'Team'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    filterCat === cat
                      ? 'bg-[#5C3A21] text-white'
                      : 'bg-[#FFF8EF] text-[#30251F]/80 hover:text-[#5C3A21]'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D9A441] text-[#30251F] text-xs font-semibold hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        </div>

        {error && (
          <div className="mx-6 mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map((item) => {
            const selected = currentUrl === item.url;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.url);
                  onClose();
                }}
                className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  selected
                    ? 'border-[#5C3A21] ring-2 ring-[#D9A441]'
                    : 'border-[#D8BFA3]/60 hover:border-[#5C3A21]'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#30251F]/10 relative overflow-hidden">
                  <ResilientImage
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    fallbackLabel={item.name}
                  />
                  {selected && (
                    <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#5C3A21] text-white flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-2.5 bg-white">
                  <p className="text-xs font-medium text-[#30251F] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#5C3A21]/75">{item.category}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ImageFieldEditorProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  media: MediaAsset[];
  onUploadFile: (file: File, category?: MediaAsset['category']) => Promise<MediaAsset | null>;
  allowClear?: boolean;
}

export function ImageFieldEditor({
  label,
  value,
  onChange,
  media,
  onUploadFile,
  allowClear = false,
}: ImageFieldEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#5C3A21]">{label}</label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-[#FFF8EF]/60 border border-[#D8BFA3]/70">
        <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#30251F]/10 border border-[#D8BFA3]/50 shrink-0">
          {value ? (
            <ResilientImage
              src={value}
              alt={label}
              className="w-full h-full object-cover"
              fallbackLabel="Image"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[11px] text-[#5C3A21]/60">
              None
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... or /src/assets/..."
            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D8BFA3] text-xs text-[#30251F]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5C3A21] text-white text-xs font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Choose / Upload Image</span>
            </button>
            {allowClear && value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 text-xs hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        currentUrl={value}
        onSelect={onChange}
        onUploadFile={onUploadFile}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
