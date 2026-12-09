import React, { useRef } from 'react';
import {
  BookMarked,
  CalendarRange,
  Code2,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Layers,
  Presentation,
  RotateCcw,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { MATERIAL_CATEGORIES, MaterialCategory, TeacherSession } from '../types/material';

interface SidebarProps {
  selectedCategory: MaterialCategory | 'Tümü';
  onlyPinned: boolean;
  onSelectCategory: (category: MaterialCategory | 'Tümü') => void;
  onToggleOnlyPinned: (pinnedOnly: boolean) => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
  pinnedCount: number;
  session: TeacherSession;
  boardMode: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
}

const CATEGORY_ICONS: Record<MaterialCategory, React.FC<{ className?: string }>> = {
  'Yıllık Planlar': CalendarRange,
  'Çalışma Kağıtları': FileSpreadsheet,
  'Kitaplar & Kaynaklar': BookMarked,
  'Uygulamalar & Kodlar': Code2,
  Sunumlar: Presentation,
  'Diğer Dokümanlar': FileText,
};

export const Sidebar: React.FC<SidebarProps> = ({
  selectedCategory,
  onlyPinned,
  onSelectCategory,
  onToggleOnlyPinned,
  categoryCounts,
  totalCount,
  pinnedCount,
  session,
  boardMode,
  mobileOpen,
  onCloseMobile,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleNavClick = (cat: MaterialCategory | 'Tümü', pinned: boolean) => {
    onSelectCategory(cat);
    onToggleOnlyPinned(pinned);
    onCloseMobile();
  };

  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
      e.target.value = '';
    }
  };

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Mobil çekmece üst başlığı */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-800 lg:hidden">
        <span className="font-bold text-base text-slate-900 dark:text-white">
          Arşiv Kategorileri
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Menüyü kapat"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Gezinme listesi */}
      <nav aria-label="Kategori filtresi" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Hızlı Görünüm
          </p>

          <button
            type="button"
            onClick={() => handleNavClick('Tümü', false)}
            className={`w-full flex items-center justify-between gap-2 px-3 rounded-xl font-medium transition-colors cursor-pointer ${
              boardMode ? 'min-h-[52px] text-base' : 'min-h-[42px] text-sm'
            } ${
              selectedCategory === 'Tümü' && !onlyPinned
                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Tüm Materyaller</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('Tümü', true)}
            className={`w-full flex items-center justify-between gap-2 px-3 rounded-xl font-medium transition-colors cursor-pointer ${
              boardMode ? 'min-h-[52px] text-base' : 'min-h-[42px] text-sm'
            } ${
              onlyPinned
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Star
                className={`w-4 h-4 shrink-0 ${
                  onlyPinned ? 'fill-amber-500 text-amber-500' : 'text-amber-500'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">Sabitlenenler</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {pinnedCount}
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Kategoriler
          </p>

          {MATERIAL_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category] || FolderOpen;
            const active = selectedCategory === category && !onlyPinned;
            const count = categoryCounts[category] || 0;

            return (
              <button
                key={category}
                type="button"
                onClick={() => handleNavClick(category, false)}
                className={`w-full flex items-center justify-between gap-2 px-3 rounded-xl font-medium transition-colors cursor-pointer ${
                  boardMode ? 'min-h-[52px] text-base' : 'min-h-[42px] text-sm'
                } ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{category}</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Alt alan: Öğretmen bilgisi ve arşiv yedekleme */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {session.displayName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {session.branch}
          </p>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={onExportBackup}
            title="Arşivi JSON olarak dışa aktar"
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Yedekle</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="JSON yedekten içe aktar"
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Yükle</span>
          </button>

          <button
            type="button"
            onClick={onResetDefaults}
            title="Örnek MEB materyallerine sıfırla"
            aria-label="Örnek materyallere sıfırla"
            className="inline-flex items-center justify-center min-h-[38px] w-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Masaüstü sabit kenar çubuğu (Tahta Modunda ekranı genişletmek için gizlenir, menüden açılabilir) */}
      {!boardMode && (
        <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
        </aside>
      )}

      {/* Mobil / Tahta Modu kayan çekmece */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Kategori menüsü"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-xl border-r border-slate-200 dark:border-slate-800 z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
