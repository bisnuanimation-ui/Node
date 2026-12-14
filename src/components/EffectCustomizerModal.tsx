import {
  Check,
  Code2,
  Download,
  Film,
  ImagePlus,
  RotateCcw,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { ANIMATION_TEMPLATES, AUDIO_PRESETS, FONT_OPTIONS } from '../data/presets';
import {
  ExportProgress,
  ExportResult,
  exportHtmlEffectWithFfmpeg,
} from '../engine/videoExporter';
import {
  AdminMotionTemplateRecord,
  AnimationTemplateId,
  AspectRatio,
  AudioPresetId,
  BackgroundModelId,
  ExportFormatOption,
  ExportQuality,
  SavedExportRecord,
  StudioLang,
} from '../types/studio';
import {
  ALL_BACKGROUND_SWATCHES,
  getBackgroundModelById,
  ICONIC_BACKGROUND_MODELS,
} from '../utils/backgroundModels';
import { downloadVideoSafely, formatFileSize, shareVideoFileToApps } from '../utils/galleryStore';
import {
  buildCustomizableEffectDocument,
  extractDefaultTextFromHtml,
  extractEditableElementsFromHtml,
  extractEditableMediaSlotsFromHtml,
} from '../utils/htmlEffectBuilder';

interface EffectCustomizerModalProps {
  lang: StudioLang;
  effect: AdminMotionTemplateRecord | null;
  compact?: boolean;
  onClose: () => void;
  onSaveExportedRecord: (record: SavedExportRecord) => Promise<void>;
  onEditCodeInAdmin?: (effect: AdminMotionTemplateRecord) => void;
}

const TEXT_SWATCH_COLORS = ['#FFE600', '#FFFFFF', '#FF5733', '#00E5FF', '#FF3B8B', '#111827'];

export function EffectCustomizerModal({
  lang,
  effect,
  compact = false,
  onClose,
  onSaveExportedRecord,
  onEditCodeInAdmin,
}: EffectCustomizerModalProps) {
  const [customText, setCustomText] = useState<string>('');
  const [slotTexts, setSlotTexts] = useState<Record<string, string>>({});
  const [slotMediaUrls, setSlotMediaUrls] = useState<Record<string, string>>({});
  const [fontId, setFontId] = useState<string>(FONT_OPTIONS[0].id);
  const [textColor, setTextColor] = useState<string>('#FFE600');
  const [fontSize, setFontSize] = useState<number>(64);
  const [motionModel, setMotionModel] = useState<'original' | AnimationTemplateId>('original');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [durationSec, setDurationSec] = useState<number>(2);
  const [exportQuality, setExportQuality] = useState<ExportQuality>('720p');
  const [backgroundModel, setBackgroundModel] = useState<BackgroundModelId>('solid-color');
  const [customBgColor, setCustomBgColor] = useState<string>('#000000');
  const [audioPresetId, setAudioPresetId] = useState<Exclude<AudioPresetId, 'custom'>>('whoosh-pop');

  const [replaySeed, setReplaySeed] = useState<number>(0);

  const [isRendering, setIsRendering] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [renderResult, setRenderResult] = useState<ExportResult | null>(null);
  const [resultBlobUrl, setResultBlobUrl] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!renderResult?.blob) {
      setResultBlobUrl('');
      return;
    }
    const url = URL.createObjectURL(renderResult.blob);
    setResultBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [renderResult]);

  const editableSlots = useMemo(
    () => (effect ? extractEditableElementsFromHtml(effect.htmlCode) : []),
    [effect],
  );

  const editableMediaSlots = useMemo(
    () => (effect ? extractEditableMediaSlotsFromHtml(effect.htmlCode) : []),
    [effect],
  );

  useEffect(() => {
    if (!effect) return;
    const slots = extractEditableElementsFromHtml(effect.htmlCode);
    const initialSlots: Record<string, string> = {};
    slots.forEach((slot) => {
      initialSlots[slot.slotId] = '';
    });
    setSlotTexts(initialSlots);
    setSlotMediaUrls({});
    setCustomText('');
    setAspectRatio(effect.aspectRatio || '9:16');
    setMotionModel('original');
    setSpeedMultiplier(1);
    setRenderResult(null);
    setRenderError(null);
    setSaveFeedback(null);
    setReplaySeed((s) => s + 1);
  }, [effect]);

  const activeFont = useMemo(
    () => FONT_OPTIONS.find((f) => f.id === fontId) ?? FONT_OPTIONS[0],
    [fontId],
  );

  const activeBgModel = useMemo(() => getBackgroundModelById(backgroundModel), [backgroundModel]);

  const srcDoc = useMemo(() => {
    if (!effect) return '';
    return buildCustomizableEffectDocument(effect.htmlCode, effect.cssCode, effect.jsCode, {
      customText,
      slotTexts,
      slotMediaUrls,
      fontFamily: activeFont.family,
      textColor,
      fontSize: Math.max(22, Math.round(fontSize * (compact ? 0.52 : 0.65))),
      photoUrl: null,
      motionModel,
      speedMultiplier,
    });
  }, [
    effect,
    customText,
    slotTexts,
    slotMediaUrls,
    activeFont.family,
    textColor,
    fontSize,
    motionModel,
    speedMultiplier,
    compact,
  ]);

  if (!effect) return null;

  const handleUploadCodeMediaSlot = (slotId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        setSlotMediaUrls((prev) => ({ ...prev, [slotId]: dataUrl }));
        setReplaySeed((s) => s + 1);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const triggerDownloadWithFeedback = async (blob: Blob, filename: string) => {
    const ok = await downloadVideoSafely(blob, filename);
    setSaveFeedback(
      ok
        ? lang === 'bn'
          ? 'গ্যালারিতে সেভ হয়েছে!'
          : 'Saved to Gallery!'
        : lang === 'bn'
          ? 'ডাউনলোড শুরু হয়েছে'
          : 'Download started',
    );
  };

  const handleRenderVideo = async () => {
    if (isRendering) return;
    const exportOption: ExportFormatOption =
      backgroundModel === 'alpha' ? 'webm-alpha' : 'mp4-custom';

    const targetFps = durationSec <= 2 ? 20 : 24;
    setIsRendering(true);
    setRenderError(null);
    setSaveFeedback(null);
    setRenderResult(null);
    setProgress({ phase: 'fonts', currentFrame: 0, totalFrames: Math.round(durationSec * targetFps) });

    const primarySlotId = editableSlots[0]?.slotId;
    const resolvedPrimaryText =
      customText.trim() || editableSlots[0]?.defaultText || extractDefaultTextFromHtml(effect.htmlCode);

    const resolvedMultiSectionText = (() => {
      if (editableSlots.length <= 1) return resolvedPrimaryText;
      const parts = editableSlots.map((slot, idx) => {
        if (idx === 0 && primarySlotId) {
          return (slotTexts[primarySlotId] ?? customText).trim() || slot.defaultText;
        }
        return (slotTexts[slot.slotId] ?? '').trim() || slot.defaultText;
      });
      return parts.join('\n');
    })();

    try {
      const { result, configSnapshot } = await exportHtmlEffectWithFfmpeg(
        {
          title: effect.title,
          text: resolvedMultiSectionText,
          customText,
          slotTexts,
          slotMediaUrls,
          fontId,
          textColor,
          fontSize,
          motionModel,
          speedMultiplier,
          aspectRatio,
          exportQuality,
          fps: targetFps,
          durationSec,
          exportOption,
          backgroundModel,
          customBgColor,
          photoUrl: null,
          audioPresetId,
          htmlCode: effect.htmlCode,
          cssCode: effect.cssCode,
          jsCode: effect.jsCode,
        },
        (prog) => setProgress(prog),
      );

      setRenderResult(result);

      try {
        await triggerDownloadWithFeedback(result.blob, result.filename);
      } catch {
        // Manual download button remains available
      }

      const cleanTitle =
        (customText.split('\n')[0] || effect.title || 'HTML Effect').trim().slice(0, 32);

      const record: SavedExportRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        createdAt: Date.now(),
        format: result.format,
        backgroundMode: result.backgroundUsed,
        width: result.width,
        height: result.height,
        fps: result.fps,
        durationSec: result.durationSec,
        sizeBytes: result.sizeBytes,
        renderMs: result.renderMs,
        hasAudio: result.hasAudio,
        blob: result.blob,
        configSnapshot,
      };

      await onSaveExportedRecord(record);
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : 'Failed to render video.');
    } finally {
      setIsRendering(false);
    }
  };

  const handleShareToEditors = async () => {
    if (!renderResult) return;
    const status = await shareVideoFileToApps(
      renderResult.blob,
      renderResult.filename,
      effect.title,
    );
    if (status === 'shared') {
      setSaveFeedback(lang === 'bn' ? 'এডিটরে পাঠানো হয়েছে!' : 'Sent to editor!');
    } else if (status === 'unsupported') {
      await triggerDownloadWithFeedback(renderResult.blob, renderResult.filename);
    }
  };

  const pct =
    progress && progress.totalFrames > 0
      ? Math.round((progress.currentFrame / progress.totalFrames) * 100)
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={effect.title}
      className={
        compact
          ? 'fixed inset-0 z-50 flex flex-col bg-[#07090D]'
          : 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 backdrop-blur-md'
      }
    >
      <div
        className={
          compact
            ? 'flex h-full w-full flex-col overflow-hidden bg-[#07090D]'
            : 'glass-card flex max-h-[94vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-3xl shadow-2xl'
        }
      >
        {/* Clean Minimal Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5 sm:px-5 sm:py-3">
          <h2 className="truncate font-display text-sm sm:text-base font-bold text-white">
            {effect.title}
          </h2>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setReplaySeed((s) => s + 1)}
              aria-label="Replay"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#C9D1D9] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            {onEditCodeInAdmin && (
              <button
                type="button"
                onClick={() => onEditCodeInAdmin(effect)}
                aria-label="Code"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FF5733]"
              >
                <Code2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#C9D1D9] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className={
            compact
              ? 'flex-1 overflow-y-auto p-3 space-y-3'
              : 'grid flex-1 grid-cols-1 lg:grid-cols-12 gap-4 overflow-y-auto p-3.5 sm:p-5'
          }
        >
          {/* Preview Stage */}
          <div className={compact ? '' : 'lg:col-span-5'}>
            <div className="flex items-center justify-center rounded-2xl border border-white/[0.08] bg-[#05070A] p-2.5">
              <div
                className={`relative overflow-hidden rounded-xl border border-white/10 ${
                  activeBgModel.isAlpha ? 'alpha-checkerboard' : ''
                }`}
                style={{
                  ...activeBgModel.getPreviewStyle(customBgColor),
                  aspectRatio:
                    aspectRatio === '9:16'
                      ? '9 / 16'
                      : aspectRatio === '16:9'
                        ? '16 / 9'
                        : '1 / 1',
                  height:
                    aspectRatio === '16:9'
                      ? 'auto'
                      : compact
                        ? '195px'
                        : 'clamp(230px, 40vh, 380px)',
                  width: aspectRatio === '16:9' ? '100%' : 'auto',
                  maxWidth: '100%',
                }}
              >
                <iframe
                  key={`${effect.id}-${replaySeed}`}
                  title="Effect Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={srcDoc}
                  className="h-full w-full border-0 bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Compact Controls */}
          <div className={compact ? 'space-y-3' : 'lg:col-span-7 space-y-3.5'}>
            {/* Text Input Section */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 space-y-2.5">
              <textarea
                id="fx-custom-text-input"
                rows={2}
                value={customText}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomText(val);
                  const primaryId = editableSlots[0]?.slotId;
                  if (primaryId) {
                    setSlotTexts((prev) => ({ ...prev, [primaryId]: val }));
                  }
                }}
                placeholder={
                  editableSlots[0]?.defaultText ||
                  (lang === 'bn' ? 'টেক্সট লিখুন...' : 'Type text...')
                }
                className="w-full resize-none rounded-xl border border-white/10 bg-[#05070A]/80 p-2.5 text-sm text-white placeholder-[#6E7681] focus:border-[#FF5733] focus:outline-none"
              />

              {editableSlots.slice(1).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                  {editableSlots.slice(1).map((slot, idx) => (
                    <input
                      key={slot.slotId}
                      type="text"
                      value={slotTexts[slot.slotId] ?? ''}
                      onChange={(e) =>
                        setSlotTexts((prev) => ({
                          ...prev,
                          [slot.slotId]: e.target.value,
                        }))
                      }
                      placeholder={
                        lang === 'bn'
                          ? `লাইন ${idx + 2}: ${slot.defaultText}`
                          : `${slot.label}: ${slot.defaultText}`
                      }
                      className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#05070A]/80 px-3 text-xs text-white placeholder-[#6E7681] focus:border-[#FF5733] focus:outline-none"
                    />
                  ))}
                </div>
              )}

              {editableMediaSlots.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {editableMediaSlots.map((media, idx) => {
                    const uploadedSrc = slotMediaUrls[media.slotId];
                    return (
                      <div
                        key={media.slotId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#05070A]/80 p-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {uploadedSrc ? (
                            <img
                              src={uploadedSrc}
                              alt={media.label}
                              className="h-7 w-7 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <ImagePlus className="h-4 w-4 shrink-0 text-[#8B949E]" />
                          )}
                          <span className="truncate text-[11px] text-[#E6EDF3]">
                            {lang === 'bn' ? `ছবি ${idx + 1}` : media.label}
                          </span>
                        </div>
                        <label className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/20">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadCodeMediaSlot(media.slotId, e)}
                            className="hidden"
                          />
                          <span>{uploadedSrc ? (lang === 'bn' ? 'বদলান' : 'Swap') : lang === 'bn' ? 'বসান' : 'Pick'}</span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Compact Background Models + Swatches (Zero noisy direction copy) */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 space-y-2.5">
              <div className="grid grid-cols-4 gap-1.5">
                {ICONIC_BACKGROUND_MODELS.map((model) => {
                  const selected = backgroundModel === model.id;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => setBackgroundModel(model.id)}
                      className={`overflow-hidden rounded-xl border text-left transition-all ${
                        selected
                          ? 'border-[#FF5733] ring-1 ring-[#FF5733]'
                          : 'border-white/[0.08] hover:border-white/25'
                      }`}
                    >
                      <div
                        className={`h-6 w-full ${model.isAlpha ? 'alpha-checkerboard' : ''}`}
                        style={model.getPreviewStyle(customBgColor)}
                      />
                      <div className="bg-[#080B10] px-1.5 py-1 text-center">
                        <span className="block truncate text-[10px] font-medium text-white">
                          {lang === 'bn' ? model.nameBn : model.nameEn}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {ALL_BACKGROUND_SWATCHES.map((sw) => {
                  const isActiveSwatch =
                    backgroundModel === 'solid-color' &&
                    customBgColor.toUpperCase() === sw.hex;
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      title={lang === 'bn' ? sw.labelBn : sw.labelEn}
                      onClick={() => {
                        setCustomBgColor(sw.hex);
                        setBackgroundModel('solid-color');
                      }}
                      className={`h-6 w-6 rounded-full border transition-transform ${
                        isActiveSwatch
                          ? 'scale-110 border-white ring-2 ring-[#FF5733]'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
                <label className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2 text-[10px] text-white hover:border-[#FF5733]">
                  <input
                    type="color"
                    value={customBgColor}
                    onChange={(e) => {
                      setCustomBgColor(e.target.value);
                      setBackgroundModel('solid-color');
                    }}
                    aria-label="Pick color"
                    className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span>{lang === 'bn' ? 'রঙ' : 'Color'}</span>
                </label>
              </div>
            </div>

            {/* Motion, Font & Text Color */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={motionModel}
                  onChange={(e) => {
                    setMotionModel(e.target.value as 'original' | AnimationTemplateId);
                    setReplaySeed((s) => s + 1);
                  }}
                  aria-label="Motion template"
                  className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#080B10] px-2.5 text-xs text-white"
                >
                  <option value="original">
                    {lang === 'bn' ? 'অরিজিনাল মোশন' : 'Original Motion'}
                  </option>
                  {ANIMATION_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {lang === 'bn' ? tpl.nameBn : tpl.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  value={fontId}
                  onChange={(e) => {
                    setFontId(e.target.value);
                    setReplaySeed((s) => s + 1);
                  }}
                  aria-label="Font family"
                  className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#080B10] px-2.5 text-xs text-white"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {TEXT_SWATCH_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTextColor(c)}
                      aria-label={`Text color ${c}`}
                      className={`h-6 w-6 rounded-full border ${
                        textColor.toUpperCase() === c
                          ? 'border-white ring-2 ring-[#FF5733]'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    aria-label="Custom text color"
                    className="h-6 w-6 cursor-pointer rounded-full border border-white/20 bg-transparent"
                  />
                </div>

                <div className="flex items-center gap-2 min-w-[130px] flex-1 max-w-[180px]">
                  <input
                    type="range"
                    min={36}
                    max={110}
                    step={2}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="studio-slider flex-1"
                  />
                  <span className="font-mono-tabular text-[11px] text-[#9DA7B3] w-9 text-right">
                    {fontSize}px
                  </span>
                </div>
              </div>
            </div>

            {/* Export Row + Compact Pill Action */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 space-y-2.5">
              <div className="grid grid-cols-4 gap-1.5">
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  aria-label="Aspect Ratio"
                  className="min-h-[36px] rounded-xl border border-white/10 bg-[#080B10] px-2 text-[11px] text-white"
                >
                  <option value="9:16">9:16</option>
                  <option value="1:1">1:1</option>
                  <option value="16:9">16:9</option>
                </select>

                <select
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  aria-label="Duration"
                  className="min-h-[36px] rounded-xl border border-white/10 bg-[#080B10] px-2 text-[11px] text-white"
                >
                  <option value={2}>2s</option>
                  <option value={3}>3s</option>
                  <option value={4}>4s</option>
                  <option value={5}>5s</option>
                </select>

                <select
                  value={exportQuality}
                  onChange={(e) => setExportQuality(e.target.value as ExportQuality)}
                  aria-label="Quality"
                  className="min-h-[36px] rounded-xl border border-white/10 bg-[#080B10] px-2 text-[11px] text-white"
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                </select>

                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B10] px-1.5">
                  <Volume2 className="h-3 w-3 text-[#8B949E] shrink-0" />
                  <select
                    value={audioPresetId}
                    onChange={(e) =>
                      setAudioPresetId(e.target.value as Exclude<AudioPresetId, 'custom'>)
                    }
                    aria-label="Audio preset"
                    className="w-full bg-transparent py-1.5 text-[11px] text-white focus:outline-none"
                  >
                    {AUDIO_PRESETS.map((a) => (
                      <option key={a.id} value={a.id} className="bg-[#080B10]">
                        {lang === 'bn' ? a.nameBn : a.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isRendering}
                onClick={handleRenderVideo}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5733] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#E84926] active:scale-[0.99] disabled:opacity-60"
              >
                {isRendering ? (
                  <>
                    <Film className="h-4 w-4 animate-spin" />
                    <span className="font-mono-tabular">
                      {progress?.phase === 'encoding'
                        ? lang === 'bn'
                          ? 'প্রস্তুত হচ্ছে...'
                          : 'Encoding...'
                        : `${pct}%`}
                    </span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>
                      {backgroundModel === 'alpha'
                        ? lang === 'bn'
                          ? `ডাউনলোড (${exportQuality})`
                          : `Download (${exportQuality})`
                        : lang === 'bn'
                          ? `ডাউনলোড .MP4 · ${exportQuality}`
                          : `Download .MP4 · ${exportQuality}`}
                    </span>
                  </>
                )}
              </button>

              {isRendering && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#FF5733] transition-all duration-150"
                    style={{ width: `${progress?.phase === 'encoding' ? 100 : pct}%` }}
                  />
                </div>
              )}

              {renderError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-200">
                  {renderError}
                </p>
              )}

              {renderResult && (
                <div className="space-y-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      <span className="font-mono-tabular">
                        {renderResult.format.toUpperCase()} · {formatFileSize(renderResult.sizeBytes)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void triggerDownloadWithFeedback(renderResult.blob, renderResult.filename)
                        }
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-white px-3 text-[11px] font-semibold text-[#07090D]"
                      >
                        <Download className="h-3 w-3" />
                        <span>{lang === 'bn' ? 'সেভ' : 'Save'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShareToEditors}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 text-[11px] font-semibold text-white"
                      >
                        <Share2 className="h-3 w-3" />
                        <span>{lang === 'bn' ? 'এডিটর' : 'Editor'}</span>
                      </button>
                    </div>
                  </div>

                  {resultBlobUrl && !compact && (
                    <video
                      src={resultBlobUrl}
                      controls
                      playsInline
                      loop
                      muted
                      className={`max-h-[160px] w-full rounded-xl border border-white/10 object-contain ${
                        renderResult.backgroundUsed === 'transparent'
                          ? 'alpha-checkerboard'
                          : 'bg-black'
                      }`}
                    />
                  )}
                </div>
              )}

              {saveFeedback && <p className="text-xs text-emerald-300">{saveFeedback}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
