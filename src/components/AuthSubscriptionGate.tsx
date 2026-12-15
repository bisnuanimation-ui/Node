import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Copy,
  Film,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { auth } from '../firebase/client';
import {
  buildWhatsAppPurchaseUrl,
  getRemainingDays,
  SUBSCRIPTION_PLANS,
  SubscriptionPlanOption,
  WHATSAPP_NUMBER_DISPLAY,
} from '../firebase/userSubscriptionService';
import { StudioLang, UserSubscriptionRecord } from '../types/studio';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1AKZ2w2MTy/',
  telegram: 'https://t.me/vBnCZb49IpVlYTJl',
};

interface AuthGateScreenProps {
  lang: StudioLang;
  onGoogleSignIn: () => Promise<void>;
}

export function AuthGateScreen({ lang, onGoogleSignIn }: AuthGateScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setNotice(null);
    setSigningIn(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'গুগল সাইন ইন সফল হয়নি। আবার চেষ্টা করুন।'
            : 'Google sign-in failed. Please try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError(
        lang === 'bn'
          ? 'ইমেইল ও পাসওয়ার্ড লিখুন অথবা নিচের Google বাটনে ট্যাপ করুন।'
          : 'Enter email and password, or tap Google below.',
      );
      return;
    }

    setSigningIn(true);
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/operation-not-allowed') {
        setError(
          lang === 'bn'
            ? 'ইমেইল পাসওয়ার্ড সক্রিয় নয়—সহজে লগইন করতে নিচের Google (G) আইকনে ট্যাপ করুন।'
            : 'Email/password sign-in is disabled. Tap the Google (G) button below to continue.',
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setError(lang === 'bn' ? 'ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।' : 'Incorrect email or password.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : lang === 'bn'
              ? 'লগইন করা যায়নি।'
              : 'Sign-in failed.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError(
        lang === 'bn'
          ? 'পাসওয়ার্ড রিসেট করতে আগে আপনার ইমেইল লিখুন।'
          : 'Enter your email address first to reset password.',
      );
      return;
    }
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setNotice(
        lang === 'bn'
          ? 'পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে।'
          : 'Password reset link sent to your email.',
      );
    } catch {
      setError(
        lang === 'bn'
          ? 'পাসওয়ার্ড রিসেট করা যায়নি—Google (G) বাটনে লগইন করুন।'
          : 'Could not send reset email. Try Google sign-in below.',
      );
    }
  };

  return (
    <div
      className="min-h-screen text-[#F0F4F8] flex flex-col justify-between p-4 sm:p-6"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(200, 249, 4, 0.16) 0%, rgba(12, 18, 8, 0.6) 35%, #060706 75%)',
      }}
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-[420px] items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white">
            <ArrowLeft className="h-4 w-4" />
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-white">
            ChromaType
          </span>
        </div>
      </div>

      {/* Main Dark Lime Auth Card */}
      <main className="mx-auto my-6 w-full max-w-[400px] space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {mode === 'login'
              ? lang === 'bn'
                ? 'স্বাগতম!'
                : 'Welcome Back!'
              : lang === 'bn'
                ? 'নতুন অ্যাকাউন্ট'
                : 'Create Account'}
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF]">
            {lang === 'bn'
              ? 'লগইন করলেই পাচ্ছেন ৭ দিনের ফ্রি ট্রায়াল ও CapCut মিনি-উইন্ডো।'
              : 'Sign in to access templates, CapCut mini-window & 7-day trial.'}
          </p>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {/* Email Pill */}
          <div className="flex min-h-[52px] items-center gap-3 rounded-full border border-white/[0.08] bg-[#16191D] px-4 focus-within:border-[#C8F904]/70 transition-colors">
            <Mail className="h-4 w-4 shrink-0 text-[#C8F904]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === 'bn' ? 'আপনার ইমেইল' : 'Your Email'}
              className="w-full bg-transparent text-sm text-white placeholder-[#7B838E] focus:outline-none"
            />
          </div>

          {/* Password Pill */}
          <div className="flex min-h-[52px] items-center gap-3 rounded-full border border-white/[0.08] bg-[#16191D] px-4 focus-within:border-[#C8F904]/70 transition-colors">
            <KeyRound className="h-4 w-4 shrink-0 text-[#C8F904]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={lang === 'bn' ? 'পাসওয়ার্ড' : 'Your Password'}
              className="w-full bg-transparent text-sm text-white placeholder-[#7B838E] focus:outline-none"
            />
          </div>

          {/* Remember & Forgot */}
          <div className="flex items-center justify-between px-1 text-xs">
            <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-[#16191D] accent-[#C8F904]"
              />
              <span>{lang === 'bn' ? 'মনে রাখুন' : 'Remember Me.'}</span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-medium text-[#C8F904] hover:underline"
            >
              {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
            </button>
          </div>

          {error && (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 text-center">
              {error}
            </p>
          )}

          {notice && (
            <p className="rounded-2xl border border-lime-400/30 bg-lime-400/10 px-3.5 py-2.5 text-xs text-lime-200 text-center">
              {notice}
            </p>
          )}

          {/* Primary Lime Pill CTA */}
          <button
            type="submit"
            disabled={signingIn}
            className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#C8F904] px-6 text-sm font-bold text-[#070908] shadow-[0_8px_28px_rgba(200,249,4,0.25)] hover:bg-[#d6ff2e] active:scale-[0.99] transition-all disabled:opacity-60"
          >
            {signingIn
              ? lang === 'bn'
                ? 'অপেক্ষা করুন...'
                : 'Signing in...'
              : mode === 'login'
                ? lang === 'bn'
                  ? 'লগইন করুন'
                  : 'Login'
                : lang === 'bn'
                  ? 'সাইন আপ করুন'
                  : 'Sign Up'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-[#8B949E]">{lang === 'bn' ? 'অথবা' : 'or'}</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Circular Social / Quick Login Buttons: Google + Facebook + Telegram */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            title={lang === 'bn' ? 'Google দিয়ে লগইন' : 'Continue with Google'}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C8F904]/40 bg-[#14171A] text-base font-bold text-white shadow-md hover:border-[#C8F904] hover:scale-105 transition-all"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.1-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5L1.6 17.3C3.5 21.2 7.4 24 12 24z"
              />
            </svg>
          </button>

          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            title="Facebook"
            aria-label="Facebook"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#14171A] text-[#1877F2] shadow-md hover:border-[#1877F2] hover:scale-105 transition-all"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
              <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
            </svg>
          </a>

          <a
            href={SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            title="Telegram"
            aria-label="Telegram"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#14171A] text-[#2AABEE] shadow-md hover:border-[#2AABEE] hover:scale-105 transition-all"
          >
            <Send className="h-5 w-5" />
          </a>
        </div>

        {/* Sign Up Toggle */}
        <p className="text-center text-xs text-[#9CA3AF]">
          {mode === 'login'
            ? lang === 'bn'
              ? 'অ্যাকাউন্ট নেই? '
              : "Don't have an Account? "
            : lang === 'bn'
              ? 'আগে থেকেই অ্যাকাউন্ট আছে? '
              : 'Already have an Account? '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode((m) => (m === 'login' ? 'signup' : 'login'));
            }}
            className="font-semibold text-[#C8F904] hover:underline"
          >
            {mode === 'login'
              ? lang === 'bn'
                ? 'সাইন আপ করুন'
                : 'Sign Up'
              : lang === 'bn'
                ? 'লগইন করুন'
                : 'Login'}
          </button>
        </p>
      </main>

      {/* Bottom Compact Support Pill */}
      <div className="mx-auto flex w-full max-w-[400px] items-center justify-center gap-2 pb-2 text-[11px] text-[#8B949E]">
        <a
          href={SOCIAL_LINKS.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 hover:text-white"
        >
          Facebook
        </a>
        <a
          href={SOCIAL_LINKS.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 hover:text-white"
        >
          Telegram
        </a>
      </div>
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
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanOption>(
    SUBSCRIPTION_PLANS[1] || SUBSCRIPTION_PLANS[0],
  );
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

  const features = [
    {
      icon: Sparkles,
      title: lang === 'bn' ? 'সকল মোশন ও টেক্সট টেমপ্লেট' : 'Unlimited Templates',
      desc: lang === 'bn' ? 'সব প্রিমিয়াম ইফেক্ট ও কাস্টমাইজার' : 'Full HTML/CSS motion suite',
    },
    {
      icon: Tv,
      title: lang === 'bn' ? 'CapCut / KineMaster কানেক্ট' : 'Editor Mini-Window',
      desc: lang === 'bn' ? 'এডিটিং অ্যাপ ওপেন করলেই ভাসমান টুল' : 'Floating panel over connected apps',
    },
    {
      icon: Film,
      title: lang === 'bn' ? 'Full-HD ভিডিও ও গ্যালারি সেভ' : 'Full-HD Direct Export',
      desc: lang === 'bn' ? 'সরাসরি ফোনের গ্যালারিতে ডাউনলোড' : 'Save straight to phone gallery',
    },
    {
      icon: ShieldCheck,
      title: lang === 'bn' ? 'প্রায়োরিটি অ্যাক্টিভেশন ও সাপোর্ট' : 'Priority Support',
      desc: lang === 'bn' ? 'তাৎক্ষণিক পেমেন্ট ও অ্যাকাউন্ট সাপোর্ট' : 'Fast activation via WhatsApp & Telegram',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'সাবস্ক্রিপশন প্ল্যান' : 'Subscription Plan'}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-2 sm:p-4 backdrop-blur-md"
    >
      <div className="relative flex max-h-[94vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#F3FBF5] via-[#ECFDF5] to-[#D1FAE5] text-[#0B1310] shadow-2xl">
        {/* Top Mint Hero Section */}
        <div className="relative px-5 pt-5 pb-4">
          {!blocking && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/10 text-[#0B1310] hover:bg-black/15"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <div className="text-center space-y-1">
            <div className="inline-block rounded-full bg-[#16A34A]/15 px-3 py-0.5 text-[10px] font-bold tracking-wider text-[#15803D] uppercase">
              {blocking
                ? lang === 'bn'
                  ? 'মেয়াদ শেষ — প্ল্যান চালু করুন'
                  : 'SPECIAL OFFER'
                : lang === 'bn'
                  ? `বাকি: ${remainingDays} দিন`
                  : `${remainingDays} DAYS LEFT`}
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1310]">
              {lang === 'bn' ? 'প্রিমিয়াম আনলক করুন' : 'Go Unlimited'}
            </h2>
            <p className="truncate text-[11px] font-medium text-[#475569]">{userEmail}</p>
          </div>

          {/* Comparison List (inspired by Image 1) */}
          <div className="mt-4 space-y-2.5">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#0B1310] shadow-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#0B1310]">{feat.title}</div>
                      <div className="truncate text-[10px] text-[#475569]">{feat.desc}</div>
                    </div>
                  </div>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Elevated Plan & Payment Sheet (inspired by Image 1) */}
        <div className="overflow-y-auto rounded-t-[26px] bg-white px-4 pt-4 pb-5 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] space-y-3.5">
          <div className="text-center">
            <span className="text-xs font-semibold text-[#15803D]">
              {lang === 'bn' ? 'পেমেন্ট ও মেয়াদ বেছে নিন' : 'Choose your subscription plan'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            {SUBSCRIPTION_PLANS.map((plan, idx) => {
              const active = selectedPlan.id === plan.id;
              const isPopular = idx === 1;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={`relative flex flex-col justify-between overflow-visible rounded-2xl border-2 text-center transition-all ${
                    active
                      ? 'border-[#16A34A] bg-[#F0FDF4] shadow-md scale-[1.02]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#86EFAC]'
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#16A34A] px-2 py-0.5 text-[9px] font-bold text-white shadow">
                      {lang === 'bn' ? 'জনপ্রিয়' : 'Popular'}
                    </span>
                  )}

                  <div className="px-2 pt-3 pb-2">
                    <div className="text-[11px] font-semibold text-[#475569] truncate">
                      {lang === 'bn' ? plan.labelBn : plan.labelEn}
                    </div>
                    <div className="mt-1 font-mono-tabular text-xl font-extrabold text-[#0B1310]">
                      ৳{plan.priceBdt}
                    </div>
                  </div>

                  <div
                    className={`rounded-b-[13px] py-1 text-[10px] font-bold ${
                      active ? 'bg-[#86EFAC] text-[#052E16]' : 'bg-[#E2E8F0]/70 text-[#475569]'
                    }`}
                  >
                    {lang === 'bn' ? `${plan.days} দিন` : `${plan.days} days`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary WhatsApp Payment CTA + Copy Number */}
          <div className="flex items-center gap-2 pt-1">
            <a
              href={buildWhatsAppPurchaseUrl(userEmail, selectedPlan)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#16A34A] px-4 text-xs font-bold text-white shadow-md hover:bg-[#15803D] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span className="font-mono-tabular">
                {lang === 'bn'
                  ? `WhatsApp পেমেন্ট · ৳${selectedPlan.priceBdt}`
                  : `Pay via WhatsApp · ৳${selectedPlan.priceBdt}`}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0B1310] hover:bg-[#E2E8F0] whitespace-nowrap"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#16A34A]" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#64748B]" />
              )}
              <span className="font-mono-tabular">{WHATSAPP_NUMBER_DISPLAY}</span>
            </button>
          </div>

          {/* Facebook + Telegram Community & Support Links */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
              </svg>
              <span>Facebook</span>
            </a>

            <a
              href={SOCIAL_LINKS.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-3 text-xs font-semibold text-[#0284C7] hover:bg-[#E0F2FE]"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              <span>Telegram</span>
            </a>
          </div>

          {/* Subtle Account Switch inside modal only (removed from TopBar) */}
          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] hover:text-[#0B1310]"
            >
              <LogOut className="h-3 w-3" />
              <span>{lang === 'bn' ? 'অন্য অ্যাকাউন্ট দিয়ে লগইন করুন' : 'Switch Account'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
