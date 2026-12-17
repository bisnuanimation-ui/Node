import { apiUrl } from './apiUrl';
import { getAndroidNativeBridge } from './galleryStore';
import { VoiceDspPreset } from './sfxSynth';

export type VoiceModelCategory = 'ultra' | 'en' | 'hi';

export interface VoiceModelPack {
  id: string;
  category: VoiceModelCategory;
  langTag: 'en-US' | 'hi-IN';
  engineLabel:
    | 'Piper ONNX + Device TTS'
    | 'Kokoro-82M Neural ONNX'
    | 'XTTS-v2 Studio Ultra';
  isHeavyPro?: boolean;
  minRamGb?: number;
  minStorageMb?: number;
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

export interface DeviceComputeCapabilities {
  platform: 'android' | 'web';
  cpuCores: number;
  abi: string;
  totalRamGb: number | null;
  availRamMb: number | null;
  freeStorageMb: number | null;
  acceleratorLabel: string;
  canRunHeavy1Gb: boolean;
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
    id: 'xtts-v2-ultra',
    category: 'ultra',
    langTag: 'hi-IN',
    engineLabel: 'XTTS-v2 Studio Ultra',
    isHeavyPro: true,
    minRamGb: 6,
    minStorageMb: 2100,
    nameBn: 'Coqui XTTS-v2 Studio Ultra (~1.87 GB)',
    nameEn: 'Coqui XTTS-v2 Studio Ultra (~1.87 GB)',
    subtitleBn:
      'সবচেয়ে পাওয়ারফুল মাল্টি-ল্যাঙ্গুয়েজ স্টুডিও ভয়েস ক্লোনিং মডেল (~১.৮৭ জিবি) — ৬GB+ RAM ও ফাস্ট CPU/NNAPI প্রসেসরের জন্য।',
    subtitleEn:
      'Flagship ~1.87 GB multi-language neural voice checkpoint (EN/HI & cloning). Uses device CPU/RAM storage.',
    qualityLabel: 'ULTRA ~1.8GB',
    approxSizeMb: 1870,
    piperModelFilename: 'xtts-v2-model.pth',
    piperConfigFilename: 'xtts-v2-config.json',
    piperOnnxUrl: 'https://huggingface.co/coqui/XTTS-v2/resolve/main/model.pth?download=true',
    piperConfigUrl: 'https://huggingface.co/coqui/XTTS-v2/resolve/main/config.json?download=true',
    sampleTextBn: 'नमस्ते और स्वागत है! स्टूडियो क्वालिटी ऑफ़लाइन न्यूरोल वॉइस इंजन तैयार है।',
    sampleTextEn: 'Studio-grade flagship offline neural synthesis initialized on device compute.',
    pitch: 1.0,
    rate: 0.98,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 56, reverbPct: 24, echoPct: 8 },
  },
  {
    id: 'kokoro-82m-fp32-pro',
    category: 'en',
    langTag: 'en-US',
    engineLabel: 'Kokoro-82M Neural ONNX',
    isHeavyPro: true,
    minRamGb: 4,
    minStorageMb: 450,
    nameBn: 'Kokoro-82M FP32 Studio Neural (326 MB)',
    nameEn: 'Kokoro-82M FP32 Studio Neural (326 MB)',
    subtitleBn:
      'ফুল-প্রিসিশন ৩২-বিট Kokoro নিউরাল ONNX — মানুষের মতো ন্যাচারাল ইংরেজি ও হিন্দি ভয়েসের জন্য সেরা।',
    subtitleEn:
      'Full-precision 82M neural ONNX weights (model.onnx) for human-like studio speech using local CPU/GPU.',
    qualityLabel: 'PRO 326MB',
    approxSizeMb: 326,
    piperModelFilename: 'kokoro-82m-fp32.onnx',
    piperConfigFilename: 'kokoro-82m-config.json',
    piperOnnxUrl:
      'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/config.json?download=true',
    sampleTextBn: 'Experience studio-grade natural neural voiceover rendered offline on your phone CPU.',
    sampleTextEn: 'Experience studio-grade natural neural voiceover rendered offline on your phone CPU.',
    pitch: 1.0,
    rate: 1.0,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 50, reverbPct: 20, echoPct: 6 },
  },
  {
    id: 'kokoro-82m-fp16-pro',
    category: 'hi',
    langTag: 'hi-IN',
    engineLabel: 'Kokoro-82M Neural ONNX',
    isHeavyPro: true,
    minRamGb: 3,
    minStorageMb: 260,
    nameBn: 'Kokoro-82M FP16 Mobile HD (169 MB)',
    nameEn: 'Kokoro-82M FP16 Mobile HD (169 MB)',
    subtitleBn:
      'ফোনের NPU/GPU-তে দ্রুত চলার জন্য অপ্টিমাইজড ১৬-বিট Kokoro-82M (ইংরেজি ও হিন্দি সাপোর্ট)।',
    subtitleEn:
      'Mobile hardware-accelerated FP16 Kokoro-82M ONNX (model_fp16.onnx) with Hindi & English support.',
    qualityLabel: 'HD 169MB',
    approxSizeMb: 169,
    piperModelFilename: 'kokoro-82m-fp16.onnx',
    piperConfigFilename: 'kokoro-82m-config.json',
    piperOnnxUrl:
      'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_fp16.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/config.json?download=true',
    sampleTextBn: 'नमस्ते! मोबाइल प्रोसेसर पर तेज़ और क्रिस्प ऑफ़लाइन वॉइस जेनरेटर तैयार है।',
    sampleTextEn: 'Fast GPU and ARM64 neural voice synthesis ready directly on your phone.',
    pitch: 1.0,
    rate: 1.0,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 48, reverbPct: 18, echoPct: 6 },
  },
  {
    id: 'piper-lessac-high-pro',
    category: 'en',
    langTag: 'en-US',
    engineLabel: 'Piper ONNX + Device TTS',
    isHeavyPro: true,
    minRamGb: 2,
    minStorageMb: 180,
    nameBn: 'Piper Lessac High Quality 22kHz (114 MB)',
    nameEn: 'Piper Lessac High Quality 22kHz (114 MB)',
    subtitleBn:
      'পাইপার হাই-কোয়ালিটি হেভি প্যাক (en_US-lessac-high.onnx) — অডিওবুক ও ইউটিউব ডাবিংয়ের জন্য।',
    subtitleEn:
      'High-fidelity 22kHz Piper neural checkpoint tuned for crisp documentaries and narration.',
    qualityLabel: 'HIGH 114MB',
    approxSizeMb: 114,
    piperModelFilename: 'en_US-lessac-high.onnx',
    piperConfigFilename: 'en_US-lessac-high.onnx.json',
    piperOnnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/high/en_US-lessac-high.onnx?download=true',
    piperConfigUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/high/en_US-lessac-high.onnx.json?download=true',
    sampleTextBn: 'Crystal-clear studio narration rendered offline at zero server cost.',
    sampleTextEn: 'Crystal-clear studio narration rendered offline at zero server cost.',
    pitch: 0.98,
    rate: 0.98,
    dspPreset: 'studio',
    mixer: { pitchScale: 1.0, bassPunch: 54, reverbPct: 22, echoPct: 8 },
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

function canUseOpfs(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.storage?.getDirectory === 'function';
}

async function streamUrlToOpfs(
  targetUrl: string,
  filename: string,
  signal: AbortSignal | undefined,
  onChunk: (loaded: number, total: number) => void,
): Promise<number> {
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle('piper_models', { create: true });
  const tryUrls = [
    targetUrl,
    apiUrl(`/api/proxy-media?inline=1&url=${encodeURIComponent(targetUrl)}`),
  ];

  let lastErr: unknown = null;
  for (const candidate of tryUrls) {
    let writable: FileSystemWritableFileStream | null = null;
    try {
      const res = await fetch(candidate, { signal });
      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status}`);
        continue;
      }
      const total = Number(res.headers.get('content-length') || 0);
      const fileHandle = await dir.getFileHandle(filename, { create: true });
      writable = await fileHandle.createWritable();

      if (!res.body) {
        const buf = new Uint8Array(await res.arrayBuffer());
        await writable.write(buf);
        await writable.close();
        writable = null;
        onChunk(buf.byteLength, total || buf.byteLength);
        return buf.byteLength;
      }

      const reader = res.body.getReader();
      let loaded = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          const cleanChunk = new Uint8Array(value.byteLength);
          cleanChunk.set(value);
          await writable.write(cleanChunk.buffer);
          loaded += value.byteLength;
          onChunk(loaded, total);
        }
      }
      await writable.close();
      writable = null;
      return loaded;
    } catch (err) {
      if (writable) {
        try {
          await writable.abort();
        } catch {
          // ignore
        }
      }
      await removeFileFromOpfs(filename);
      if (signal?.aborted) throw err;
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('OPFS stream download failed');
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

export async function getDeviceComputeCapabilities(): Promise<DeviceComputeCapabilities> {
  const nativeBridge = getAndroidNativeBridge();
  if (
    nativeBridge?.isNativeAndroid?.() &&
    typeof nativeBridge.getDeviceHardwareCapabilitiesJson === 'function'
  ) {
    try {
      const parsed = JSON.parse(nativeBridge.getDeviceHardwareCapabilitiesJson() || '{}') as {
        cpuCores?: number;
        abi?: string;
        totalRamMb?: number;
        availRamMb?: number;
        freeStorageMb?: number;
        nnapiAvailable?: boolean;
      };
      const cpuCores = Number(parsed.cpuCores || 4);
      const totalRamGb = parsed.totalRamMb
        ? Number((parsed.totalRamMb / 1024).toFixed(1))
        : null;
      const availRamMb = parsed.availRamMb ?? null;
      const freeStorageMb = parsed.freeStorageMb ?? null;
      const canRunHeavy1Gb =
        (totalRamGb === null || totalRamGb >= 3.5) &&
        (freeStorageMb === null || freeStorageMb >= 2200);

      return {
        platform: 'android',
        cpuCores,
        abi: parsed.abi || 'arm64-v8a',
        totalRamGb,
        availRamMb,
        freeStorageMb,
        acceleratorLabel: parsed.nnapiAvailable
          ? `Android NNAPI + ${parsed.abi || 'ARM64'} (${cpuCores}T)`
          : `${parsed.abi || 'ARM64'} Multi-Core (${cpuCores}T)`,
        canRunHeavy1Gb,
      };
    } catch {
      // fall through to web probe
    }
  }

  const cpuCores =
    typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : 4;
  const deviceMemory =
    typeof navigator !== 'undefined' && 'deviceMemory' in navigator
      ? Number((navigator as unknown as { deviceMemory?: number }).deviceMemory || 0)
      : 0;
  let freeStorageMb: number | null = null;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number') {
        const avail = Math.max(0, est.quota - Number(est.usage || 0));
        freeStorageMb = Math.round(avail / (1024 * 1024));
      }
    }
  } catch {
    // ignore
  }
  const hasWebGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
  const hasWasm = typeof WebAssembly === 'object';
  return {
    platform: 'web',
    cpuCores,
    abi: 'WASM',
    totalRamGb: deviceMemory > 0 ? deviceMemory : null,
    availRamMb: null,
    freeStorageMb,
    acceleratorLabel: hasWebGpu
      ? `WebGPU + WASM SIMD (${cpuCores} Threads)`
      : hasWasm
        ? `WASM CPU Multi-Thread (${cpuCores} Cores)`
        : `CPU (${cpuCores} Cores)`,
    canRunHeavy1Gb:
      (deviceMemory === 0 || deviceMemory >= 4) &&
      (freeStorageMb === null || freeStorageMb >= 2200),
  };
}

export async function listDownloadedVoiceModels(): Promise<StoredVoiceModelRecord[]> {
  const map = new Map<string, StoredVoiceModelRecord>();
  const validPackIds = new Set(AVAILABLE_VOICE_MODEL_PACKS.map((p) => p.id));
  const validFilenames = new Set(AVAILABLE_VOICE_MODEL_PACKS.map((p) => p.piperModelFilename));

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
        if (!rec?.id || !validPackIds.has(rec.id) || !rec.piperModelFilename || !Number(rec.sizeBytes)) {
          if (rec?.piperModelFilename && !validFilenames.has(rec.piperModelFilename)) {
            void removeFileFromOpfs(rec.piperModelFilename);
            if (rec.piperConfigFilename) void removeFileFromOpfs(rec.piperConfigFilename);
            void removeFileFromIndexedDb(rec.piperModelFilename);
            if (rec.piperConfigFilename) void removeFileFromIndexedDb(rec.piperConfigFilename);
          }
          if (rec?.id) {
            try {
              const delTx = db.transaction(MODEL_STORE_NAME, 'readwrite');
              delTx.objectStore(MODEL_STORE_NAME).delete(rec.id);
            } catch {
              // ignore
            }
          }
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

  // Reconcile with native Android filesystem (filesDir/piper_models/*.onnx|*.pth)
  const bridge = getAndroidNativeBridge();
  if (bridge?.isNativeAndroid?.() && typeof bridge.listLocalPiperModelsJson === 'function') {
    try {
      const localFiles = JSON.parse(bridge.listLocalPiperModelsJson() || '[]') as Array<{
        filename?: string;
        sizeBytes?: number;
      }>;
      for (const lf of localFiles) {
        if (!lf.filename) continue;
        if (!validFilenames.has(lf.filename)) {
          bridge.deleteLocalPiperModel?.(lf.filename, `${lf.filename}.json`);
          continue;
        }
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
          nativeBridge.cancelPiperModelDownload?.();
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
    // Check free browser storage quota before streaming heavy (>100MB) checkpoints
    if (model.approxSizeMb >= 100 && typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (typeof est.quota === 'number') {
          const freeMb = Math.floor((est.quota - Number(est.usage || 0)) / (1024 * 1024));
          if (freeMb > 0 && freeMb < model.approxSizeMb + 32) {
            throw new Error(
              `ব্রাউজার স্টোরেজে পর্যাপ্ত খালি জায়গা নেই (প্রয়োজন ${model.approxSizeMb} MB, খালি আছে ${freeMb} MB)।`,
            );
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('স্টোরেজে')) throw err;
      }
    }

    onProgress?.({ pct: 2, downloadedBytes: 0, totalBytes: 0, stage: 'config' });

    if (canUseOpfs()) {
      // Zero-RAM-overflow streaming directly to OPFS disk (safe for 326MB – 1.87GB files!)
      const cfgSize = await streamUrlToOpfs(
        model.piperConfigUrl,
        model.piperConfigFilename,
        signal,
        () => {},
      );
      const modelSize = await streamUrlToOpfs(
        model.piperOnnxUrl,
        model.piperModelFilename,
        signal,
        (loaded, total) => {
          const expectedTotal = total > 0 ? total : model.approxSizeMb * 1024 * 1024;
          const pct = Math.min(97, Math.max(4, Math.round((loaded / expectedTotal) * 95)));
          onProgress?.({ pct, downloadedBytes: loaded, totalBytes: total, stage: 'onnx' });
        },
      );
      sizeBytes = cfgSize + modelSize;
      storageType = 'opfs';
    } else {
      if (model.approxSizeMb > 500) {
        throw new Error(
          '১+ জিবির হেভি মডেল ব্রাউজারের OPFS বা Android APK ছাড়া RAM-এ সেভ করা সম্ভব নয়। Android APK বা আধুনিক Chrome ব্যবহার করুন।',
        );
      }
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
