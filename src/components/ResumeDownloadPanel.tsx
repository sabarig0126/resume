import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  FileText,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  formatBytes,
  triggerBlobDownload,
} from '../lib/lunaDocumentData';
import { waitForLunaDocWebFonts } from '../lib/lunaPdfFonts';
import {
  generateWebsiteResumePdf,
  type GeneratedPdfResult,
} from '../lib/lunaResumePdfGenerator';
import { FloatingStudioModal } from './FloatingStudioModal';
import { ResumeScenePreview } from './ResumeScenePreview';

type PrepStage = 'reading' | 'layout' | 'packaging' | 'ready' | 'downloaded' | 'error';

interface ResumeDownloadPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeDownloadPanel({ isOpen, onClose }: ResumeDownloadPanelProps) {
  const [stage, setStage] = useState<PrepStage>('reading');
  const [pdfResult, setPdfResult] = useState<GeneratedPdfResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadCount, setDownloadCount] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const runIdRef = useRef(0);
  const downloadLockRef = useRef(false);

  const runPreparation = useCallback(async () => {
    const runId = ++runIdRef.current;
    setErrorMsg(null);
    setPdfResult(null);
    setStage('reading');

    try {
      await waitForLunaDocWebFonts();
      if (runId !== runIdRef.current) return;

      setStage('layout');
      await new Promise((r) => window.setTimeout(r, 90));
      if (runId !== runIdRef.current) return;

      setStage('packaging');
      const result = await generateWebsiteResumePdf();
      if (runId !== runIdRef.current) return;

      setPdfResult(result);
      setStage('ready');
    } catch (err) {
      if (runId !== runIdRef.current) return;
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not export the website Resume PDF. Please retry.'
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

  const isBusy = stage === 'reading' || stage === 'layout' || stage === 'packaging';

  const handleDownloadPdf = useCallback(async () => {
    if (downloadLockRef.current || isBusy) return;
    downloadLockRef.current = true;
    setIsDownloading(true);
    setErrorMsg(null);

    try {
      await waitForLunaDocWebFonts();
      const freshResult = await generateWebsiteResumePdf();
      setPdfResult(freshResult);
      triggerBlobDownload(freshResult.blob, freshResult.filename);
      setDownloadCount((c) => c + 1);
      setStage('downloaded');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not export the website Resume PDF. Please retry.'
      );
      setStage('error');
    } finally {
      downloadLockRef.current = false;
      setIsDownloading(false);
    }
  }, [isBusy]);

  return (
    <FloatingStudioModal
      isOpen={isOpen}
      onClose={onClose}
      heading="Resume PDF Studio"
      accentHeading="Exact Website Export"
      subtitle="Direct 1-page PDF export from the website Resume · Zero AI rewriting"
      icon={<FileText className="h-4.5 w-4.5 text-[#C8FF00]" aria-hidden="true" />}
      ariaLabel="Resume PDF Studio floating window"
      closeLabel="Close Resume PDF Studio"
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
                    {pdfResult ? `${pdfResult.pageCount} Page · A4 PDF` : '1 Page · A4 PDF'}
                  </dd>
                </div>
                <div>
                  <dt className="text-white/60">File Size</dt>
                  <dd className="font-bold text-[#C8FF00] tabular-nums">
                    {pdfResult ? formatBytes(pdfResult.sizeBytes) : 'Preparing...'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-white/60">Source</dt>
                  <dd className="font-bold text-white">
                    Website Resume Section (Verbatim · No AI)
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-white/60">Status</dt>
                  <dd className="font-bold text-white">
                    {isDownloading
                      ? 'Generating fresh live Resume PDF...'
                      : isBusy
                        ? 'Exporting the exact website Resume to PDF...'
                        : stage === 'downloaded'
                          ? `Downloaded (${downloadCount}×) · ${pdfResult?.filename}`
                          : `Ready · ${pdfResult?.filename}`}
                  </dd>
                </div>
                {pdfResult && (
                  <div className="col-span-2">
                    <dt className="text-white/60">Exported</dt>
                    <dd className="text-white/85 tabular-nums">
                      {pdfResult.exportedAtIst}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy || isDownloading || !pdfResult}
                aria-busy={isBusy || isDownloading}
                onClick={() => void handleDownloadPdf()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C8FF00] bg-[#C8FF00] px-4 py-2.5 font-kalam text-sm font-bold text-[#081C1D] transition-all hover:bg-[#d8ff42] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isBusy || isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{isDownloading ? 'Generating Live PDF...' : 'Preparing PDF...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{stage === 'downloaded' ? 'Download PDF Again' : 'Download PDF'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Exact 1-Page Landscape Broadsheet Preview matching downloaded PDF */}
        <div className="flex flex-col gap-2.5 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <p className="font-kalam text-xs font-bold tracking-wider text-white/85 uppercase tabular-nums">
              Exact Broadsheet PDF Preview · Page 1 of 1
            </p>
          </div>

          <div className="flex justify-center overflow-auto rounded-xl border border-white/15 bg-[#040D0E]/90 p-3 sm:p-4">
            {!pdfResult ? (
              <div
                className="flex w-full max-w-[680px] flex-col items-center justify-center gap-3 rounded-lg border border-white/15 bg-white/5 text-center text-white/80"
                style={{ aspectRatio: '297 / 210' }}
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
                    <Loader2 className="h-6 w-6 animate-spin text-[#C8FF00]" aria-hidden="true" />
                    <p className="font-kalam text-sm">
                      Rendering exact 1-page website Resume preview...
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="w-full max-w-[740px]">
                <ResumeScenePreview scene={pdfResult.scene} />
              </div>
            )}
          </div>
        </div>
      </div>
    </FloatingStudioModal>
  );
}
