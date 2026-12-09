import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  FileUp,
  Globe,
  HardDrive,
  Image as ImageIcon,
  Star,
  X,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  GradeLevel,
  MATERIAL_CATEGORIES,
  Material,
  MaterialCategory,
  MaterialInput,
  RESOURCE_TYPE_LABELS,
  ResourceType,
} from '../types/material';
import { sanitizeExternalUrl } from '../utils/urlHelpers';

interface MaterialFormModalProps {
  isOpen: boolean;
  editingMaterial: Material | null;
  onClose: () => void;
  onSubmit: (input: MaterialInput, editId?: string) => Promise<void>;
}

const MAX_LOCAL_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

const RESOURCE_OPTIONS: {
  type: ResourceType;
  label: string;
  hint: string;
  placeholder: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    type: 'drive',
    label: RESOURCE_TYPE_LABELS.drive,
    hint: 'Google Drive dosya, slayt veya klasör paylaşım bağlantısı',
    placeholder: 'https://drive.google.com/file/d/.../view',
    icon: HardDrive,
  },
  {
    type: 'webapp',
    label: RESOURCE_TYPE_LABELS.webapp,
    hint: 'Scratch, Tinkercad, Python, EBA veya etkileşimli web uygulaması',
    placeholder: 'https://scratch.mit.edu/projects/...',
    icon: Globe,
  },
  {
    type: 'pdf_image',
    label: RESOURCE_TYPE_LABELS.pdf_image,
    hint: 'Doğrudan PDF belgesi, afiş veya görsel bağlantısı',
    placeholder: 'https://ornek-site.gov.tr/calisma-kagidi.pdf',
    icon: ImageIcon,
  },
  {
    type: 'local_file',
    label: RESOURCE_TYPE_LABELS.local_file,
    hint: 'Cihazınızdan görsel, PDF, metin veya kod dosyası (.py, .ino, .html)',
    placeholder: '',
    icon: FileUp,
  },
];

export const MaterialFormModal: React.FC<MaterialFormModalProps> = ({
  isOpen,
  editingMaterial,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('Yıllık Planlar');
  const [grade, setGrade] = useState<GradeLevel>('5. Sınıf');
  const [description, setDescription] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('drive');
  const [url, setUrl] = useState('');
  const [localFileName, setLocalFileName] = useState<string | undefined>(undefined);
  const [localFileMime, setLocalFileMime] = useState<string | undefined>(undefined);
  const [localFileData, setLocalFileData] = useState<string | undefined>(undefined);
  const [tagsText, setTagsText] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingMaterial) {
      setTitle(editingMaterial.title);
      setCategory(editingMaterial.category);
      setGrade(editingMaterial.grade);
      setDescription(editingMaterial.description);
      setResourceType(editingMaterial.resourceType);
      setUrl(editingMaterial.url);
      setLocalFileName(editingMaterial.localFileName);
      setLocalFileMime(editingMaterial.localFileMime);
      setLocalFileData(editingMaterial.localFileData);
      setTagsText(editingMaterial.tags.join(', '));
      setIsPinned(editingMaterial.isPinned);
    } else {
      setTitle('');
      setCategory('Çalışma Kağıtları');
      setGrade('5. Sınıf');
      setDescription('');
      setResourceType('drive');
      setUrl('');
      setLocalFileName(undefined);
      setLocalFileMime(undefined);
      setLocalFileData(undefined);
      setTagsText('');
      setIsPinned(false);
    }
  }, [isOpen, editingMaterial]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedResourceOption =
    RESOURCE_OPTIONS.find((opt) => opt.type === resourceType) || RESOURCE_OPTIONS[0];

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_LOCAL_FILE_BYTES) {
      setError(
        'Tarayıcı depolama limiti nedeniyle yerel dosya boyutu en fazla 2 MB olabilir. Daha büyük dosyalar için Google Drive bağlantısı ekleyin.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLocalFileName(file.name);
        setLocalFileMime(file.type || 'application/octet-stream');
        setLocalFileData(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Dosya okunurken bir hata oluştu.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 3) {
      setError('Materyal başlığı en az 3 karakter olmalıdır.');
      return;
    }

    if (trimmedDesc.length < 5) {
      setError('Lütfen materyal hakkında kısa bir açıklama yazın.');
      return;
    }

    let finalUrl = '';
    if (resourceType === 'local_file') {
      if (!localFileData || !localFileName) {
        setError('Lütfen önizlemek için cihazınızdan bir dosya seçin.');
        return;
      }
    } else {
      const sanitized = sanitizeExternalUrl(url);
      if (!sanitized) {
        setError('Lütfen geçerli bir web veya Google Drive bağlantısı girin (https://...).');
        return;
      }
      finalUrl = sanitized;
    }

    const parsedTags = Array.from(
      new Set(
        tagsText
          .split(',')
          .map((t) => t.trim().replace(/^#/, ''))
          .filter(Boolean)
      )
    );

    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: trimmedTitle,
          category,
          grade,
          description: trimmedDesc,
          resourceType,
          url: finalUrl,
          localFileName: resourceType === 'local_file' ? localFileName : undefined,
          localFileMime: resourceType === 'local_file' ? localFileMime : undefined,
          localFileData: resourceType === 'local_file' ? localFileData : undefined,
          tags: parsedTags,
          isPinned,
        },
        editingMaterial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Materyal kaydedilirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-form-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Başlık */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="material-form-title"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
          >
            {editingMaterial ? 'Materyali Düzenle' : 'Yeni Materyal Ekle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Gövdesi */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Başlık */}
          <div className="space-y-1.5">
            <label
              htmlFor="mat-title"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Materyal Başlığı
            </label>
            <input
              id="mat-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: 6. Sınıf Scratch Döngüler Çalışma Kağıdı"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Kategori ve Sınıf Düzeyi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="mat-category"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Kategori
              </label>
              <select
                id="mat-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as MaterialCategory)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {MATERIAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mat-grade"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Sınıf Düzeyi
              </label>
              <select
                id="mat-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dosya / Bağlantı Tipi */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Dosya / Bağlantı Tipi
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RESOURCE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = resourceType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => {
                      setResourceType(opt.type);
                      setError(null);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 min-h-[68px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-600 text-blue-800 dark:text-blue-200'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-center leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedResourceOption.hint}
            </p>
          </div>

          {/* URL veya Yerel Dosya Yükleme */}
          {resourceType === 'local_file' ? (
            <div className="space-y-2">
              <label
                htmlFor="mat-local-file"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Yerel Dosya Seç (Maks. 2 MB)
              </label>
              <label
                htmlFor="mat-local-file"
                className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 transition-colors cursor-pointer text-center"
              >
                <FileUp className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                {localFileName ? (
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white break-all">
                      {localFileName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Değiştirmek için başka bir dosya seçin
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Dosya seçmek için dokunun veya tıklayın
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      PDF, PNG/JPG, Python (.py), Arduino (.ino), HTML, TXT
                    </p>
                  </div>
                )}
                <input
                  id="mat-local-file"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.md,.py,.ino,.html,.css,.js,.json,.csv"
                  onChange={handleLocalFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="mat-url"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Bağlantı Adresi (URL)
              </label>
              <input
                id="mat-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={selectedResourceOption.placeholder}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}

          {/* Açıklama */}
          <div className="space-y-1.5">
            <label
              htmlFor="mat-desc"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Açıklama
            </label>
            <textarea
              id="mat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Materyalin kazanımını, kullanım notlarını veya ders akışındaki yerini kısaca yazın..."
              className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
            />
          </div>

          {/* Etiketler */}
          <div className="space-y-1.5">
            <label
              htmlFor="mat-tags"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Etiketler (virgülle ayırın)
            </label>
            <input
              id="mat-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Örn: Python, Arduino, Scratch, Yapay Zeka, MEB"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Sabitleme seçeneği */}
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 accent-amber-500"
            />
            <Star
              className={`w-4 h-4 ${isPinned ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Favorilere ekle ve listenin en üstüne sabitle
            </span>
          </label>

          {/* Alt Butonlar */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] px-6 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting
                ? 'Kaydediliyor...'
                : editingMaterial
                  ? 'Değişiklikleri Kaydet'
                  : 'Materyali Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
