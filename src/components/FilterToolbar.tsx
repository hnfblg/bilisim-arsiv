import React from 'react';
import { RotateCcw, Search, Star, X } from 'lucide-react';
import {
  GRADE_LEVELS,
  GradeLevel,
  MATERIAL_CATEGORIES,
  MaterialCategory,
} from '../types/material';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedGrade: GradeLevel | 'Tümü';
  onSelectGrade: (grade: GradeLevel | 'Tümü') => void;
  selectedCategory: MaterialCategory | 'Tümü';
  onSelectCategory: (category: MaterialCategory | 'Tümü') => void;
  onlyPinned: boolean;
  onToggleOnlyPinned: () => void;
  resultCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  boardMode: boolean;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedGrade,
  onSelectGrade,
  selectedCategory,
  onSelectCategory,
  onlyPinned,
  onToggleOnlyPinned,
  resultCount,
  hasActiveFilters,
  onClearFilters,
  boardMode,
}) => {
  return (
    <section aria-label="Arama ve filtreleme" className={boardMode ? 'space-y-5' : 'space-y-4'}>
      {/* Üst satır: Anlık arama + Sabitlenenler filtresi */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className={`text-slate-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${
              boardMode ? 'w-6 h-6' : 'w-5 h-5'
            }`}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              boardMode
                ? 'Ders materyali veya konu ara (Python, Arduino, Scratch...)'
                : 'Başlık, açıklama veya etiket ara... (örn: Python, Arduino, Scratch, Yapay Zeka)'
            }
            aria-label="Materyal ara"
            className={`w-full rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors ${
              boardMode
                ? 'min-h-[58px] pl-13 pr-12 text-lg border-2 border-slate-300 dark:border-slate-600 font-medium'
                : 'min-h-[46px] pl-11 pr-11 text-sm sm:text-base border border-slate-200 dark:border-slate-800'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Aramayı temizle"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleOnlyPinned}
          aria-pressed={onlyPinned}
          className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            boardMode
              ? 'min-h-[58px] px-5 text-base border-2'
              : 'min-h-[46px] px-4 text-sm border'
          } ${
            onlyPinned
              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Star
            className={`${boardMode ? 'w-5 h-5' : 'w-4 h-4'} ${
              onlyPinned ? 'fill-amber-500 text-amber-500' : 'text-amber-500'
            }`}
            aria-hidden="true"
          />
          <span>Sabitlenenler</span>
        </button>
      </div>

      {/* Tahta Modunda hızlı yatay kategori seçici (sol menü gizli olduğu için) */}
      {boardMode && (
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="group"
          aria-label="Kategori hızlı filtresi"
        >
          {(['Tümü', ...MATERIAL_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[50px] px-4 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-2 ${
                  active
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Sınıf düzeyi seçici + sonuç sayısı */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="Sınıf düzeyi filtresi"
        >
          {(['Tümü', ...GRADE_LEVELS] as const).map((grade) => {
            const active = selectedGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => onSelectGrade(grade)}
                className={`rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  boardMode
                    ? 'min-h-[48px] px-4 text-base border-2'
                    : 'min-h-[40px] px-3 text-xs sm:text-sm border'
                } ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white font-semibold'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {grade === 'Tümü' ? 'Tüm Sınıflar' : grade}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
          <span
            className={`font-mono tabular-nums text-slate-600 dark:text-slate-400 ${
              boardMode ? 'text-base font-semibold' : 'text-xs sm:text-sm'
            }`}
          >
            {resultCount} materyal
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className={`inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer ${
                boardMode ? 'text-base min-h-[44px] px-2' : 'text-xs sm:text-sm min-h-[36px] px-1'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filtreleri Temizle</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
