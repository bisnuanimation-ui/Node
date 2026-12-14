import { Download, Film, Share2, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SavedExportRecord, StudioLang } from '../types/studio';
import {
  downloadVideoSafely,
  formatFileSize,
  shareVideoFileToApps,
} from '../utils/galleryStore';

interface GalleryViewProps {
  lang: StudioLang;
  items: SavedExportRecord[];
  onDelete: (id: string) => void;
  onGoToEffects: () => void;
}

export function VideoGalleryCard({
  item,
  lang,
  onDelete,
}: {
  item: SavedExportRecord;
  lang: StudioLang;
  onDelete?: (id: string) => void;
}) {
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const filename = `chromatypestudio-${item.id.slice(0, 6)}.${item.format}`;

  useEffect(() => {
    const mime =
      item.format === 'webm'
        ? 'video/webm'
        : item.format === 'mov'
          ? 'video/quicktime'
          : 'video/mp4';
    const typed = item.blob.type === mime ? item.blob : new Blob([item.blob], { type: mime });
    const url = URL.createObjectURL(typed);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.blob, item.format]);

  const handleDownloadClick = async () => {
    const ok = await downloadVideoSafely(item.blob, filename);
    setStatusNote(
      ok
        ? lang === 'bn'
          ? 'গ্যালারিতে সেভ হয়েছে'
          : 'Saved to Gallery'
        : lang === 'bn'
          ? 'ডাউনলোড ব্যর্থ'
          : 'Download failed',
    );
    setTimeout(() => setStatusNote(null), 3000);
  };

  const handleShareClick = async () => {
    const status = await shareVideoFileToApps(item.blob, filename, item.title);
    if (status === 'shared') {
      setStatusNote(lang === 'bn' ? 'শেয়ার হয়েছে' : 'Shared');
    } else if (status === 'unsupported') {
      await handleDownloadClick();
    }
    setTimeout(() => setStatusNote(null), 3000);
  };

  return (
    <div className="glass-card flex flex-col justify-between rounded-2xl overflow-hidden">
      <div className="relative aspect-video bg-[#05070A] flex items-center justify-center">
        {videoUrl ? (
          <video
            src={videoUrl}
            controls
            loop
            playsInline
            muted
            className="max-h-[220px] w-full object-contain"
          />
        ) : null}
      </div>

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-white truncate">{item.title}</h3>
          <span className="font-mono-tabular text-[11px] text-[#8B949E] shrink-0">
            {item.format.toUpperCase()} · {formatFileSize(item.sizeBytes)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleDownloadClick()}
            className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF5733] px-3 text-xs font-semibold text-white hover:bg-[#E84926] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'ডাউনলোড' : 'Download'}</span>
          </button>

          <button
            type="button"
            onClick={handleShareClick}
            aria-label={lang === 'bn' ? 'শেয়ার' : 'Share'}
            className="flex min-h-[38px] items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white hover:border-white/25"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'শেয়ার' : 'Share'}</span>
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={lang === 'bn' ? 'মুছুন' : 'Delete'}
              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#8B949E] hover:border-red-500/40 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {statusNote && <p className="text-[11px] text-emerald-400">{statusNote}</p>}
      </div>
    </div>
  );
}

export function GalleryView({ lang, items, onDelete, onGoToEffects }: GalleryViewProps) {
  return (
    <div className="mx-auto max-w-[1240px] space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg sm:text-xl font-bold text-white">
          {lang === 'bn' ? 'ভিডিও গ্যালারি' : 'Video Gallery'}
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#8B949E]">
            <Film className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-white">
            {lang === 'bn' ? 'এখনো কোনো ভিডিও নেই' : 'No Videos Yet'}
          </h2>
          <button
            type="button"
            onClick={onGoToEffects}
            className="min-h-[42px] rounded-full bg-white px-5 text-xs font-semibold text-[#07090D] hover:bg-white/90"
          >
            {lang === 'bn' ? 'টেমপ্লেট দেখুন' : 'Browse Studio'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <VideoGalleryCard key={item.id} item={item} lang={lang} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
