'use client';

import { useRef, useState } from 'react';
import { Upload, Loader2, Image as ImageIcon, Check, FolderOpen } from 'lucide-react';
import type { StorageFolder, UploadedImageItem } from '@/types';

interface AdminImageFieldProps {
  label: string;
  value: string;
  folder: StorageFolder;
  existingImages: UploadedImageItem[];
  onChange: (url: string) => void;
  onUploaded: (item: UploadedImageItem) => void;
}

export default function AdminImageField({
  label,
  value,
  folder,
  existingImages,
  onChange,
  onUploaded,
}: AdminImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Şəkil yüklənmədi');
      }

      onChange(data.image.url);
      onUploaded(data.image);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Yükləmə xətası');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-300">{label}</label>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 hover:bg-amber-500/25 text-[11px] font-semibold transition disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? 'Firebase-ə yüklənir...' : 'Firebase Storage-ə Yüklə'}</span>
          </button>

          {existingImages.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPicker((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold transition"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Qalereyadan Seç ({existingImages.length})</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-700 bg-[#090b14] shrink-0 flex items-center justify-center">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-600" />
          )}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://firebasestorage.googleapis.com/..."
          className="flex-1 px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-xs sm:text-sm font-mono"
        />
      </div>

      {uploadError && (
        <p className="text-[11px] text-red-400 bg-red-950/30 border border-red-500/30 rounded-lg px-3 py-1.5">
          {uploadError}
        </p>
      )}

      {showPicker && existingImages.length > 0 && (
        <div className="p-3 rounded-xl bg-[#070910] border border-slate-800 max-h-44 overflow-y-auto">
          <div className="text-[11px] text-slate-400 mb-2">
            Firebase Storage-də saxlanılan şəkillər:
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {existingImages.map((img) => {
              const selected = value === img.url;
              return (
                <button
                  key={img.fullPath}
                  type="button"
                  onClick={() => {
                    onChange(img.url);
                    setShowPicker(false);
                  }}
                  className={`relative aspect-square rounded-lg overflow-hidden border transition ${
                    selected
                      ? 'border-amber-400 ring-2 ring-amber-400/50'
                      : 'border-slate-800 hover:border-amber-400/60'
                  }`}
                  title={img.name}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                  {selected && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
