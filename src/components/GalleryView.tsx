import { Crown, Download, Film, LogOut, RefreshCw, Share2, ShieldCheck, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  formatRemainingValidityBn,
  getPlanDisplayNameBn,
  isSubscriptionActive,
} from '../firebase/userSubscriptionService';
import { SavedExportRecord, StudioLang, UserSubscriptionRecord } from '../types/studio';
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
  userEmail?: string | null;
  userName?: string | null;
  userPhotoUrl?: string | null;
  profile?: UserSubscriptionRecord | null;
  isAdmin?: boolean;
  onOpenUpgradePlan?: () => void;
  onSwitchGoogleAccount?: () => Promise<void>;
  onSignOut?: () => Promise<void>;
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

export function GalleryView({
  lang,
  items,
  onDelete,
  onGoToEffects,
  userEmail,
  userName,
  userPhotoUrl,
  profile,
  isAdmin = false,
  onOpenUpgradePlan,
  onSwitchGoogleAccount,
  onSignOut,
}: GalleryViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const active = isSubscriptionActive(profile ?? null, userEmail);
  const planTitle = profile
    ? getPlanDisplayNameBn(profile.planType, isAdmin)
    : isAdmin
      ? 'অ্যাডমিন আনলিমিটেড প্রিমিয়াম'
      : 'ফ্রি ট্রায়াল';
  const remainingText = profile
    ? formatRemainingValidityBn(profile.expiresAtMs, isAdmin)
    : isAdmin
      ? 'আজীবন সক্রিয় (সীমাহীন)'
      : 'তথ্য লোড হচ্ছে...';
  const expiryDateText =
    profile && !isAdmin
      ? new Date(profile.expiresAtMs).toLocaleDateString('bn-BD', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : null;

  const displayTitle = userName || userEmail?.split('@')[0] || 'Creator';
  const initials = displayTitle.slice(0, 2).toUpperCase();

  const handleDirectGoogleSwitch = async () => {
    if (!onSwitchGoogleAccount) return;
    setSwitchingAccount(true);
    setSwitchError(null);
    try {
      await onSwitchGoogleAccount();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location?.hostname || 'এই ডোমেইন';
        setSwitchError(
          `"${host}" ডোমেইনটি Firebase Console → Authentication → Settings → Authorized domains-এ যুক্ত করুন।`,
        );
      } else if (code !== 'auth/popup-closed-by-user') {
        setSwitchError(err instanceof Error ? err.message : 'Google অ্যাকাউন্ট পরিবর্তন করা যায়নি।');
      }
    } finally {
      setSwitchingAccount(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      {/* Account Profile Picture + Subscription Validity Card */}
      {userEmail && (
        <section className="glass-card rounded-3xl border border-white/[0.08] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Profile Picture & Identity */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative shrink-0">
                {userPhotoUrl && !imgFailed ? (
                  <img
                    src={userPhotoUrl}
                    alt={displayTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className={`h-14 w-14 rounded-full object-cover border-2 ${
                      active ? 'border-[#C8F904]' : 'border-amber-400'
                    }`}
                  />
                ) : (
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 bg-[#141820] text-base font-bold text-white ${
                      active ? 'border-[#C8F904]' : 'border-amber-400'
                    }`}
                  >
                    {initials}
                  </div>
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#090B0F] ${
                    active ? 'bg-[#C8F904] text-[#070908]' : 'bg-amber-400 text-[#070908]'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" />
                </span>
              </div>

              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                    {displayTitle}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-[#C8F904]/15 text-[#C8F904] border border-[#C8F904]/30'
                        : 'bg-red-500/15 text-red-300 border border-red-500/30'
                    }`}
                  >
                    {active ? 'সক্রিয় অ্যাকাউন্ট' : 'মেয়াদ শেষ'}
                  </span>
                </div>
                <p className="truncate text-xs text-[#9DA7B3]">{userEmail}</p>
              </div>
            </div>

            {/* Premium Validity Box */}
            <div className="flex flex-col sm:items-end gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Crown className="h-3.5 w-3.5 text-[#C8F904]" />
                <span>{planTitle}</span>
              </div>
              <div className="font-mono-tabular text-xs font-semibold text-emerald-300">
                {remainingText}
              </div>
              {expiryDateText && (
                <div className="text-[10px] text-[#8B949E]">মেয়াদ শেষ: {expiryDateText}</div>
              )}
            </div>
          </div>

          {/* Direct Account & Upgrade Actions */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3">
            {onOpenUpgradePlan && !isAdmin && (
              <button
                type="button"
                onClick={onOpenUpgradePlan}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#C8F904] px-4 text-xs font-bold text-[#070908] hover:bg-[#d6ff2e]"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>
                  {lang === 'bn' ? 'প্রিমিয়াম আপগ্রেড / মেয়াদ বাড়ান' : 'Upgrade Premium'}
                </span>
              </button>
            )}

            {onSwitchGoogleAccount && (
              <button
                type="button"
                disabled={switchingAccount}
                onClick={() => void handleDirectGoogleSwitch()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-4 text-xs font-medium text-white hover:border-[#C8F904]/60 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-[#C8F904] ${switchingAccount ? 'animate-spin' : ''}`} />
                <span>
                  {switchingAccount
                    ? 'Google লোড হচ্ছে...'
                    : 'Google দিয়ে লগইন / অ্যাকাউন্ট পাল্টান'}
                </span>
              </button>
            )}

            {onSignOut && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-xs font-medium text-[#9DA7B3] hover:border-red-500/40 hover:text-red-300 ml-auto"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
              </button>
            )}
          </div>

          {switchError && (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
              {switchError}
            </p>
          )}
        </section>
      )}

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
