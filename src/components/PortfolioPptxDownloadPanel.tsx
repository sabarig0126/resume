import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Presentation,
  RefreshCw,
} from 'lucide-react';
import { formatBytes, triggerPptxDownload } from '../lib/lunaDocumentData';
import {
  generateWebsitePortfolioPptx,
  type GeneratedPptxResult,
} from '../lib/lunaPortfolioPptxGenerator';
import { TOTAL_WEBSITE_SLIDES } from '../lib/lunaPortfolioSlideLayout';
import { FloatingStudioModal } from './FloatingStudioModal';
import { PortfolioSlideScenePreview } from './PortfolioSlideScenePreview';

type PrepStage = 'reading' | 'preserving' | 'packaging' | 'ready' | 'downloaded' | 'error';

interface PortfolioPptxDownloadPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

async function waitForPortfolioWebFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Continue even if font readiness cannot resolve
  }
}

export function PortfolioPptxDownloadPanel({
  isOpen,
  onClose,
}: PortfolioPptxDownloadPanelProps) {
  const [stage, setStage] = useState<PrepStage>('reading');
  const [pptxResult, setPptxResult] = useState<GeneratedPptxResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [downloadCount, setDownloadCount] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const runIdRef = useRef(0);
  const downloadLockRef = useRef(false);

  const runPreparation = useCallback(async () => {
    const runId = ++runIdRef.current;
    setErrorMsg(null);
    setPptxResult(null);
    setStage('reading');

    try {
      await waitForPortfolioWebFonts();
      if (runId !== runIdRef.current) return;

      setPreviewIdx(0);
      setStage('preserving');
      await new Promise((r) => window.setTimeout(r, 120));
      if (runId !== runIdRef.current) return;

      setStage('packaging');
      const result = await generateWebsitePortfolioPptx();
      if (runId !== runIdRef.current) return;

      setPptxResult(result);
      setStage('ready');
    } catch (err) {
      if (runId !== runIdRef.current) return;
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not export the Portfolio PPTX. Please retry.'
      );
      setStage('error');
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void runPreparation();
    return () => {
      runIdRef.current += 1;
    };
  }, [isOpen, runPreparation]);

  const isBusy = stage === 'reading' || stage === 'preserving' || stage === 'packaging';

  const handleDownloadPptx = useCallback(async () => {
    if (downloadLockRef.current || isBusy) return;
    downloadLockRef.current = true;
    setIsDownloading(true);
    setErrorMsg(null);

    try {
      await waitForPortfolioWebFonts();
      const freshResult = await generateWebsitePortfolioPptx();
      setPptxResult(freshResult);
      setPreviewIdx((idx) => Math.min(idx, Math.max(0, freshResult.slideCount - 1)));
      await triggerPptxDownload(freshResult.blob, freshResult.filename);
      setDownloadCount((c) => c + 1);
      setStage('downloaded');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not export the Portfolio PPTX. Please retry.'
      );
      setStage('error');
    } finally {
      downloadLockRef.current = false;
      setIsDownloading(false);
    }
  }, [isBusy]);

  const totalSlides = pptxResult?.slideCount ?? TOTAL_WEBSITE_SLIDES;
  const activeScene = pptxResult?.scenes[previewIdx] ?? null;

  return (
    <FloatingStudioModal
      isOpen={isOpen}
      onClose={onClose}
      heading="Portfolio PPTX Studio"
      accentHeading="Exact Website Export"
      subtitle="All 13 slides exported directly from the Portfolio Section · Zero AI rewriting"
      icon={<Presentation className="h-4.5 w-4.5 text-[#22D3EE]" aria-hidden="true" />}
      ariaLabel="Portfolio PPTX Studio floating window"
      closeLabel="Close Portfolio PPTX Studio"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Left Column: Export Details + Download Control */}
        <div className="flex flex-col justify-center gap-4 lg:col-span-4">
          <div className="rounded-xl border border-white/20 bg-[#081C1D]/92 p-4">
            {errorMsg ? (
              <p role="alert" className="mb-3 font-kalam text-sm text-[#EC4186]">
                {errorMsg}
              </p>
            ) : (
              <dl className="mb-3.5 grid grid-cols-2 gap-2.5 font-kalam text-[12.5px]">
                <div>
                  <dt className="text-white/60">Format</dt>
                  <dd className="font-bold text-white">
                    {pptxResult ? `${pptxResult.slideCount} Slides · 16:9 PPTX` : '13 Slides · 16:9 PPTX'}
                  </dd>
                </div>
                <div>
                  <dt className="text-white/60">File Size</dt>
                  <dd className="font-bold text-[#C8FF00] tabular-nums">
                    {pptxResult ? formatBytes(pptxResult.sizeBytes) : 'Preparing...'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-white/60">Source</dt>
                  <dd className="font-bold text-white">Website Portfolio Section</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-white/60">Status</dt>
                  <dd className="font-bold text-white">
                    {isDownloading
                      ? 'Generating fresh live 13-slide PPTX...'
                      : isBusy
                        ? 'Exporting all 13 website slides to PPTX...'
                        : stage === 'downloaded'
                          ? `Downloaded (${downloadCount}×) · ${pptxResult?.filename}`
                          : `Ready · ${pptxResult?.filename}`}
                  </dd>
                </div>
                {pptxResult && (
                  <div className="col-span-2">
                    <dt className="text-white/60">Exported</dt>
                    <dd className="text-white/85 tabular-nums">
                      {pptxResult.exportedAtIst}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy || isDownloading || !pptxResult}
                aria-busy={isBusy || isDownloading}
                onClick={() => void handleDownloadPptx()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C8FF00] bg-[#C8FF00] px-4 py-2.5 font-kalam text-sm font-bold text-[#081C1D] transition-all hover:bg-[#d8ff42] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isBusy || isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{isDownloading ? 'Generating Live PPTX...' : 'Preparing PPTX...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{stage === 'downloaded' ? 'Download PPTX Again' : 'Download PPTX'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive 13-Slide Exact Website Preview */}
        <div className="flex flex-col gap-3 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <p className="font-kalam text-xs font-bold tracking-wider text-white/85 uppercase tabular-nums">
              Exact 16:9 Slide Preview · {String(previewIdx + 1).padStart(2, '0')} / {totalSlides}
              {activeScene ? ` — ${activeScene.title}` : ''}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
                disabled={!pptxResult || previewIdx === 0}
                aria-label="Previous slide preview"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-white transition-colors hover:border-[#C8FF00]/65 hover:text-[#C8FF00] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => Math.min(totalSlides - 1, i + 1))}
                disabled={!pptxResult || previewIdx >= totalSlides - 1}
                aria-label="Next slide preview"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-white transition-colors hover:border-[#C8FF00]/65 hover:text-[#C8FF00] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-[#040D0E]/90 p-3 sm:p-4">
            {!activeScene ? (
              <div
                className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-white/15 bg-white/5 text-center text-white/80"
                style={{ aspectRatio: '16 / 9' }}
              >
                {errorMsg ? (
                  <>
                    <p className="px-6 font-kalam text-sm text-[#EC4186]">{errorMsg}</p>
                    <button
                      type="button"
                      onClick={() => void runPreparation()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C8FF00]/60 bg-[#C8FF00]/15 px-3.5 py-1.5 font-kalam text-xs font-bold text-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#081C1D]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry Export
                    </button>
                  </>
                ) : (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin text-[#22D3EE]" aria-hidden="true" />
                    <p className="font-kalam text-sm">
                      Preparing exact 13-slide website preview &amp; PPTX...
                    </p>
                  </>
                )}
              </div>
            ) : (
              <PortfolioSlideScenePreview scene={activeScene} slideNumber={previewIdx + 1} />
            )}
          </div>

          {/* Slide Quick-Jump Strip (01–13) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: totalSlides }, (_, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!pptxResult}
                onClick={() => setPreviewIdx(idx)}
                aria-label={`Preview slide ${String(idx + 1).padStart(2, '0')}`}
                className={`cursor-pointer rounded-md px-2 py-1 font-kalam text-[11.5px] font-bold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  idx === previewIdx
                    ? 'bg-[#C8FF00] text-[#081C1D]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </FloatingStudioModal>
  );
}
