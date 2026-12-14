import { Crown, Film, Lock, LogOut, PictureInPicture2, Search, Sparkles } from 'lucide-react';
import { StudioLang } from '../types/studio';
import { PWAInstallButton } from './FloatingStudioCompanion';

export type StudioView = 'showcase' | 'videos' | 'search' | 'admin';

interface TopBarProps {
  activeView: StudioView;
  onChangeView: (view: StudioView) => void;
  lang: StudioLang;
  onChangeLang: (lang: StudioLang) => void;
  videosCount: number;
  userEmail?: string | null;
  remainingDays?: number;
  isAdmin?: boolean;
  compact?: boolean;
  onOpenPlans: () => void;
  onOpenFloatingHub: () => void;
  onSignOut: () => Promise<void>;
}

export function TopBar({
  activeView,
  onChangeView,
  lang,
  onChangeLang,
  videosCount,
  userEmail,
  remainingDays = 0,
  isAdmin = false,
  compact = false,
  onOpenPlans,
  onOpenFloatingHub,
  onSignOut,
}: TopBarProps) {
  const navItems: Array<{ id: StudioView; label: string }> = [
    {
      id: 'showcase',
      label: lang === 'bn' ? 'স্টুডিও' : 'Studio',
    },
    {
      id: 'videos',
      label:
        videosCount > 0
          ? `${lang === 'bn' ? 'ভিডিও' : 'Videos'} · ${videosCount}`
          : lang === 'bn'
            ? 'ভিডিও'
            : 'Videos',
    },
    {
      id: 'search',
      label: lang === 'bn' ? 'গুগল' : 'Google',
    },
    ...(isAdmin
      ? [
          {
            id: 'admin' as const,
            label: lang === 'bn' ? 'অ্যাডমিন' : 'Admin',
          },
        ]
      : []),
  ];

  if (compact) {
    return (
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07090D]/90 px-2.5 py-2 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-1.5">
          <div className="glass-pill flex items-center gap-0.5 rounded-full p-0.5">
            {navItems.slice(0, 3).map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  className={`min-h-[30px] rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'bg-white text-[#07090D]' : 'text-[#9DA7B3] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenFloatingHub}
            aria-label="Connect Apps"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FF5733]"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-white/[0.06] bg-[#07090D]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeView('showcase')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none"
          >
            ChromaType
          </button>

          {/* Floating Capsule Navigation */}
          <nav
            className="glass-pill hidden md:flex items-center gap-1 rounded-full p-1"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  className={`min-h-[32px] rounded-full px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-[#07090D] shadow-sm'
                      : 'text-[#9DA7B3] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Utility Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton lang={lang} />

            <button
              type="button"
              onClick={onOpenFloatingHub}
              title={lang === 'bn' ? 'অ্যাপ কানেক্ট ও মিনি-উইন্ডো' : 'Connect Apps & Mini Window'}
              className="glass-pill inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white hover:border-[#FF5733]/60 whitespace-nowrap shrink-0"
            >
              <PictureInPicture2 className="h-3.5 w-3.5 text-[#FF5733]" />
              <span className="hidden sm:inline">
                {lang === 'bn' ? 'কানেক্ট' : 'Connect'}
              </span>
            </button>

            {userEmail && !isAdmin && (
              <button
                type="button"
                onClick={onOpenPlans}
                className="glass-pill inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white hover:border-[#FF5733]/60 whitespace-nowrap shrink-0"
              >
                <Crown className="h-3.5 w-3.5 text-[#FF5733]" />
                <span className="font-mono-tabular">
                  {remainingDays > 0
                    ? lang === 'bn'
                      ? `${remainingDays} দিন`
                      : `${remainingDays}d`
                    : lang === 'bn'
                      ? 'প্ল্যান'
                      : 'Plan'}
                </span>
              </button>
            )}

            <div
              role="group"
              aria-label="Language switch"
              className="glass-pill flex items-center gap-0.5 rounded-full p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => onChangeLang('bn')}
                className={`min-h-[28px] rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  lang === 'bn' ? 'bg-white text-[#07090D]' : 'text-[#8B949E] hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`min-h-[28px] rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  lang === 'en' ? 'bg-white text-[#07090D]' : 'text-[#8B949E] hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {userEmail && (
              <button
                type="button"
                onClick={onSignOut}
                title={userEmail}
                aria-label="Sign out"
                className="glass-pill flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#9DA7B3] hover:text-white shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className={`fixed bottom-0 left-0 right-0 z-40 grid ${
          isAdmin ? 'grid-cols-4' : 'grid-cols-3'
        } border-t border-white/[0.08] bg-[#07090D]/90 backdrop-blur-xl md:hidden`}
      >
        <button
          type="button"
          onClick={() => onChangeView('showcase')}
          className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            activeView === 'showcase' ? 'text-[#FF5733]' : 'text-[#8B949E]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>{lang === 'bn' ? 'স্টুডিও' : 'Studio'}</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('videos')}
          className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            activeView === 'videos' ? 'text-[#FF5733]' : 'text-[#8B949E]'
          }`}
        >
          <Film className="h-4 w-4" />
          <span className="font-mono-tabular">
            {videosCount > 0
              ? `${lang === 'bn' ? 'ভিডিও' : 'Videos'} (${videosCount})`
              : lang === 'bn'
                ? 'ভিডিও'
                : 'Videos'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('search')}
          className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            activeView === 'search' ? 'text-[#FF5733]' : 'text-[#8B949E]'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>{lang === 'bn' ? 'গুগল' : 'Google'}</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onChangeView('admin')}
            className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
              activeView === 'admin' ? 'text-[#FF5733]' : 'text-[#8B949E]'
            }`}
          >
            <Lock className="h-4 w-4" />
            <span>{lang === 'bn' ? 'অ্যাডমিন' : 'Admin'}</span>
          </button>
        )}
      </nav>
    </>
  );
}
