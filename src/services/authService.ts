import { TeacherSession } from '../types/material';

const SESSION_KEY = 'bilisim_arsiv_session_v1';
const BOARD_MODE_KEY = 'bilisim_arsiv_board_mode';
const THEME_KEY = 'bilisim_arsiv_theme';

export const DEFAULT_CREDENTIALS = {
  username: 'ogretmen',
  password: '123456',
} as const;

export function authenticateTeacher(
  username: string,
  password: string,
  rememberMe: boolean
): { success: true; session: TeacherSession } | { success: false; error: string } {
  const cleanUser = username.trim().toLowerCase();
  const cleanPass = password.trim();

  if (!cleanUser || !cleanPass) {
    return {
      success: false,
      error: 'Lütfen kullanıcı adı ve şifre alanlarını doldurun.',
    };
  }

  if (cleanUser === DEFAULT_CREDENTIALS.username && cleanPass === DEFAULT_CREDENTIALS.password) {
    const session: TeacherSession = {
      username: DEFAULT_CREDENTIALS.username,
      displayName: 'Bilişim Öğretmeni',
      branch: 'Bilişim Teknolojileri ve Yazılım',
      loggedInAt: new Date().toISOString(),
      rememberMe,
    };

    try {
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Depolama kısıtlıysa bellek içi oturum devam eder
    }

    return { success: true, session };
  }

  return {
    success: false,
    error: 'Kullanıcı adı veya şifre hatalı. Test bilgilerini kontrol edin.',
  };
}

export function getSavedSession(): TeacherSession | null {
  try {
    const rawLocal = localStorage.getItem(SESSION_KEY);
    if (rawLocal) {
      return JSON.parse(rawLocal) as TeacherSession;
    }
    const rawSession = sessionStorage.getItem(SESSION_KEY);
    if (rawSession) {
      return JSON.parse(rawSession) as TeacherSession;
    }
  } catch {
    return null;
  }
  return null;
}

export function logoutTeacher(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Sessiz geç
  }
}

export function getSavedBoardMode(): boolean {
  try {
    return localStorage.getItem(BOARD_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveBoardMode(enabled: boolean): void {
  try {
    localStorage.setItem(BOARD_MODE_KEY, String(enabled));
  } catch {
    // Sessiz geç
  }
}

export function getSavedTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Sessiz geç
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sessiz geç
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}
