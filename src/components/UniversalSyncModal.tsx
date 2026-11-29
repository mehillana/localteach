import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Download, Link2, Send, X } from 'lucide-react';
import { Classroom, Language } from '../types/classroom';
import { t } from '../i18n/translations';
import { encodeClassShareCode } from '../utils/syncCodec';

interface UniversalSyncModalProps {
  lang: Language;
  classroom: Classroom;
  onClose: () => void;
  onImportSubmissionCode: (token: string) => { ok: boolean; message: string };
}

export function UniversalSyncModal({
  lang,
  classroom,
  onClose,
  onImportSubmissionCode,
}: UniversalSyncModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [subCodeInput, setSubCodeInput] = useState('');
  const [subFeedback, setSubFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const universalToken = encodeClassShareCode(classroom);
  const baseHref = window.location.href.split('#')[0].split('?')[0];
  const shareUrl = `${baseHref}#join=${encodeURIComponent(universalToken)}`;

  async function copyText(field: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Fallback ignored in restricted frames
    }
  }

  function handleDownloadFile() {
    const payload = JSON.stringify(
      {
        ...classroom,
        submissions: [],
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${classroom.code.toLowerCase()}.localteach.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportSubmission(e: FormEvent) {
    e.preventDefault();
    const res = onImportSubmissionCode(subCodeInput);
    setSubFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setSubCodeInput('');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 md:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <h2 id="sync-modal-title" className="text-xl font-semibold text-white">
              {t(lang, 'syncModalTitle')}
            </h2>
            <p className="mt-1 text-sm text-white/75">{t(lang, 'syncModalDesc')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Short Reference Code */}
          <div className="rounded-2xl border border-white/15 bg-white/6 p-4">
            <div className="text-xs font-medium text-white/75">{t(lang, 'shortCodeTitle')}</div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-2xl font-semibold tracking-wider text-white tabular-nums">
                {classroom.code}
              </span>
              <button
                type="button"
                onClick={() => copyText('short', classroom.code)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
              >
                {copiedField === 'short' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedField === 'short' ? t(lang, 'copied') : t(lang, 'copyShortCode')}</span>
              </button>
            </div>
          </div>

          {/* Full Portable LT1 Token */}
          <div className="rounded-2xl border border-white/15 bg-white/6 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-white/75">{t(lang, 'portableCodeTitle')}</span>
              <button
                type="button"
                onClick={() => copyText('token', universalToken)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
              >
                {copiedField === 'token' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedField === 'token' ? t(lang, 'copied') : 'LT1:...'}</span>
              </button>
            </div>
            <textarea
              readOnly
              rows={2}
              value={universalToken}
              aria-label={t(lang, 'portableCodeTitle')}
              className="glass-input mt-2.5 w-full rounded-xl px-3 py-2 font-mono text-[11px] text-white/80"
            />
          </div>

          {/* Direct Share Link & File Download */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => copyText('url', shareUrl)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
            >
              {copiedField === 'url' ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
              <span>{copiedField === 'url' ? t(lang, 'copied') : t(lang, 'copyUniversalLink')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadFile}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{t(lang, 'downloadClassFile')}</span>
            </button>
          </div>

          {/* Import Student Submission Token */}
          <form onSubmit={handleImportSubmission} className="border-t border-white/15 pt-5">
            <label htmlFor="sub-token-input" className="mb-2 block text-xs font-semibold text-white">
              {t(lang, 'importSubmissionTitle')}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="sub-token-input"
                type="text"
                value={subCodeInput}
                onChange={(e) => setSubCodeInput(e.target.value)}
                placeholder={t(lang, 'importSubmissionPlaceholder')}
                className="glass-input flex-1 rounded-xl px-3.5 py-2.5 font-mono text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25 whitespace-nowrap cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t(lang, 'importSubmissionBtn')}</span>
              </button>
            </div>
            {subFeedback && (
              <p
                className={`mt-2.5 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                  subFeedback.ok
                    ? 'border-white/30 bg-white/15 text-white'
                    : 'border-red-400/40 bg-red-500/20 text-white'
                }`}
              >
                {subFeedback.text}
              </p>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
}
