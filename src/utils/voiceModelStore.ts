import { apiUrl } from './apiUrl';
import { getAndroidNativeBridge } from './galleryStore';
import { VoiceDspPreset } from './sfxSynth';

export type VoiceModelCategory = 'bn' | 'en' | 'hi' | 'fx';

export interface VoiceModelPack {
  id: string;
  category: VoiceModelCategory;
  langTag: 'bn-BD' | 'bn-IN' | 'en-US' | 'en-GB' | 'hi-IN';
  engineLabel: 'Piper ONNX + Device TTS' | 'Studio DSP';
  nameBn: string;
  nameEn: string;
  subtitleBn: string;
  subtitleEn: string;
  qualityLabel: string;
  approxSizeMb: number;
  piperModelFilename: string;
  piperConfigFilename: string;
  piperOnnxUrl: string;
  piperConfigUrl: string;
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
  piperModelFilename: string;
  piperConfigFilename: string;
  sizeBytes: number;
  storageType: 'android-fs' | 'opfs' | 'indexeddb';
  version: number;
}

export interface ModelDownloadProgress {
  pct: number;
  downloadedBytes: number;
  totalBytes: number;
  stage: 'config' | 'onnx' | 'saving';
}

export const AVAILABLE_VOICE_MODEL_PACKS: VoiceModelPack[] = [
  {
    id: 'bn-bd-neural',
    category: 'bn',
    langTag: 'bn-BD',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'বাংলা (BD) — Piper Google Medium HD',
    nameEn: 'Bengali (BD) — Piper Google Medium HD',
    subtitleBn: 'rhasspy/piper-voices অফলাইন বাংলা (BD/IN) অন-ডিভাইস মডেল ও ন্যাচারাল স্টোরিটেলার।',
    subtitleEn: 'On-device Piper Bengali multi-speaker model (bn_BD-google-medium.onnx).',
    qualityLabel: 'Bangla ONNX',
    approxSizeMb: 63,
    piperModelFilename: 'bn_BD-google-medium.onnx',
    piperConfigFilename: 'bn_BD-google-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx.json?download=true',
    sampleTextBn: 'নমস্কার ও স্বাগতম! আজকের গল্পটি শুনুন স্পষ্ট ও ন্যাচারাল বাংলা ভয়েসে।',
    sampleTextEn: 'নমস্কার ও স্বাগতম! আজকের গল্পটি শুনুন স্পষ্ট ও ন্যাচারাল বাংলা ভয়েসে।',
    pitch: 1.0,
    rate: 0.98,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 52, reverbPct: 24, echoPct: 8 },
  },
  {
    id: 'bn-in-broadcast',
    category: 'bn',
    langTag: 'bn-IN',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'বাংলা (IN) — নিউজ ও টিউটোরিয়াল ক্লিয়ার',
    nameEn: 'Bengali (IN) — News & Tutorial Crisp',
    subtitleBn: 'স্পষ্ট ভারত-বাংলা উচ্চারণ, টিউটোরিয়াল ও নিউজ ক্লিপের জন্য বাংলা অন-ডিভাইস প্যাক।',
    subtitleEn: 'Bengali India regional profile backed by local Piper Bengali checkpoint.',
    qualityLabel: 'Bangla IN',
    approxSizeMb: 63,
    piperModelFilename: 'bn_BD-google-medium.onnx',
    piperConfigFilename: 'bn_BD-google-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx.json?download=true',
    sampleTextBn: 'হ্যালো বন্ধুরা! ইন্টারনেট ছাড়াই তৈরি করুন ক্লিয়ার বাংলা ভয়েস।',
    sampleTextEn: 'হ্যালো বন্ধুরা! ইন্টারনেট ছাড়াই তৈরি করুন ক্লিয়ার বাংলা ভয়েস।',
    pitch: 1.04,
    rate: 1.04,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.02, bassPunch: 40, reverbPct: 12, echoPct: 5 },
  },
  {
    id: 'en-us-neural',
    category: 'en',
    langTag: 'en-US',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'English (US) — Piper Lessac Medium',
    nameEn: 'English (US) — Piper Lessac Medium',
    subtitleBn: 'ইংরেজি রিলস, শর্টস ও পডকাস্টের জন্য অফলাইন Piper Lessac HD মডেল।',
    subtitleEn: 'On-device American English voice checkpoint (en_US-lessac-medium.onnx).',
    qualityLabel: 'English US',
    approxSizeMb: 63,
    piperModelFilename: 'en_US-lessac-medium.onnx',
    piperConfigFilename: 'en_US-lessac-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium/en_US-lessac-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium/en_US-lessac-medium.onnx.json?download=true',
    sampleTextBn: 'Welcome to ChromaType Studio! Offline voice synthesis is ready.',
    sampleTextEn: 'Welcome to ChromaType Studio! Offline voice synthesis is ready.',
    pitch: 1.0,
    rate: 1.0,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 48, reverbPct: 18, echoPct: 8 },
  },
  {
    id: 'en-us-amy',
    category: 'en',
    langTag: 'en-US',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'English (US) — Piper Amy Female',
    nameEn: 'English (US) — Piper Amy Female',
    subtitleBn: 'ইংরেজি ভিডিও ও এক্সপ্লেইনারের জন্য মিষ্টি ফিমেল Piper Amy মডেল।',
    subtitleEn: 'On-device US Female voice checkpoint (en_US-amy-medium.onnx).',
    qualityLabel: 'English Female',
    approxSizeMb: 63,
    piperModelFilename: 'en_US-amy-medium.onnx',
    piperConfigFilename: 'en_US-amy-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx.json?download=true',
    sampleTextBn: 'Create crisp voiceovers offline without any server or API costs.',
    sampleTextEn: 'Create crisp voiceovers offline without any server or API costs.',
    pitch: 1.08,
    rate: 1.0,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.04, bassPunch: 42, reverbPct: 18, echoPct: 6 },
  },
  {
    id: 'en-gb-narrator',
    category: 'en',
    langTag: 'en-GB',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'English (UK) — Piper Alba Narrator',
    nameEn: 'English (UK) — Piper Alba Narrator',
    subtitleBn: 'ব্রিটিশ ডকুমেন্টারি ও স্টোরি ন্যারেশনের জন্য অফলাইন Alba মডেল।',
    subtitleEn: 'On-device British English checkpoint (en_GB-alba-medium.onnx).',
    qualityLabel: 'English UK',
    approxSizeMb: 63,
    piperModelFilename: 'en_GB-alba-medium.onnx',
    piperConfigFilename: 'en_GB-alba-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx.json?download=true',
    sampleTextBn: 'In a world shaped by sound and motion, every frame tells a story.',
    sampleTextEn: 'In a world shaped by sound and motion, every frame tells a story.',
    pitch: 0.96,
    rate: 0.94,
    dspPreset: 'hall',
    mixer: { pitchScale: 0.98, bassPunch: 56, reverbPct: 48, echoPct: 18 },
  },
  {
    id: 'hi-in-priyamvada',
    category: 'hi',
    langTag: 'hi-IN',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'হিন্দি (IN) — Piper Priyamvada Female',
    nameEn: 'Hindi (IN) — Piper Priyamvada Female',
    subtitleBn: 'রিলস, স্টোরি ও হিন্দি ন্যারেশনের জন্য অফলাইন Piper Priyamvada মডেল।',
    subtitleEn: 'On-device Hindi female voice checkpoint (hi_IN-priyamvada-medium.onnx).',
    qualityLabel: 'Hindi ONNX',
    approxSizeMb: 63,
    piperModelFilename: 'hi_IN-priyamvada-medium.onnx',
    piperConfigFilename: 'hi_IN-priyamvada-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx.json?download=true',
    sampleTextBn: 'नमस्ते और स्वागत है! बिना इंटरनेट के अपनी आवाज़ और कहानी तैयार करें।',
    sampleTextEn: 'नमस्ते और स्वागत है! बिना इंटरनेट के अपनी आवाज़ और कहानी तैयार करें।',
    pitch: 1.02,
    rate: 0.98,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 48, reverbPct: 20, echoPct: 8 },
  },
  {
    id: 'hi-in-rohan',
    category: 'hi',
    langTag: 'hi-IN',
    engineLabel: 'Piper ONNX + Device TTS',
    nameBn: 'হিন্দি (IN) — Piper Rohan Male',
    nameEn: 'Hindi (IN) — Piper Rohan Male',
    subtitleBn: 'হিন্দি টেক ভিডিও ও ডকুমেন্টারির জন্য অফলাইন Piper Rohan পুরুষ কণ্ঠ।',
    subtitleEn: 'On-device Hindi male voice checkpoint (hi_IN-rohan-medium.onnx).',
    qualityLabel: 'Hindi Male',
    approxSizeMb: 63,
    piperModelFilename: 'hi_IN-rohan-medium.onnx',
    piperConfigFilename: 'hi_IN-rohan-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx.json?download=true',
    sampleTextBn: 'नमस्ते दोस्तों! आज हम बिना किसी API के ऑफ़लाइन वॉइस बनाएंगे।',
    sampleTextEn: 'नमस्ते दोस्तों! आज हम बिना किसी API के ऑफ़लाइन वॉइस बनाएंगे।',
    pitch: 0.92,
    rate: 0.96,
    dspPreset: 'deep',
    mixer: { pitchScale: 0.94, bassPunch: 68, reverbPct: 26, echoPct: 10 },
  },
  {
    id: 'fx-robot-ai',
    category: 'fx',
    langTag: 'bn-BD',
    engineLabel: 'Studio DSP',
    nameBn: 'রোবোটিক AI ভয়েস মডেল (বাংলা / EN / HI)',
    nameEn: 'Cybernetic AI Robot Model',
    subtitleBn: 'গেমিং ও সাই-ফাই এডিটের জন্য রোবোটিক ডিজিটাল ভয়েস DSP প্রোফাইল।',
    subtitleEn: 'Metallic ring-modulated voice DSP profile.',
    qualityLabel: 'AI Robot FX',
    approxSizeMb: 1,
    piperModelFilename: 'bn_BD-google-medium.onnx',
    piperConfigFilename: 'bn_BD-google-medium.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx.json?download=true',
    sampleTextBn: 'সিস্টেম অনলাইন। অরিজিনাল অডিও প্রসেসিং শুরু হয়েছে।',
    sampleTextEn: 'System online. Zero-cost offline audio engine ready.',
    pitch: 0.78,
    rate: 0.95,
    dspPreset: 'robot',
    mixer: { pitchScale: 0.94, bassPunch: 50, reverbPct: 28, echoPct: 24 },
  },
];

const MODEL_DB_NAME = 'chromatypestudio_voice_models_db';
const MODEL_STORE_NAME = 'downloaded_models';
const MODEL_FILES_STORE = 'model_files';
const MODEL_DB_VERSION = 2;

function openModelDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(MODEL_DB_NAME, MODEL_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MODEL_STORE_NAME)) {
        db.createObjectStore(MODEL_STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(MODEL_FILES_STORE)) {
        db.createObjectStore(MODEL_FILES_STORE, { keyPath: 'filename' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveFileToOpfs(filename: string, bytes: Uint8Array): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return false;
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper_models', { create: true });
    const fileHandle = await dir.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    const cleanCopy = new Uint8Array(bytes.byteLength);
    cleanCopy.set(bytes);
    await writable.write(cleanCopy.buffer);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

async function removeFileFromOpfs(filename: string): Promise<void> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return;
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper_models', { create: false });
    await dir.removeEntry(filename);
  } catch {
    // ignore if absent
  }
}

async function saveFileToIndexedDb(filename: string, bytes: Uint8Array): Promise<void> {
  const db = await openModelDb();
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: 'application/octet-stream',
  });
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MODEL_FILES_STORE, 'readwrite');
    tx.objectStore(MODEL_FILES_STORE).put({ filename, blob, savedAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function removeFileFromIndexedDb(filename: string): Promise<void> {
  try {
    const db = await openModelDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MODEL_FILES_STORE, 'readwrite');
      tx.objectStore(MODEL_FILES_STORE).delete(filename);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

async function fetchBinaryWithProgress(
  targetUrl: string,
  signal: AbortSignal | undefined,
  onChunk: (loaded: number, total: number) => void,
): Promise<Uint8Array> {
  const tryUrls = [
    targetUrl,
    apiUrl(`/api/proxy-media?inline=1&url=${encodeURIComponent(targetUrl)}`),
  ];

  let lastErr: unknown = null;
  for (const candidate of tryUrls) {
    try {
      const res = await fetch(candidate, { signal });
      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status}`);
        continue;
      }
      const total = Number(res.headers.get('content-length') || 0);
      if (!res.body) {
        const buf = new Uint8Array(await res.arrayBuffer());
        onChunk(buf.byteLength, total || buf.byteLength);
        return buf;
      }
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let loaded = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          loaded += value.byteLength;
          onChunk(loaded, total);
        }
      }
      const out = new Uint8Array(loaded);
      let offset = 0;
      for (const chunk of chunks) {
        out.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return out;
    } catch (err) {
      if (signal?.aborted) throw err;
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Model download failed');
}

export async function listDownloadedVoiceModels(): Promise<StoredVoiceModelRecord[]> {
  const map = new Map<string, StoredVoiceModelRecord>();

  if (typeof indexedDB !== 'undefined') {
    try {
      const db = await openModelDb();
      const idbList = await new Promise<StoredVoiceModelRecord[]>((resolve, reject) => {
        const tx = db.transaction(MODEL_STORE_NAME, 'readonly');
        const req = tx.objectStore(MODEL_STORE_NAME).getAll();
        req.onsuccess = () => resolve((req.result as StoredVoiceModelRecord[]) || []);
        req.onerror = () => reject(req.error);
      });
      for (const rec of idbList) {
        if (!rec?.id || !rec.piperModelFilename || !Number(rec.sizeBytes)) {
          continue;
        }
        map.set(rec.id, {
          ...rec,
          storageType: rec.storageType || 'indexeddb',
          sizeBytes: Number(rec.sizeBytes || 0),
          version: Number(rec.version || 2),
        });
      }
    } catch {
      // ignore
    }
  }

  // Reconcile with native Android filesystem (filesDir/piper_models/*.onnx)
  const bridge = getAndroidNativeBridge();
  if (bridge?.isNativeAndroid?.() && typeof bridge.listLocalPiperModelsJson === 'function') {
    try {
      const localFiles = JSON.parse(bridge.listLocalPiperModelsJson() || '[]') as Array<{
        filename?: string;
        sizeBytes?: number;
      }>;
      for (const lf of localFiles) {
        if (!lf.filename) continue;
        for (const pack of AVAILABLE_VOICE_MODEL_PACKS) {
          if (pack.piperModelFilename === lf.filename && !map.has(pack.id)) {
            map.set(pack.id, {
              id: pack.id,
              downloadedAt: Date.now(),
              langTag: pack.langTag,
              piperModelFilename: pack.piperModelFilename,
              piperConfigFilename: pack.piperConfigFilename,
              sizeBytes: Number(lf.sizeBytes || 0),
              storageType: 'android-fs',
              version: 2,
            });
          }
        }
      }
    } catch {
      // ignore
    }
  }

  return Array.from(map.values());
}

export async function downloadVoiceModelPack(
  model: VoiceModelPack,
  onProgress?: (info: ModelDownloadProgress) => void,
  signal?: AbortSignal,
): Promise<StoredVoiceModelRecord> {
  const nativeBridge = getAndroidNativeBridge();
  let sizeBytes = 0;
  let storageType: StoredVoiceModelRecord['storageType'] = 'indexeddb';

  if (
    nativeBridge?.isNativeAndroid?.() &&
    typeof nativeBridge.downloadPiperModelFiles === 'function'
  ) {
    storageType = 'android-fs';
    sizeBytes = await new Promise<number>((resolve, reject) => {
      const win = window as unknown as {
        __onChromaModelDownloadProgress?: (
          id: string,
          pct: number,
          written: number,
          total: number,
        ) => void;
        __onChromaModelDownloadDone?: (id: string, filename: string, bytes: number) => void;
        __onChromaModelDownloadError?: (id: string, errMsg: string) => void;
      };
      const prevProg = win.__onChromaModelDownloadProgress;
      const prevDone = win.__onChromaModelDownloadDone;
      const prevErr = win.__onChromaModelDownloadError;

      const cleanup = () => {
        win.__onChromaModelDownloadProgress = prevProg;
        win.__onChromaModelDownloadDone = prevDone;
        win.__onChromaModelDownloadError = prevErr;
      };

      win.__onChromaModelDownloadProgress = (id, pct, written, total) => {
        if (id === model.id) {
          onProgress?.({ pct, downloadedBytes: written, totalBytes: total, stage: 'onnx' });
        } else {
          prevProg?.(id, pct, written, total);
        }
      };
      win.__onChromaModelDownloadDone = (id, _fname, bytes) => {
        if (id === model.id) {
          cleanup();
          resolve(bytes);
        } else {
          prevDone?.(id, _fname, bytes);
        }
      };
      win.__onChromaModelDownloadError = (id, errMsg) => {
        if (id === model.id) {
          cleanup();
          reject(new Error(errMsg || 'Android Piper download failed'));
        } else {
          prevErr?.(id, errMsg);
        }
      };

      if (signal) {
        signal.addEventListener('abort', () => {
          cleanup();
          reject(new DOMException('Aborted', 'AbortError'));
        });
      }

      onProgress?.({ pct: 2, downloadedBytes: 0, totalBytes: 0, stage: 'config' });
      const started = nativeBridge.downloadPiperModelFiles?.(
        model.id,
        model.piperOnnxUrl,
        model.piperConfigUrl,
        model.piperModelFilename,
        model.piperConfigFilename,
      );
      if (!started) {
        cleanup();
        reject(new Error('Could not start Android Piper model download'));
      }
    });
  } else {
    onProgress?.({ pct: 2, downloadedBytes: 0, totalBytes: 0, stage: 'config' });
    const configBytes = await fetchBinaryWithProgress(model.piperConfigUrl, signal, () => {});
    const onnxBytes = await fetchBinaryWithProgress(
      model.piperOnnxUrl,
      signal,
      (loaded, total) => {
        const expectedTotal = total > 0 ? total : model.approxSizeMb * 1024 * 1024;
        const pct = Math.min(96, Math.max(4, Math.round((loaded / expectedTotal) * 95)));
        onProgress?.({ pct, downloadedBytes: loaded, totalBytes: total, stage: 'onnx' });
      },
    );

    onProgress?.({ pct: 98, downloadedBytes: onnxBytes.byteLength, totalBytes: onnxBytes.byteLength, stage: 'saving' });
    sizeBytes = onnxBytes.byteLength + configBytes.byteLength;

    const savedCfgOpfs = await saveFileToOpfs(model.piperConfigFilename, configBytes);
    const savedOnnxOpfs = await saveFileToOpfs(model.piperModelFilename, onnxBytes);
    if (savedCfgOpfs && savedOnnxOpfs) {
      storageType = 'opfs';
    } else {
      await saveFileToIndexedDb(model.piperConfigFilename, configBytes);
      await saveFileToIndexedDb(model.piperModelFilename, onnxBytes);
      storageType = 'indexeddb';
    }
  }

  const record: StoredVoiceModelRecord = {
    id: model.id,
    downloadedAt: Date.now(),
    langTag: model.langTag,
    piperModelFilename: model.piperModelFilename,
    piperConfigFilename: model.piperConfigFilename,
    sizeBytes,
    storageType,
    version: 2,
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

  onProgress?.({ pct: 100, downloadedBytes: sizeBytes, totalBytes: sizeBytes, stage: 'saving' });
  return record;
}

export async function removeDownloadedVoiceModel(model: VoiceModelPack): Promise<void> {
  const bridge = getAndroidNativeBridge();
  if (bridge?.isNativeAndroid?.() && typeof bridge.deleteLocalPiperModel === 'function') {
    bridge.deleteLocalPiperModel(model.piperModelFilename, model.piperConfigFilename);
  }
  await removeFileFromOpfs(model.piperModelFilename);
  await removeFileFromOpfs(model.piperConfigFilename);
  await removeFileFromIndexedDb(model.piperModelFilename);
  await removeFileFromIndexedDb(model.piperConfigFilename);

  if (typeof indexedDB !== 'undefined') {
    const db = await openModelDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MODEL_STORE_NAME, 'readwrite');
      tx.objectStore(MODEL_STORE_NAME).delete(model.id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
