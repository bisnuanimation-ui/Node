import { ArrowUpRight, Copy, Check, Globe, Loader2, Search } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { StudioLang } from '../types/studio';

interface SearchResultItem {
  title: string;
  url: string;
  domain: string;
  snippet: string;
}

interface GoogleSearchViewProps {
  lang: StudioLang;
  compact?: boolean;
}

const QUICK_QUERIES_BN = [
  'ভাইরাল রিলস বাংলা হুক লাইন',
  'CapCut ট্রেন্ডিং টেক্সট আইডিয়া',
  'ইসলামিক ও মোটিভেশনাল ক্যাপশন',
  'ভ্লগ ভিডিও ইন্ট্রো টেক্সট',
];

const QUICK_QUERIES_EN = [
  'Viral Reels hook lines',
  'CapCut trending text ideas',
  'Minimal cinematic title quotes',
  'Short video outro call to action',
];

export function GoogleSearchView({ lang, compact = false }: GoogleSearchViewProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const runSearch = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/google-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, language: lang }),
      });

      const data = (await res.json()) as {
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
      setError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'সার্চ করা যায়নি'
            : 'Search failed',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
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
    <div className={compact ? 'space-y-3' : 'mx-auto max-w-[920px] space-y-5'}>
      <form
        onSubmit={handleSubmit}
        className="glass-card flex items-center gap-2 rounded-2xl p-1.5 sm:p-2"
      >
        <div className="flex flex-1 items-center gap-2.5 px-2.5">
          <Search className="h-4 w-4 shrink-0 text-[#8B949E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'Google-এ খুঁজুন...' : 'Search Google...'}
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
            <span>{lang === 'bn' ? 'খুঁজুন' : 'Search'}</span>
          )}
        </button>
      </form>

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
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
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
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card group flex items-start justify-between gap-3 rounded-2xl p-3.5 transition-colors hover:border-white/25"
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
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B949E] group-hover:text-white" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
