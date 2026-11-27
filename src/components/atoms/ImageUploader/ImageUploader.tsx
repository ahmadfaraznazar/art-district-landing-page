'use client';

import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { cn } from '@/lib/utils';
import { Upload, ImageIcon, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadCrmFile } from '@/lib/crm/media';

const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_MB = 10;

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
  folder?: string;
  variant?: 'banner' | 'logo';
  label?: string;
  allowUrlInput?: boolean;
}

function ImageUploader({
  value,
  onChange,
  className,
  folder = 'events',
  variant = 'banner',
  label,
  allowUrlInput = true,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  const upload = async (file: File) => {
    setError(null);

    if (!ACCEPTED.includes(file.type)) {
      const msg = 'Invalid file type. Please upload a JPEG, PNG, WebP, GIF or SVG image.';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      const msg = `File size exceeds the ${MAX_MB}MB limit.`;
      setError(msg);
      toast.error(msg);
      return;
    }

    setUploading(true);
    try {
      const secureUrl = await uploadCrmFile(file, folder);
      onChange(secureUrl);
      toast.success("Image uploaded successfully.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Upload failed. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleFile = (file?: File | null) => {
    if (file && !uploading) upload(file);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setUrlDraft('');
    toast.info('Image removed.');
  };

  const applyUrlDraft = () => {
    const trimmed = urlDraft.trim();
    if (trimmed) {
      onChange(trimmed);
      setShowUrlInput(false);
      setUrlDraft('');
      toast.success('Image URL applied.');
    }
  };

  // -------------------------------------------------------------
  // LOGO VARIANT (Compact square/horizontal layout with preview)
  // -------------------------------------------------------------
  if (variant === 'logo') {
    return (
      <div className={cn('space-y-2', className)}>
        {label && (
          <label className="block text-xs font-semibold text-ink">
            {label}
          </label>
        )}

        {value ? (
          <div className="flex items-center gap-3 p-2.5 rounded-xl border border-line bg-canvas-subtle">
            <div className="relative w-12 h-12 rounded-lg bg-white border border-line p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt="Logo preview"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '';
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-ink truncate">Logo Attached</p>
              <p className="text-[11px] text-slate font-medium truncate" title={value}>
                {value}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white border border-line text-ink hover:bg-gold-bg transition-colors cursor-pointer"
              >
                Change
              </button>
              <button
                type="button"
                onClick={clear}
                className="p-1 rounded-lg text-[#A23B3B] hover:bg-[#F5E4E2] transition-colors cursor-pointer"
                title="Remove logo"
              >
                <X size={14} />
              </button>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(',')}
              onChange={handleInput}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-2">
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                'flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border-2 border-dashed bg-[#FBFAF7] cursor-pointer transition-colors',
                dragging
                  ? 'border-gold bg-gold-bg'
                  : 'border-line hover:border-gold hover:bg-gold-bg/30'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gold-bg flex items-center justify-center text-gold-deep shrink-0">
                  {uploading ? (
                    <Loader2 size={18} className="animate-spin text-gold-deep" />
                  ) : dragging ? (
                    <Upload size={18} />
                  ) : (
                    <ImageIcon size={18} />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">
                    {uploading ? 'Uploading logo to cloud...' : 'Upload Developer Logo'}
                  </p>
                  <p className="text-[10.5px] text-slate">
                    PNG, JPG, SVG, WebP · Max {MAX_MB}MB
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white border border-line text-gold-deep shadow-2xs hover:bg-gold-bg">
                Choose File
              </span>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED.join(',')}
                onChange={handleInput}
                className="hidden"
              />
            </div>

            {allowUrlInput && (
              <div className="flex items-center justify-between text-[11px]">
                {!showUrlInput ? (
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(true)}
                    className="text-gold-deep hover:underline font-medium cursor-pointer"
                  >
                    + Or enter image URL directly
                  </button>
                ) : (
                  <div className="w-full flex items-center gap-2 pt-1">
                    <input
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          applyUrlDraft();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 text-xs border border-line rounded-lg bg-white text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                    <button
                      type="button"
                      onClick={applyUrlDraft}
                      disabled={!urlDraft.trim()}
                      className="px-2.5 py-1.5 rounded-lg bg-[#101A2E] text-white text-xs font-semibold hover:bg-[#1E2C4D] disabled:opacity-40 cursor-pointer"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowUrlInput(false);
                        setUrlDraft('');
                      }}
                      className="p-1.5 text-slate hover:text-ink cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="text-xs text-[#A23B3B]" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // BANNER VARIANT (Full width hero banner)
  // -------------------------------------------------------------
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="block text-xs font-semibold text-ink">
          {label}
        </label>
      )}
      {value ? (
        <div className="relative rounded-[12px] border border-line overflow-hidden h-44 bg-[#F6F3EC] group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Banner preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 rounded-[7px] bg-white text-ink text-[12px] font-bold shadow-sm hover:bg-gold-bg transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={clear}
              className="px-3 py-1.5 rounded-[7px] bg-white text-[#A23B3B] text-[12px] font-bold shadow-sm hover:bg-[#F5E4E2] transition-colors"
            >
              Remove
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(',')}
            onChange={handleInput}
            className="hidden"
          />
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed h-44 bg-[#FBFAF7] text-center cursor-pointer transition-colors',
            dragging
              ? 'border-gold-deep bg-gold-bg'
              : 'border-line hover:border-gold-deep hover:bg-gold-bg/40'
          )}
        >
          {uploading ? (
            <>
              <Loader2 size={22} className="animate-spin text-gold-deep" />
              <p className="text-[13px] font-medium text-slate">Uploading to Cloudinary...</p>
            </>
          ) : (
            <>
              <div className="h-10 w-10 rounded-[10px] bg-gold-bg flex items-center justify-center">
                {dragging ? (
                  <Upload size={18} className="text-gold-deep" />
                ) : (
                  <ImageIcon size={18} className="text-gold-deep" />
                )}
              </div>
              <p className="text-[13.5px] font-medium text-ink">
                <span className="text-gold-deep font-bold">Click to upload</span> or drag &amp; drop
              </p>
              <p className="text-[12px] text-[#9A9FAE]">JPEG, PNG, WebP, GIF or SVG · Max {MAX_MB}MB</p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(',')}
            onChange={handleInput}
            className="hidden"
          />
        </div>
      )}

      {value && (
        <div className="flex items-center gap-2 text-[12px] text-slate">
          <X size={12} className="shrink-0" />
          <span className="truncate">{value}</span>
        </div>
      )}

      {error && (
        <p className="text-xs text-[#A23B3B]" role="alert">{error}</p>
      )}
    </div>
  );
}

export { ImageUploader, type ImageUploaderProps };
