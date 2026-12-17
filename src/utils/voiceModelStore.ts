import { VoiceDspPreset } from './sfxSynth';

export type VoiceModelCategory = 'bn' | 'en' | 'fx';

export interface VoiceModelPack {
  id: string;
  category: VoiceModelCategory;
  langTag: 'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB';
  nameBn: string;
  nameEn: string;
  subtitleBn: string;
  subtitleEn: string;
  qualityLabel: string;
  approxSizeLabel: string;
  sampleTextBn: string;
  sampleTextEn: string;
  pitch: number;
  rate: number;
  dspPreset: VoiceDspPreset;
  mixer: {
    pitchScale: number;
    bassPunch: number;
    reverbPct: number;
    echoPct: number;
  };
}

export interface StoredVoiceModelRecord {
  id: string;
  downloadedAt: number;
  langTag: string;
  version: number;
}

export const AVAILABLE_VOICE_MODEL_PACKS: VoiceModelPack[] = [
  {
    id: 'bn-bd-neural',
    category: 'bn',
    langTag: 'bn-BD',
    nameBn: 'বাংলা (BD) — ন্যাচারাল স্টোরিটেলার HD',
    nameEn: 'Bengali (BD) — Natural Storyteller HD',
    subtitleBn: 'গল্প, রিলস ও বাংলা ভয়েসওভারের জন্য স্পষ্ট উচ্চারণ ও ওয়ার্ম স্টুডিও ইফেক্ট।',
    subtitleEn: 'Clear Bangladeshi Bengali articulation with warm studio vocal profile.',
    qualityLabel: 'Bangla HD',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'নমস্কার ও স্বাগতম! আজকের গল্পটি শুনুন স্পষ্ট ও ন্যাচারাল বাংলা ভয়েসে।',
    sampleTextEn: 'নমস্কার ও স্বাগতম! আজকের গল্পটি শুনুন স্পষ্ট ও ন্যাচারাল বাংলা ভয়েসে।',
    pitch: 1.0,
    rate: 0.98,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 52, reverbPct: 24, echoPct: 8 },
  },
  {
    id: 'bn-bd-deep',
    category: 'bn',
    langTag: 'bn-BD',
    nameBn: 'বাংলা (BD) — গম্ভীর সিনেম্যাটিক ভয়েস',
    nameEn: 'Bengali (BD) — Deep Cinematic',
    subtitleBn: 'মোটিভেশনাল রিলস, রহস্য ও ডকুমেন্টারির জন্য ভারী গম্ভীর ভয়েস মডেল।',
    subtitleEn: 'Deep chest resonance and wide room acoustics for dramatic Bengali reels.',
    qualityLabel: 'Deep Studio',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'সময় কারও জন্য থেমে থাকে না—আপনার গল্প আজই নতুন করে শুরু করুন।',
    sampleTextEn: 'সময় কারও জন্য থেমে থাকে না—আপনার গল্প আজই নতুন করে শুরু করুন।',
    pitch: 0.72,
    rate: 0.88,
    dspPreset: 'deep',
    mixer: { pitchScale: 0.82, bassPunch: 85, reverbPct: 45, echoPct: 16 },
  },
  {
    id: 'bn-in-broadcast',
    category: 'bn',
    langTag: 'bn-IN',
    nameBn: 'বাংলা (IN) — নিউজ ও টিউটোরিয়াল ক্লিয়ার',
    nameEn: 'Bengali (IN) — News & Tutorial Crisp',
    subtitleBn: 'দ্রুত ও পরিষ্কার সংবাদ, রিভিউ এবং টেক ব্যাখ্যার জন্য নিখুঁত বাংলা মডেল।',
    subtitleEn: 'Crisp West Bengal Bengali pacing tuned for tutorials and explainers.',
    qualityLabel: 'Crisp News',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'হ্যালো বন্ধুরা! মাত্র কয়েক সেকেন্ডেই তৈরি করুন প্রফেশনাল অডিও এডিট।',
    sampleTextEn: 'হ্যালো বন্ধুরা! মাত্র কয়েক সেকেন্ডেই তৈরি করুন প্রফেশনাল অডিও এডিট।',
    pitch: 1.04,
    rate: 1.06,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.02, bassPunch: 40, reverbPct: 12, echoPct: 5 },
  },
  {
    id: 'en-us-neural',
    category: 'en',
    langTag: 'en-US',
    nameBn: 'English (US) — Studio Natural HD',
    nameEn: 'English (US) — Studio Natural HD',
    subtitleBn: 'ইংরেজি রিলস, শর্টস ও পডকাস্টের জন্য প্রিমিয়াম ন্যাচারাল ইংলিশ মডেল।',
    subtitleEn: 'Natural American English model tuned for shorts, reels, and podcasts.',
    qualityLabel: 'English US HD',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'Welcome to ChromaType Studio! Create high-impact reels completely offline.',
    sampleTextEn: 'Welcome to ChromaType Studio! Create high-impact reels completely offline.',
    pitch: 1.0,
    rate: 1.0,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 48, reverbPct: 18, echoPct: 8 },
  },
  {
    id: 'en-gb-narrator',
    category: 'en',
    langTag: 'en-GB',
    nameBn: 'English (UK) — ব্রিটিশ ডকুমেন্টারি ন্যারেটর',
    nameEn: 'English (UK) — Documentary Narrator',
    subtitleBn: 'ব্রিটিশ অ্যাকসেন্টে ক্লাসিক ডকুমেন্টারি ও স্টোরি ন্যারেশন মডেল।',
    subtitleEn: 'Refined British English voice profile with cinema hall ambience.',
    qualityLabel: 'English UK',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'In a world shaped by sound and motion, every frame tells a story.',
    sampleTextEn: 'In a world shaped by sound and motion, every frame tells a story.',
    pitch: 0.94,
    rate: 0.93,
    dspPreset: 'hall',
    mixer: { pitchScale: 0.96, bassPunch: 60, reverbPct: 52, echoPct: 22 },
  },
  {
    id: 'en-us-trailer',
    category: 'en',
    langTag: 'en-US',
    nameBn: 'English — ডিপ মুভি ট্রেলার ভয়েস',
    nameEn: 'English — Deep Movie Trailer',
    subtitleBn: 'সিনেম্যাটিক ইংলিশ হুক ও ভারী বেস ট্রেলার ইন্ট্রোর জন্য বিশেষ মডেল।',
    subtitleEn: 'Heavy sub-bass voice resonance built for movie trailers and hooks.',
    qualityLabel: 'Trailer Bass',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'One moment changes everything. Get ready for the next level.',
    sampleTextEn: 'One moment changes everything. Get ready for the next level.',
    pitch: 0.68,
    rate: 0.86,
    dspPreset: 'deep',
    mixer: { pitchScale: 0.78, bassPunch: 88, reverbPct: 48, echoPct: 20 },
  },
  {
    id: 'fx-robot-ai',
    category: 'fx',
    langTag: 'bn-BD',
    nameBn: 'রোবোটিক AI ভয়েস মডেল (বাংলা / EN)',
    nameEn: 'Cybernetic AI Robot Model',
    subtitleBn: 'সাই-ফাই, গেমিং ও শর্টস এডিটের জন্য রোবোটিক ডিজিটাল ভয়েস প্রোফাইল।',
    subtitleEn: 'Metallic ring-modulated voice model for gaming and sci-fi edits.',
    qualityLabel: 'AI Robot FX',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'সিস্টেম অনলাইন। অরিজিনাল অডিও প্রসেসিং শুরু হয়েছে।',
    sampleTextEn: 'System online. Zero-cost offline audio engine ready.',
    pitch: 0.78,
    rate: 0.95,
    dspPreset: 'robot',
    mixer: { pitchScale: 0.94, bassPunch: 50, reverbPct: 28, echoPct: 24 },
  },
  {
    id: 'fx-fm-radio',
    category: 'fx',
    langTag: 'bn-BD',
    nameBn: 'রেডিও ও ওয়াকি-টকি মডেল (বাংলা / EN)',
    nameEn: 'Vintage FM Radio Model',
    subtitleBn: 'রেডিও জকি, ভিন্টেজ ক্লিপ ও কমস এফেক্টের জন্য ক্লাসিক ব্যান্ডপাস মডেল।',
    subtitleEn: 'Classic FM broadcast warmth and analog saturation DSP profile.',
    qualityLabel: 'Radio FM',
    approxSizeLabel: 'Offline Pack',
    sampleTextBn: 'হ্যালো শ্রোতা বন্ধুরা! শুনছেন রাতের বিশেষ স্টুডিও ব্রডকাস্ট।',
    sampleTextEn: 'Calling all creators — broadcasting live from ChromaType FM.',
    pitch: 1.06,
    rate: 1.08,
    dspPreset: 'radio',
    mixer: { pitchScale: 1.04, bassPunch: 28, reverbPct: 10, echoPct: 6 },
  },
];

const MODEL_DB_NAME = 'chromatypestudio_voice_models_db';
const MODEL_STORE_NAME = 'downloaded_models';
const MODEL_DB_VERSION = 1;

function openModelDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(MODEL_DB_NAME, MODEL_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MODEL_STORE_NAME)) {
        db.createObjectStore(MODEL_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listDownloadedVoiceModels(): Promise<StoredVoiceModelRecord[]> {
  if (typeof indexedDB === 'undefined') return [];
  try {
    const db = await openModelDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MODEL_STORE_NAME, 'readonly');
      const req = tx.objectStore(MODEL_STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredVoiceModelRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function downloadVoiceModelPack(
  model: VoiceModelPack,
  onProgress?: (pct: number) => void,
): Promise<StoredVoiceModelRecord> {
  onProgress?.(20);
  await new Promise((r) => setTimeout(r, 140));
  onProgress?.(65);
  await new Promise((r) => setTimeout(r, 160));

  const record: StoredVoiceModelRecord = {
    id: model.id,
    downloadedAt: Date.now(),
    langTag: model.langTag,
    version: 1,
  };

  if (typeof indexedDB !== 'undefined') {
    const db = await openModelDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MODEL_STORE_NAME, 'readwrite');
      tx.objectStore(MODEL_STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  onProgress?.(100);
  return record;
}

export async function removeDownloadedVoiceModel(id: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openModelDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MODEL_STORE_NAME, 'readwrite');
    tx.objectStore(MODEL_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
