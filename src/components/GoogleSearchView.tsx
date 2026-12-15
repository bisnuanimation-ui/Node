import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Music,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { StudioLang } from '../types/studio';
import { apiFetchJson, apiUrl } from '../utils/apiUrl';
import { getAndroidNativeBridge } from '../utils/galleryStore';

interface SearchResultItem {
  title: string;
  url: string;
  domain: string;
  snippet: string;
}

interface ExtractedMediaItem {
  url: string;
  kind: 'image' | 'video' | 'audio' | 'file';
  label: string;
  filename: string;
}

interface GoogleSearchViewProps {
  lang: StudioLang;
  compact?: boolean;
}

const QUICK_QUERIES_BN = [
  'ভাইরাল রিলস বাংলা হুক লাইন',
  'CapCut ট্রেন্ডিং টেক্সট আইডিয়া',
  'https://pexels.com',
  'https://pixabay.com',
];

const QUICK_QUERIES_EN = [
  'Viral Reels hook lines',
  'CapCut trending text ideas',
  'https://pexels.com',
  'https://pixabay.com',
];

function normalizeAsUrlIfDomain(input: string): string | null {
  const trimmed = input.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!/\s/.test(trimmed) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

function guessMimeFromNameOrUrl(
  nameOrUrl: string,
  kind?: ExtractedMediaItem['kind'],
): string {
  const lower = nameOrUrl.toLowerCase();
  if (/\.webm(\?|$)/.test(lower)) return 'video/webm';
  if (/\.mov(\?|$)/.test(lower)) return 'video/quicktime';
  if (/\.(mp4|m4v|mkv)(\?|$)/.test(lower) || kind === 'video') return 'video/mp4';
  if (/\.mp3(\?|$)/.test(lower)) return 'audio/mpeg';
  if (/\.(m4a|wav|ogg|aac)(\?|$)/.test(lower) || kind === 'audio') return 'audio/mp4';
  if (/\.png(\?|$)/.test(lower)) return 'image/png';
  if (/\.webp(\?|$)/.test(lower)) return 'image/webp';
  if (/\.gif(\?|$)/.test(lower)) return 'image/gif';
  if (/\.pdf(\?|$)/.test(lower)) return 'application/pdf';
  if (/\.zip(\?|$)/.test(lower)) return 'application/zip';
  if (/\.apk(\?|$)/.test(lower)) return 'application/vnd.android.package-archive';
  if (kind === 'file') return 'application/octet-stream';
  return 'image/jpeg';
}

export function GoogleSearchView({ lang, compact = false }: GoogleSearchViewProps) {
  const nativeBridge = getAndroidNativeBridge();
  const isNative = Boolean(nativeBridge?.isNativeAndroid?.());

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Embedded In-App Browser state
  const [browserUrl, setBrowserUrl] = useState<string | null>(null);
  const [browserHistory, setBrowserHistory] = useState<string[]>([]);
  const [browserTitle, setBrowserTitle] = useState<string>('');
  const [browserTab, setBrowserTab] = useState<'page' | 'media'>('page');
  const [browserReloadSeed, setBrowserReloadSeed] = useState(0);
  const [extractLoading, setExtractLoading] = useState(false);
  const [extractedMedia, setExtractedMedia] = useState<ExtractedMediaItem[]>([]);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const showActionToast = useCallback((msg: string) => {
    setDownloadToast(msg);
    setTimeout(() => setDownloadToast(null), 3200);
  }, []);

  const loadBrowserExtract = async (urlToLoad: string) => {
    setExtractLoading(true);
    try {
      const res = await apiFetchJson(`/api/browse-extract?url=${encodeURIComponent(urlToLoad)}`);
      if (!res.ok) {
        setExtractedMedia([]);
        return;
      }
      const data = JSON.parse(res.text) as {
        finalUrl?: string;
        title?: string;
        isDirectMedia?: boolean;
        media?: ExtractedMediaItem[];
      };
      if (data.title) setBrowserTitle(data.title);
      const list = Array.isArray(data.media) ? data.media : [];
      setExtractedMedia(list);
      if (data.isDirectMedia && list.length > 0) {
        setBrowserTab('media');
      }
    } catch {
      setExtractedMedia([]);
    } finally {
      setExtractLoading(false);
    }
  };

  const isMiniWindow =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mini') === '1';

  const latestSearchSeqRef = useRef(0);

  const openUrlInApp = (targetUrl: string, pushHistory = true) => {
    if (isNative) {
      if (!isMiniWindow && typeof nativeBridge?.openInAppBrowser === 'function') {
        nativeBridge.openInAppBrowser(targetUrl);
        return;
      }
      if (
        isMiniWindow &&
        nativeBridge?.canBrowseInOverlay?.() &&
        typeof nativeBridge?.openInAppBrowser === 'function'
      ) {
        nativeBridge.openInAppBrowser(targetUrl);
        return;
      }
    }
    if (pushHistory && browserUrl && browserUrl !== targetUrl) {
      setBrowserHistory((prev) => [...prev.slice(-15), browserUrl]);
    }
    setBrowserUrl(targetUrl);
    setBrowserTitle(targetUrl);
    setBrowserTab('page');
    setBrowserReloadSeed((s) => s + 1);
    void loadBrowserExtract(targetUrl);
  };

  const triggerMediaDownload = async (
    mediaUrl: string,
    customFilename?: string,
    kind?: ExtractedMediaItem['kind'],
  ) => {
    const filename =
      customFilename ||
      mediaUrl.split('/').pop()?.split('?')[0]?.replace(/[^a-zA-Z0-9._-]/g, '_') ||
      `chromatype-${Date.now()}${kind === 'video' ? '.mp4' : '.jpg'}`;
    const proxyPath = `/api/proxy-media?url=${encodeURIComponent(mediaUrl)}&filename=${encodeURIComponent(filename)}`;
    const absProxyUrl = apiUrl(proxyPath);
    const mimeGuess = guessMimeFromNameOrUrl(filename, kind);

    if (nativeBridge && typeof nativeBridge.downloadUrlToGallery === 'function') {
      nativeBridge.downloadUrlToGallery(absProxyUrl, filename, mimeGuess);
      showActionToast(
        lang === 'bn' ? `ফোন স্টোরেজে সেভ হচ্ছে: ${filename}` : `Saving to Phone: ${filename}`,
      );
      return;
    }

    const a = document.createElement('a');
    a.href = proxyPath;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showActionToast(
      lang === 'bn' ? `ডাউনলোড শুরু হয়েছে: ${filename}` : `Downloading: ${filename}`,
    );
  };

  const triggerMediaShare = async (
    mediaUrl: string,
    customFilename?: string,
    kind?: ExtractedMediaItem['kind'],
  ) => {
    const filename =
      customFilename ||
      mediaUrl.split('/').pop()?.split('?')[0]?.replace(/[^a-zA-Z0-9._-]/g, '_') ||
      `chromatype-${Date.now()}${kind === 'video' ? '.mp4' : '.jpg'}`;
    const mimeGuess = guessMimeFromNameOrUrl(filename, kind);
    const absProxyUrl = apiUrl(
      `/api/proxy-media?url=${encodeURIComponent(mediaUrl)}&filename=${encodeURIComponent(filename)}`,
    );

    if (nativeBridge && typeof nativeBridge.shareMediaUrl === 'function') {
      nativeBridge.shareMediaUrl(absProxyUrl, filename, mimeGuess);
      showActionToast(
        lang === 'bn' ? `ফোন শেয়ার অপশন খুলছে: ${filename}` : `Opening Share Sheet: ${filename}`,
      );
      return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: filename,
          url: mediaUrl,
        });
        return;
      } catch {
        // User cancelled or share unavailable — fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(mediaUrl);
      showActionToast(lang === 'bn' ? 'লিঙ্ক কপি হয়েছে (শেয়ারের জন্য প্রস্তুত)' : 'Link copied for sharing');
    } catch {
      showActionToast(lang === 'bn' ? 'শেয়ার করা যায়নি' : 'Share unavailable');
    }
  };

  useEffect(() => {
    if (!browserUrl) return;
    const onMessage = (event: MessageEvent) => {
      const payload = event.data as { type?: string; url?: string } | null;
      if (!payload || typeof payload !== 'object' || !payload.url) return;
      if (payload.type === 'ct-browse-navigate') {
        openUrlInApp(payload.url, true);
      } else if (payload.type === 'ct-browse-download') {
        void triggerMediaDownload(payload.url);
      } else if (payload.type === 'ct-browse-open-external') {
        if (isNative && typeof nativeBridge?.openInAppBrowser === 'function') {
          nativeBridge.openInAppBrowser(payload.url);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [browserUrl, isNative, nativeBridge]);

  const runSearch = useCallback(
    async (searchText: string, isAuto = false) => {
      const trimmed = searchText.trim();
      if (!trimmed) return;

      const directUrl = normalizeAsUrlIfDomain(trimmed);
      if (directUrl) {
        if (!isAuto) {
          openUrlInApp(directUrl, false);
        }
        return;
      }

      const seq = ++latestSearchSeqRef.current;
      if (!isAuto) {
        setBrowserUrl(null);
      }
      setLoading(true);
      setError(null);

      try {
        const res = await apiFetchJson('/api/google-search', {
          method: 'POST',
          body: { query: trimmed, language: lang },
        });

        const rawText = res.text;
        const contentType = res.contentType;

        if (seq !== latestSearchSeqRef.current) return;

        if (!contentType.includes('application/json') || rawText.trimStart().startsWith('<')) {
          throw new Error(
            lang === 'bn'
              ? 'সার্ভার এখনো আপডেট হয়নি। AI Studio-তে Publish করে পেজ রিফ্রেশ দিন।'
              : 'Search endpoint is not live yet. Publish to update and reload.',
          );
        }

        const data = JSON.parse(rawText) as {
          summary?: string;
          results?: SearchResultItem[];
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || 'Search failed');
        }

        setSummary(data.summary || '');
        setResults(Array.isArray(data.results) ? data.results : []);
      } catch (err) {
        if (seq !== latestSearchSeqRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : lang === 'bn'
              ? 'সার্চ করা যায়নি'
              : 'Search failed',
        );
      } finally {
        if (seq === latestSearchSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [lang],
  );

  // Fast automatic search-as-you-type when typing a word
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || browserUrl || normalizeAsUrlIfDomain(trimmed)) return;
    const timer = setTimeout(() => {
      void runSearch(trimmed, true);
    }, 280);
    return () => clearTimeout(timer);
  }, [query, browserUrl, runSearch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query, false);
  };

  const handleCopySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore
    }
  };

  const quickChips = lang === 'bn' ? QUICK_QUERIES_BN : QUICK_QUERIES_EN;

  return (
    <div className={compact ? 'space-y-2.5' : 'mx-auto max-w-[980px] space-y-4'}>
      {/* Search or URL Bar */}
      <form
        onSubmit={handleSubmit}
        className="glass-card flex items-center gap-2 rounded-2xl p-1.5 sm:p-2"
      >
        <div className="flex flex-1 items-center gap-2 px-2">
          <Search className="h-4 w-4 shrink-0 text-[#8B949E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'bn' ? 'দ্রুত সার্চ করুন বা ওয়েবসাইট লিংক লিখুন...' : 'Fast search or enter URL...'
            }
            className="min-h-[38px] w-full bg-transparent text-sm text-white placeholder-[#6E7681] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#090B0F] hover:bg-white/90 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <span>{lang === 'bn' ? 'যান' : 'Go'}</span>
          )}
        </button>
      </form>

      {/* Embedded In-App Browser View */}
      {browserUrl ? (
        <div className="glass-card overflow-hidden rounded-3xl flex flex-col">
          {/* Browser Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-2.5">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  if (browserHistory.length > 0) {
                    const prev = browserHistory[browserHistory.length - 1];
                    setBrowserHistory((h) => h.slice(0, -1));
                    openUrlInApp(prev, false);
                  } else {
                    setBrowserUrl(null);
                  }
                }}
                aria-label="Back"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:border-white/25"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setBrowserReloadSeed((s) => s + 1);
                  void loadBrowserExtract(browserUrl);
                }}
                aria-label="Reload"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#C9D1D9] hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${extractLoading ? 'animate-spin' : ''}`} />
              </button>

              <div className="min-w-0 flex-1 truncate rounded-xl border border-white/[0.07] bg-black/30 px-3 py-1 text-[11px] text-[#C9D1D9]">
                {browserTitle || browserUrl}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="glass-pill flex items-center gap-0.5 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setBrowserTab('page')}
                  className={`min-h-[28px] rounded-lg px-2.5 text-[11px] font-medium transition-colors ${
                    browserTab === 'page' ? 'bg-white text-[#07090D]' : 'text-[#9DA7B3]'
                  }`}
                >
                  {lang === 'bn' ? 'পেজ' : 'Page'}
                </button>
                <button
                  type="button"
                  onClick={() => setBrowserTab('media')}
                  className={`min-h-[28px] rounded-lg px-2.5 text-[11px] font-medium transition-colors ${
                    browserTab === 'media' ? 'bg-white text-[#07090D]' : 'text-[#9DA7B3]'
                  }`}
                >
                  <span className="font-mono-tabular">
                    {lang === 'bn'
                      ? `ডাউনলোড (${extractedMedia.length})`
                      : `Media (${extractedMedia.length})`}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => void triggerMediaShare(browserUrl, browserTitle || 'link')}
                title={lang === 'bn' ? 'শেয়ার করুন' : 'Share'}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-sky-400 hover:border-white/25"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>

              {isNative ? (
                <button
                  type="button"
                  onClick={() => nativeBridge?.openInAppBrowser?.(browserUrl)}
                  title={lang === 'bn' ? 'পূর্ণ ইন-অ্যাপ ব্রাউজার' : 'Full Native Browser'}
                  className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#FF5733] px-2.5 text-[11px] font-semibold text-white"
                >
                  <Smartphone className="h-3 w-3" />
                  <span className="hidden sm:inline">{lang === 'bn' ? 'নেটিভ' : 'Native'}</span>
                </button>
              ) : (
                <a
                  href={browserUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={lang === 'bn' ? 'মূল সাইটে খুলুন' : 'Open Full Site'}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 text-[11px] font-medium text-white hover:border-white/25"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span className="hidden sm:inline">{lang === 'bn' ? 'খুলুন' : 'Open'}</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  setBrowserUrl(null);
                  setBrowserHistory([]);
                }}
                aria-label="Close browser"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#9DA7B3] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {downloadToast && (
            <div className="border-b border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-200">
              {downloadToast}
            </div>
          )}

          {/* Browser Body */}
          {browserTab === 'page' ? (
            <div className="relative bg-[#05070A]">
              <iframe
                key={`${browserUrl}-${browserReloadSeed}`}
                title={browserTitle || 'In-App Browser'}
                sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                src={apiUrl(`/api/browse-frame?url=${encodeURIComponent(browserUrl)}`)}
                className={`w-full border-0 bg-white ${
                  compact ? 'h-[260px]' : 'h-[62vh] min-h-[380px]'
                }`}
              />
            </div>
          ) : (
            <div
              className={`overflow-y-auto p-3 ${
                compact ? 'max-h-[260px]' : 'max-h-[62vh] min-h-[320px]'
              }`}
            >
              {extractLoading ? (
                <div className="flex items-center justify-center py-12 text-xs text-[#8B949E] gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FF5733]" />
                  <span>{lang === 'bn' ? 'ভিডিও, ছবি ও ফাইল খোঁজা হচ্ছে...' : 'Scanning media & files...'}</span>
                </div>
              ) : extractedMedia.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#8B949E] space-y-2">
                  <p>
                    {lang === 'bn'
                      ? 'এই পেজে কোনো সরাসরি ফটো, ভিডিও বা ডাউনলোড ফাইল পাওয়া যায়নি।'
                      : 'No downloadable images, videos, or files found on this page.'}
                  </p>
                  {isNative && (
                    <button
                      type="button"
                      onClick={() => nativeBridge?.openInAppBrowser?.(browserUrl)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#07090D]"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'bn' ? 'নেটিভ ব্রাউজারে খুলুন' : 'Open Native In-App Browser'}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {extractedMedia.map((item) => {
                    const proxiedInline = apiUrl(
                      `/api/proxy-media?inline=1&url=${encodeURIComponent(item.url)}`,
                    );
                    return (
                      <div
                        key={item.url}
                        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0E14] flex flex-col"
                      >
                        <div className="relative h-36 bg-[#05070A] flex items-center justify-center overflow-hidden">
                          {item.kind === 'image' ? (
                            <img
                              src={proxiedInline}
                              alt={item.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : item.kind === 'video' ? (
                            <video
                              src={proxiedInline}
                              controls
                              playsInline
                              preload="metadata"
                              className="h-full w-full bg-black object-contain"
                            />
                          ) : item.kind === 'audio' ? (
                            <div className="w-full px-3 flex flex-col items-center gap-2">
                              <Music className="h-6 w-6 text-emerald-400" />
                              <audio src={proxiedInline} controls preload="metadata" className="w-full h-8" />
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1.5 text-[#8B949E]">
                              <FileText className="h-7 w-7 text-amber-400" />
                              <span className="text-[10px] uppercase tracking-wider">File</span>
                            </div>
                          )}
                        </div>
                        <div className="p-2.5 flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-[#E6EDF3]" title={item.filename}>
                            {item.label}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void triggerMediaShare(item.url, item.filename, item.kind)
                              }
                              aria-label={`Share ${item.filename}`}
                              title={lang === 'bn' ? 'শেয়ার করুন' : 'Share'}
                              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-sky-400 hover:border-white/25"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void triggerMediaDownload(item.url, item.filename, item.kind)
                              }
                              aria-label={`Download ${item.filename}`}
                              title={lang === 'bn' ? 'ডাউনলোড করুন' : 'Download'}
                              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF5733] text-white hover:bg-[#E84926]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setQuery(item);
                  void runSearch(item);
                }}
                className="min-h-[34px] rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-xs text-[#C9D1D9] hover:border-white/25 hover:text-white transition-colors"
              >
                {item}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-100">
              {error}
            </div>
          )}

          {summary && (
            <div className="glass-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#FF5733]">
                  {lang === 'bn' ? 'সার্চ সারাংশ' : 'Search Summary'}
                </span>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-medium text-[#E6EDF3] hover:border-white/25"
                >
                  {copiedSummary ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedSummary ? (lang === 'bn' ? 'কপি' : 'Copied') : lang === 'bn' ? 'কপি' : 'Copy'}</span>
                </button>
              </div>
              <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-[#E6EDF3]">
                {summary}
              </p>
            </div>
          )}

          {results.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5">
              {results.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => openUrlInApp(item.url, false)}
                  className="glass-card group flex w-full items-start justify-between gap-3 rounded-2xl p-3.5 text-left transition-colors hover:border-[#FF5733]/60"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8B949E]">
                      <Globe className="h-3 w-3 shrink-0" />
                      <span className="truncate">{item.domain || item.url}</span>
                    </div>
                    <div className="text-sm font-semibold text-white group-hover:text-[#FF5733] transition-colors line-clamp-2">
                      {item.title}
                    </div>
                    {item.snippet && (
                      <p className="text-xs text-[#9DA7B3] line-clamp-2">{item.snippet}</p>
                    )}
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B949E] group-hover:text-[#FF5733]" />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

