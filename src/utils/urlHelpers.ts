import { Material } from '../types/material';

/**
 * Yalnızca güvenli protokolleri (http, https) kabul eder; javascript: gibi zararlı URL'leri engeller.
 */
export function sanitizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Google Drive paylaşım linklerini çerçeve içi önizlemeye uygun /preview formatına dönüştürür.
 */
export function getEmbedPreviewUrl(url: string): string {
  const safe = sanitizeExternalUrl(url);
  if (!safe) return '';

  // Google Drive dosya linki: /file/d/{ID}/view -> /file/d/{ID}/preview
  const driveFileMatch = safe.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`;
  }

  // Google Docs / Slides / Sheets linki
  const googleDocMatch = safe.match(
    /docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([^/]+)/i
  );
  if (googleDocMatch?.[1] && googleDocMatch?.[2]) {
    return `https://docs.google.com/${googleDocMatch[1]}/d/${googleDocMatch[2]}/preview`;
  }

  // YouTube bağlantısı
  const ytWatchMatch = safe.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytWatchMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytWatchMatch[1]}`;
  }

  return safe;
}

export function isImageResource(material: Material): boolean {
  if (material.resourceType === 'local_file' && material.localFileMime) {
    return material.localFileMime.startsWith('image/');
  }
  return /\.(png|jpe?g|gif|webp|svg|bmp)(\?.*)?$/i.test(material.url);
}

export function isPdfResource(material: Material): boolean {
  if (material.resourceType === 'local_file' && material.localFileMime) {
    return material.localFileMime === 'application/pdf';
  }
  return /\.pdf(\?.*)?$/i.test(material.url);
}

export function isTextOrCodeLocalFile(material: Material): boolean {
  if (material.resourceType !== 'local_file') return false;
  const mime = material.localFileMime || '';
  const name = (material.localFileName || '').toLowerCase();
  if (mime.startsWith('text/') || mime === 'application/json' || mime === 'application/javascript') {
    return true;
  }
  return /\.(txt|md|py|ino|c|cpp|html|css|js|ts|json|csv|xml|sql)$/.test(name);
}

export function decodeDataUrlText(dataUrl: string): string {
  try {
    if (dataUrl.includes(';base64,')) {
      const base64 = dataUrl.split(';base64,')[1] || '';
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new TextDecoder('utf-8').decode(bytes);
    }
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx !== -1) {
      return decodeURIComponent(dataUrl.slice(commaIdx + 1));
    }
  } catch {
    return 'Dosya içeriği çözümlenemedi.';
  }
  return '';
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback'e düş
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatTurkishDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function getShortHost(url: string): string {
  const safe = sanitizeExternalUrl(url);
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
