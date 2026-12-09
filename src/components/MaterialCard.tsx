import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Pencil,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import { Material, RESOURCE_TYPE_LABELS } from '../types/material';
import {
  copyTextToClipboard,
  formatTurkishDate,
  getShortHost,
  sanitizeExternalUrl,
} from '../utils/urlHelpers';

interface MaterialCardProps {
  material: Material;
  boardMode: boolean;
  onTogglePin: (id: string) => void;
  onPreview: (material: Material) => void;
  onEdit: (material: Material) => void;
  onDelete: (material: Material) => void;
  onCopyFeedback: (message: string, variant: 'success' | 'info' | 'error') => void;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  boardMode,
  onTogglePin,
  onPreview,
  onEdit,
  onDelete,
  onCopyFeedback,
}) => {
  const [copied, setCopied] = useState(false);

  const safeUrl = sanitizeExternalUrl(material.url);
  const isLocal = material.resourceType === 'local_file';
  const hostLabel = !isLocal && safeUrl ? getShortHost(safeUrl) : material.localFileName || '';

  const handleCopyLink = async () => {
    const textToCopy = isLocal
      ? `${material.title}${material.localFileName ? ` (${material.localFileName})` : ''}`
      : safeUrl || material.url;

    if (!textToCopy) {
      onCopyFeedback('Kopyalanacak bağlantı bulunamadı.', 'error');
      return;
    }

    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      setCopied(true);
      onCopyFeedback(
        isLocal ? 'Dosya bilgisi panoya kopyalandı.' : 'Bağlantı panoya kopyalandı.',
        'success'
      );
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      onCopyFeedback('Panoya kopyalama başarısız oldu.', 'error');
    }
  };

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl transition-colors ${
        boardMode
          ? 'p-6 sm:p-7 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 hover:border-blue-600 dark:hover:border-blue-400'
          : 'p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* Üst bölüm: Metaveri + Başlık + Açıklama */}
      <div className={boardMode ? 'space-y-4' : 'space-y-3'}>
        {/* Üst satır: Kutusuz temiz metaveri + Sabitleme yıldızı */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug ${
              boardMode
                ? 'text-sm sm:text-base font-semibold text-blue-800 dark:text-blue-300'
                : 'text-xs font-medium text-slate-500 dark:text-slate-400'
            }`}
          >
            <span className={boardMode ? '' : 'text-blue-700 dark:text-blue-400 font-semibold'}>
              {material.category}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span>{material.grade}</span>
            {!boardMode && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
                <span>{RESOURCE_TYPE_LABELS[material.resourceType]}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onTogglePin(material.id)}
            aria-pressed={material.isPinned}
            aria-label={material.isPinned ? 'Sabitlemeyi kaldır' : 'Üste sabitle'}
            title={material.isPinned ? 'Sabitlendi (kaldırmak için dokunun)' : 'Haftalık derslere sabitle'}
            className={`inline-flex items-center justify-center rounded-xl transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode ? 'w-12 h-12' : 'w-10 h-10 -mt-1.5 -mr-1.5'
            } ${
              material.isPinned
                ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                : 'text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Star
              className={`${boardMode ? 'w-6 h-6' : 'w-4 h-4'} ${
                material.isPinned ? 'fill-amber-500 text-amber-500' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Başlık */}
        <h3
          className={`font-bold tracking-tight text-slate-900 dark:text-white leading-snug ${
            boardMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-[17px]'
          }`}
        >
          {material.title}
        </h3>

        {/* Açıklama */}
        <p
          className={`text-slate-600 dark:text-slate-300 leading-relaxed ${
            boardMode ? 'text-base sm:text-lg line-clamp-3' : 'text-sm line-clamp-3'
          }`}
        >
          {material.description}
        </p>

        {/* Etiketler ve kaynak bilgisi (Tahta Modunda görsel sadelik için gizlenir) */}
        {!boardMode && (
          <div className="pt-1 space-y-1.5">
            {material.tags.length > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {material.tags.map((tag) => `#${tag}`).join('   ')}
              </p>
            )}
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
              <span className="font-mono truncate">{hostLabel}</span>
              <span className="tabular-nums whitespace-nowrap shrink-0">
                {formatTurkishDate(material.updatedAt)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Alt bölüm: Etkileşim butonları */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t ${
          boardMode
            ? 'mt-6 pt-5 border-slate-200 dark:border-slate-700'
            : 'mt-4 pt-3.5 border-slate-100 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Aç / Başlat */}
          {!isLocal && safeUrl ? (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                boardMode
                  ? 'min-h-[54px] px-5 text-base flex-1 sm:flex-none'
                  : 'min-h-[40px] px-3.5 text-xs sm:text-sm'
              }`}
            >
              {material.resourceType === 'webapp' ? (
                <Play className={boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} aria-hidden="true" />
              ) : (
                <ExternalLink className={boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} aria-hidden="true" />
              )}
              <span>Aç / Başlat</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onPreview(material)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                boardMode
                  ? 'min-h-[54px] px-5 text-base flex-1 sm:flex-none'
                  : 'min-h-[40px] px-3.5 text-xs sm:text-sm'
              }`}
            >
              <Play className={boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} aria-hidden="true" />
              <span>Aç / Başlat</span>
            </button>
          )}

          {/* Önizle */}
          <button
            type="button"
            onClick={() => onPreview(material)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'min-h-[54px] px-5 text-base border-2 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex-1 sm:flex-none'
                : 'min-h-[40px] px-3 text-xs sm:text-sm border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Eye className={boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} aria-hidden="true" />
            <span>Önizle</span>
          </button>

          {/* Linki Kopyala */}
          <button
            type="button"
            onClick={handleCopyLink}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'min-h-[54px] px-4 text-base border-2 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                : 'min-h-[40px] px-3 text-xs sm:text-sm border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {copied ? (
              <>
                <Check
                  className={`${boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} text-emerald-600 dark:text-emerald-400`}
                  aria-hidden="true"
                />
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Kopyalandı
                </span>
              </>
            ) : (
              <>
                <Copy className={boardMode ? 'w-5 h-5' : 'w-3.5 h-3.5'} aria-hidden="true" />
                <span className={boardMode ? 'hidden sm:inline' : ''}>Linki Kopyala</span>
              </>
            )}
          </button>
        </div>

        {/* Düzenle / Sil (Tahta Modunda yanlışlıkla silmeyi önlemek için gizlenir) */}
        {!boardMode && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(material)}
              aria-label={`${material.title} materyalini düzenle`}
              title="Düzenle"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(material)}
              aria-label={`${material.title} materyalini sil`}
              title="Sil"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
