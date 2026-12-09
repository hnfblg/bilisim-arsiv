import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FolderSearch, Plus, RotateCcw, Star } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { LoginScreen } from './components/LoginScreen';
import { MaterialCard } from './components/MaterialCard';
import { MaterialFormModal } from './components/MaterialFormModal';
import { PreviewModal } from './components/PreviewModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import {
  getSavedBoardMode,
  getSavedSession,
  getSavedTheme,
  logoutTeacher,
  saveBoardMode,
  saveTheme,
} from './services/authService';
import { materialRepository } from './services/materialRepository';
import {
  GradeLevel,
  MATERIAL_CATEGORIES,
  Material,
  MaterialCategory,
  MaterialInput,
  TeacherSession,
  ToastMessage,
} from './types/material';

export default function App() {
  const [session, setSession] = useState<TeacherSession | null>(() => getSavedSession());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [boardMode, setBoardMode] = useState<boolean>(() => getSavedBoardMode());

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | 'Tümü'>('Tümü');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'Tümü'>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPinned, setOnlyPinned] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Tema senkronizasyonu
  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  // Tahta modu senkronizasyonu
  useEffect(() => {
    saveBoardMode(boardMode);
  }, [boardMode]);

  // Materyalleri veri katmanından yükle
  useEffect(() => {
    if (!session) return;
    let active = true;
    setLoading(true);
    materialRepository
      .getAll()
      .then((data) => {
        if (active) {
          setMaterials(data);
        }
      })
      .catch(() => {
        if (active) {
          pushToast('Materyaller yüklenirken bir sorun oluştu.', 'error');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [session, pushToast]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleBoardMode = () => {
    setBoardMode((prev) => {
      const next = !prev;
      pushToast(
        next
          ? 'Akıllı Tahta Modu açıldı. Yazılar ve dokunma alanları büyütüldü.'
          : 'Standart masaüstü görünümüne dönüldü.',
        'info'
      );
      return next;
    });
  };

  const handleLogout = () => {
    logoutTeacher();
    setSession(null);
    setMobileMenuOpen(false);
    pushToast('Oturum güvenle kapatıldı.', 'info');
  };

  // Kategori sayıları
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of MATERIAL_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const item of materials) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [materials]);

  const pinnedTotalCount = useMemo(
    () => materials.filter((item) => item.isPinned).length,
    [materials]
  );

  // Filtreleme ve sıralama (Sabitlenenler her zaman en üstte, ardından en yeni güncelleme)
  const filteredMaterials = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('tr-TR');

    return materials
      .filter((item) => {
        if (onlyPinned && !item.isPinned) return false;
        if (selectedCategory !== 'Tümü' && item.category !== selectedCategory) return false;
        if (selectedGrade !== 'Tümü' && item.grade !== selectedGrade) return false;

        if (query) {
          const inTitle = item.title.toLocaleLowerCase('tr-TR').includes(query);
          const inDesc = item.description.toLocaleLowerCase('tr-TR').includes(query);
          const inCategory = item.category.toLocaleLowerCase('tr-TR').includes(query);
          const inGrade = item.grade.toLocaleLowerCase('tr-TR').includes(query);
          const inTags = item.tags.some((tag) =>
            tag.toLocaleLowerCase('tr-TR').includes(query)
          );
          if (!inTitle && !inDesc && !inCategory && !inGrade && !inTags) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return a.isPinned ? -1 : 1;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [materials, onlyPinned, selectedCategory, selectedGrade, searchQuery]);

  const pinnedFiltered = useMemo(
    () => filteredMaterials.filter((item) => item.isPinned),
    [filteredMaterials]
  );

  const regularFiltered = useMemo(
    () => filteredMaterials.filter((item) => !item.isPinned),
    [filteredMaterials]
  );

  const hasActiveFilters =
    selectedCategory !== 'Tümü' ||
    selectedGrade !== 'Tümü' ||
    searchQuery.trim().length > 0 ||
    onlyPinned;

  const clearAllFilters = () => {
    setSelectedCategory('Tümü');
    setSelectedGrade('Tümü');
    setSearchQuery('');
    setOnlyPinned(false);
  };

  // CRUD İşlemleri
  const handleSaveMaterial = async (input: MaterialInput, editId?: string) => {
    if (editId) {
      const updated = await materialRepository.update(editId, input);
      setMaterials((prev) => prev.map((m) => (m.id === editId ? updated : m)));
      pushToast('Materyal bilgileri güncellendi.', 'success');
    } else {
      const created = await materialRepository.create(input);
      setMaterials((prev) => [created, ...prev]);
      pushToast('Yeni materyal arşive eklendi.', 'success');
    }
  };

  const handleTogglePin = async (id: string) => {
    try {
      const updated = await materialRepository.togglePin(id);
      setMaterials((prev) => prev.map((m) => (m.id === id ? updated : m)));
      pushToast(
        updated.isPinned
          ? 'Materyal haftalık dersler için üste sabitlendi.'
          : 'Materyal sabitlemesi kaldırıldı.',
        'info'
      );
    } catch {
      pushToast('Sabitleme güncellenemedi.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMaterial) return;
    const target = deletingMaterial;
    try {
      await materialRepository.delete(target.id);
      setMaterials((prev) => prev.filter((m) => m.id !== target.id));
      setDeletingMaterial(null);
      pushToast(`"${target.title}" arşivden silindi.`, 'info');
    } catch {
      pushToast('Materyal silinirken hata oluştu.', 'error');
    }
  };

  // JSON Yedekleme ve İçe Aktarma
  const handleExportBackup = () => {
    try {
      const payload = JSON.stringify(materials, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `bilisim-arsiv-yedek-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushToast('Arşiv yedeği JSON dosyası olarak indirildi.', 'success');
    } catch {
      pushToast('Yedek dosyası oluşturulamadı.', 'error');
    }
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (!Array.isArray(parsed)) {
          throw new Error('Geçersiz yedek formatı.');
        }
        const valid = parsed.filter(
          (item): item is Material =>
            Boolean(item && typeof item.id === 'string' && typeof item.title === 'string')
        );
        if (valid.length === 0) {
          throw new Error('Dosyada geçerli materyal bulunamadı.');
        }
        const imported = await materialRepository.importAll(valid);
        setMaterials(imported);
        setMobileMenuOpen(false);
        pushToast(`${imported.length} materyal yedekten başarıyla yüklendi.`, 'success');
      } catch (err) {
        pushToast(
          err instanceof Error ? err.message : 'Yedek dosyası okunamadı.',
          'error'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmResetDefaults = async () => {
    try {
      const restored = await materialRepository.resetToDefaults();
      setMaterials(restored);
      setResetConfirmOpen(false);
      setMobileMenuOpen(false);
      clearAllFilters();
      pushToast('Örnek MEB Bilişim materyalleri yeniden yüklendi.', 'success');
    } catch {
      pushToast('Sıfırlama sırasında bir hata oluştu.', 'error');
    }
  };

  // Giriş yapılmadıysa Giriş Ekranını göster
  if (!session) {
    return (
      <>
        <LoginScreen
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLoginSuccess={(newSession) => {
            setSession(newSession);
            pushToast('Hoş geldiniz! Ders arşivi hazır.', 'success');
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const pageHeading = onlyPinned
    ? 'Sabitlenen Ders Materyalleri'
    : selectedCategory === 'Tümü'
      ? 'Tüm Ders Materyalleri'
      : selectedCategory;

  const gridClass = boardMode
    ? 'grid grid-cols-1 lg:grid-cols-2 gap-6'
    : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        boardMode
          ? 'bg-slate-100 dark:bg-slate-950 text-slate-950 dark:text-white'
          : 'bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100'
      }`}
    >
      <Header
        boardMode={boardMode}
        onToggleBoardMode={handleToggleBoardMode}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenNewMaterial={() => {
          setEditingMaterial(null);
          setFormModalOpen(true);
        }}
        onLogout={handleLogout}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex-1 w-full max-w-[1600px] mx-auto flex">
        <Sidebar
          selectedCategory={selectedCategory}
          onlyPinned={onlyPinned}
          onSelectCategory={setSelectedCategory}
          onToggleOnlyPinned={setOnlyPinned}
          categoryCounts={categoryCounts}
          totalCount={materials.length}
          pinnedCount={pinnedTotalCount}
          session={session}
          boardMode={boardMode}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onResetDefaults={() => setResetConfirmOpen(true)}
        />

        <main
          className={`flex-1 min-w-0 ${
            boardMode ? 'px-4 sm:px-8 py-6 sm:py-8 space-y-7' : 'px-4 sm:px-6 lg:px-8 py-6 space-y-6'
          }`}
        >
          {/* Sayfa Başlığı ve Kısa Özet */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h1
                className={`font-bold tracking-tight text-slate-900 dark:text-white ${
                  boardMode ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {pageHeading}
              </h1>
              {!boardMode && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedGrade === 'Tümü'
                    ? 'Tüm sınıf düzeylerindeki Bilişim Teknolojileri, Robotik ve Yapay Zeka kaynaklarınız.'
                    : `${selectedGrade} düzeyine ait filtrelenmiş ders materyalleri.`}
                </p>
              )}
            </div>

            {boardMode && (
              <p className="text-sm sm:text-base font-medium text-blue-800 dark:text-blue-300 whitespace-nowrap">
                Akıllı Tahta Görünümü · Yüksek Kontrast
              </p>
            )}
          </div>

          {/* Arama ve Filtre Çubuğu */}
          <FilterToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              if (onlyPinned) setOnlyPinned(false);
            }}
            onlyPinned={onlyPinned}
            onToggleOnlyPinned={() => setOnlyPinned((prev) => !prev)}
            resultCount={filteredMaterials.length}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearAllFilters}
            boardMode={boardMode}
          />

          {/* İçerik Listesi */}
          {loading ? (
            <div className={gridClass} aria-busy="true" aria-label="Materyaller yükleniyor">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 animate-pulse space-y-4"
                >
                  <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                    <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 sm:p-14 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                <FolderSearch className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Eşleşen materyal bulunamadı
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Arama kelimenizi veya sınıf/kategori filtrelerinizi değiştirin ya da arşivinize
                  yeni bir ders materyali ekleyin.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Filtreleri Temizle</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingMaterial(null);
                    setFormModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Yeni Materyal Ekle</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={boardMode ? 'space-y-9' : 'space-y-8'}>
              {/* Sabitlenenler ve diğerleri birlikteyse düzenli iki bölüm göster */}
              {!onlyPinned && pinnedFiltered.length > 0 && regularFiltered.length > 0 ? (
                <>
                  <section aria-label="Sabitlenen materyaller" className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                      <h2
                        className={`inline-flex items-center gap-2 font-bold text-slate-900 dark:text-white ${
                          boardMode ? 'text-xl' : 'text-sm sm:text-base'
                        }`}
                      >
                        <Star
                          className="w-4 h-4 fill-amber-500 text-amber-500"
                          aria-hidden="true"
                        />
                        <span>Sabitlenenler</span>
                        <span className="font-mono text-xs sm:text-sm font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                          ({pinnedFiltered.length})
                        </span>
                      </h2>
                    </div>
                    <div className={gridClass}>
                      {pinnedFiltered.map((item) => (
                        <MaterialCard
                          key={item.id}
                          material={item}
                          boardMode={boardMode}
                          onTogglePin={handleTogglePin}
                          onPreview={setPreviewMaterial}
                          onEdit={(mat) => {
                            setEditingMaterial(mat);
                            setFormModalOpen(true);
                          }}
                          onDelete={setDeletingMaterial}
                          onCopyFeedback={pushToast}
                        />
                      ))}
                    </div>
                  </section>

                  <section aria-label="Arşivdeki diğer materyaller" className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                      <h2
                        className={`font-bold text-slate-900 dark:text-white ${
                          boardMode ? 'text-xl' : 'text-sm sm:text-base'
                        }`}
                      >
                        Arşiv Listesi{' '}
                        <span className="font-mono text-xs sm:text-sm font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                          ({regularFiltered.length})
                        </span>
                      </h2>
                    </div>
                    <div className={gridClass}>
                      {regularFiltered.map((item) => (
                        <MaterialCard
                          key={item.id}
                          material={item}
                          boardMode={boardMode}
                          onTogglePin={handleTogglePin}
                          onPreview={setPreviewMaterial}
                          onEdit={(mat) => {
                            setEditingMaterial(mat);
                            setFormModalOpen(true);
                          }}
                          onDelete={setDeletingMaterial}
                          onCopyFeedback={pushToast}
                        />
                      ))}
                    </div>
                  </section>
                </>
              ) : (
                <div className={gridClass}>
                  {filteredMaterials.map((item) => (
                    <MaterialCard
                      key={item.id}
                      material={item}
                      boardMode={boardMode}
                      onTogglePin={handleTogglePin}
                      onPreview={setPreviewMaterial}
                      onEdit={(mat) => {
                        setEditingMaterial(mat);
                        setFormModalOpen(true);
                      }}
                      onDelete={setDeletingMaterial}
                      onCopyFeedback={pushToast}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Materyal Ekle / Düzenle Modalı */}
      <MaterialFormModal
        isOpen={formModalOpen}
        editingMaterial={editingMaterial}
        onClose={() => {
          setFormModalOpen(false);
          setEditingMaterial(null);
        }}
        onSubmit={handleSaveMaterial}
      />

      {/* Önizleme Modalı */}
      <PreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
        onCopyFeedback={pushToast}
      />

      {/* Silme Onay Modalı */}
      <DeleteConfirmModal
        material={deletingMaterial}
        onCancel={() => setDeletingMaterial(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Örnek Verilere Sıfırlama Onay Modalı */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="space-y-1.5">
              <h2
                id="reset-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Örnek Materyallere Sıfırlansın mı?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Mevcut yerel listeniz yerine başlangıçtaki örnek MEB Bilişim Teknolojileri
                materyalleri yeniden yüklenecektir. İsterseniz önce Yedekle butonunu kullanabilirsiniz.
              </p>
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleConfirmResetDefaults}
                className="min-h-[44px] px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
