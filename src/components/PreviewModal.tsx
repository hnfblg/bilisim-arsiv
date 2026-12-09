import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { Material, RESOURCE_TYPE_LABELS } from '../types/material';
import {
  copyTextToClipboard,
  decodeDataUrlText,
  formatTurkishDate,
  getEmbedPreviewUrl,
  isImageResource,
  isPdfResource,
  isTextOrCodeLocalFile,
  sanitizeExternalUrl,
} from '../utils/urlHelpers';

interface PreviewModalProps {
  material: Material | null;
  onClose: () => void;
  onCopyFeedback: (message: string, variant: 'success' | 'info' | 'error') => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  material,
  onClose,
  onCopyFeedback,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!material) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [material, onClose]);

  if (!material) return null;

  const isLocal = material.resourceType === 'local_file';
  const safeUrl = sanitizeExternalUrl(material.url);
  const embedUrl = safeUrl ? getEmbedPreviewUrl(safeUrl) : '';
  const isImage = isImageResource(material);
  const isPdf = isPdfResource(material);
  const isTextCode = isTextOrCodeLocalFile(material);
  const decodedText =
    isTextCode && material.localFileData ? decodeDataUrlText(material.localFileData) : '';

  const handleCopyContent = async () => {
    const ok = await copyTextToClipboard(decodedText);
    if (ok) {
      setCopiedCode(true);
      onCopyFeedback('Dosya içeriği panoya kopyalandı.', 'success');
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div
        className={`flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden transition-all ${
          expanded
            ? 'w-full h-full rounded-xl'
            : 'w-full max-w-5xl h-[88vh] rounded-2xl'
        }`}
      >
        {/* Üst araç çubuğu */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {material.category} · {material.grade} · {RESOURCE_TYPE_LABELS[material.resourceType]}
            </p>
            <h2
              id="preview-modal-title"
              className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
            >
              {material.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isLocal && safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Yeni Sekmede Aç</span>
              </a>
            )}

            {isLocal && material.localFileData && (
              <a
                href={material.localFileData}
                download={material.localFileName || 'materyal'}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Dosyayı İndir</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Küçült' : 'Tam ekran büyüt'}
              title={expanded ? 'Küçült' : 'Akıllı tahta için büyüt'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {expanded ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Önizlemeyi kapat"
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Önizleme İçerik Alanı */}
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 flex flex-col">
          {/* Ders özeti bandı */}
          <div className="px-4 sm:px-6 py-3 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <p className="leading-relaxed">{material.description}</p>
            <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              Güncelleme: {formatTurkishDate(material.updatedAt)}
            </span>
          </div>

          {/* Dosya / Görsel / Kod / Çerçeve alanı */}
          <div className="flex-1 flex flex-col min-h-[360px]">
            {isImage && (material.localFileData || safeUrl) ? (
              <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
                <img
                  src={material.localFileData || safeUrl || ''}
                  alt={material.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[68vh] object-contain rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>
            ) : isTextCode && decodedText ? (
              <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-4xl w-full mx-auto">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {material.localFileName}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyContent}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>İçeriği Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="flex-1 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm sm:text-base font-mono text-slate-800 dark:text-slate-100 overflow-auto whitespace-pre-wrap leading-relaxed">
                  {decodedText}
                </pre>
              </div>
            ) : isLocal && isPdf && material.localFileData ? (
              <iframe
                src={material.localFileData}
                title={material.title}
                className="w-full flex-1 border-0 bg-white"
              />
            ) : !isLocal && embedUrl ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2.5 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900/50 flex items-center justify-between gap-3 text-xs text-blue-900 dark:text-blue-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Bazı harici siteler güvenlik gereği çerçeve içi gösterimi kısıtlayabilir.
                      İçerik açılmazsa Yeni Sekmede Aç butonunu kullanın.
                    </span>
                  </div>
                </div>
                <iframe
                  src={embedUrl}
                  title={material.title}
                  className="w-full flex-1 border-0 bg-white"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  Bu dosya türü için doğrudan çerçeve önizlemesi desteklenmiyor.
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                  Dosyayı cihazınıza indirerek veya yeni sekmede açarak dersinizde kullanabilirsiniz.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
