import {
  Check,
  Download,
  ExternalLink,
  Film,
  Layers,
  Pause,
  PictureInPicture2,
  Play,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { AdminMotionTemplateRecord, SavedExportRecord, StudioLang } from '../types/studio';
import {
  downloadVideoSafely,
  getAndroidNativeBridge,
  shareVideoFileToApps,
} from '../utils/galleryStore';

interface DocumentPipApi {
  requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>;
}

interface InstalledAppInfo {
  packageName: string;
  appName: string;
  isKnownEditor?: boolean;
  isConnected?: boolean;
}

const FALLBACK_EDITORS: InstalledAppInfo[] = [
  { packageName: 'com.lemon.lvoverseas', appName: 'CapCut', isKnownEditor: true },
  { packageName: 'com.camerasideas.instashot', appName: 'InShot', isKnownEditor: true },
  { packageName: 'com.frontrow.vlog', appName: 'VN Editor', isKnownEditor: true },
  { packageName: 'com.alightcreative.motion', appName: 'Alight Motion', isKnownEditor: true },
  { packageName: 'com.nexstreaming.app.kinemasterfree', appName: 'KineMaster', isKnownEditor: true },
];

const LOCAL_CONNECTED_KEY = 'chromatypestudio_connected_apps_v1';

export function OfflineIndicator({ lang }: { lang: StudioLang }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 z-50 rounded-xl border border-amber-400/40 bg-amber-500/90 px-3 py-1.5 text-xs font-semibold text-[#090B0F] shadow-lg backdrop-blur-md">
      {lang === 'bn' ? 'অফলাইন মোড' : 'Offline Mode'}
    </div>
  );
}

export function PWAInstallButton({ lang }: { lang: StudioLang }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || getAndroidNativeBridge()?.isNativeAndroid?.()) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#FF5733] px-3 py-1 text-xs font-semibold text-white hover:bg-[#E84926] whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{lang === 'bn' ? 'ইন্সটল' : 'Install'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#E6EDF3] hover:border-white/25 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#FF5733]" />
          <span>{lang === 'bn' ? 'ইন্সটল' : 'Install'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="glass-card w-full max-w-sm rounded-3xl p-5 space-y-4">
              <h3 className="font-display text-base font-bold text-white">
                {lang === 'bn' ? 'iPhone / iPad-এ ইন্সটল' : 'Install on iPhone'}
              </h3>
              <p className="text-xs leading-relaxed text-[#C9D1D9]">
                {lang === 'bn'
                  ? 'Safari থেকে Share → Add to Home Screen চাপুন।'
                  : 'Tap Share in Safari → Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[42px] w-full rounded-full bg-white text-xs font-semibold text-[#090B0F]"
              >
                {lang === 'bn' ? 'ঠিক আছে' : 'Done'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

interface FloatingCompanionHubProps {
  lang: StudioLang;
  open: boolean;
  floatingOrbEnabled: boolean;
  onToggleFloatingOrb: (enabled: boolean) => void;
  onClose: () => void;
  templates: AdminMotionTemplateRecord[];
  videos: SavedExportRecord[];
  onSelectTemplate: (tpl: AdminMotionTemplateRecord) => void;
}

export function FloatingCompanionHub({
  lang,
  open,
  floatingOrbEnabled,
  onToggleFloatingOrb,
  onClose,
  templates,
  videos,
  onSelectTemplate,
}: FloatingCompanionHubProps) {
  const nativeBridge = getAndroidNativeBridge();
  const isNative = Boolean(nativeBridge?.isNativeAndroid?.());

  const [pipActive, setPipActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [appSearch, setAppSearch] = useState('');
  const [apps, setApps] = useState<InstalledAppInfo[]>(FALLBACK_EDITORS);
  const [connectedPkgs, setConnectedPkgs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CONNECTED_KEY);
      return saved
        ? (JSON.parse(saved) as string[])
        : ['com.lemon.lvoverseas', 'com.capcut.editor', 'com.nexstreaming.app.kinemasterfree'];
    } catch {
      return ['com.lemon.lvoverseas', 'com.capcut.editor', 'com.nexstreaming.app.kinemasterfree'];
    }
  });
  const [onlyWhenConnected, setOnlyWhenConnected] = useState(true);
  const [overlayPaused, setOverlayPaused] = useState(false);
  const [hasOverlayPerm, setHasOverlayPerm] = useState(false);
  const [hasUsagePerm, setHasUsagePerm] = useState(false);

  const pipWinRef = useRef<Window | null>(null);

  const supportsDocPip =
    typeof window !== 'undefined' &&
    'documentPictureInPicture' in window &&
    Boolean((window as unknown as { documentPictureInPicture?: DocumentPipApi }).documentPictureInPicture);

  const syncFromNative = () => {
    if (!nativeBridge) return;
    try {
      setHasOverlayPerm(Boolean(nativeBridge.hasOverlayPermission?.()));
      setHasUsagePerm(Boolean(nativeBridge.hasUsageStatsPermission?.()));

      const cfgRaw = nativeBridge.getOverlayConfigJson?.();
      if (cfgRaw) {
        const cfg = JSON.parse(cfgRaw) as {
          connectedPackages?: string[];
          onlyWhenConnected?: boolean;
          paused?: boolean;
        };
        if (Array.isArray(cfg.connectedPackages) && cfg.connectedPackages.length > 0) {
          setConnectedPkgs(cfg.connectedPackages);
        }
        setOnlyWhenConnected(cfg.onlyWhenConnected !== undefined ? Boolean(cfg.onlyWhenConnected) : true);
        setOverlayPaused(Boolean(cfg.paused));
      }

      const appsRaw = nativeBridge.getInstalledAppsJson?.();
      if (appsRaw) {
        const parsed = JSON.parse(appsRaw) as InstalledAppInfo[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setApps(parsed);
        }
      }
    } catch {
      // ignore bridge parse issues
    }
  };

  useEffect(() => {
    if (open && isNative) {
      syncFromNative();
    }
  }, [open, isNative]);

  useEffect(() => {
    return () => {
      if (pipWinRef.current && !pipWinRef.current.closed) {
        pipWinRef.current.close();
      }
    };
  }, []);

  if (!open) return null;

  const persistConnectedState = (
    nextPkgs: string[],
    nextOnlyWhenConnected: boolean,
    nextPaused: boolean,
  ) => {
    setConnectedPkgs(nextPkgs);
    setOnlyWhenConnected(nextOnlyWhenConnected);
    setOverlayPaused(nextPaused);
    try {
      localStorage.setItem(LOCAL_CONNECTED_KEY, JSON.stringify(nextPkgs));
    } catch {
      // ignore
    }
    if (nativeBridge?.setConnectedAppsJson) {
      nativeBridge.setConnectedAppsJson(
        JSON.stringify(nextPkgs),
        nextOnlyWhenConnected,
        nextPaused,
      );
    }
  };

  const toggleAppConnect = (pkg: string) => {
    const exists = connectedPkgs.includes(pkg);
    const next = exists ? connectedPkgs.filter((p) => p !== pkg) : [...connectedPkgs, pkg];
    persistConnectedState(next, onlyWhenConnected, overlayPaused);
    if (!exists && isNative && !hasUsagePerm) {
      setStatusMsg(
        lang === 'bn'
          ? 'কানেক্ট করা অ্যাপ ওপেন হলে অটো বাটন দেখাতে Usage Access পারমিশন দিন।'
          : 'Grant Usage Access so the floating button detects this app automatically.',
      );
    }
  };

  const handleOpenFloatingWindow = async () => {
    setStatusMsg(null);
    if (isNative) {
      if (!nativeBridge?.hasOverlayPermission?.()) {
        nativeBridge?.openOverlaySettings?.();
        return;
      }
      nativeBridge?.openMiniWindowNow?.();
      onClose();
      return;
    }

    const pipApi = (window as unknown as { documentPictureInPicture?: DocumentPipApi })
      .documentPictureInPicture;
    if (!pipApi) {
      onToggleFloatingOrb(true);
      setStatusMsg(lang === 'bn' ? 'ভাসমান বাটন চালু করা হয়েছে।' : 'Floating button enabled.');
      return;
    }

    try {
      const pipWin = await pipApi.requestWindow({ width: 340, height: 480 });
      pipWinRef.current = pipWin;
      setPipActive(true);
      const doc = pipWin.document;
      doc.body.style.margin = '0';
      doc.body.style.background = '#090B0F';
      const frame = doc.createElement('iframe');
      frame.src = `${window.location.origin}/?mini=1`;
      frame.style.border = '0';
      frame.style.width = '100vw';
      frame.style.height = '100vh';
      doc.body.appendChild(frame);
      pipWin.addEventListener('pagehide', () => {
        setPipActive(false);
        pipWinRef.current = null;
      });
    } catch {
      onToggleFloatingOrb(true);
    }
  };

  const handleShareLatest = async () => {
    if (videos.length === 0) {
      setStatusMsg(lang === 'bn' ? 'আগে একটি ভিডিও তৈরি করুন।' : 'Create a video first.');
      return;
    }
    const latest = videos[0];
    const filename = `${latest.title}.${latest.format}`;
    const res = await shareVideoFileToApps(latest.blob, filename, latest.title);
    if (res === 'shared') {
      setStatusMsg(lang === 'bn' ? 'এডিটরে শেয়ার হয়েছে।' : 'Sent to editor.');
    } else if (res === 'unsupported') {
      await downloadVideoSafely(latest.blob, filename);
      setStatusMsg(lang === 'bn' ? 'গ্যালারিতে সেভ হয়েছে।' : 'Saved to gallery.');
    }
  };

  const filteredApps = apps.filter((app) =>
    `${app.appName} ${app.packageName}`.toLowerCase().includes(appSearch.trim().toLowerCase()),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'কানেক্ট অ্যাপ ও ভাসমান উইন্ডো' : 'Connected Apps & Overlay'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md"
    >
      <div className="glass-card flex max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2">
            <PictureInPicture2 className="h-4 w-4 text-[#FF5733]" />
            <h2 className="font-display text-base font-bold text-white">
              {lang === 'bn' ? 'ভাসমান মিনি-উইন্ডো ও অ্যাপ কানেক্ট' : 'Floating Window & App Connect'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {isNative && (
              <button
                type="button"
                onClick={syncFromNative}
                aria-label="Refresh status"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#9DA7B3] hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#9DA7B3] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Native Permissions Status (only shown inside APK) */}
          {isNative && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => nativeBridge?.openOverlaySettings?.()}
                className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2 text-left text-xs transition-colors ${
                  hasOverlayPerm
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span className="font-medium truncate">
                  {lang === 'bn' ? 'ওভারলে পারমিশন' : 'Overlay Permission'}
                </span>
                <span className="font-semibold shrink-0">
                  {hasOverlayPerm ? 'ON' : lang === 'bn' ? 'দিন' : 'Grant'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => nativeBridge?.openUsageStatsSettings?.()}
                className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2 text-left text-xs transition-colors ${
                  hasUsagePerm
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span className="font-medium truncate">
                  {lang === 'bn' ? 'অ্যাপ মনিটর পারমিশন' : 'Usage Access'}
                </span>
                <span className="font-semibold shrink-0">
                  {hasUsagePerm ? 'ON' : lang === 'bn' ? 'দিন' : 'Grant'}
                </span>
              </button>
            </div>
          )}

          {/* Quick Floating Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {(isNative || supportsDocPip) && (
              <button
                type="button"
                onClick={handleOpenFloatingWindow}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#090B0F] hover:bg-white/90 whitespace-nowrap"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>
                  {pipActive
                    ? lang === 'bn'
                      ? 'মিনি-উইন্ডো চালু'
                      : 'Mini Active'
                    : lang === 'bn'
                      ? 'মিনি-উইন্ডো খুলুন'
                      : 'Open Mini Window'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isNative) {
                  persistConnectedState(connectedPkgs, onlyWhenConnected, !overlayPaused);
                } else {
                  onToggleFloatingOrb(!floatingOrbEnabled);
                }
              }}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-4 text-xs font-semibold whitespace-nowrap ${
                (isNative ? !overlayPaused : floatingOrbEnabled)
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-white/[0.04] text-[#C9D1D9]'
              }`}
            >
              {(isNative ? !overlayPaused : floatingOrbEnabled) ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>
                {(isNative ? !overlayPaused : floatingOrbEnabled)
                  ? lang === 'bn'
                    ? 'ভাসমান চালু'
                    : 'Overlay Active'
                  : lang === 'bn'
                    ? 'পজ করা আছে'
                    : 'Paused'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareLatest}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-white hover:border-white/25 whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5 text-[#FF5733]" />
              <span>{lang === 'bn' ? 'শেয়ার' : 'Share'}</span>
            </button>
          </div>

          {/* Connected Apps Selector */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF5733]" />
                <span>
                  {lang === 'bn'
                    ? `কানেক্টেড অ্যাপ (${connectedPkgs.length})`
                    : `Connected Apps (${connectedPkgs.length})`}
                </span>
              </div>

              {isNative && (
                <button
                  type="button"
                  onClick={() =>
                    persistConnectedState(connectedPkgs, !onlyWhenConnected, overlayPaused)
                  }
                  className={`min-h-[30px] rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                    onlyWhenConnected
                      ? 'border-[#FF5733]/60 bg-[#FF5733]/15 text-[#FF8A70]'
                      : 'border-white/10 bg-white/[0.04] text-[#9DA7B3]'
                  }`}
                >
                  {onlyWhenConnected
                    ? lang === 'bn'
                      ? 'শুধু কানেক্টেড অ্যাপে'
                      : 'Connected Only'
                    : lang === 'bn'
                      ? 'সব অ্যাপে ভাসমান'
                      : 'Always Floating'}
                </button>
              )}
            </div>

            {apps.length > 5 && (
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3">
                <Search className="h-3.5 w-3.5 text-[#8B949E]" />
                <input
                  type="search"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder={lang === 'bn' ? 'অ্যাপ খুঁজুন...' : 'Filter apps...'}
                  className="min-h-[36px] w-full bg-transparent text-xs text-white placeholder-[#6E7681] focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-1">
              {filteredApps.map((app) => {
                const isConnected = connectedPkgs.includes(app.packageName);
                return (
                  <button
                    key={app.packageName}
                    type="button"
                    onClick={() => toggleAppConnect(app.packageName)}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isConnected
                        ? 'border-emerald-500/45 bg-emerald-500/12 text-white'
                        : 'border-white/[0.07] bg-white/[0.02] text-[#C9D1D9] hover:border-white/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{app.appName}</div>
                      {app.isKnownEditor && (
                        <div className="text-[10px] text-[#8B949E]">Video Editor</div>
                      )}
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isConnected
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/[0.06] text-[#9DA7B3]'
                      }`}
                    >
                      {isConnected && <Check className="h-2.5 w-2.5" />}
                      <span>
                        {isConnected
                          ? lang === 'bn'
                            ? 'যুক্ত'
                            : 'Linked'
                          : lang === 'bn'
                            ? 'যুক্ত করুন'
                            : 'Connect'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {templates.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {templates.slice(0, 4).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-left text-xs text-white hover:border-[#FF5733]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF5733] shrink-0" />
                  <span className="truncate">{tpl.title}</span>
                </button>
              ))}
            </div>
          )}

          {statusMsg && <p className="text-xs text-emerald-300">{statusMsg}</p>}

          <div className="grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-3">
            <a
              href="https://www.facebook.com/share/1AKZ2w2MTy/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-[#60A5FA] hover:border-[#60A5FA]/50"
            >
              <span>Facebook</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://t.me/vBnCZb49IpVlYTJl"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-[#38BDF8] hover:border-[#38BDF8]/50"
            >
              <span>Telegram</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FloatingQuickOrbProps {
  lang: StudioLang;
  visible: boolean;
  templates: AdminMotionTemplateRecord[];
  videos: SavedExportRecord[];
  onSelectTemplate: (tpl: AdminMotionTemplateRecord) => void;
  onOpenVideos: () => void;
  onOpenCompanionHub: () => void;
}

export function FloatingQuickOrb({
  lang,
  visible,
  templates,
  videos,
  onSelectTemplate,
  onOpenVideos,
  onOpenCompanionHub,
}: FloatingQuickOrbProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Inside native Android APK, the system FloatingOverlayService already renders the real draggable CT bubble!
  if (!visible || getAndroidNativeBridge()?.isNativeAndroid?.()) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-40 flex flex-col items-end gap-2">
      {drawerOpen && (
        <div className="glass-card w-[248px] rounded-2xl p-3 shadow-2xl space-y-2.5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <span className="text-xs font-bold text-white">ChromaType Mini</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="text-[#8B949E] hover:text-white"
              aria-label="Close quick menu"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {templates.length > 0 && (
            <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
              {templates.slice(0, 4).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onSelectTemplate(tpl);
                  }}
                  className="flex min-h-[38px] w-full items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 text-left text-xs text-white hover:border-[#FF5733]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF5733] shrink-0" />
                  <span className="truncate">{tpl.title}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onOpenVideos();
              }}
              className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] text-[11px] font-medium text-white hover:border-[#FF5733]"
            >
              <Film className="h-3.5 w-3.5 text-[#FF5733]" />
              <span className="font-mono-tabular">{videos.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onOpenCompanionHub();
              }}
              className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-white text-[11px] font-semibold text-[#090B0F] hover:bg-white/90"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'কানেক্ট' : 'Connect'}</span>
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setDrawerOpen((s) => !s)}
        aria-label={lang === 'bn' ? 'ভাসমান স্টুডিও বাটন' : 'Floating studio button'}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FF5733]/70 bg-[#0B0E14]/90 text-[#FF5733] shadow-2xl backdrop-blur-xl hover:scale-105 transition-transform"
      >
        <PictureInPicture2 className="h-5 w-5" />
      </button>
    </div>
  );
}
