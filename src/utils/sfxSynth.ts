export interface SfxLayerSpec {
  kind?: 'tone' | 'noise' | 'sub' | string;
  waveform?: 'sine' | 'triangle' | 'sawtooth' | 'square' | string;
  noiseColor?: 'white' | 'pink' | 'brown' | string;
  startTime?: number;
  duration?: number;
  freqStart?: number;
  freqEnd?: number;
  freqCurve?: 'linear' | 'exponential' | string;
  filterType?: 'none' | 'lowpass' | 'highpass' | 'bandpass' | string;
  filterFreqStart?: number;
  filterFreqEnd?: number;
  filterQ?: number;
  attackSec?: number;
  decaySec?: number;
  gain?: number;
  lfoRateHz?: number;
  lfoDepth?: number;
  fmRatio?: number;
  fmIndex?: number;
  panStart?: number;
  panEnd?: number;
  unisonCents?: number;
}

export interface SfxRecipe {
  title?: string;
  summary?: string;
  durationSec?: number;
  masterGain?: number;
  reverbMix?: number;
  reverbDecaySec?: number;
  drive?: number;
  echoMix?: number;
  echoDelayMs?: number;
  echoFeedback?: number;
  layers?: SfxLayerSpec[];
}

export interface RenderedSfxResult {
  blob: Blob;
  durationSec: number;
  peaks: number[];
  cleanTitle: string;
  summary: string;
}

export interface SfxPromptPreset {
  id: string;
  labelBn: string;
  labelEn: string;
  promptBn: string;
  durationSec: number;
}

export const SFX_PROMPT_PRESETS: SfxPromptPreset[] = [
  {
    id: 'whoosh-impact',
    labelBn: 'সিনেম্যাটিক হুশ + হিট',
    labelEn: 'Cinematic Whoosh Hit',
    promptBn:
      'একটা অরিজিনাল মুভি ট্রেলার সিনেম্যাটিক হুশ এবং শেষে গভীর সাব বেস থাম্প হিট ও রুম রিভার্ব',
    durationSec: 1.8,
  },
  {
    id: 'camera-shutter',
    labelBn: 'ক্যামেরা শাটার ক্লিক',
    labelEn: 'DSLR Camera Shutter',
    promptBn:
      'একদম বাস্তব DSLR ক্যামেরা শাটার ও মেকানিক্যাল মিরর ক্লিক ফোলি সাউন্ড',
    durationSec: 0.7,
  },
  {
    id: 'typewriter-click',
    labelBn: 'টাইপরাইটার ও কিবোর্ড',
    labelEn: 'Mechanical Typewriter',
    promptBn:
      'দ্রুত টাইপরাইটার ও মেকানিক্যাল কিবোর্ড ক্লিক ফোলি সাউন্ড',
    durationSec: 1.5,
  },
  {
    id: 'glass-crystal',
    labelBn: 'ক্রিস্টাল ও কাচ ঝনঝন',
    labelEn: 'Crystal Glass Shimmer',
    promptBn:
      'বাস্তব ক্রিস্টাল কাচ ভেঙে ছড়িয়ে পড়ার ঝনঝন মেটালিক স্পার্কল ফোলি সাউন্ড',
    durationSec: 1.6,
  },
  {
    id: 'pop-click',
    labelBn: 'রিলস বাবল পপ',
    labelEn: 'Organic Bubble Pop',
    promptBn:
      'রিলস টেক্সটের জন্য ন্যাচারাল জলের ফোঁটা ও বাবল পপ ট্রানজিশন সাউন্ড',
    durationSec: 0.7,
  },
  {
    id: 'rain-thunder',
    labelBn: 'বৃষ্টি ও গভীর মেঘ',
    labelEn: 'Rain & Deep Thunder',
    promptBn:
      'বাস্তব ঝিরিঝিরি বৃষ্টি ও দূরে মেঘের গর্জন সহ ভারী বজ্রপাতের ন্যাচারাল সাউন্ড',
    durationSec: 3.0,
  },
  {
    id: 'metal-sword',
    labelBn: 'মেটালিক সুইশ ও রিং',
    labelEn: 'Metallic Blade Swish',
    promptBn:
      'দ্রুত বাতাসে ধারালো তলোয়ার বা মেটাল সুইশ ও তীক্ষ্ণ রিংগিং ফোলি ইফেক্ট',
    durationSec: 1.2,
  },
  {
    id: 'riser-glitch',
    labelBn: 'রাইজার ও লেজার জ্যাপ',
    labelEn: 'Sci-Fi Riser & Zap',
    promptBn:
      'নিয়ন সিন্থ রাইজার ও শেষে সাইবারপাঙ্ক ডিজিটাল লেজার গ্লিচ সাউন্ড',
    durationSec: 2.0,
  },
  {
    id: 'notification-ding',
    labelBn: 'নোটিফিকেশন ও কয়েন ডিং',
    labelEn: 'Notification & Coin Ding',
    promptBn:
      'মিষ্টি টু-নোট নোটিফিকেশন ডিং ও কয়েন সাকসেস বেল সাউন্ড',
    durationSec: 1.1,
  },
  {
    id: 'heartbeat-pulse',
    labelBn: 'হার্টবিট থাম্প (সাসপেন্স)',
    labelEn: 'Heartbeat Pulse',
    promptBn:
      'সাসপেন্স ভিডিওর জন্য গভীর অরিজিনাল হার্টবিট লাব-ডাব পালস সাউন্ড',
    durationSec: 2.2,
  },
  {
    id: 'finger-snap',
    labelBn: 'স্ন্যাপ ও হুইপ ট্রানজিশন',
    labelEn: 'Crisp Snap & Whip',
    promptBn:
      'রিলস কাট ট্রানজিশনের জন্য তীক্ষ্ণ ফিঙ্গার স্ন্যাপ ও এয়ার হুইপ সাউন্ড',
    durationSec: 0.75,
  },
  {
    id: 'vinyl-lofi',
    labelBn: 'ভিনাইল ক্র্যাকল (লো-ফাই)',
    labelEn: 'Warm Vinyl Crackle',
    promptBn:
      'গল্প বা কোট রিলসের জন্য অ্যানালগ ভিনাইল ক্র্যাকল ও সফট লো-ফাই অ্যাম্বিয়েন্স',
    durationSec: 3.2,
  },
];

export interface FoleyMixerOptions {
  pitchScale?: number; // 0.55 .. 1.8
  bassPunch?: number;  // 0 .. 100
  reverbPct?: number;  // 0 .. 100
  echoPct?: number;    // 0 .. 100
}

function hashPromptSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function applyMixerToRecipe(recipe: SfxRecipe, mixer?: FoleyMixerOptions): SfxRecipe {
  if (!mixer) return recipe;
  const pitch = clamp(mixer.pitchScale, 0.55, 1.8, 1);
  const bassNorm = clamp(mixer.bassPunch, 0, 100, 50) / 100;
  const revNorm = clamp(mixer.reverbPct, 0, 100, 45) / 100;
  const echoNorm = clamp(mixer.echoPct, 0, 100, 25) / 100;

  const adjustedLayers = (recipe.layers || []).map((layer) => {
    const isSub = layer.kind === 'sub';
    const subBoost = isSub ? 0.65 + bassNorm * 0.7 : 1;
    return {
      ...layer,
      freqStart:
        typeof layer.freqStart === 'number'
          ? Math.max(26, Math.min(11500, layer.freqStart * (isSub ? 0.85 + pitch * 0.15 : pitch)))
          : layer.freqStart,
      freqEnd:
        typeof layer.freqEnd === 'number'
          ? Math.max(26, Math.min(11500, layer.freqEnd * (isSub ? 0.85 + pitch * 0.15 : pitch)))
          : layer.freqEnd,
      filterFreqStart:
        typeof layer.filterFreqStart === 'number'
          ? Math.max(50, Math.min(14000, layer.filterFreqStart * (0.7 + pitch * 0.3)))
          : layer.filterFreqStart,
      filterFreqEnd:
        typeof layer.filterFreqEnd === 'number'
          ? Math.max(50, Math.min(14000, layer.filterFreqEnd * (0.7 + pitch * 0.3)))
          : layer.filterFreqEnd,
      gain: Math.min(0.96, clamp(layer.gain, 0.04, 0.95, 0.5) * subBoost),
    };
  });

  return {
    ...recipe,
    reverbMix: Number((revNorm * 0.62).toFixed(3)),
    echoMix: Number((echoNorm * 0.42).toFixed(3)),
    drive: Number(Math.min(0.62, clamp(recipe.drive, 0, 0.5, 0.12) * 0.6 + bassNorm * 0.35).toFixed(3)),
    layers: adjustedLayers,
  };
}

export function composeOfflineFoleyRecipe(
  promptText: string,
  durationSec: number,
  acousticStyle: 'cinematic' | 'natural' | 'punch',
  lang: 'bn' | 'en',
  mixer?: FoleyMixerOptions,
): SfxRecipe {
  return applyMixerToRecipe(
    composeBaseOfflineFoleyRecipe(promptText, durationSec, acousticStyle, lang),
    mixer,
  );
}

function composeBaseOfflineFoleyRecipe(
  promptText: string,
  durationSec: number,
  acousticStyle: 'cinematic' | 'natural' | 'punch',
  lang: 'bn' | 'en',
): SfxRecipe {
  const q = promptText.toLowerCase();
  const dur = clamp(durationSec, 0.45, 4.5, 1.8);
  const seed = hashPromptSeed(q);
  const pitchOffset = 0.9 + ((seed % 21) / 100); // 0.90x .. 1.10x subtle organic variation

  const spaceCfg =
    acousticStyle === 'cinematic'
      ? { reverbMix: 0.36, reverbDecaySec: 1.25, drive: 0.14, echoMix: 0.14 }
      : acousticStyle === 'punch'
        ? { reverbMix: 0.12, reverbDecaySec: 0.42, drive: 0.34, echoMix: 0.05 }
        : { reverbMix: 0.2, reverbDecaySec: 0.65, drive: 0.08, echoMix: 0.08 };

  const hasAny = (words: string[]) => words.some((w) => q.includes(w));

  // 1. Camera Shutter / Mechanical Click
  if (hasAny(['shutter', 'camera', 'dslr', 'ক্যামেরা', 'শাটার', 'ফটো', 'ক্লিক'])) {
    return {
      title: lang === 'bn' ? 'ডিএসএলআর শাটার ক্লিক' : 'DSLR Shutter Foley',
      summary:
        lang === 'bn'
          ? 'ডুয়াল-স্টেজ মেকানিক্যাল মিরর ও শাটার কার্টেন ক্লিক'
          : 'Dual-stage mechanical mirror & shutter curtain transient',
      durationSec: Math.min(1.2, dur),
      masterGain: 0.9,
      ...spaceCfg,
      reverbMix: Math.min(0.18, spaceCfg.reverbMix),
      layers: [
        {
          kind: 'noise',
          noiseColor: 'white',
          startTime: 0,
          duration: 0.028,
          filterType: 'bandpass',
          filterFreqStart: 3200,
          filterFreqEnd: 1600,
          filterQ: 2.2,
          attackSec: 0.002,
          decaySec: 0.022,
          gain: 0.85,
          panStart: -0.08,
          panEnd: -0.08,
        },
        {
          kind: 'tone',
          waveform: 'triangle',
          startTime: 0.002,
          duration: 0.045,
          freqStart: 420 * pitchOffset,
          freqEnd: 110,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 1800,
          filterFreqEnd: 500,
          filterQ: 1.4,
          attackSec: 0.002,
          decaySec: 0.036,
          gain: 0.55,
        },
        {
          kind: 'noise',
          noiseColor: 'pink',
          startTime: 0.062,
          duration: 0.036,
          filterType: 'bandpass',
          filterFreqStart: 4200,
          filterFreqEnd: 2100,
          filterQ: 2.5,
          attackSec: 0.002,
          decaySec: 0.028,
          gain: 0.78,
          panStart: 0.08,
          panEnd: 0.08,
        },
      ],
    };
  }

  // 2. Typewriter / Keyboard Typing Bursts
  if (hasAny(['type', 'typewriter', 'keyboard', 'টাইপ', 'কিবোর্ড'])) {
    const keyCount = Math.max(4, Math.min(8, Math.round(dur * 4.5)));
    const step = (dur * 0.82) / keyCount;
    const layers: SfxLayerSpec[] = [];
    for (let i = 0; i < keyCount; i++) {
      const jitter = ((seed + i * 37) % 10) * 0.003;
      const t = i * step + jitter;
      layers.push({
        kind: 'noise',
        noiseColor: i % 2 === 0 ? 'white' : 'pink',
        startTime: t,
        duration: 0.032,
        filterType: 'bandpass',
        filterFreqStart: 2400 + ((i * 310) % 1400),
        filterFreqEnd: 1200,
        filterQ: 3.2,
        attackSec: 0.002,
        decaySec: 0.025,
        gain: 0.72,
        panStart: -0.25 + (i % 3) * 0.25,
        panEnd: -0.25 + (i % 3) * 0.25,
      });
      layers.push({
        kind: 'tone',
        waveform: 'triangle',
        startTime: t,
        duration: 0.035,
        freqStart: 260 + ((i * 45) % 90),
        freqEnd: 95,
        freqCurve: 'exponential',
        filterType: 'lowpass',
        filterFreqStart: 1200,
        filterFreqEnd: 400,
        filterQ: 1.2,
        attackSec: 0.002,
        decaySec: 0.028,
        gain: 0.42,
      });
    }
    return {
      title: lang === 'bn' ? 'মেকানিক্যাল টাইপরাইটার' : 'Mechanical Typewriter',
      summary:
        lang === 'bn'
          ? 'ছন্দময় মেকানিক্যাল কিবোর্ড ও টাইপরাইটার ক্লিক'
          : 'Crisp rhythmic mechanical keystrokes foley',
      durationSec: dur,
      masterGain: 0.88,
      ...spaceCfg,
      reverbMix: Math.min(0.2, spaceCfg.reverbMix),
      layers: layers.slice(0, 8),
    };
  }

  // 3. Rain / Storm / Thunder / বজ্রপাত / বৃষ্টি
  if (hasAny(['rain', 'thunder', 'storm', 'cloud', 'বৃষ্টি', 'বজ্র', 'মেঘ', 'ঝড়'])) {
    return {
      title: lang === 'bn' ? 'বৃষ্টি ও গভীর বজ্রপাত' : 'Rain & Deep Thunder',
      summary:
        lang === 'bn'
          ? 'ঝিরিঝিরি বৃষ্টি ও গভীর রোলিং বজ্রপাতের ন্যাচারাল ফোলি'
          : 'Natural textured rainfall bed with rolling cinema thunder crack',
      durationSec: Math.max(2.2, dur),
      masterGain: 0.88,
      ...spaceCfg,
      reverbMix: Math.max(0.42, spaceCfg.reverbMix),
      reverbDecaySec: 1.8,
      layers: [
        {
          kind: 'noise',
          noiseColor: 'pink',
          startTime: 0,
          duration: Math.max(2.1, dur),
          filterType: 'bandpass',
          filterFreqStart: 2200,
          filterFreqEnd: 1700,
          filterQ: 0.8,
          attackSec: 0.35,
          decaySec: Math.max(1.4, dur * 0.72),
          gain: 0.38,
          panStart: -0.4,
          panEnd: 0.4,
        },
        {
          kind: 'noise',
          noiseColor: 'white',
          startTime: 0.25,
          duration: 0.14,
          filterType: 'highpass',
          filterFreqStart: 2800,
          filterFreqEnd: 1200,
          filterQ: 1.4,
          attackSec: 0.004,
          decaySec: 0.12,
          gain: 0.75,
        },
        {
          kind: 'noise',
          noiseColor: 'brown',
          startTime: 0.26,
          duration: Math.max(1.7, dur * 0.82),
          filterType: 'lowpass',
          filterFreqStart: 540,
          filterFreqEnd: 110,
          filterQ: 1.6,
          attackSec: 0.04,
          decaySec: Math.max(1.3, dur * 0.72),
          gain: 0.85,
          panStart: 0.35,
          panEnd: -0.35,
        },
        {
          kind: 'sub',
          waveform: 'sine',
          startTime: 0.26,
          duration: Math.max(1.4, dur * 0.7),
          freqStart: 88,
          freqEnd: 31,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 160,
          filterFreqEnd: 65,
          filterQ: 1.2,
          attackSec: 0.03,
          decaySec: Math.max(1.1, dur * 0.65),
          gain: 0.88,
        },
      ],
    };
  }

  // 4. Glass / Crystal / Sparkle / Chime / কাচ / ক্রিস্টাল / স্পার্কল
  if (hasAny(['glass', 'crystal', 'sparkle', 'chime', 'bell', 'magic', 'কাচ', 'ক্রিস্টাল', 'স্পার্কল', 'ঘন্টা', 'বেল', 'ম্যাজিক'])) {
    const notes = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
    const layers: SfxLayerSpec[] = notes.map((freq, idx) => ({
      kind: 'tone',
      waveform: 'sine',
      startTime: idx * 0.065,
      duration: Math.max(0.55, dur - idx * 0.065),
      freqStart: freq * pitchOffset,
      freqEnd: freq * pitchOffset * 0.995,
      freqCurve: 'linear',
      filterType: 'highpass',
      filterFreqStart: 600,
      filterFreqEnd: 600,
      filterQ: 0.7,
      attackSec: 0.005,
      decaySec: Math.max(0.45, (dur - idx * 0.065) * 0.85),
      gain: 0.42 - idx * 0.04,
      fmRatio: 2.756,
      fmIndex: 110 + idx * 25,
      unisonCents: 9,
      panStart: -0.6 + idx * 0.3,
      panEnd: -0.6 + idx * 0.3,
    }));
    layers.push({
      kind: 'noise',
      noiseColor: 'white',
      startTime: 0.02,
      duration: 0.16,
      filterType: 'highpass',
      filterFreqStart: 4800,
      filterFreqEnd: 7500,
      filterQ: 2.0,
      attackSec: 0.004,
      decaySec: 0.14,
      gain: 0.42,
    });
    return {
      title: lang === 'bn' ? 'ক্রিস্টাল ও ম্যাজিক স্পার্কল' : 'Crystal Sparkle Foley',
      summary:
        lang === 'bn'
          ? 'এফএম হারমোনিক ক্রিস্টাল ও স্টিরিও স্পার্কল ইফেক্ট'
          : 'FM harmonic crystal chimes with stereo shimmer tail',
      durationSec: dur,
      masterGain: 0.86,
      ...spaceCfg,
      reverbMix: Math.max(0.4, spaceCfg.reverbMix),
      echoMix: Math.max(0.18, spaceCfg.echoMix),
      layers,
    };
  }

  // 5. Metal / Sword / Blade / Coin / মেটাল / তলোয়ার / কয়েন
  if (hasAny(['metal', 'sword', 'blade', 'knife', 'coin', 'মেটাল', 'তলোয়ার', 'কয়েন', 'লোহা'])) {
    return {
      title: lang === 'bn' ? 'মেটালিক সুইশ ও রিং' : 'Metallic Blade Swish',
      summary:
        lang === 'bn'
          ? 'তীক্ষ্ণ বাতাসের সুইশ ও এফএম মেটালিক রিংগিং'
          : 'High-speed air cut with FM metallic blade resonance',
      durationSec: Math.min(2.2, dur),
      masterGain: 0.88,
      ...spaceCfg,
      layers: [
        {
          kind: 'noise',
          noiseColor: 'white',
          startTime: 0,
          duration: Math.min(0.35, dur * 0.35),
          filterType: 'bandpass',
          filterFreqStart: 900,
          filterFreqEnd: 6500,
          filterQ: 3.4,
          attackSec: 0.03,
          decaySec: 0.25,
          gain: 0.72,
          panStart: -0.7,
          panEnd: 0.7,
        },
        {
          kind: 'tone',
          waveform: 'triangle',
          startTime: 0.08,
          duration: Math.max(0.55, dur - 0.08),
          freqStart: 880 * pitchOffset,
          freqEnd: 865 * pitchOffset,
          freqCurve: 'linear',
          filterType: 'bandpass',
          filterFreqStart: 2800,
          filterFreqEnd: 1800,
          filterQ: 2.2,
          attackSec: 0.004,
          decaySec: Math.max(0.45, dur * 0.75),
          gain: 0.56,
          fmRatio: 3.141,
          fmIndex: 260,
          unisonCents: 11,
        },
        {
          kind: 'sub',
          waveform: 'sine',
          startTime: 0.07,
          duration: 0.28,
          freqStart: 160,
          freqEnd: 52,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 260,
          filterFreqEnd: 90,
          filterQ: 1.0,
          attackSec: 0.004,
          decaySec: 0.22,
          gain: 0.55,
        },
      ],
    };
  }

  // 6. Pop / Bubble / Water Drop / বাবল / পপ / পানি
  if (hasAny(['pop', 'bubble', 'drop', 'water', 'পপ', 'বাবল', 'পানি', 'ফোঁটা', 'জল'])) {
    return {
      title: lang === 'bn' ? 'অরগানিক বাবল পপ' : 'Organic Bubble Pop',
      summary:
        lang === 'bn'
          ? 'ক্রিস্প বাবল ও জলের ফোঁটা পপ সাউন্ড'
          : 'Crisp organic upward pitch pop with water droplet body',
      durationSec: Math.min(1.0, dur),
      masterGain: 0.9,
      ...spaceCfg,
      layers: [
        {
          kind: 'tone',
          waveform: 'sine',
          startTime: 0,
          duration: 0.14,
          freqStart: 240 * pitchOffset,
          freqEnd: 960 * pitchOffset,
          freqCurve: 'exponential',
          filterType: 'none',
          filterFreqStart: 1000,
          filterFreqEnd: 1000,
          filterQ: 1,
          attackSec: 0.004,
          decaySec: 0.11,
          gain: 0.85,
        },
        {
          kind: 'tone',
          waveform: 'sine',
          startTime: 0.09,
          duration: 0.18,
          freqStart: 620 * pitchOffset,
          freqEnd: 1420 * pitchOffset,
          freqCurve: 'exponential',
          filterType: 'none',
          filterFreqStart: 1500,
          filterFreqEnd: 1500,
          filterQ: 1,
          attackSec: 0.004,
          decaySec: 0.15,
          gain: 0.52,
          panStart: 0.15,
          panEnd: -0.15,
        },
        {
          kind: 'noise',
          noiseColor: 'white',
          startTime: 0,
          duration: 0.02,
          filterType: 'bandpass',
          filterFreqStart: 2400,
          filterFreqEnd: 1400,
          filterQ: 2.0,
          attackSec: 0.002,
          decaySec: 0.015,
          gain: 0.4,
        },
      ],
    };
  }

  // 7. Riser / Laser / Glitch / Sci-Fi / রাইজার / লেজার / গ্লিচ
  if (hasAny(['riser', 'laser', 'glitch', 'sci', 'neon', 'zap', 'cyber', 'রাইজার', 'লেজার', 'গ্লিচ', 'নিয়ন'])) {
    return {
      title: lang === 'bn' ? 'নিয়ন রাইজার ও গ্লিচ জ্যাপ' : 'Neon Riser & Glitch Zap',
      summary:
        lang === 'bn'
          ? 'স্টিরিও ইউনিসন সিন্থ রাইজার ও সাইবার লেজার ট্রানজিশন'
          : 'Wide stereo unison synth sweep with modulated sci-fi zap',
      durationSec: dur,
      masterGain: 0.86,
      ...spaceCfg,
      drive: Math.max(0.22, spaceCfg.drive),
      layers: [
        {
          kind: 'tone',
          waveform: 'sawtooth',
          startTime: 0,
          duration: dur * 0.78,
          freqStart: 110 * pitchOffset,
          freqEnd: 1480 * pitchOffset,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 380,
          filterFreqEnd: 6800,
          filterQ: 3.6,
          attackSec: dur * 0.45,
          decaySec: dur * 0.3,
          gain: 0.48,
          unisonCents: 16,
          lfoRateHz: 14,
          lfoDepth: 28,
        },
        {
          kind: 'noise',
          noiseColor: 'pink',
          startTime: 0,
          duration: dur * 0.78,
          filterType: 'bandpass',
          filterFreqStart: 420,
          filterFreqEnd: 5200,
          filterQ: 2.5,
          attackSec: dur * 0.5,
          decaySec: dur * 0.25,
          gain: 0.45,
          panStart: -0.65,
          panEnd: 0.65,
        },
        {
          kind: 'tone',
          waveform: 'square',
          startTime: dur * 0.72,
          duration: Math.max(0.2, dur * 0.26),
          freqStart: 1650 * pitchOffset,
          freqEnd: 120,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 5000,
          filterFreqEnd: 600,
          filterQ: 2.4,
          attackSec: 0.003,
          decaySec: Math.max(0.16, dur * 0.22),
          gain: 0.62,
          fmRatio: 2.2,
          fmIndex: 180,
        },
      ],
    };
  }

  // 7B. Notification / Coin / Ding / Success
  if (hasAny(['notif', 'ding', 'success', 'alert', 'নোটিফিকেশন', 'ডিং', 'সাকসেস', 'অ্যালার্ট'])) {
    return {
        title: lang === 'bn' ? 'নোটিফিকেশন ও কয়েন ডিং' : 'Notification Coin Ding',
        summary:
          lang === 'bn'
            ? 'মিষ্টি টু-নোট ক্রিস্টাল নোটিফিকেশন ডিং'
            : 'Bright dual-note crystal notification bell chime',
        durationSec: Math.min(1.6, dur),
        masterGain: 0.88,
        ...spaceCfg,
        layers: [
          {
            kind: 'tone',
            waveform: 'sine',
            startTime: 0,
            duration: 0.48,
            freqStart: 987.77 * pitchOffset,
            freqEnd: 987.77 * pitchOffset,
            freqCurve: 'linear',
            filterType: 'none',
            filterFreqStart: 2000,
            filterFreqEnd: 2000,
            filterQ: 1,
            attackSec: 0.005,
            decaySec: 0.42,
            gain: 0.56,
            fmRatio: 2.0,
            fmIndex: 42,
            unisonCents: 6,
          },
          {
            kind: 'tone',
            waveform: 'sine',
            startTime: 0.11,
            duration: Math.max(0.55, dur - 0.11),
            freqStart: 1318.5 * pitchOffset,
            freqEnd: 1318.5 * pitchOffset,
            freqCurve: 'linear',
            filterType: 'none',
            filterFreqStart: 2600,
            filterFreqEnd: 2600,
            filterQ: 1,
            attackSec: 0.005,
            decaySec: Math.max(0.45, dur - 0.15),
            gain: 0.64,
            fmRatio: 2.0,
            fmIndex: 55,
            unisonCents: 8,
            panStart: 0.15,
            panEnd: -0.15,
          },
        ],
    };
  }

  // 7C. Heartbeat Pulse (Suspense Lub-Dub)
  if (hasAny(['heart', 'beat', 'pulse', 'heartbeat', 'হার্ট', 'হার্টবিট', 'পালস', 'সাসপেন্স'])) {
    const beats = Math.max(1, Math.min(3, Math.round(dur / 0.9)));
    const layers: SfxLayerSpec[] = [];
    for (let i = 0; i < beats; i++) {
      const baseT = i * 0.85;
      layers.push({
        kind: 'sub',
        waveform: 'sine',
        startTime: baseT,
        duration: 0.22,
        freqStart: 92 * pitchOffset,
        freqEnd: 34,
        freqCurve: 'exponential',
        filterType: 'lowpass',
        filterFreqStart: 150,
        filterFreqEnd: 65,
        filterQ: 1.5,
        attackSec: 0.012,
        decaySec: 0.18,
        gain: 0.92,
      });
      layers.push({
        kind: 'sub',
        waveform: 'sine',
        startTime: baseT + 0.24,
        duration: 0.28,
        freqStart: 78 * pitchOffset,
        freqEnd: 29,
        freqCurve: 'exponential',
        filterType: 'lowpass',
        filterFreqStart: 130,
        filterFreqEnd: 58,
        filterQ: 1.6,
        attackSec: 0.012,
        decaySec: 0.23,
        gain: 0.78,
      });
    }
    return {
      title: lang === 'bn' ? 'সাসপেন্স হার্টবিট থাম্প' : 'Suspense Heartbeat Pulse',
      summary:
        lang === 'bn'
          ? 'গভীর সাব-বেস ডাবল লাব-ডাব হার্টবিট পালস'
          : 'Deep organic double lub-dub heartbeat sub thump',
      durationSec: Math.max(1.6, dur),
      masterGain: 0.92,
      ...spaceCfg,
      layers: layers.slice(0, 8),
    };
  }

  // 7D. Snap / Whip / Clap
  if (hasAny(['snap', 'whip', 'clap', 'স্ন্যাপ', 'হুইপ', 'তালি', 'চুটকি'])) {
    return {
        title: lang === 'bn' ? 'ক্রিস্প স্ন্যাপ ও হুইপ' : 'Crisp Snap & Whip',
        summary:
          lang === 'bn'
            ? 'কাট ট্রানজিশনের জন্য দ্রুত ফিঙ্গার স্ন্যাপ ও এয়ার হুইপ'
            : 'Snappy cut transition transient with tight room snap',
        durationSec: Math.min(1.0, dur),
        masterGain: 0.9,
        ...spaceCfg,
        layers: [
          {
            kind: 'noise',
            noiseColor: 'white',
            startTime: 0,
            duration: 0.06,
            filterType: 'bandpass',
            filterFreqStart: 1200,
            filterFreqEnd: 4600,
            filterQ: 2.2,
            attackSec: 0.012,
            decaySec: 0.04,
            gain: 0.68,
            panStart: -0.45,
            panEnd: 0.45,
          },
          {
            kind: 'noise',
            noiseColor: 'white',
            startTime: 0.05,
            duration: 0.045,
            filterType: 'bandpass',
            filterFreqStart: 2900,
            filterFreqEnd: 1800,
            filterQ: 3.6,
            attackSec: 0.002,
            decaySec: 0.038,
            gain: 0.92,
          },
          {
            kind: 'tone',
            waveform: 'triangle',
            startTime: 0.05,
            duration: 0.06,
            freqStart: 620 * pitchOffset,
            freqEnd: 190,
            freqCurve: 'exponential',
            filterType: 'bandpass',
            filterFreqStart: 1800,
            filterFreqEnd: 800,
            filterQ: 2.0,
            attackSec: 0.002,
            decaySec: 0.048,
            gain: 0.62,
          },
        ],
    };
  }

  // 7E. Warm Vinyl Crackle / Lo-Fi Ambience
  if (hasAny(['vinyl', 'lofi', 'crack', 'retro', 'ভিনাইল', 'লো-ফাই', 'ক্র্যাকল', 'অ্যাম্বিয়েন্স'])) {
    return {
        title: lang === 'bn' ? 'অ্যানালগ ভিনাইল লো-ফাই' : 'Warm Vinyl Lo-Fi',
        summary:
          lang === 'bn'
            ? 'উষ্ণ ভিনাইল ক্র্যাকল ও সফট লো-ফাই অ্যাম্বিয়েন্স প্যাড'
            : 'Analog vinyl dust texture over soft warm harmonic pad',
        durationSec: Math.max(2.0, dur),
        masterGain: 0.85,
        ...spaceCfg,
        layers: [
          {
            kind: 'noise',
            noiseColor: 'pink',
            startTime: 0,
            duration: Math.max(1.9, dur),
            filterType: 'bandpass',
            filterFreqStart: 3600,
            filterFreqEnd: 2900,
            filterQ: 2.4,
            attackSec: 0.12,
            decaySec: Math.max(1.5, dur * 0.8),
            gain: 0.34,
          },
          {
            kind: 'tone',
            waveform: 'sine',
            startTime: 0,
            duration: Math.max(1.9, dur),
            freqStart: 220 * pitchOffset,
            freqEnd: 220 * pitchOffset,
            freqCurve: 'linear',
            filterType: 'lowpass',
            filterFreqStart: 620,
            filterFreqEnd: 460,
            filterQ: 1.0,
            attackSec: 0.35,
            decaySec: Math.max(1.3, dur * 0.72),
            gain: 0.45,
            unisonCents: 12,
            lfoRateHz: 2.4,
            lfoDepth: 3,
          },
          {
            kind: 'tone',
            waveform: 'triangle',
            startTime: 0.05,
            duration: Math.max(1.85, dur - 0.05),
            freqStart: 329.63 * pitchOffset,
            freqEnd: 329.63 * pitchOffset,
            freqCurve: 'linear',
            filterType: 'lowpass',
            filterFreqStart: 820,
            filterFreqEnd: 580,
            filterQ: 1.0,
            attackSec: 0.45,
            decaySec: Math.max(1.2, dur * 0.68),
            gain: 0.34,
            unisonCents: 9,
          },
        ],
    };
  }

  // 8. Default / Whoosh + Cinema Hit / Wind / Transitions / General Custom Prompt
  const splitAt = Math.min(dur * 0.58, 1.05);
  return {
      title: lang === 'bn' ? 'সিনেম্যাটিক হুশ ও হিট' : 'Cinematic Whoosh Hit',
      summary:
        lang === 'bn'
          ? 'ত্রিমাত্রিক স্টিরিও হুশ ও গভীর সাব-বেস সিনেম্যাটিক ইমপ্যাক্ট'
          : '3D stereo air sweep leading into a warm punchy sub-bass impact',
      durationSec: dur,
      masterGain: 0.88,
      ...spaceCfg,
      layers: [
        {
          kind: 'noise',
          noiseColor: 'pink',
          startTime: 0,
          duration: splitAt + 0.12,
          filterType: 'bandpass',
          filterFreqStart: 220,
          filterFreqEnd: 3400 * pitchOffset,
          filterQ: 1.9,
          attackSec: splitAt * 0.7,
          decaySec: 0.26,
          gain: 0.72,
          panStart: -0.78,
          panEnd: 0.78,
        },
        {
          kind: 'noise',
          noiseColor: 'white',
          startTime: Math.max(0, splitAt - 0.04),
          duration: 0.075,
          filterType: 'highpass',
          filterFreqStart: 2200,
          filterFreqEnd: 950,
          filterQ: 1.3,
          attackSec: 0.003,
          decaySec: 0.06,
          gain: 0.66,
        },
        {
          kind: 'sub',
          waveform: 'sine',
          startTime: Math.max(0, splitAt - 0.03),
          duration: Math.max(0.45, dur - splitAt),
          freqStart: 128 * pitchOffset,
          freqEnd: 34,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 220,
          filterFreqEnd: 75,
          filterQ: 1.2,
          attackSec: 0.006,
          decaySec: Math.max(0.38, (dur - splitAt) * 0.85),
          gain: 0.9,
        },
        {
          kind: 'tone',
          waveform: 'triangle',
          startTime: Math.max(0, splitAt - 0.02),
          duration: Math.max(0.35, (dur - splitAt) * 0.7),
          freqStart: 260 * pitchOffset,
          freqEnd: 72,
          freqCurve: 'exponential',
          filterType: 'lowpass',
          filterFreqStart: 950,
          filterFreqEnd: 240,
          filterQ: 1.5,
          attackSec: 0.005,
          decaySec: Math.max(0.3, (dur - splitAt) * 0.6),
          gain: 0.54,
          fmRatio: 1.5,
          fmIndex: 45,
        },
      ],
  };
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function createNoiseBuffer(
  ctx: OfflineAudioContext,
  durationSec: number,
  color: string,
): AudioBuffer {
  const length = Math.max(1, Math.ceil(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let lastOut = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (color === 'pink') {
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.17;
      } else if (color === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      } else {
        data[i] = white * 0.72;
      }
    }
  }

  return buffer;
}

function createReverbImpulseResponse(
  ctx: OfflineAudioContext,
  decaySec: number,
): AudioBuffer {
  const dur = clamp(decaySec, 0.2, 2.4, 0.95);
  const length = Math.max(1, Math.ceil(ctx.sampleRate * dur));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Exponential tail + early reflections shaping
      const early = i < ctx.sampleRate * 0.03 ? 1.25 : 1.0;
      const env = Math.pow(1 - t, 2.4) * early;
      const raw = (Math.random() * 2 - 1) * env;
      // Gentle high-frequency damping over time for natural room warmth
      lp = lp * (0.25 + t * 0.55) + raw * (0.75 - t * 0.55);
      data[i] = lp;
    }
  }

  return impulse;
}

function createSoftSaturationCurve(driveAmount: number): Float32Array<ArrayBuffer> {
  const samples = 1024;
  const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  const k = clamp(driveAmount, 0, 1, 0.2) * 18 + 1;
  const denom = Math.tanh(k);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(k * x) / denom;
  }
  return curve;
}

function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels || 1);
  const sampleRate = buffer.sampleRate || 48000;
  const length = buffer.length;

  // Normalize to -0.9dB (~0.90) with soft fade-out on last 15ms to prevent end clicks
  let maxPeak = 0;
  for (let ch = 0; ch < numChannels; ch++) {
    const chData = buffer.getChannelData(ch);
    for (let i = 0; i < chData.length; i++) {
      const abs = Math.abs(chData[i]);
      if (abs > maxPeak) maxPeak = abs;
    }
  }
  const normScale = maxPeak > 0.001 ? Math.min(1.6, 0.9 / maxPeak) : 1;
  const fadeSamples = Math.min(length, Math.floor(sampleRate * 0.015));

  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataByteLength = length * blockAlign;
  const wavBuffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(wavBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    const tailFade =
      i >= length - fadeSamples ? Math.max(0, (length - i) / Math.max(1, fadeSamples)) : 1;
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i] * normScale * tailFade));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

function extractWaveformPeaks(buffer: AudioBuffer, barCount = 44): number[] {
  const ch0 = buffer.getChannelData(0);
  if (!ch0 || ch0.length === 0) return Array(barCount).fill(0.15);

  const chunkSize = Math.max(1, Math.floor(ch0.length / barCount));
  const peaks: number[] = [];
  let maxVal = 0.001;

  for (let i = 0; i < barCount; i++) {
    const start = i * chunkSize;
    const end = Math.min(ch0.length, start + chunkSize);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const v = Math.abs(ch0[j]);
      if (v > peak) peak = v;
    }
    peaks.push(peak);
    if (peak > maxVal) maxVal = peak;
  }

  return peaks.map((p) => Math.max(0.1, Number((p / maxVal).toFixed(3))));
}

export async function renderSfxRecipeToWav(recipe: SfxRecipe): Promise<RenderedSfxResult> {
  if (typeof window === 'undefined') {
    throw new Error('Audio synthesis requires a browser environment.');
  }

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  if (!OfflineCtx) {
    throw new Error('Web Audio OfflineAudioContext is not supported on this device.');
  }

  const sampleRate = 48000;
  const layers = Array.isArray(recipe.layers) && recipe.layers.length > 0 ? recipe.layers : [
    {
      kind: 'tone',
      waveform: 'triangle',
      startTime: 0,
      duration: 1.0,
      freqStart: 380,
      freqEnd: 760,
      freqCurve: 'exponential',
      filterType: 'lowpass',
      filterFreqStart: 2200,
      filterFreqEnd: 4600,
      filterQ: 2,
      attackSec: 0.015,
      decaySec: 0.75,
      gain: 0.65,
      fmRatio: 2.0,
      fmIndex: 45,
    },
  ];

  const rawDur = clamp(recipe.durationSec, 0.35, 5.5, 1.8);
  const reverbMix = clamp(recipe.reverbMix, 0, 0.65, 0.24);
  const reverbDecay = clamp(recipe.reverbDecaySec, 0.2, 2.2, 0.85);
  const echoMix = clamp(recipe.echoMix, 0, 0.45, 0.1);
  const tailSec = Math.max(reverbMix > 0.05 ? Math.min(0.95, reverbDecay * 0.55) : 0.05, echoMix > 0.03 ? 0.3 : 0.05);
  const totalSec = Math.min(6.2, rawDur + tailSec);
  const ctx = new OfflineCtx(2, Math.ceil(sampleRate * totalSec), sampleRate);

  const dryBus = ctx.createGain();
  dryBus.gain.value = clamp(recipe.masterGain, 0.3, 0.98, 0.85);

  const driveAmount = clamp(recipe.drive, 0, 0.65, 0.12);
  let masterStage: AudioNode = dryBus;

  if (driveAmount > 0.03) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = createSoftSaturationCurve(driveAmount);
    shaper.oversample = '2x';
    dryBus.connect(shaper);
    masterStage = shaper;
  }

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-11, 0);
  compressor.knee.setValueAtTime(12, 0);
  compressor.ratio.setValueAtTime(5.5, 0);
  compressor.attack.setValueAtTime(0.002, 0);
  compressor.release.setValueAtTime(0.16, 0);

  masterStage.connect(compressor);
  compressor.connect(ctx.destination);

  // Studio Room Convolution Reverb Send
  let reverbSend: GainNode | null = null;
  if (reverbMix > 0.02) {
    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulseResponse(ctx, reverbDecay);
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(reverbMix, 0);
    reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(1, 0);

    reverbSend.connect(convolver);
    convolver.connect(reverbGain);
    reverbGain.connect(compressor);
  }

  // Stereo Echo / Delay Send
  let delaySend: GainNode | null = null;
  if (echoMix > 0.02) {
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(clamp(recipe.echoDelayMs, 35, 380, 115) / 1000, 0);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(clamp(recipe.echoFeedback, 0.05, 0.52, 0.24), 0);
    const echoGain = ctx.createGain();
    echoGain.gain.setValueAtTime(echoMix, 0);
    delaySend = ctx.createGain();
    delaySend.gain.setValueAtTime(1, 0);

    delaySend.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(echoGain);
    echoGain.connect(compressor);
  }

  for (const layer of layers.slice(0, 8)) {
    const startTime = clamp(layer.startTime, 0, Math.max(0, totalSec - 0.1), 0);
    const maxDur = Math.max(0.05, totalSec - startTime);
    const dur = clamp(layer.duration, 0.03, maxDur, Math.min(0.8, maxDur));
    const endTime = startTime + dur;

    const envGain = ctx.createGain();
    const peakGain = clamp(layer.gain, 0.04, 0.95, 0.45);
    const attack = Math.min(dur * 0.65, clamp(layer.attackSec, 0.002, 2.5, 0.012));
    const decay = Math.max(0.015, Math.min(dur - attack, clamp(layer.decaySec, 0.015, 4.5, dur * 0.72)));

    envGain.gain.setValueAtTime(0.0001, startTime);
    envGain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    envGain.gain.exponentialRampToValueAtTime(
      0.0008,
      Math.max(startTime + attack + 0.008, startTime + attack + decay),
    );
    envGain.gain.linearRampToValueAtTime(0.0001, endTime);

    let chainHead: AudioNode = envGain;

    const filterType = layer.filterType;
    if (filterType === 'lowpass' || filterType === 'highpass' || filterType === 'bandpass') {
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.setValueAtTime(clamp(layer.filterQ, 0.4, 14, 1.8), startTime);
      const ffStart = clamp(layer.filterFreqStart, 40, 16000, 950);
      const ffEnd = clamp(layer.filterFreqEnd, 40, 16000, ffStart);
      filter.frequency.setValueAtTime(ffStart, startTime);
      if (Math.abs(ffEnd - ffStart) > 1) {
        filter.frequency.exponentialRampToValueAtTime(ffEnd, endTime);
      }
      chainHead.connect(filter);
      chainHead = filter;
    }

    // Stereo Panning Motion (left-to-right whoosh, centered sub, wide chimes)
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const pStart = clamp(layer.panStart, -1, 1, 0);
      const pEnd = clamp(layer.panEnd, -1, 1, pStart);
      panner.pan.setValueAtTime(pStart, startTime);
      if (Math.abs(pEnd - pStart) > 0.05) {
        panner.pan.linearRampToValueAtTime(pEnd, endTime);
      }
      chainHead.connect(panner);
      chainHead = panner;
    }

    chainHead.connect(dryBus);
    if (reverbSend) chainHead.connect(reverbSend);
    if (delaySend) chainHead.connect(delaySend);

    const kind = (layer.kind || 'tone').toLowerCase();
    if (kind === 'noise') {
      const color = (layer.noiseColor || 'white').toLowerCase();
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = createNoiseBuffer(ctx, dur + 0.05, color);
      noiseSrc.connect(envGain);
      noiseSrc.start(startTime);
      noiseSrc.stop(endTime);
    } else {
      const validWaves = ['sine', 'triangle', 'sawtooth', 'square'];
      const wave =
        kind === 'sub'
          ? 'sine'
          : validWaves.includes(String(layer.waveform))
            ? (layer.waveform as OscillatorType)
            : 'triangle';

      const fStart = clamp(layer.freqStart, 24, 12000, kind === 'sub' ? 95 : 440);
      const fEnd = clamp(layer.freqEnd, 24, 12000, fStart);
      const unisonCents = kind === 'sub' ? 0 : clamp(layer.unisonCents, 0, 35, 0);
      const voiceDetunes = unisonCents > 2 ? [-unisonCents, unisonCents] : [0];

      for (const detuneVal of voiceDetunes) {
        const osc = ctx.createOscillator();
        osc.type = wave;
        osc.detune.setValueAtTime(detuneVal, startTime);
        osc.frequency.setValueAtTime(fStart, startTime);

        if (Math.abs(fEnd - fStart) > 0.5) {
          if (layer.freqCurve === 'linear') {
            osc.frequency.linearRampToValueAtTime(fEnd, endTime);
          } else {
            osc.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), endTime);
          }
        }

        // FM Harmonic Overtones (creates metallic chimes, crystal rings, mechanical textures)
        const fmRatio = clamp(layer.fmRatio, 0, 12, 0);
        const fmIndex = clamp(layer.fmIndex, 0, 600, 0);
        if (fmRatio > 0.1 && fmIndex > 1) {
          const mod = ctx.createOscillator();
          const modGain = ctx.createGain();
          mod.type = 'sine';
          mod.frequency.setValueAtTime(Math.max(10, fStart * fmRatio), startTime);
          if (Math.abs(fEnd - fStart) > 0.5) {
            mod.frequency.exponentialRampToValueAtTime(Math.max(10, fEnd * fmRatio), endTime);
          }
          modGain.gain.setValueAtTime(fmIndex, startTime);
          modGain.gain.exponentialRampToValueAtTime(0.5, endTime);
          mod.connect(modGain);
          modGain.connect(osc.frequency);
          mod.start(startTime);
          mod.stop(endTime);
        }

        const lfoRate = clamp(layer.lfoRateHz, 0, 35, 0);
        const lfoDepth = clamp(layer.lfoDepth, 0, 400, 0);
        if (lfoRate > 0.5 && lfoDepth > 0.5) {
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.setValueAtTime(lfoRate, startTime);
          lfoGain.gain.setValueAtTime(lfoDepth, startTime);
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start(startTime);
          lfo.stop(endTime);
        }

        if (voiceDetunes.length > 1) {
          const voiceGain = ctx.createGain();
          voiceGain.gain.value = 0.58;
          osc.connect(voiceGain);
          voiceGain.connect(envGain);
        } else {
          osc.connect(envGain);
        }
        osc.start(startTime);
        osc.stop(endTime);
      }
    }
  }

  const renderedBuffer = await ctx.startRendering();
  const blob = encodeAudioBufferToWavBlob(renderedBuffer);
  const peaks = extractWaveformPeaks(renderedBuffer, 42);

  return {
    blob,
    durationSec: Number(renderedBuffer.duration.toFixed(2)),
    peaks,
    cleanTitle: (recipe.title || 'AI Sound Effect').trim().slice(0, 80),
    summary: (recipe.summary || '').trim(),
  };
}

export type VoiceDspPreset = 'studio' | 'robot' | 'radio' | 'hall' | 'deep';

export async function processAudioBlobWithDsp(
  inputBlob: Blob,
  title: string,
  acousticStyle: 'cinematic' | 'natural' | 'punch',
  mixer?: FoleyMixerOptions,
  voicePreset: VoiceDspPreset = 'studio',
): Promise<RenderedSfxResult> {
  if (typeof window === 'undefined') {
    throw new Error('Audio DSP processing requires a browser environment.');
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  if (!AudioCtx || !OfflineCtx) {
    throw new Error('Web Audio API is not supported on this device.');
  }

  const decodeCtx = new AudioCtx();
  let decodedBuffer: AudioBuffer;
  try {
    const rawBytes = await inputBlob.arrayBuffer();
    decodedBuffer = await decodeCtx.decodeAudioData(rawBytes);
  } finally {
    try {
      await decodeCtx.close();
    } catch {
      // ignore close error
    }
  }

  if (!decodedBuffer || decodedBuffer.length === 0) {
    throw new Error('Could not decode audio data from this file.');
  }

  const targetRate = 48000;
  let pitchScale = clamp(mixer?.pitchScale, 0.55, 1.8, 1.0);
  if (voicePreset === 'deep') {
    pitchScale = Math.min(pitchScale, 0.8);
  } else if (voicePreset === 'robot') {
    pitchScale = clamp(pitchScale * 0.94, 0.58, 1.5, 0.92);
  }

  const bassNorm = clamp(mixer?.bassPunch, 0, 100, 55) / 100;
  let revNorm = clamp(mixer?.reverbPct, 0, 100, 45) / 100;
  let echoNorm = clamp(mixer?.echoPct, 0, 100, 20) / 100;

  if (voicePreset === 'hall') {
    revNorm = Math.max(revNorm, 0.72);
    echoNorm = Math.max(echoNorm, 0.42);
  } else if (voicePreset === 'radio') {
    revNorm = Math.min(revNorm, 0.14);
    echoNorm = Math.min(echoNorm, 0.1);
  }

  const tailSec =
    revNorm > 0.08 || echoNorm > 0.08
      ? Math.min(1.6, Math.max(revNorm * 1.1, echoNorm * 0.85))
      : 0.12;
  const scaledSourceSec = Math.min(24, Math.max(0.2, decodedBuffer.duration / pitchScale));
  const totalSec = Math.min(26, scaledSourceSec + tailSec);

  const ctx = new OfflineCtx(2, Math.ceil(targetRate * totalSec), targetRate);

  const source = ctx.createBufferSource();
  source.buffer = decodedBuffer;
  source.playbackRate.setValueAtTime(pitchScale, 0);

  let chainHead: AudioNode = source;

  // Low-shelf bass punch / deep warmth
  const bassShelf = ctx.createBiquadFilter();
  bassShelf.type = 'lowshelf';
  bassShelf.frequency.setValueAtTime(125, 0);
  const bassGainDb =
    voicePreset === 'deep'
      ? 5 + bassNorm * 8
      : voicePreset === 'radio'
        ? -8
        : (bassNorm - 0.32) * 12;
  bassShelf.gain.setValueAtTime(bassGainDb, 0);
  chainHead.connect(bassShelf);
  chainHead = bassShelf;

  // Style / Voice Preset EQ shaping
  if (voicePreset === 'radio') {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, 0);
    bp.Q.setValueAtTime(1.1, 0);
    chainHead.connect(bp);
    chainHead = bp;
  } else if (acousticStyle === 'punch' || acousticStyle === 'cinematic') {
    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.setValueAtTime(3100, 0);
    presence.Q.setValueAtTime(1.1, 0);
    presence.gain.setValueAtTime(acousticStyle === 'punch' ? 3.8 : 2.2, 0);
    chainHead.connect(presence);
    chainHead = presence;
  }

  // Soft analog warmth / radio grit
  const driveAmt =
    voicePreset === 'radio'
      ? 0.42
      : voicePreset === 'robot'
        ? 0.28
        : Math.min(0.45, bassNorm * 0.24);
  if (driveAmt > 0.04) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = createSoftSaturationCurve(driveAmt);
    shaper.oversample = '2x';
    chainHead.connect(shaper);
    chainHead = shaper;
  }

  // Robotic metallic comb / ring modulation
  if (voicePreset === 'robot') {
    const combDelay = ctx.createDelay(0.1);
    combDelay.delayTime.setValueAtTime(0.014, 0);
    const combFeedback = ctx.createGain();
    combFeedback.gain.setValueAtTime(0.62, 0);
    const combMix = ctx.createGain();
    combMix.gain.setValueAtTime(0.75, 0);

    chainHead.connect(combDelay);
    combDelay.connect(combFeedback);
    combFeedback.connect(combDelay);
    combDelay.connect(combMix);

    const ringGain = ctx.createGain();
    ringGain.gain.setValueAtTime(0.75, 0);
    const modOsc = ctx.createOscillator();
    const modAmp = ctx.createGain();
    modOsc.type = 'sine';
    modOsc.frequency.setValueAtTime(52, 0);
    modAmp.gain.setValueAtTime(0.45, 0);
    modOsc.connect(modAmp);
    modAmp.connect(ringGain.gain);
    modOsc.start(0);
    modOsc.stop(totalSec);

    chainHead.connect(ringGain);
    combMix.connect(ringGain);
    chainHead = ringGain;
  }

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, 0);
  compressor.knee.setValueAtTime(10, 0);
  compressor.ratio.setValueAtTime(4.5, 0);
  compressor.attack.setValueAtTime(0.004, 0);
  compressor.release.setValueAtTime(0.16, 0);

  const dryGain = ctx.createGain();
  dryGain.gain.setValueAtTime(0.92, 0);
  chainHead.connect(dryGain);
  dryGain.connect(compressor);

  if (revNorm > 0.03) {
    const convolver = ctx.createConvolver();
    const reverbDur = voicePreset === 'hall' ? 1.8 : 0.45 + revNorm * 1.15;
    convolver.buffer = createReverbImpulseResponse(ctx, reverbDur);
    const wetRev = ctx.createGain();
    wetRev.gain.setValueAtTime(revNorm * 0.58, 0);
    chainHead.connect(convolver);
    convolver.connect(wetRev);
    wetRev.connect(compressor);
  }

  if (echoNorm > 0.03) {
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(voicePreset === 'hall' ? 0.19 : 0.135, 0);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(Math.min(0.46, 0.16 + echoNorm * 0.25), 0);
    const wetEcho = ctx.createGain();
    wetEcho.gain.setValueAtTime(echoNorm * 0.45, 0);
    chainHead.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wetEcho);
    wetEcho.connect(compressor);
  }

  compressor.connect(ctx.destination);
  source.start(0);

  const renderedBuffer = await ctx.startRendering();
  const blob = encodeAudioBufferToWavBlob(renderedBuffer);
  const peaks = extractWaveformPeaks(renderedBuffer, 42);

  return {
    blob,
    durationSec: Number(renderedBuffer.duration.toFixed(2)),
    peaks,
    cleanTitle: title.trim().slice(0, 80) || 'Processed Studio Audio',
    summary:
      voicePreset !== 'studio'
        ? `DSP Mode: ${voicePreset.toUpperCase()} · 48kHz WAV`
        : '48kHz Studio DSP Processed WAV',
  };
}

