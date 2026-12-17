import { SavedExportRecord } from '../types/studio';
import { apiUrl } from './apiUrl';

const DB_NAME = 'chromatypestudio_gallery_db';
const STORE_NAME = 'exports';
const DB_VERSION = 1;

export interface AndroidNativeBridgeApi {
  isNativeAndroid?: () => boolean;
  hasOverlayPermission?: () => boolean;
  openOverlaySettings?: () => void;
  hasUsageStatsPermission?: () => boolean;
  openUsageStatsSettings?: () => void;
  getInstalledAppsJson?: () => string;
  getOverlayConfigJson?: () => string;
  setConnectedAppsJson?: (packagesJson: string, onlyWhenConnected: boolean, paused: boolean) => void;
  startFloatingService?: () => void;
  openMiniWindowNow?: () => void;
  launchAppByPackage?: (packageName: string) => boolean;
  stopFloatingService?: () => void;
  canBrowseInOverlay?: () => boolean;
  openInAppBrowser?: (url: string) => void;
  requestRemoteApi?: (method: string, pathAndQuery: string, jsonBody: string) => string;
  saveBase64File?: (base64Data: string, filename: string, mimeType: string) => boolean;
  downloadUrlToGallery?: (fileUrl: string, filename: string, mimeType: string) => boolean;
  shareMediaUrl?: (fileUrl: string, filename: string, mimeType: string) => void;
  speakOfflineTts?: (
    text: string,
    langTag: string,
    pitch: number,
    rate: number,
    volume: number,
  ) => boolean;
  speakOfflineTtsWithVoice?: (
    text: string,
    voiceName: string,
    langTag: string,
    pitch: number,
    rate: number,
    volume: number,
  ) => boolean;
  synthesizeOfflineTtsToWav?: (
    text: string,
    langTag: string,
    pitch: number,
    rate: number,
    requestId: string,
  ) => boolean;
  synthesizeOfflineTtsWithVoiceToWav?: (
    text: string,
    voiceName: string,
    langTag: string,
    pitch: number,
    rate: number,
    requestId: string,
  ) => boolean;
  listOfflineVoiceModelsJson?: () => string;
  openVoiceModelDownloader?: () => boolean;
  downloadPiperModelFiles?: (
    modelId: string,
    onnxUrl: string,
    configUrl: string,
    onnxFilename: string,
    configFilename: string,
  ) => boolean;
  listLocalPiperModelsJson?: () => string;
  deleteLocalPiperModel?: (onnxFilename: string, configFilename: string) => boolean;
  cancelPiperModelDownload?: () => void;
  getDeviceHardwareCapabilitiesJson?: () => string;
  getBestVoiceModelInfo?: (langTag: string) => string;
  stopOfflineTts?: () => void;
}

export function getAndroidNativeBridge(): AndroidNativeBridgeApi | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { AndroidNativeBridge?: AndroidNativeBridgeApi }).AndroidNativeBridge;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveExportToGallery(record: SavedExportRecord): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listGalleryExports(): Promise<SavedExportRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result as SavedExportRecord[]) || [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteGalleryExport(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function getVideoMimeType(filename: string, fallbackType?: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  return fallbackType || 'video/mp4';
}

function readBlobAsBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const commaIdx = reader.result.indexOf(',');
        resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
      } else {
        reject(new Error('Failed to read file bytes'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

export async function triggerFileDownload(blob: Blob, filename: string): Promise<boolean> {
  const mimeType = getVideoMimeType(filename, blob.type);
  const typedBlob = blob.type === mimeType ? blob : new Blob([blob], { type: mimeType });
  const nativeBridge = getAndroidNativeBridge();

  if (nativeBridge) {
    // Prefer server-cached streaming URL download for reliable large-file MediaStore writes in Android APK
    if (typeof nativeBridge.downloadUrlToGallery === 'function') {
      try {
        const cacheRes = await fetch(
          apiUrl(`/api/cache-download?filename=${encodeURIComponent(filename)}`),
          {
            method: 'POST',
            body: typedBlob,
          },
        );
        if (cacheRes.ok) {
          const payload = (await cacheRes.json()) as { downloadUrl?: string };
          if (payload.downloadUrl) {
            const absUrl = payload.downloadUrl.startsWith('http')
              ? payload.downloadUrl
              : apiUrl(payload.downloadUrl);
            nativeBridge.downloadUrlToGallery(absUrl, filename, mimeType);
            return true;
          }
        }
      } catch {
        // Fall through to base64 bridge when offline
      }
    }

    if (typeof nativeBridge.saveBase64File === 'function') {
      const base64 = await readBlobAsBase64(typedBlob);
      return Boolean(nativeBridge.saveBase64File(base64, filename, mimeType));
    }
  }

  const url = URL.createObjectURL(typedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}

export async function downloadVideoSafely(blob: Blob, filename: string): Promise<boolean> {
  return triggerFileDownload(blob, filename);
}

export async function downloadDataUrlSafely(dataUrl: string, filename: string): Promise<boolean> {
  const nativeBridge = getAndroidNativeBridge();
  const mimeType = getVideoMimeType(filename, 'image/jpeg');

  if (nativeBridge && typeof nativeBridge.saveBase64File === 'function') {
    if (dataUrl.startsWith('data:')) {
      return Boolean(nativeBridge.saveBase64File(dataUrl, filename, mimeType));
    }
    if (typeof nativeBridge.downloadUrlToGallery === 'function') {
      nativeBridge.downloadUrlToGallery(dataUrl, filename, mimeType);
      return true;
    }
  }

  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return triggerFileDownload(blob, filename);
}

export async function shareVideoFileToApps(
  blob: Blob,
  filename: string,
  title?: string,
): Promise<'shared' | 'unsupported' | 'cancelled'> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  const mimeType = getVideoMimeType(filename, blob.type);
  const file = new File([blob], filename, { type: mimeType });
  if (typeof navigator.canShare === 'function' && !navigator.canShare({ files: [file] })) {
    return 'unsupported';
  }
  try {
    await navigator.share({
      files: [file],
      title: title || 'ChromaType Video Effect',
    });
    return 'shared';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export async function shareOrSaveToDeviceGallery(
  blob: Blob,
  filename: string,
): Promise<'shared' | 'downloaded'> {
  await triggerFileDownload(blob, filename);
  return 'downloaded';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
