import React from 'react';
import {
  BookOpen,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';

interface HeaderProps {
  boardMode: boolean;
  onToggleBoardMode: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenNewMaterial: () => void;
  onLogout: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  boardMode,
  onToggleBoardMode,
  theme,
  onToggleTheme,
  onOpenNewMaterial,
  onLogout,
  onOpenMobileMenu,
}) => {
  return (
    <header
      className={`sticky top-0 z-30 w-full border-b transition-colors ${
        boardMode
          ? 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700'
          : 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-slate-200 dark:border-slate-800'
      }`}
    >
      <div
        className={`w-full max-w-[1600px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-3 ${
          boardMode ? 'h-16 sm:h-20' : 'h-16'
        }`}
      >
        {/* Sol: Menü + Marka */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className={`inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer ${
              boardMode ? 'w-12 h-12' : 'lg:hidden w-11 h-11'
            }`}
            aria-label="Kategorileri aç"
          >
            <Menu className={boardMode ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div
              className={`rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0 ${
                boardMode ? 'w-10 h-10' : 'w-8 h-8'
              }`}
            >
              <BookOpen className={boardMode ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
            </div>
            <span
              className={`font-bold tracking-tight text-slate-900 dark:text-white ${
                boardMode ? 'text-xl sm:text-2xl' : 'text-lg'
              }`}
            >
              BilişimArşiv
            </span>
          </div>
        </div>

        {/* Sağ: Tahta Modu, Tema, Yeni Materyal, Çıkış */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Akıllı Tahta Modu Anahtarı */}
          <button
            type="button"
            onClick={onToggleBoardMode}
            aria-pressed={boardMode}
            title={
              boardMode
                ? 'Akıllı Tahta Modu açık — kapatmak için dokunun'
                : 'Akıllı Tahta Modunu aç (büyük yazı ve yüksek kontrast)'
            }
            className={`inline-flex items-center gap-2 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'min-h-[48px] sm:min-h-[52px] px-3.5 sm:px-5 text-sm sm:text-base bg-blue-700 text-white hover:bg-blue-800 border-2 border-blue-700'
                : 'min-h-[42px] px-3 sm:px-4 text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Monitor className={boardMode ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Tahta Modu</span>
            <span
              className={`hidden md:inline text-xs font-medium ${
                boardMode ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {boardMode ? 'Açık' : 'Kapalı'}
            </span>
          </button>

          {/* Tema Değiştir */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Aydınlık Temaya Geç' : 'Karanlık Temaya Geç'}
            aria-label={theme === 'dark' ? 'Aydınlık Temaya Geç' : 'Karanlık Temaya Geç'}
            className={`inline-flex items-center justify-center rounded-xl border transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'w-12 h-12 sm:w-[52px] sm:h-[52px] border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                : 'w-11 h-11 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className={boardMode ? 'w-6 h-6' : 'w-4 h-4'} aria-hidden="true" />
            ) : (
              <Moon className={boardMode ? 'w-6 h-6' : 'w-4 h-4'} aria-hidden="true" />
            )}
          </button>

          {/* Yeni Materyal Ekle */}
          <button
            type="button"
            onClick={onOpenNewMaterial}
            className={`inline-flex items-center gap-2 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'min-h-[48px] sm:min-h-[52px] px-3.5 sm:px-5 text-sm sm:text-base bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200'
                : 'min-h-[42px] px-3 sm:px-4 text-xs sm:text-sm bg-blue-700 hover:bg-blue-800 text-white'
            }`}
          >
            <Plus className={boardMode ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
            <span className="hidden sm:inline">Yeni Materyal</span>
          </button>

          {/* Çıkış Yap */}
          <button
            type="button"
            onClick={onLogout}
            title="Oturumu Kapat"
            aria-label="Çıkış Yap"
            className={`inline-flex items-center gap-1.5 rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              boardMode
                ? 'min-h-[48px] sm:min-h-[52px] px-3 sm:px-4 text-sm sm:text-base border-2 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 hover:border-red-300 dark:hover:bg-red-950/40 dark:hover:text-red-300'
                : 'min-h-[42px] px-3 text-xs sm:text-sm border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/40 dark:hover:text-red-300'
            }`}
          >
            <LogOut className={boardMode ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
            <span className="hidden md:inline">Çıkış</span>
          </button>
        </div>
      </div>
    </header>
  );
};
