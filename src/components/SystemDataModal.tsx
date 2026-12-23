import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Upload,
  X,
} from 'lucide-react';
import { exportAriseData, importAriseData } from '../db';
import { SystemCard } from './SystemCard';

export interface SystemDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FeedbackState =
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string }
  | null;

export function SystemDataModal({ isOpen, onClose }: SystemDataModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  const resetFileSelection = () => {
    setPendingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (isBusy) return;
    resetFileSelection();
    setFeedback(null);
    onClose();
  };

  const handleExport = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const result = await exportAriseData();
      setFeedback({
        kind: 'success',
        message: `BACKUP EXPORTED: ${result.counts.totalRecords} RECORDS SAVED TO ${result.filename}`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'EXPORT FAILED: UNABLE TO GENERATE BACKUP FILE.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) return;
    setPendingFile(selected);
    setFeedback(null);
  };

  const handleConfirmOverwrite = async () => {
    if (!pendingFile || isBusy) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const result = await importAriseData(pendingFile);
      const { habits, habitLogs, evidenceEntries, dailyReflections } =
        result.counts;
      resetFileSelection();
      setFeedback({
        kind: 'success',
        message: `RESTORE COMPLETE: ${result.counts.totalRecords} RECORDS (${habits} PROTOCOLS, ${habitLogs} LOGS, ${evidenceEntries} EVIDENCE, ${dailyReflections} REFLECTIONS).`,
      });
    } catch (err) {
      resetFileSelection();
      setFeedback({
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'IMPORT FAILED: UNABLE TO RESTORE BACKUP.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-data-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <SystemCard
        accent="primary"
        hudCorners
        className="w-full max-w-md border-system-border bg-system-surface p-5 sm:p-6"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-system-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-system-primary/35 bg-system-primary/10 text-system-primary">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-system-primary/80 uppercase">
                LOCAL VAULT // INDEXEDDB
              </div>
              <h2
                id="system-data-title"
                className="font-mono text-base font-bold tracking-wider text-slate-100 uppercase"
              >
                SYSTEM // DATA
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isBusy}
            aria-label="Close System Data panel"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-system-bg hover:text-slate-100 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Description & Actions */}
        <div className="mt-4 space-y-4">
          <p className="font-sans text-sm leading-relaxed text-slate-400">
            All Arise records live offline on this device. Export a portable
            JSON snapshot for safekeeping or restore a previous backup.
          </p>

          {/* Export Button */}
          <button
            type="button"
            onClick={handleExport}
            disabled={isBusy}
            className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-system-primary px-4 font-mono text-xs font-bold tracking-[0.16em] text-[#0A0A0F] uppercase shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all duration-150 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            EXPORT BACKUP (.JSON)
          </button>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Import Trigger OR Inline Overwrite Confirmation */}
          {!pendingFile ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-system-border bg-system-bg/85 px-4 font-mono text-xs font-semibold tracking-[0.16em] text-slate-200 uppercase transition-colors hover:border-system-primary/45 hover:text-system-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              IMPORT BACKUP (.JSON)
            </button>
          ) : (
            <div
              role="group"
              aria-label="Confirm overwrite local data"
              className="space-y-3 rounded-xl border border-system-destructive/40 bg-system-destructive/[0.08] p-4"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-system-destructive"
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-mono text-xs font-semibold tracking-wider text-slate-200">
                    {pendingFile.name}
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-slate-300">
                    Restoring this backup will overwrite and replace all current
                    local protocols, completion logs, evidence, and reflections.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={resetFileSelection}
                  disabled={isBusy}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-system-border bg-system-bg px-3 font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100 disabled:opacity-50"
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  onClick={handleConfirmOverwrite}
                  disabled={isBusy}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-system-destructive/60 bg-system-destructive/20 px-3 font-mono text-xs font-bold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/30 active:scale-95 disabled:opacity-50"
                >
                  {isBusy ? 'RESTORING...' : 'OVERWRITE'}
                </button>
              </div>
            </div>
          )}

          {/* Inline Emerald / Red Status Feedback */}
          {feedback && (
            <div
              role={feedback.kind === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 ${
                feedback.kind === 'success'
                  ? 'border-system-success/45 bg-system-success/12 text-system-success'
                  : 'border-system-destructive/45 bg-system-destructive/12 text-system-destructive'
              }`}
            >
              {feedback.kind === 'success' ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              )}
              <p className="font-mono text-xs leading-relaxed tracking-wide break-words">
                {feedback.message}
              </p>
            </div>
          )}
        </div>
      </SystemCard>
    </div>
  );
}
