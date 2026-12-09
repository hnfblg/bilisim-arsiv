import { SEED_MATERIALS } from '../data/seedMaterials';
import { Material, MaterialInput } from '../types/material';

const STORAGE_KEY = 'bilisim_arsiv_materials_v1';

/**
 * Veri katmanı arayüzü.
 * İleride Firebase Firestore veya Supabase bağlantısı gerektiğinde
 * yalnızca bu arayüzü uygulayan yeni bir sınıf eklenerek tüm uygulama
 * bileşenleri değişmeden bulut veritabanına geçirilebilir.
 */
export interface IMaterialRepository {
  getAll(): Promise<Material[]>;
  create(input: MaterialInput): Promise<Material>;
  update(id: string, input: Partial<MaterialInput>): Promise<Material>;
  delete(id: string): Promise<void>;
  togglePin(id: string): Promise<Material>;
  importAll(materials: Material[]): Promise<Material[]>;
  resetToDefaults(): Promise<Material[]>;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `mat-${crypto.randomUUID()}`;
  }
  return `mat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

class LocalStorageMaterialRepository implements IMaterialRepository {
  private readStorage(): Material[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.writeStorage(SEED_MATERIALS);
        return [...SEED_MATERIALS];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        this.writeStorage(SEED_MATERIALS);
        return [...SEED_MATERIALS];
      }
      return parsed;
    } catch {
      return [...SEED_MATERIALS];
    }
  }

  private writeStorage(items: Material[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      throw new Error(
        'Tarayıcı depolama alanı dolu. Büyük yerel dosyaları silip tekrar deneyin veya bağlantı ekleyin.'
      );
    }
  }

  async getAll(): Promise<Material[]> {
    return this.readStorage();
  }

  async create(input: MaterialInput): Promise<Material> {
    const items = this.readStorage();
    const now = new Date().toISOString();
    const newMaterial: Material = {
      ...input,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    this.writeStorage([newMaterial, ...items]);
    return newMaterial;
  }

  async update(id: string, input: Partial<MaterialInput>): Promise<Material> {
    const items = this.readStorage();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error('Güncellenecek materyal bulunamadı.');
    }
    const updated: Material = {
      ...items[index],
      ...input,
      id: items[index].id,
      createdAt: items[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    const next = [...items];
    next[index] = updated;
    this.writeStorage(next);
    return updated;
  }

  async delete(id: string): Promise<void> {
    const items = this.readStorage();
    const next = items.filter((item) => item.id !== id);
    this.writeStorage(next);
  }

  async togglePin(id: string): Promise<Material> {
    const items = this.readStorage();
    const target = items.find((item) => item.id === id);
    if (!target) {
      throw new Error('Materyal bulunamadı.');
    }
    return this.update(id, { isPinned: !target.isPinned });
  }

  async importAll(materials: Material[]): Promise<Material[]> {
    this.writeStorage(materials);
    return materials;
  }

  async resetToDefaults(): Promise<Material[]> {
    this.writeStorage(SEED_MATERIALS);
    return [...SEED_MATERIALS];
  }
}

export const materialRepository: IMaterialRepository = new LocalStorageMaterialRepository();
