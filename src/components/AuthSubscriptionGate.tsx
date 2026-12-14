import { Check, Copy, LogIn, LogOut, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import {
  buildWhatsAppPurchaseUrl,
  getRemainingDays,
  SUBSCRIPTION_PLANS,
  SubscriptionPlanOption,
  WHATSAPP_NUMBER_DISPLAY,
} from '../firebase/userSubscriptionService';
import { StudioLang, UserSubscriptionRecord } from '../types/studio';

interface AuthGateScreenProps {
  lang: StudioLang;
  onGoogleSignIn: () => Promise<void>;
  onChangeLang: (lang: StudioLang) => void;
}

export function AuthGateScreen({ lang, onGoogleSignIn, onChangeLang }: AuthGateScreenProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setSigningIn(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'সাইন ইন সফল হয়নি। আবার চেষ্টা করুন।'
            : 'Sign-in failed. Please try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="studio-aura-bg min-h-screen text-[#F0F4F8] flex flex-col">
      <header className="h-14 border-b border-white/[0.06] px-4 sm:px-6 flex items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight text-white">
          ChromaType
        </span>
        <div className="glass-pill flex items-center gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={() => onChangeLang('bn')}
            className={`min-h-[28px] rounded-full px-3 text-xs font-medium transition-colors ${
              lang === 'bn' ? 'bg-white text-[#07090D]' : 'text-[#8B949E] hover:text-white'
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`min-h-[28px] rounded-full px-3 text-xs font-medium transition-colors ${
              lang === 'en' ? 'bg-white text-[#07090D]' : 'text-[#8B949E] hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="glass-card w-full max-w-[440px] rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] font-display text-sm font-bold text-[#FF5733]">
              CT
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {lang === 'bn' ? 'ChromaType স্টুডিও' : 'Sign In'}
            </h1>
            <p className="text-xs text-[#8B949E]">
              {lang === 'bn' ? '৭ দিন ফ্রি ট্রায়াল' : '7-Day Free Trial Included'}
            </p>
          </div>

          <button
            type="button"
            disabled={signingIn}
            onClick={handleLogin}
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-white px-5 text-sm font-semibold text-[#07090D] hover:bg-white/90 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>
              {signingIn
                ? lang === 'bn'
                  ? 'সাইন ইন হচ্ছে...'
                  : 'Signing in...'
                : lang === 'bn'
                  ? 'Google দিয়ে শুরু করুন'
                  : 'Continue with Google'}
            </span>
          </button>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200 text-center">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-3">
              <div className="text-[11px] font-medium text-emerald-300">
                {lang === 'bn' ? 'ফ্রি ট্রায়াল' : 'Free Trial'}
              </div>
              <div className="font-mono-tabular text-base font-bold text-white mt-0.5">
                {lang === 'bn' ? '৭ দিন' : '7 Days'}
              </div>
            </div>

            {SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3"
              >
                <div className="text-[11px] font-medium text-[#9DA7B3]">
                  {lang === 'bn' ? plan.labelBn : plan.labelEn}
                </div>
                <div className="font-mono-tabular text-base font-bold text-white mt-0.5">
                  ৳{plan.priceBdt}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

interface UpgradePlanModalProps {
  lang: StudioLang;
  userEmail: string;
  profile: UserSubscriptionRecord | null;
  blocking: boolean;
  onClose?: () => void;
  onSignOut: () => Promise<void>;
}

export function UpgradePlanModal({
  lang,
  userEmail,
  profile,
  blocking,
  onClose,
  onSignOut,
}: UpgradePlanModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanOption>(SUBSCRIPTION_PLANS[0]);
  const [copied, setCopied] = useState(false);

  const remainingDays = profile ? getRemainingDays(profile.expiresAtMs) : 0;

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_NUMBER_DISPLAY);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'সাবস্ক্রিপশন প্ল্যান' : 'Subscription Plan'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md"
    >
      <div className="glass-card w-full max-w-[560px] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-semibold text-[#FF5733]">
              {blocking
                ? lang === 'bn'
                  ? 'মেয়াদ শেষ হয়েছে'
                  : 'Plan Expired'
                : lang === 'bn'
                  ? `বাকি: ${remainingDays} দিন`
                  : `${remainingDays} days left`}
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              {lang === 'bn' ? 'প্ল্যান বেছে নিন' : 'Choose Plan'}
            </h2>
            <p className="truncate font-mono-tabular text-[11px] text-[#8B949E]">{userEmail}</p>
          </div>

          {!blocking && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#8B949E] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const active = selectedPlan.id === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlan(plan)}
                className={`rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? 'border-[#FF5733] bg-[#FF5733]/12 shadow-[0_0_24px_rgba(255,87,51,0.14)]'
                    : 'border-white/[0.08] bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <div className="text-[11px] font-medium text-[#9DA7B3] truncate">
                  {lang === 'bn' ? plan.labelBn : plan.labelEn}
                </div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-white">
                  ৳{plan.priceBdt}
                </div>
                <div className="mt-0.5 font-mono-tabular text-[10px] text-[#8B949E]">
                  {lang === 'bn' ? `${plan.days} দিন` : `${plan.days}d`}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <a
            href={buildWhatsAppPurchaseUrl(userEmail, selectedPlan)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#07090D] hover:bg-white/90 whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="font-mono-tabular">WhatsApp · ৳{selectedPlan.priceBdt}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyNumber}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white hover:border-white/25 whitespace-nowrap"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#8B949E]" />
            )}
            <span className="font-mono-tabular">{WHATSAPP_NUMBER_DISPLAY}</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-[#C9D1D9] hover:text-white whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'অ্যাকাউন্ট' : 'Switch'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
