import { Check, Download, Film, Image as ImageIcon, Layers, Lock, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AdminMotionTemplateRecord,
  MaterialAssetRecord,
  SavedExportRecord,
  StudioLang,
} from '../types/studio';
import { downloadDataUrlSafely } from '../utils/galleryStore';
import { buildCustomizableEffectDocument } from '../utils/htmlEffectBuilder';
import { VideoGalleryCard } from './GalleryView';

const LOCAL_HTML_EFFECTS_KEY = 'chromatypestudio_admin_motion_local_v1';

interface ShowcaseHomeViewProps {
  lang: StudioLang;
  adminMotionTemplates: AdminMotionTemplateRecord[];
  materials: MaterialAssetRecord[];
  videos: SavedExportRecord[];
  isAdmin?: boolean;
  compact?: boolean;
  onSelectHtmlEffect: (item: AdminMotionTemplateRecord) => void;
  onDeleteVideo: (id: string) => void;
  onOpenAdmin: () => void;
  onOpenConnectHub?: () => void;
}

export function ShowcaseHomeView({
  lang,
  adminMotionTemplates,
  materials,
  videos,
  isAdmin = false,
  compact = false,
  onSelectHtmlEffect,
  onDeleteVideo,
  onOpenAdmin,
  onOpenConnectHub,
}: ShowcaseHomeViewProps) {
  const [localEffects, setLocalEffects] = useState<AdminMotionTemplateRecord[]>([]);
  const [downloadedMatId, setDownloadedMatId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_HTML_EFFECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminMotionTemplateRecord[];
        if (Array.isArray(parsed)) setLocalEffects(parsed);
      }
    } catch {
      // ignore storage read errors
    }
  }, [adminMotionTemplates.length]);

  const uploadedEffects: AdminMotionTemplateRecord[] = [
    ...adminMotionTemplates,
    ...localEffects.filter((l) => !adminMotionTemplates.some((c) => c.id === l.id)),
  ];

  const hasNothing =
    uploadedEffects.length === 0 && materials.length === 0 && videos.length === 0;

  const connectBanner = !compact && onOpenConnectHub ? (
    <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5733]/25 bg-gradient-to-r from-[#FF5733]/[0.08] via-white/[0.02] to-transparent px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF5733]/35 bg-[#FF5733]/15 text-[#FF5733]">
          <Layers className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold text-white truncate">
            {lang === 'bn'
              ? 'আপনি কোন অ্যাপের সাথে কানেক্ট করতে চান?'
              : 'Connect With Any App'}
          </div>
          <div className="text-[11px] text-[#9DA7B3] truncate">
            {lang === 'bn'
              ? 'পারমিশন দিয়ে CapCut, KineMaster বা ফোনের যেকোনো অ্যাপ অটো কানেক্ট করুন'
              : 'Grant permission and auto-connect CapCut, KineMaster, or any installed app'}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenConnectHub}
        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#090B0F] hover:bg-white/90"
      >
        <span>{lang === 'bn' ? 'অ্যাপ কানেক্ট করুন' : 'Connect App'}</span>
      </button>
    </div>
  ) : null;

  if (hasNothing) {
    return (
      <div className="mx-auto max-w-[680px] space-y-4 py-6">
        {connectBanner}
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#FF5733]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="font-display text-lg font-bold text-white">
            {lang === 'bn' ? 'এখনো কোনো টেমপ্লেট নেই' : 'No Templates Yet'}
          </h1>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-[#07090D] hover:bg-white/90"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleDownloadMaterial = async (mat: MaterialAssetRecord) => {
    const baseName =
      mat.title.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'material';
    await downloadDataUrlSafely(mat.imageDataUrl, `${baseName}.jpg`);
    setDownloadedMatId(mat.id);
    setTimeout(() => setDownloadedMatId((prev) => (prev === mat.id ? null : prev)), 2000);
  };

  return (
    <div className={compact ? 'space-y-5' : 'mx-auto max-w-[1320px] space-y-6'}>
      {connectBanner}
      {/* TEXT ANIMATION TEMPLATES */}
      {uploadedEffects.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FF5733]" />
              <h1 className="font-display text-base sm:text-lg font-bold text-white">
                {lang === 'bn' ? 'টেক্সট অ্যানিমেশন' : 'Text Animations'}
              </h1>
              <span className="font-mono-tabular text-xs text-[#8B949E]">
                · {uploadedEffects.length}
              </span>
            </div>
          </div>

          <div
            className={
              compact
                ? 'grid grid-cols-2 gap-2.5'
                : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4'
            }
          >
            {uploadedEffects.map((fx) => {
              const previewDoc = buildCustomizableEffectDocument(fx.htmlCode, fx.cssCode, fx.jsCode, {
                fontSize: compact ? 22 : 26,
              });
              return (
                <button
                  key={`${fx.source}-${fx.id}`}
                  type="button"
                  onClick={() => onSelectHtmlEffect(fx)}
                  className="glass-card group flex flex-col overflow-hidden rounded-2xl text-left transition-all hover:border-[#FF5733]/70 focus:outline-none"
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[#05070A] border-b border-white/[0.06] ${
                      compact ? 'h-[115px]' : 'h-[145px] sm:h-[175px]'
                    }`}
                  >
                    <iframe
                      title={fx.title}
                      sandbox="allow-scripts"
                      srcDoc={previewDoc}
                      className="pointer-events-none h-full w-full border-0 bg-transparent"
                    />
                  </div>

                  <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs sm:text-sm font-semibold text-white">
                      {fx.title}
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[#8B949E] shrink-0">
                      {fx.aspectRatio}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* PHOTO & MATERIALS */}
      {materials.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[#FF5733]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-white">
              {lang === 'bn' ? 'ফটো ও মেটেরিয়াল' : 'Photos & Materials'}
            </h2>
            <span className="font-mono-tabular text-xs text-[#8B949E]">
              · {materials.length}
            </span>
          </div>

          <div
            className={
              compact
                ? 'grid grid-cols-2 gap-2.5'
                : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3'
            }
          >
            {materials.map((mat) => {
              const saved = downloadedMatId === mat.id;
              return (
                <div
                  key={mat.id}
                  className="glass-card overflow-hidden rounded-2xl flex flex-col"
                >
                  <div
                    className={`w-full overflow-hidden bg-[#05070A] border-b border-white/[0.06] ${
                      compact ? 'h-28' : 'h-36 sm:h-40'
                    }`}
                  >
                    <img
                      src={mat.imageDataUrl}
                      alt={mat.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{mat.title}</div>
                      <div className="font-mono-tabular text-[10px] text-[#8B949E]">
                        {mat.aspectRatio}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDownloadMaterial(mat)}
                      aria-label={`Download ${mat.title}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white hover:border-[#FF5733]"
                    >
                      {saved ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VIDEOS */}
      {videos.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-[#FF5733]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-white">
              {lang === 'bn' ? 'ভিডিও' : 'Videos'}
            </h2>
            <span className="font-mono-tabular text-xs text-[#8B949E]">· {videos.length}</span>
          </div>

          <div
            className={
              compact
                ? 'grid grid-cols-1 gap-3 items-start'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start'
            }
          >
            {videos.map((item) => (
              <VideoGalleryCard key={item.id} item={item} lang={lang} onDelete={onDeleteVideo} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
