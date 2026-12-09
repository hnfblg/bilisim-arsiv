export type MaterialCategory =
  | 'Yıllık Planlar'
  | 'Çalışma Kağıtları'
  | 'Kitaplar & Kaynaklar'
  | 'Uygulamalar & Kodlar'
  | 'Sunumlar'
  | 'Diğer Dokümanlar';

export type GradeLevel =
  | '5. Sınıf'
  | '6. Sınıf'
  | '7. Sınıf'
  | '8. Sınıf'
  | '9. Sınıf'
  | '10. Sınıf'
  | 'Genel';

export type ResourceType = 'drive' | 'webapp' | 'pdf_image' | 'local_file';

export interface Material {
  id: string;
  title: string;
  category: MaterialCategory;
  grade: GradeLevel;
  description: string;
  resourceType: ResourceType;
  url: string;
  localFileName?: string;
  localFileMime?: string;
  localFileData?: string;
  tags: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MaterialInput = Omit<Material, 'id' | 'createdAt' | 'updatedAt'>;

export interface TeacherSession {
  username: string;
  displayName: string;
  branch: string;
  loggedInAt: string;
  rememberMe: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'info' | 'error';
}

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  'Yıllık Planlar',
  'Çalışma Kağıtları',
  'Kitaplar & Kaynaklar',
  'Uygulamalar & Kodlar',
  'Sunumlar',
  'Diğer Dokümanlar',
];

export const GRADE_LEVELS: GradeLevel[] = [
  '5. Sınıf',
  '6. Sınıf',
  '7. Sınıf',
  '8. Sınıf',
  '9. Sınıf',
  '10. Sınıf',
  'Genel',
];

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  drive: 'Google Drive',
  webapp: 'Web Uygulaması',
  pdf_image: 'PDF / Görsel',
  local_file: 'Yerel Dosya',
};
