import {
  AudioLines,
  CheckCircle2,
  Cpu,
  Crown,
  Download,
  FileAudio,
  Film,
  HardDrive,
  Loader2,
  LogOut,
  Mic,
  Package,
  Pause,
  Play,
  RefreshCw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  formatRemainingValidityBn,
  getPlanDisplayNameBn,
  isSubscriptionActive,
} from '../firebase/userSubscriptionService';
import { SavedExportRecord, StudioLang, UserSubscriptionRecord } from '../types/studio';
import {
  downloadVideoSafely,
  getAndroidNativeBridge,
  shareVideoFileToApps,
  triggerFileDownload,
} from '../utils/galleryStore';
import {
  composeOfflineFoleyRecipe,
  processAudioBlobWithDsp,
  renderSfxRecipeToWav,
  SFX_PROMPT_PRESETS,
  VoiceDspPreset,
} from '../utils/sfxSynth';
import {
  AVAILABLE_VOICE_MODEL_PACKS,
  DeviceComputeCapabilities,
  downloadVoiceModelPack,
  getDeviceComputeCapabilities,
  listDownloadedVoiceModels,
  ModelDownloadProgress,
  removeDownloadedVoiceModel,
  StoredVoiceModelRecord,
  VoiceModelCategory,
  VoiceModelPack,
} from '../utils/voiceModelStore';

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

interface GeneratedSfxItem {
  id: string;
  title: string;
  summary: string;
  durationSec: number;
  peaks: number[];
  blob: Blob;
  url: string;
  filename: string;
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
      <div className="relative w-full bg-[#05070A] flex items-center justify-center">
        {videoUrl ? (
          <video
            src={videoUrl}
            autoPlay
            loop
            playsInline
            muted
            controls
            preload="metadata"
            className="block w-full h-auto max-h-[82vh] object-contain bg-[#05070A]"
          />
        ) : null}
      </div>

      <div className="p-3 space-y-2 border-t border-white/[0.06]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleDownloadClick()}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF5733] px-3 text-xs font-semibold text-white hover:bg-[#E84926] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'ডাউনলোড' : 'Download'}</span>
          </button>

          <button
            type="button"
            onClick={handleShareClick}
            aria-label={lang === 'bn' ? 'শেয়ার' : 'Share'}
            className="flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-white hover:border-white/25"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'শেয়ার' : 'Share'}</span>
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={lang === 'bn' ? 'মুছুন' : 'Delete'}
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#8B949E] hover:border-red-500/40 hover:text-red-400"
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

  // Offline Foley Sound Effect Generator State (below Profile — 0 API cost)
  const [sfxPrompt, setSfxPrompt] = useState('');
  const [sfxDuration, setSfxDuration] = useState<number>(1.8);
  const [sfxAcousticStyle, setSfxAcousticStyle] = useState<'cinematic' | 'natural' | 'punch'>(
    'cinematic',
  );
  const [sfxPitchScale, setSfxPitchScale] = useState<number>(1.0);
  const [sfxBassPunch, setSfxBassPunch] = useState<number>(55);
  const [sfxReverbPct, setSfxReverbPct] = useState<number>(45);
  const [sfxEchoPct, setSfxEchoPct] = useState<number>(20);
  const [generatingSfx, setGeneratingSfx] = useState(false);
  const [sfxError, setSfxError] = useState<string | null>(null);
  const [generatedSfxList, setGeneratedSfxList] = useState<GeneratedSfxItem[]>([]);
  const [playingSfxId, setPlayingSfxId] = useState<string | null>(null);
  const [sfxStatusById, setSfxStatusById] = useState<Record<string, string>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Local Audio Import -> DSP WAV Export state (0 API cost)
  const [importedAudioFile, setImportedAudioFile] = useState<File | null>(null);
  const [voiceDspPreset, setVoiceDspPreset] = useState<VoiceDspPreset>('studio');
  const [processingImport, setProcessingImport] = useState(false);
  const audioImportInputRef = useRef<HTMLInputElement | null>(null);

  // Offline Voice Studio (Zero-Cost TTS + Mic Recorder)
  const [voiceText, setVoiceText] = useState(
    lang === 'bn'
      ? 'স্বাগতম ChromaType Studio-তে! কোনো API খরচ ছাড়াই অরিজিনাল ভয়েস ও সাউন্ড তৈরি করুন।'
      : 'Welcome to ChromaType Studio! Create crisp offline voices and sound effects at zero cost.',
  );
  const [voiceLangTag, setVoiceLangTag] = useState<'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB' | 'hi-IN'>(
    lang === 'bn' ? 'bn-BD' : 'en-US',
  );
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [voicePitch, setVoicePitch] = useState<number>(1.0);
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.0);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [renderingTtsWav, setRenderingTtsWav] = useState(false);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);

  // Downloadable Multi-Language Voice Models (Zero APK/Bundle Bloat)
  const [showModelManager, setShowModelManager] = useState(true);
  const [modelCategoryFilter, setModelCategoryFilter] = useState<'all' | VoiceModelCategory>('all');
  const [downloadedModelsMap, setDownloadedModelsMap] = useState<
    Record<string, StoredVoiceModelRecord>
  >({});
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [downloadingModelId, setDownloadingModelId] = useState<string | null>(null);
  const [downloadProgressInfo, setDownloadProgressInfo] = useState<ModelDownloadProgress | null>(null);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const [deviceCaps, setDeviceCaps] = useState<DeviceComputeCapabilities | null>(null);
  const [androidVoices, setAndroidVoices] = useState<
    Array<{ name: string; lang: string; quality: number; offline: boolean }>
  >([]);
  const [androidSelectedVoiceName, setAndroidSelectedVoiceName] = useState<string>('');

  const refreshAndroidVoices = () => {
    const bridge = getAndroidNativeBridge();
    if (!bridge?.isNativeAndroid?.() || typeof bridge.listOfflineVoiceModelsJson !== 'function') {
      return;
    }
    try {
      const raw = bridge.listOfflineVoiceModelsJson();
      const parsed = JSON.parse(raw || '[]');
      if (Array.isArray(parsed)) {
        setAndroidVoices(parsed);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void listDownloadedVoiceModels().then((records) => {
      const next: Record<string, StoredVoiceModelRecord> = {};
      for (const rec of records) {
        next[rec.id] = rec;
      }
      setDownloadedModelsMap(next);
    });
    void getDeviceComputeCapabilities().then((caps) => setDeviceCaps(caps));
    refreshAndroidVoices();
    const timer = setTimeout(refreshAndroidVoices, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Mic Voice Recorder -> Offline DSP .wav
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const scoreBrowserVoice = (v: SpeechSynthesisVoice): number => {
      const vl = v.lang.toLowerCase();
      const vn = v.name.toLowerCase();
      let score = 0;
      if (vl.startsWith('bn')) score += 80;
      else if (vl.startsWith('hi')) score += 60;
      else if (vl.startsWith('en')) score += 45;
      if (v.localService) score += 35;
      if (vn.includes('neural') || vn.includes('natural') || vn.includes('wavenet')) score += 32;
      if (vn.includes('google') || vn.includes('microsoft') || vn.includes('siri') || vn.includes('enhanced')) {
        score += 22;
      }
      if (v.default) score += 10;
      return score;
    };

    const loadVoices = () => {
      const rawList = window.speechSynthesis.getVoices() || [];
      const seen = new Set<string>();
      const uniqueList: SpeechSynthesisVoice[] = [];
      for (const v of rawList) {
        const composite = `${v.voiceURI}::${v.lang}`;
        if (!seen.has(composite)) {
          seen.add(composite);
          uniqueList.push(v);
        }
      }
      uniqueList.sort((a, b) => scoreBrowserVoice(b) - scoreBrowserVoice(a));
      setAvailableVoices(uniqueList);
      if (!selectedVoiceUri && uniqueList.length > 0) {
        const best = uniqueList[0];
        if (best) setSelectedVoiceUri(`${best.voiceURI}::${best.lang}`);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [selectedVoiceUri]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      generatedSfxList.forEach((entry) => {
        try {
          URL.revokeObjectURL(entry.url);
        } catch {
          // ignore
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handlePlayToggleSfx = (item: GeneratedSfxItem) => {
    if (playingSfxId === item.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingSfxId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(item.url);
    audioRef.current = audio;
    setPlayingSfxId(item.id);
    audio.onended = () => setPlayingSfxId(null);
    audio.onerror = () => setPlayingSfxId(null);
    void audio.play().catch(() => setPlayingSfxId(null));
  };

  const handleGenerateSfx = async (e: FormEvent) => {
    e.preventDefault();
    const cleanPrompt = sfxPrompt.trim();
    if (!cleanPrompt) {
      setSfxError(
        lang === 'bn'
          ? 'কিরকম সাউন্ড ইফেক্ট দরকার তা লিখুন (যেমন: সিনেম্যাটিক হুশ, পপ ক্লিক বা বজ্রপাত)।'
          : 'Describe the sound effect you want to create.',
      );
      return;
    }

    setGeneratingSfx(true);
    setSfxError(null);

    try {
      const offlineRecipe = composeOfflineFoleyRecipe(
        cleanPrompt,
        sfxDuration,
        sfxAcousticStyle,
        lang,
        {
          pitchScale: sfxPitchScale,
          bassPunch: sfxBassPunch,
          reverbPct: sfxReverbPct,
          echoPct: sfxEchoPct,
        },
      );
      const rendered = await renderSfxRecipeToWav(offlineRecipe);
      const url = URL.createObjectURL(rendered.blob);
      const safeSlug =
        rendered.cleanTitle
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, '-')
          .replace(/^-|-$/g, '') || 'sfx';
      const newItem: GeneratedSfxItem = {
        id: `sfx_${Date.now()}`,
        title: rendered.cleanTitle,
        summary: rendered.summary,
        durationSec: rendered.durationSec,
        peaks: rendered.peaks,
        blob: rendered.blob,
        url,
        filename: `chromatypestudio-${safeSlug}-${Date.now().toString().slice(-4)}.wav`,
      };

      setGeneratedSfxList((prev) => [newItem, ...prev]);

      // Auto-play newly created sound effect for instant feedback
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingSfxId(newItem.id);
      audio.onended = () => setPlayingSfxId(null);
      void audio.play().catch(() => setPlayingSfxId(null));
    } catch (err) {
      setSfxError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'সাউন্ড ইফেক্ট তৈরি করা যায়নি।'
            : 'Could not generate sound effect.',
      );
    } finally {
      setGeneratingSfx(false);
    }
  };

  const handleDownloadSfx = async (item: GeneratedSfxItem) => {
    const ok = await triggerFileDownload(item.blob, item.filename);
    setSfxStatusById((prev) => ({
      ...prev,
      [item.id]: ok
        ? lang === 'bn'
          ? 'ফোন স্টোরেজে সেভ হয়েছে!'
          : 'Saved to device!'
        : lang === 'bn'
          ? 'ডাউনলোড ব্যর্থ'
          : 'Download failed',
    }));
    setTimeout(() => {
      setSfxStatusById((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }, 3000);
  };

  const handleShareSfx = async (item: GeneratedSfxItem) => {
    const status = await shareVideoFileToApps(item.blob, item.filename, item.title);
    if (status === 'shared') {
      setSfxStatusById((prev) => ({
        ...prev,
        [item.id]: lang === 'bn' ? 'শেয়ার হয়েছে!' : 'Shared!',
      }));
    } else if (status === 'unsupported') {
      await handleDownloadSfx(item);
    }
  };

  const handleDeleteSfx = (id: string) => {
    setGeneratedSfxList((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        try {
          URL.revokeObjectURL(target.url);
        } catch {
          // ignore
        }
      }
      return prev.filter((i) => i.id !== id);
    });
    if (playingSfxId === id && audioRef.current) {
      audioRef.current.pause();
      setPlayingSfxId(null);
    }
  };

  const pushRenderedAudioToList = (
    rendered: {
      blob: Blob;
      durationSec: number;
      peaks: number[];
      cleanTitle: string;
      summary: string;
    },
    prefix = 'sfx',
  ) => {
    const url = URL.createObjectURL(rendered.blob);
    const safeSlug =
      rendered.cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-|-$/g, '') || prefix;
    const newItem: GeneratedSfxItem = {
      id: `${prefix}_${Date.now()}`,
      title: rendered.cleanTitle,
      summary: rendered.summary,
      durationSec: rendered.durationSec,
      peaks: rendered.peaks,
      blob: rendered.blob,
      url,
      filename: `chromatypestudio-${safeSlug}-${Date.now().toString().slice(-4)}.wav`,
    };
    setGeneratedSfxList((prev) => [newItem, ...prev]);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingSfxId(newItem.id);
    audio.onended = () => setPlayingSfxId(null);
    void audio.play().catch(() => setPlayingSfxId(null));
  };

  const handleProcessAudioBlob = async (blob: Blob, label: string, presetOverride?: VoiceDspPreset) => {
    setProcessingImport(true);
    setSfxError(null);
    try {
      const rendered = await processAudioBlobWithDsp(
        blob,
        label,
        sfxAcousticStyle,
        {
          pitchScale: sfxPitchScale,
          bassPunch: sfxBassPunch,
          reverbPct: sfxReverbPct,
          echoPct: sfxEchoPct,
        },
        presetOverride ?? voiceDspPreset,
      );
      pushRenderedAudioToList(rendered, 'dsp');
    } catch (err) {
      setSfxError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'অডিও ফাইলটি প্রসেস করা যায়নি।'
            : 'Failed to process audio file.',
      );
    } finally {
      setProcessingImport(false);
    }
  };

  const handleLocalAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportedAudioFile(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Imported Audio';
    await handleProcessAudioBlob(file, `${cleanName} (DSP)`);
  };

  const handleSpeakOfflineTts = () => {
    const clean = voiceText.trim();
    if (!clean) {
      setVoiceStatusNote(
        lang === 'bn' ? 'ভয়েস শোনার জন্য কিছু টেক্সট লিখুন।' : 'Enter some text to speak.',
      );
      return;
    }
    setVoiceStatusNote(null);

    const nativeBridge = getAndroidNativeBridge();
    if (nativeBridge?.isNativeAndroid?.()) {
      const ok =
        typeof nativeBridge.speakOfflineTtsWithVoice === 'function'
          ? nativeBridge.speakOfflineTtsWithVoice(
              clean,
              androidSelectedVoiceName,
              voiceLangTag,
              voicePitch,
              voiceRate,
              voiceVolume,
            )
          : nativeBridge.speakOfflineTts?.(clean, voiceLangTag, voicePitch, voiceRate, voiceVolume);
      if (ok) {
        setIsSpeakingTts(true);
        setTimeout(() => setIsSpeakingTts(false), Math.min(18000, Math.max(2200, clean.length * 95)));
        return;
      }
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceStatusNote(
        lang === 'bn'
          ? 'এই ব্রাউজারে অফলাইন TTS সাপোর্ট নেই; নিচের মাইক দিয়ে নিজের ভয়েস রেকর্ড করুন।'
          : 'Offline speechSynthesis is unavailable in this browser. Use Mic Record below.',
      );
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = voiceLangTag;
      utterance.pitch = voicePitch;
      utterance.rate = voiceRate;
      utterance.volume = voiceVolume;

      if (selectedVoiceUri) {
        const match = availableVoices.find(
          (v) => `${v.voiceURI}::${v.lang}` === selectedVoiceUri || v.voiceURI === selectedVoiceUri,
        );
        if (match) {
          utterance.voice = match;
          utterance.lang = match.lang || voiceLangTag;
        }
      }

      utterance.onstart = () => setIsSpeakingTts(true);
      utterance.onend = () => setIsSpeakingTts(false);
      utterance.onerror = () => {
        setIsSpeakingTts(false);
        setVoiceStatusNote(
          lang === 'bn'
            ? 'এই ভাষার ভয়েস ডিভাইসে প্যাক ছাড়া চলেনি — ডিফল্ট ভয়েস বা মাইক ব্যবহার করুন।'
            : 'Device voice could not play this language. Try another voice or Mic Record.',
        );
      };

      setIsSpeakingTts(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeakingTts(false);
    }
  };

  const handleStopOfflineTts = () => {
    const nativeBridge = getAndroidNativeBridge();
    if (nativeBridge?.stopOfflineTts) {
      nativeBridge.stopOfflineTts();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsSpeakingTts(false);
  };

  const handleRenderTtsToWav = async () => {
    const clean = voiceText.trim();
    if (!clean) {
      setVoiceStatusNote(
        lang === 'bn' ? 'WAV তৈরি করতে কিছু টেক্সট লিখুন।' : 'Enter some text to render WAV.',
      );
      return;
    }

    const nativeBridge = getAndroidNativeBridge();
    if (
      !nativeBridge?.isNativeAndroid?.() ||
      typeof nativeBridge.synthesizeOfflineTtsToWav !== 'function'
    ) {
      setVoiceStatusNote(
        lang === 'bn'
          ? 'ব্রাউজারে সিকিউরিটি সীমাবদ্ধতার জন্য সরাসরি TTS .wav রেন্ডার শুধু Android APK-তে কাজ করে। ব্রাউজারে "মাইক রেকর্ড -> ইফেক্ট .wav" ব্যবহার করুন।'
          : 'Direct TTS-to-WAV export runs natively inside the Android APK. On web browsers, use "Record Mic -> DSP .wav" next to it.',
      );
      return;
    }

    setVoiceStatusNote(null);
    setRenderingTtsWav(true);
    const requestId = `tts_wav_${Date.now()}`;

    try {
      const base64Wav = await new Promise<string>((resolve, reject) => {
        const win = window as unknown as {
          __onChromaTtsWavReady?: (id: string, b64: string) => void;
          __onChromaTtsWavError?: (id: string) => void;
        };
        const timer = setTimeout(() => {
          reject(new Error(lang === 'bn' ? 'TTS রেন্ডার টাইমআউট হয়েছে।' : 'TTS WAV synthesis timed out.'));
        }, 20000);

        const prevReady = win.__onChromaTtsWavReady;
        const prevErr = win.__onChromaTtsWavError;

        win.__onChromaTtsWavReady = (id: string, b64: string) => {
          if (id === requestId) {
            clearTimeout(timer);
            win.__onChromaTtsWavReady = prevReady;
            win.__onChromaTtsWavError = prevErr;
            resolve(b64);
          } else {
            prevReady?.(id, b64);
          }
        };

        win.__onChromaTtsWavError = (id: string) => {
          if (id === requestId) {
            clearTimeout(timer);
            win.__onChromaTtsWavReady = prevReady;
            win.__onChromaTtsWavError = prevErr;
            reject(
              new Error(
                lang === 'bn'
                  ? 'ফোনের অফলাইন ভয়েস প্যাক পাওয়া যায়নি; Android Settings থেকে বাংলা ভয়েস ডাউনলোড করুন।'
                  : 'Offline voice data missing on device. Install TTS voice data in Android Settings.',
              ),
            );
          } else {
            prevErr?.(id);
          }
        };

        const started =
          typeof nativeBridge.synthesizeOfflineTtsWithVoiceToWav === 'function'
            ? nativeBridge.synthesizeOfflineTtsWithVoiceToWav(
                clean,
                androidSelectedVoiceName,
                voiceLangTag,
                voicePitch,
                voiceRate,
                requestId,
              )
            : nativeBridge.synthesizeOfflineTtsToWav?.(
                clean,
                voiceLangTag,
                voicePitch,
                voiceRate,
                requestId,
              );
        if (!started) {
          clearTimeout(timer);
          reject(new Error('Could not start native TTS synthesis.'));
        }
      });

      const binary = atob(base64Wav);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const rawWavBlob = new Blob([bytes], { type: 'audio/wav' });
      const label = `${clean.slice(0, 26)} (Offline TTS)`;
      await handleProcessAudioBlob(rawWavBlob, label, voiceDspPreset);
    } catch (err) {
      setVoiceStatusNote(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'অফলাইন ভয়েস .wav তৈরি করা যায়নি।'
            : 'Could not render offline voice WAV.',
      );
    } finally {
      setRenderingTtsWav(false);
    }
  };

  const handleToggleMicRecord = async () => {
    if (isRecordingMic) {
      mediaRecorderRef.current?.stop();
      setIsRecordingMic(false);
      return;
    }

    setVoiceStatusNote(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceStatusNote(
        lang === 'bn'
          ? 'এই ডিভাইসে মাইক রেকর্ডিং সাপোর্ট করছে না; নিচ থেকে অডিও ফাইল আপলোড করুন।'
          : 'Mic recording is unavailable here. Import an audio file below instead.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      micChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          micChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        const rawBlob = new Blob(micChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        micChunksRef.current = [];
        if (rawBlob.size > 0) {
          void handleProcessAudioBlob(
            rawBlob,
            lang === 'bn' ? 'মাইক ভয়েস স্টুডিও' : 'Mic Voice Studio',
            voiceDspPreset,
          );
        }
      };

      recorder.start();
      setIsRecordingMic(true);
    } catch {
      setVoiceStatusNote(
        lang === 'bn'
          ? 'মাইক্রোফোন অনুমতি দেওয়া হয়নি বা পাওয়া যায়নি।'
          : 'Microphone permission denied or unavailable.',
      );
    }
  };

  const applyVoiceStylePreset = (preset: {
    pitch: number;
    rate: number;
    dsp: VoiceDspPreset;
    sfxPitch: number;
    reverb: number;
    echo: number;
    bass: number;
  }) => {
    setVoicePitch(preset.pitch);
    setVoiceRate(preset.rate);
    setVoiceDspPreset(preset.dsp);
    setSfxPitchScale(preset.sfxPitch);
    setSfxReverbPct(preset.reverb);
    setSfxEchoPct(preset.echo);
    setSfxBassPunch(preset.bass);
  };

  const handleUseVoiceModel = (model: VoiceModelPack) => {
    setActiveModelId(model.id);
    setVoiceLangTag(model.langTag);
    setVoicePitch(model.pitch);
    setVoiceRate(model.rate);
    setVoiceDspPreset(model.dspPreset);
    setSfxPitchScale(model.mixer.pitchScale);
    setSfxBassPunch(model.mixer.bassPunch);
    setSfxReverbPct(model.mixer.reverbPct);
    setSfxEchoPct(model.mixer.echoPct);

    const prefix = model.langTag.slice(0, 2).toLowerCase();
    const matchedBrowserVoice =
      availableVoices.find((v) => v.lang.toLowerCase() === model.langTag.toLowerCase()) ||
      availableVoices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchedBrowserVoice) {
      setSelectedVoiceUri(`${matchedBrowserVoice.voiceURI}::${matchedBrowserVoice.lang}`);
    }

    const matchedAndroidVoice =
      androidVoices.find((v) => v.lang.toLowerCase() === model.langTag.toLowerCase() && v.offline) ||
      androidVoices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.offline) ||
      androidVoices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchedAndroidVoice) {
      setAndroidSelectedVoiceName(matchedAndroidVoice.name);
    } else {
      setAndroidSelectedVoiceName('');
    }

    const isDefaultOrSample =
      !voiceText.trim() ||
      voiceText.includes('ChromaType Studio') ||
      AVAILABLE_VOICE_MODEL_PACKS.some(
        (m) => m.sampleTextBn === voiceText.trim() || m.sampleTextEn === voiceText.trim(),
      );
    if (isDefaultOrSample) {
      setVoiceText(lang === 'bn' ? model.sampleTextBn : model.sampleTextEn);
    }
    setVoiceStatusNote(
      lang === 'bn'
        ? `অ্যাক্টিভ মডেল: ${model.nameBn}`
        : `Activated model: ${model.nameEn}`,
    );
  };

  const handleVoiceLanguageChange = (
    nextTag: 'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB' | 'hi-IN',
  ) => {
    setVoiceLangTag(nextTag);
    const prefix = nextTag.slice(0, 2).toLowerCase();
    const matchedPack =
      AVAILABLE_VOICE_MODEL_PACKS.find((m) => m.langTag === nextTag && downloadedModelsMap[m.id]) ||
      AVAILABLE_VOICE_MODEL_PACKS.find(
        (m) => m.langTag.slice(0, 2).toLowerCase() === prefix && downloadedModelsMap[m.id],
      );

    if (matchedPack) {
      handleUseVoiceModel(matchedPack);
      return;
    }

    setActiveModelId(null);
    const matchedBrowserVoice =
      availableVoices.find((v) => v.lang.toLowerCase() === nextTag.toLowerCase()) ||
      availableVoices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchedBrowserVoice) {
      setSelectedVoiceUri(`${matchedBrowserVoice.voiceURI}::${matchedBrowserVoice.lang}`);
    }

    const matchedAndroidVoice =
      androidVoices.find((v) => v.lang.toLowerCase() === nextTag.toLowerCase() && v.offline) ||
      androidVoices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.offline) ||
      androidVoices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    setAndroidSelectedVoiceName(matchedAndroidVoice ? matchedAndroidVoice.name : '');

    const fallbackSamplePack =
      AVAILABLE_VOICE_MODEL_PACKS.find((m) => m.langTag === nextTag) ||
      AVAILABLE_VOICE_MODEL_PACKS.find((m) => m.langTag.slice(0, 2).toLowerCase() === prefix);
    const isDefaultOrSample =
      !voiceText.trim() ||
      voiceText.includes('ChromaType Studio') ||
      AVAILABLE_VOICE_MODEL_PACKS.some(
        (m) => m.sampleTextBn === voiceText.trim() || m.sampleTextEn === voiceText.trim(),
      );
    if (isDefaultOrSample && fallbackSamplePack) {
      setVoiceText(
        lang === 'bn' ? fallbackSamplePack.sampleTextBn : fallbackSamplePack.sampleTextEn,
      );
    }
  };

  const handleDownloadModelPack = async (model: VoiceModelPack) => {
    downloadAbortRef.current?.abort();
    const controller = new AbortController();
    downloadAbortRef.current = controller;

    setDownloadingModelId(model.id);
    setDownloadProgressInfo({
      pct: 2,
      downloadedBytes: 0,
      totalBytes: model.approxSizeMb * 1024 * 1024,
      stage: 'config',
    });
    setVoiceStatusNote(null);

    try {
      const record = await downloadVoiceModelPack(
        model,
        (info) => setDownloadProgressInfo(info),
        controller.signal,
      );
      setDownloadedModelsMap((prev) => ({ ...prev, [record.id]: record }));
      handleUseVoiceModel(model);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setVoiceStatusNote(
          lang === 'bn' ? 'মডেল ডাউনলোড বাতিল করা হয়েছে।' : 'Model download canceled.',
        );
      } else {
        setVoiceStatusNote(
          err instanceof Error
            ? err.message
            : lang === 'bn'
              ? 'অফলাইন মডেল ডাউনলোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
              : 'Failed to download offline model. Check your connection.',
        );
      }
    } finally {
      downloadAbortRef.current = null;
      setDownloadingModelId(null);
      setDownloadProgressInfo(null);
    }
  };

  const handleCancelModelDownload = () => {
    downloadAbortRef.current?.abort();
  };

  const handleDeleteModelPack = async (model: VoiceModelPack) => {
    await removeDownloadedVoiceModel(model);
    setDownloadedModelsMap((prev) => {
      const next = { ...prev };
      delete next[model.id];
      return next;
    });
    if (activeModelId === model.id) {
      setActiveModelId(null);
    }
  };

  const selectedLangPrefix = voiceLangTag.slice(0, 2).toLowerCase() as 'bn' | 'en' | 'hi';
  const languageModelPacks = AVAILABLE_VOICE_MODEL_PACKS.filter(
    (m) => m.langTag.slice(0, 2).toLowerCase() === selectedLangPrefix,
  );
  const downloadedLangPack =
    languageModelPacks.find((m) => m.id === activeModelId && downloadedModelsMap[m.id]) ||
    languageModelPacks.find((m) => Boolean(downloadedModelsMap[m.id]));
  const downloadedLangRecord = downloadedLangPack
    ? downloadedModelsMap[downloadedLangPack.id]
    : undefined;
  const recommendedLangPack =
    languageModelPacks.find((m) => m.langTag === voiceLangTag) || languageModelPacks[0];
  const downloadedModelsCount = Object.keys(downloadedModelsMap).length;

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
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#C8F904] ${switchingAccount ? 'animate-spin' : ''}`}
                />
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

      {/* Zero-Cost Offline Foley Sound Effect Studio (directly below Profile) */}
      <section className="glass-card rounded-3xl border border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#FF5733]/35 bg-[#FF5733]/15 text-[#FF5733]">
              <AudioLines className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                {lang === 'bn'
                  ? 'ফোলি সাউন্ড ইফেক্ট স্টুডিও (০ খরচ)'
                  : 'Pro Foley Sound Effect Studio'}
              </h2>
              <p className="text-xs text-[#9DA7B3]">
                {lang === 'bn'
                  ? 'কোনো API বা মডেল খরচ ছাড়াই ইউজারের ডিভাইসে হাই-কোয়ালিটি ৪৮kHz অরিজিনাল ফোলি সাউন্ড তৈরি ও ডাউনলোড হবে।'
                  : 'Synthesizes 48kHz stereo foley locally on your device — zero API calls, unlimited free exports.'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Tap Sound Style Starters */}
        <div className="flex flex-wrap gap-1.5">
          {SFX_PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSfxPrompt(preset.promptBn);
                setSfxDuration(preset.durationSec);
                setSfxError(null);
              }}
              className="min-h-[34px] rounded-full border border-white/10 bg-white/[0.04] px-3 text-[11px] font-medium text-[#D1D5DB] hover:border-[#FF5733]/60 hover:text-white transition-colors"
            >
              {lang === 'bn' ? preset.labelBn : preset.labelEn}
            </button>
          ))}
        </div>

        {/* Prompt Input & Generate */}
        <form onSubmit={handleGenerateSfx} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={sfxPrompt}
              onChange={(e) => setSfxPrompt(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: সিনেম্যাটিক হুশ, ক্যামেরা শাটার, কাচ ভাঙা, টাইপরাইটার বা বজ্রপাত...'
                  : 'e.g. Cinematic whoosh hit, camera shutter, glass shimmer, rain thunder...'
              }
              className="min-h-[44px] flex-1 rounded-2xl border border-white/12 bg-[#07090D] px-4 text-sm text-white placeholder-[#6E7681] focus:border-[#FF5733] focus:outline-none"
            />

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <select
                value={sfxAcousticStyle}
                onChange={(e) =>
                  setSfxAcousticStyle(e.target.value as 'cinematic' | 'natural' | 'punch')
                }
                aria-label={lang === 'bn' ? 'অ্যাকোস্টিক ধরন' : 'Acoustic Mode'}
                className="min-h-[44px] rounded-2xl border border-white/12 bg-[#07090D] px-3 text-xs font-semibold text-white focus:border-[#FF5733] focus:outline-none"
              >
                <option value="cinematic">{lang === 'bn' ? 'সিনেম্যাটিক ৩ডি' : 'Cinematic 3D'}</option>
                <option value="natural">{lang === 'bn' ? 'অরিজিনাল ফোলি' : 'Real Foley'}</option>
                <option value="punch">{lang === 'bn' ? 'হেভি পাঞ্চ' : 'Heavy Punch'}</option>
              </select>

              <select
                value={sfxDuration}
                onChange={(e) => setSfxDuration(Number(e.target.value))}
                aria-label={lang === 'bn' ? 'দৈর্ঘ্য' : 'Duration'}
                className="min-h-[44px] rounded-2xl border border-white/12 bg-[#07090D] px-3 text-xs font-semibold text-white focus:border-[#FF5733] focus:outline-none"
              >
                <option value={0.8}>0.8s</option>
                <option value={1.8}>1.8s</option>
                <option value={2.8}>2.8s</option>
                <option value={4.0}>4.0s</option>
              </select>

              <button
                type="submit"
                disabled={generatingSfx}
                className="col-span-2 sm:col-auto inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#FF5733] px-5 text-xs sm:text-sm font-bold text-white hover:bg-[#E84926] disabled:opacity-60 transition-colors"
              >
                {generatingSfx ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>
                  {generatingSfx
                    ? lang === 'bn'
                      ? 'সাউন্ড তৈরি হচ্ছে...'
                      : 'Generating...'
                    : lang === 'bn'
                      ? 'সাউন্ড তৈরি করুন'
                      : 'Generate SFX'}
                </span>
              </button>
            </div>
          </div>

          {/* Manual Pro Foley Mixer Sliders + Local Audio File Import (0 API Cost) */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#07090D]/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C8F904]" />
                <span>
                  {lang === 'bn' ? 'ম্যানুয়াল সাউন্ড মিক্সার ও অডিও এডিটর' : 'Pro Mixer & Audio File DSP'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={voiceDspPreset}
                  onChange={(e) => setVoiceDspPreset(e.target.value as VoiceDspPreset)}
                  aria-label={lang === 'bn' ? 'ডিএসপি স্টাইল' : 'DSP Effect Mode'}
                  className="min-h-[32px] rounded-xl border border-white/12 bg-[#0B0E14] px-2.5 text-[11px] font-medium text-white focus:border-[#C8F904] focus:outline-none"
                >
                  <option value="studio">{lang === 'bn' ? 'স্টুডিও ক্লিন' : 'Studio Clean'}</option>
                  <option value="deep">{lang === 'bn' ? 'গম্ভীর / ভারী' : 'Deep Heavy'}</option>
                  <option value="robot">{lang === 'bn' ? 'রোবোটিক ভয়েস' : 'Robotic'}</option>
                  <option value="radio">{lang === 'bn' ? 'রেডিও / এফএম' : 'Radio FM'}</option>
                  <option value="hall">{lang === 'bn' ? 'হল ইকো / স্টেজ' : 'Hall Echo'}</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setSfxPitchScale(1.0);
                    setSfxBassPunch(55);
                    setSfxReverbPct(45);
                    setSfxEchoPct(20);
                    setVoiceDspPreset('studio');
                  }}
                  className="text-[11px] text-[#8B949E] hover:text-white"
                >
                  {lang === 'bn' ? 'রিসেট' : 'Reset'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="space-y-1 text-[11px] text-[#9DA7B3]">
                <div className="flex justify-between">
                  <span>{lang === 'bn' ? 'পিচ / গতি' : 'Pitch / Speed'}</span>
                  <span className="font-mono-tabular text-white">{sfxPitchScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.7}
                  step={0.05}
                  value={sfxPitchScale}
                  onChange={(e) => setSfxPitchScale(Number(e.target.value))}
                  className="w-full accent-[#FF5733]"
                />
              </label>

              <label className="space-y-1 text-[11px] text-[#9DA7B3]">
                <div className="flex justify-between">
                  <span>{lang === 'bn' ? 'বেস পাঞ্চ' : 'Bass Punch'}</span>
                  <span className="font-mono-tabular text-white">{sfxBassPunch}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sfxBassPunch}
                  onChange={(e) => setSfxBassPunch(Number(e.target.value))}
                  className="w-full accent-[#C8F904]"
                />
              </label>

              <label className="space-y-1 text-[11px] text-[#9DA7B3]">
                <div className="flex justify-between">
                  <span>{lang === 'bn' ? 'রুম রিভার্ব' : 'Reverb'}</span>
                  <span className="font-mono-tabular text-white">{sfxReverbPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sfxReverbPct}
                  onChange={(e) => setSfxReverbPct(Number(e.target.value))}
                  className="w-full accent-[#FF5733]"
                />
              </label>

              <label className="space-y-1 text-[11px] text-[#9DA7B3]">
                <div className="flex justify-between">
                  <span>{lang === 'bn' ? 'ইকো / ডিলে' : 'Echo'}</span>
                  <span className="font-mono-tabular text-white">{sfxEchoPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sfxEchoPct}
                  onChange={(e) => setSfxEchoPct(Number(e.target.value))}
                  className="w-full accent-[#C8F904]"
                />
              </label>
            </div>

            {/* Import Local Audio File (.wav, .mp3, .m4a, .ogg) for DSP Export */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-2.5">
              <input
                ref={audioImportInputRef}
                type="file"
                accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac"
                onChange={(e) => void handleLocalAudioUpload(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingImport}
                onClick={() => audioImportInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-xs font-semibold text-white hover:border-[#C8F904]/60 disabled:opacity-60"
              >
                {processingImport ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C8F904]" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[#C8F904]" />
                )}
                <span>
                  {lang === 'bn'
                    ? 'অডিও ফাইল ইম্পোর্ট ও এডিট (.mp3 / .wav)'
                    : 'Import Local Audio (.mp3 / .wav)'}
                </span>
              </button>

              {importedAudioFile && (
                <button
                  type="button"
                  disabled={processingImport}
                  onClick={() =>
                    void handleProcessAudioBlob(
                      importedAudioFile,
                      `${importedAudioFile.name.replace(/\.[^.]+$/, '')} (Remix)`,
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C8F904] px-3.5 text-xs font-bold text-[#070908] hover:bg-[#d6ff2e] disabled:opacity-60"
                >
                  <FileAudio className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'bn'
                      ? `"${importedAudioFile.name.slice(0, 18)}" রি-মিক্স (.wav)`
                      : `Re-Mix "${importedAudioFile.name.slice(0, 16)}" (.wav)`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {sfxError && (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
              {sfxError}
            </p>
          )}
        </form>

        {/* Zero-Cost Offline Voice Studio (Device TTS + Mic Voice DSP) */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#07090D]/85 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C8F904]/30 bg-[#C8F904]/10 text-[#C8F904]">
                <Volume2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-white">
                  {lang === 'bn'
                    ? 'অফলাইন ভয়েস ডিজাইন ও TTS স্টুডিও (০ খরচ)'
                    : 'Offline Voice & TTS Studio (Zero API Cost)'}
                </h3>
                <p className="text-[11px] text-[#9DA7B3]">
                  {lang === 'bn'
                    ? 'বাংলা ও ইংরেজিতে ফোনের নিজস্ব ভয়েস ইঞ্জিন চালান অথবা মাইকে রেকর্ড করে ইকো/রোবোটিক .wav সেভ করুন।'
                    : 'Speak Bengali & English offline via device TTS, or record mic voice and export 48kHz DSP .wav.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'normal', labelBn: 'স্বাভাবিক', labelEn: 'Normal', pitch: 1.0, rate: 1.0, dsp: 'studio' as VoiceDspPreset, sfxPitch: 1.0, reverb: 20, echo: 10, bass: 45 },
                { id: 'deep', labelBn: 'গম্ভীর', labelEn: 'Deep', pitch: 0.65, rate: 0.88, dsp: 'deep' as VoiceDspPreset, sfxPitch: 0.78, reverb: 40, echo: 15, bass: 85 },
                { id: 'robot', labelBn: 'রোবোটিক', labelEn: 'Robotic', pitch: 0.78, rate: 0.95, dsp: 'robot' as VoiceDspPreset, sfxPitch: 0.95, reverb: 30, echo: 25, bass: 50 },
                { id: 'radio', labelBn: 'রেডিও', labelEn: 'Radio', pitch: 1.08, rate: 1.08, dsp: 'radio' as VoiceDspPreset, sfxPitch: 1.05, reverb: 10, echo: 5, bass: 25 },
                { id: 'hall', labelBn: 'হল ইকো', labelEn: 'Hall Echo', pitch: 0.94, rate: 0.92, dsp: 'hall' as VoiceDspPreset, sfxPitch: 0.96, reverb: 80, echo: 55, bass: 55 },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyVoiceStylePreset(preset)}
                  className={`min-h-[32px] rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                    voiceDspPreset === preset.dsp
                      ? 'border-[#C8F904]/70 bg-[#C8F904]/15 text-[#C8F904]'
                      : 'border-white/10 bg-white/[0.04] text-[#D1D5DB] hover:border-white/25'
                  }`}
                >
                  {lang === 'bn' ? preset.labelBn : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={voiceText}
            onChange={(e) => setVoiceText(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'বাংলা, ইংরেজি বা হিন্দিতে আপনার ভয়েস স্ক্রিপ্ট লিখুন...'
                : 'Write your Bengali, English, or Hindi voice script...'
            }
            className="w-full rounded-2xl border border-white/12 bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-[#6E7681] focus:border-[#C8F904] focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="space-y-1 text-[11px] text-[#9DA7B3]">
              <span>{lang === 'bn' ? 'ভাষা ও ডিভাইস ভয়েস' : 'Language / Voice'}</span>
              <div className="flex gap-1.5">
                <select
                  value={voiceLangTag}
                  onChange={(e) =>
                    handleVoiceLanguageChange(
                      e.target.value as 'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB' | 'hi-IN',
                    )
                  }
                  aria-label="Voice Language"
                  className="min-h-[38px] rounded-xl border border-white/12 bg-[#0B0E14] px-2 text-xs text-white focus:border-[#C8F904] focus:outline-none"
                >
                  <option value="bn-BD">বাংলা (BD)</option>
                  <option value="bn-IN">বাংলা (IN)</option>
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="hi-IN">हिन्दी (IN)</option>
                </select>
                {androidVoices.length > 0 ? (
                  <select
                    value={androidSelectedVoiceName}
                    onChange={(e) => setAndroidSelectedVoiceName(e.target.value)}
                    aria-label="Android Offline Voice"
                    className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-white/12 bg-[#0B0E14] px-2 text-xs text-white focus:border-[#C8F904] focus:outline-none"
                  >
                    <option value="">
                      {lang === 'bn' ? 'অটো (সেরা অফলাইন মডেল)' : 'Auto (Best Offline Model)'}
                    </option>
                    {androidVoices.slice(0, 40).map((av, idx) => (
                      <option key={`${av.name}-${av.lang}-${idx}`} value={av.name}>
                        {av.lang} · {av.name.slice(0, 22)} {av.offline ? '(Offline)' : '(Net)'}
                      </option>
                    ))}
                  </select>
                ) : (
                  availableVoices.length > 0 && (
                    <select
                      value={selectedVoiceUri}
                      onChange={(e) => setSelectedVoiceUri(e.target.value)}
                      aria-label="Device Voice"
                      className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-white/12 bg-[#0B0E14] px-2 text-xs text-white focus:border-[#C8F904] focus:outline-none"
                    >
                      {availableVoices.slice(0, 30).map((v, idx) => {
                        const val = `${v.voiceURI}::${v.lang}`;
                        return (
                          <option key={`${val}::${idx}`} value={val}>
                            {v.name} ({v.lang})
                          </option>
                        );
                      })}
                    </select>
                  )
                )}
              </div>
            </label>

            <label className="space-y-1 text-[11px] text-[#9DA7B3]">
              <div className="flex justify-between">
                <span>{lang === 'bn' ? 'ভয়েস পিচ (স্বর)' : 'Voice Pitch'}</span>
                <span className="font-mono-tabular text-white">{voicePitch.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.05}
                value={voicePitch}
                onChange={(e) => setVoicePitch(Number(e.target.value))}
                className="w-full accent-[#C8F904]"
              />
            </label>

            <label className="space-y-1 text-[11px] text-[#9DA7B3]">
              <div className="flex justify-between">
                <span>{lang === 'bn' ? 'কথার গতি (Rate)' : 'Speech Rate'}</span>
                <span className="font-mono-tabular text-white">{voiceRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.05}
                value={voiceRate}
                onChange={(e) => setVoiceRate(Number(e.target.value))}
                className="w-full accent-[#FF5733]"
              />
            </label>

            <label className="space-y-1 text-[11px] text-[#9DA7B3]">
              <div className="flex justify-between">
                <span>{lang === 'bn' ? 'ভলিউম' : 'Volume'}</span>
                <span className="font-mono-tabular text-white">{Math.round(voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={voiceVolume}
                onChange={(e) => setVoiceVolume(Number(e.target.value))}
                className="w-full accent-[#C8F904]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleSpeakOfflineTts}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#C8F904] px-4 text-xs sm:text-sm font-bold text-[#070908] hover:bg-[#d6ff2e]"
            >
              <Play className="h-4 w-4" />
              <span>
                {isSpeakingTts
                  ? lang === 'bn'
                    ? 'আবার বলুন'
                    : 'Replay Voice'
                  : lang === 'bn'
                    ? 'অফলাইন ভয়েস শুনুন'
                    : 'Speak Offline'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleStopOfflineTts}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-white hover:border-white/30"
            >
              <Square className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'থামান' : 'Stop'}</span>
            </button>

            <button
              type="button"
              disabled={renderingTtsWav}
              onClick={() => void handleRenderTtsToWav()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#C8F904]/45 bg-[#C8F904]/10 px-4 text-xs font-bold text-[#C8F904] hover:bg-[#C8F904]/20 disabled:opacity-60"
            >
              {renderingTtsWav ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>
                {renderingTtsWav
                  ? lang === 'bn'
                    ? 'ভয়েস .wav তৈরি হচ্ছে...'
                    : 'Rendering .wav...'
                  : lang === 'bn'
                    ? 'ভয়েস সেভ (.wav)'
                    : 'Export TTS (.wav)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleMicRecord()}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 text-xs sm:text-sm font-bold transition-colors ${
                isRecordingMic
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'border border-[#FF5733]/50 bg-[#FF5733]/15 text-[#FF5733] hover:bg-[#FF5733]/25'
              }`}
            >
              {isRecordingMic ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>
                {isRecordingMic
                  ? lang === 'bn'
                    ? 'রেকর্ডিং থামিয়ে .wav তৈরি করুন'
                    : 'Stop & Render .wav'
                  : lang === 'bn'
                    ? 'মাইক রেকর্ড -> ইফেক্ট .wav'
                    : 'Record Mic -> DSP .wav'}
              </span>
            </button>
          </div>

          {/* Automatic Per-Language Offline Model Readiness Banner */}
          {recommendedLangPack && (
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs ${
                downloadedLangPack && downloadedLangRecord
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                  : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
              }`}
            >
              <div className="flex items-start sm:items-center gap-2 min-w-0">
                <HardDrive className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0 text-current" />
                <div className="min-w-0">
                  {downloadedLangPack && downloadedLangRecord ? (
                    <>
                      <p className="font-semibold">
                        {lang === 'bn'
                          ? `${voiceLangTag} অফলাইন মডেল রেডি ✓`
                          : `${voiceLangTag} Offline Model Ready ✓`}
                      </p>
                      <p className="text-[11px] opacity-85 truncate">
                        {downloadedLangPack.piperModelFilename} ·{' '}
                        {Number(downloadedLangRecord.sizeBytes) > 0
                          ? `${(Number(downloadedLangRecord.sizeBytes) / (1024 * 1024)).toFixed(1)} MB`
                          : `~${downloadedLangPack.approxSizeMb} MB`}{' '}
                        ({String(downloadedLangRecord.storageType || 'local').toUpperCase()})
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">
                        {lang === 'bn'
                          ? `${voiceLangTag}-এর অফলাইন Piper মডেল ডিভাইসে সেভ নেই`
                          : `Offline Piper model for ${voiceLangTag} not saved locally yet`}
                      </p>
                      <p className="text-[11px] opacity-85">
                        {lang === 'bn'
                          ? `ইন্টারনেট ছাড়াই চালাতে "${recommendedLangPack.piperModelFilename}" (~${recommendedLangPack.approxSizeMb} MB) ডাউনলোড করুন।`
                          : `Download "${recommendedLangPack.piperModelFilename}" (~${recommendedLangPack.approxSizeMb} MB) for local storage.`}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {!downloadedLangPack && (
                <div className="flex items-center gap-2 shrink-0">
                  {downloadingModelId === recommendedLangPack.id && downloadProgressInfo ? (
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold">
                        {downloadProgressInfo.pct}% (
                        {(downloadProgressInfo.downloadedBytes / (1024 * 1024)).toFixed(1)} MB)
                      </span>
                      <button
                        type="button"
                        onClick={handleCancelModelDownload}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-red-400/50 bg-red-500/20 px-3 text-[11px] font-semibold text-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>{lang === 'bn' ? 'বাতিল' : 'Cancel'}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(downloadingModelId)}
                      onClick={() => void handleDownloadModelPack(recommendedLangPack)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#C8F904] px-3.5 text-xs font-bold text-[#070908] hover:bg-[#d6ff2e] disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'bn'
                          ? `মডেল ডাউনলোড (~${recommendedLangPack.approxSizeMb} MB)`
                          : `Download Model (~${recommendedLangPack.approxSizeMb} MB)`}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {voiceStatusNote && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              {voiceStatusNote}
            </p>
          )}

          {/* On-Demand Multi-Model Piper ONNX Store (Zero APK/Bundle Bloat) */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0E14]/90 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowModelManager((s) => !s)}
                className="flex items-center gap-2 text-left"
              >
                <Package className="h-4 w-4 text-[#C8F904]" />
                <span className="text-xs sm:text-sm font-bold text-white">
                  {lang === 'bn'
                    ? `অফলাইন Piper ONNX মডেল ম্যানেজার (${downloadedModelsCount}টি সেভ করা)`
                    : `Offline Piper ONNX Model Store (${downloadedModelsCount} Saved)`}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#C9D1D9]">
                  {showModelManager ? (lang === 'bn' ? 'লুকান' : 'Hide') : lang === 'bn' ? 'খুলুন' : 'Open'}
                </span>
              </button>

              {getAndroidNativeBridge()?.isNativeAndroid?.() && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => getAndroidNativeBridge()?.openVoiceModelDownloader?.()}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#C8F904]/40 bg-[#C8F904]/10 px-2.5 text-[11px] font-semibold text-[#C8F904]"
                  >
                    <Download className="h-3 w-3" />
                    <span>
                      {lang === 'bn' ? 'ফোনে Google ভয়েস প্যাক নামান' : 'Install Google Voice Data'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={refreshAndroidVoices}
                    title={lang === 'bn' ? 'মডেল রিফ্রেশ' : 'Refresh Models'}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#C9D1D9] hover:text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {showModelManager && (
              <>
                {deviceCaps && (
                  <div className="rounded-xl border border-white/[0.07] bg-[#07090D]/90 px-3 py-2 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#D1D5DB] min-w-0">
                      <Cpu className="h-4 w-4 shrink-0 text-[#C8F904]" />
                      <div className="min-w-0">
                        <span className="font-semibold text-white">
                          {lang === 'bn' ? 'ফোন প্রসেসর ও মেমোরি: ' : 'Device Compute: '}
                        </span>
                        <span className="font-mono-tabular text-[#C8F904]">
                          {deviceCaps.acceleratorLabel}
                        </span>
                        {deviceCaps.totalRamGb ? ` · ${deviceCaps.totalRamGb} GB RAM` : ''}
                        {deviceCaps.freeStorageMb !== null
                          ? ` · ${
                              deviceCaps.freeStorageMb >= 1024
                                ? `${(deviceCaps.freeStorageMb / 1024).toFixed(1)} GB`
                                : `${deviceCaps.freeStorageMb} MB`
                            } ${lang === 'bn' ? 'ফ্রি' : 'Free'}`
                          : ''}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        deviceCaps.canRunHeavy1Gb
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                      }`}
                    >
                      {deviceCaps.canRunHeavy1Gb
                        ? lang === 'bn'
                          ? 'হেভি ১GB+ মডেল সাপোর্টেড ✓'
                          : 'Heavy 1GB+ Models Supported ✓'
                        : lang === 'bn'
                          ? 'মিডিয়াম/হাই মডেল উপযোগী (114–326 MB)'
                          : 'Best with 114–326 MB Pro Models'}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all' as const, labelBn: 'সব প্রো মডেল', labelEn: 'All Pro Models' },
                      { id: 'ultra' as const, labelBn: 'Ultra (~1.87 GB)', labelEn: 'Ultra (~1.87 GB)' },
                      { id: 'en' as const, labelBn: 'English Pro', labelEn: 'English Pro' },
                      { id: 'hi' as const, labelBn: 'Hindi / Multi Pro', labelEn: 'Hindi / Multi Pro' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setModelCategoryFilter(tab.id)}
                        className={`min-h-[30px] rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                          modelCategoryFilter === tab.id
                            ? 'border-[#C8F904]/70 bg-[#C8F904]/15 text-[#C8F904]'
                            : 'border-white/10 bg-white/[0.04] text-[#9DA7B3] hover:text-white'
                        }`}
                      >
                        {lang === 'bn' ? tab.labelBn : tab.labelEn}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-[#8B949E]">
                    {lang === 'bn'
                      ? 'হেভি মডেল সরাসরি ডিস্ক স্টোরেজে স্ট্রিম হয় ও ফোনের CPU/NNAPI-তে চলে — APK ভারী হবে না।'
                      : 'Heavy models stream directly to disk & run on phone CPU/NNAPI — zero APK bloat.'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {AVAILABLE_VOICE_MODEL_PACKS.filter(
                    (m) => modelCategoryFilter === 'all' || m.category === modelCategoryFilter,
                  ).map((model) => {
                    const savedRec = downloadedModelsMap[model.id];
                    const isDownloaded = Boolean(savedRec);
                    const isActive = activeModelId === model.id;
                    const isBusy = downloadingModelId === model.id;
                    const pct = isBusy && downloadProgressInfo ? downloadProgressInfo.pct : 0;
                    const loadedMb =
                      isBusy && downloadProgressInfo
                        ? (downloadProgressInfo.downloadedBytes / (1024 * 1024)).toFixed(1)
                        : '0.0';
                    const totalMb =
                      isBusy && downloadProgressInfo && downloadProgressInfo.totalBytes > 0
                        ? (downloadProgressInfo.totalBytes / (1024 * 1024)).toFixed(1)
                        : String(model.approxSizeMb);
                    const sizeBadge =
                      savedRec && Number(savedRec.sizeBytes) > 0
                        ? Number(savedRec.sizeBytes) >= 1024 * 1024 * 1000
                          ? `${(Number(savedRec.sizeBytes) / (1024 * 1024 * 1024)).toFixed(2)} GB`
                          : `${(Number(savedRec.sizeBytes) / (1024 * 1024)).toFixed(1)} MB`
                        : model.approxSizeMb >= 1000
                          ? `~${(model.approxSizeMb / 1024).toFixed(2)} GB`
                          : `~${model.approxSizeMb} MB`;

                    return (
                      <div
                        key={model.id}
                        className={`rounded-2xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                          isActive
                            ? 'border-[#C8F904]/70 bg-[#C8F904]/[0.06]'
                            : model.isHeavyPro
                              ? 'border-[#FF5733]/35 bg-[#FF5733]/[0.04]'
                              : 'border-white/[0.08] bg-[#07090D]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                model.isHeavyPro
                                  ? 'border-[#FF5733]/40 bg-[#FF5733]/15 text-[#FF8A6B]'
                                  : 'border-white/10 bg-white/[0.05] text-[#C8F904]'
                              }`}
                            >
                              {model.qualityLabel}
                            </span>
                            <span className="font-mono-tabular text-[10px] text-[#8B949E]">
                              {model.langTag} · {sizeBadge}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-white">
                            {lang === 'bn' ? model.nameBn : model.nameEn}
                          </h4>
                          <p className="text-[11px] text-[#9DA7B3] line-clamp-2">
                            {lang === 'bn' ? model.subtitleBn : model.subtitleEn}
                          </p>
                          <p className="truncate font-mono-tabular text-[10px] text-[#6E7681]">
                            {model.minRamGb
                              ? `Min ${model.minRamGb}GB RAM · ${model.piperModelFilename}`
                              : model.piperModelFilename}
                          </p>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          {isBusy && (
                            <div className="space-y-1">
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                <div
                                  className="h-full rounded-full bg-[#C8F904] transition-all"
                                  style={{ width: `${Math.max(4, pct)}%` }}
                                />
                              </div>
                              <div className="flex justify-between font-mono-tabular text-[10px] text-[#9DA7B3]">
                                <span>
                                  {loadedMb} / {totalMb} MB
                                </span>
                                <span>{pct}%</span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-1.5">
                            {isDownloaded ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUseVoiceModel(model)}
                                  className={`flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                                    isActive
                                      ? 'bg-[#C8F904] text-[#070908]'
                                      : 'border border-[#C8F904]/50 bg-[#C8F904]/15 text-[#C8F904] hover:bg-[#C8F904]/25'
                                  }`}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>
                                    {isActive
                                      ? lang === 'bn'
                                        ? 'চালু আছে'
                                        : 'Active'
                                      : lang === 'bn'
                                        ? 'ব্যবহার করুন'
                                        : 'Use Model'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteModelPack(model)}
                                  aria-label={lang === 'bn' ? 'মডেল মুছুন' : 'Delete Model'}
                                  className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#8B949E] hover:border-red-500/40 hover:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : isBusy ? (
                              <button
                                type="button"
                                onClick={handleCancelModelDownload}
                                className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-3 text-xs font-semibold text-red-200 hover:bg-red-500/25"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>
                                  {lang === 'bn' ? `বাতিল করুন (${pct}%)` : `Cancel (${pct}%)`}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={Boolean(downloadingModelId)}
                                onClick={() => void handleDownloadModelPack(model)}
                                className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-white/[0.08] px-3 text-xs font-semibold text-white hover:bg-[#FF5733] disabled:opacity-60 transition-colors"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>
                                  {lang === 'bn'
                                    ? `ডাউনলোড (${sizeBadge})`
                                    : `Download (${sizeBadge})`}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Generated Sound Effects List */}
        {generatedSfxList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {generatedSfxList.map((sfx) => {
              const isPlaying = playingSfxId === sfx.id;
              return (
                <div
                  key={sfx.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#080B10] p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-sm font-bold text-white">
                          {sfx.title}
                        </h3>
                        <span className="font-mono-tabular shrink-0 text-[11px] text-[#C8F904]">
                          {sfx.durationSec}s · WAV
                        </span>
                      </div>
                      {sfx.summary && (
                        <p className="text-[11px] text-[#9DA7B3] line-clamp-1 mt-0.5">
                          {sfx.summary}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteSfx(sfx.id)}
                      aria-label={lang === 'bn' ? 'মুছুন' : 'Delete'}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#8B949E] hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Interactive Waveform Bars + Play Button */}
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePlayToggleSfx(sfx)}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#07090D] hover:bg-white/90"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4 ml-0.5" />
                      )}
                    </button>

                    <div
                      onClick={() => handlePlayToggleSfx(sfx)}
                      className="flex h-10 flex-1 cursor-pointer items-center gap-[2px] rounded-xl bg-white/[0.03] px-2.5"
                    >
                      {sfx.peaks.map((amp, idx) => (
                        <span
                          key={idx}
                          className={`flex-1 rounded-full transition-colors ${
                            isPlaying ? 'bg-[#C8F904]' : 'bg-[#FF5733]/75'
                          }`}
                          style={{ height: `${Math.round(amp * 28)}px` }}
                        />
                      ))}
                    </div>
                  </div>

                  <audio src={sfx.url} controls preload="metadata" className="h-8 w-full" />

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleDownloadSfx(sfx)}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF5733] px-3 text-xs font-semibold text-white hover:bg-[#E84926]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{lang === 'bn' ? 'ডাউনলোড (.wav)' : 'Download (.wav)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleShareSfx(sfx)}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-white hover:border-white/25"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{lang === 'bn' ? 'শেয়ার' : 'Share'}</span>
                    </button>
                  </div>

                  {sfxStatusById[sfx.id] && (
                    <p className="text-[11px] text-emerald-400">{sfxStatusById[sfx.id]}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {items.map((item) => (
            <VideoGalleryCard key={item.id} item={item} lang={lang} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
