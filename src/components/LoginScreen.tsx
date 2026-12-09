import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import classroomPortalImg from '../assets/images/classroom_tech_portal_1796820002829.jpg';
import { authenticateTeacher, DEFAULT_CREDENTIALS } from '../services/authService';
import { TeacherSession } from '../types/material';

interface LoginScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLoginSuccess: (session: TeacherSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = authenticateTeacher(username, password, rememberMe);
    if (result.success) {
      onLoginSuccess(result.session);
    } else {
      setError(result.error);
    }
  };

  const handleFillDemo = () => {
    setUsername(DEFAULT_CREDENTIALS.username);
    setPassword(DEFAULT_CREDENTIALS.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Üst minimal çubuk */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            BilişimArşiv
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          aria-label={theme === 'dark' ? 'Aydınlık temaya geç' : 'Karanlık temaya geç'}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4" aria-hidden="true" />
              <span>Aydınlık Tema</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4" aria-hidden="true" />
              <span>Karanlık Tema</span>
            </>
          )}
        </button>
      </header>

      {/* Ana 2 sütunlu giriş alanı */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-12 pt-2">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {/* Sol: Görsel ve kurumsal özet */}
          <div className="hidden lg:flex lg:col-span-6 relative bg-slate-900 overflow-hidden">
            {!imgFailed ? (
              <img
                src={classroomPortalImg}
                alt="Bilişim teknolojileri ve robotik kodlama laboratuvarı"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
                <BookOpen className="w-20 h-20 text-blue-400/30" aria-hidden="true" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15" />

            <div className="absolute inset-x-0 bottom-0 p-10 text-white space-y-4">
              <p className="text-sm font-medium text-blue-200">
                MEB Bilişim Teknolojileri Öğretmen Portalı
              </p>
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-white">
                Ders materyalleriniz tek arşivde, her tahtada hazır.
              </h1>
              <p className="text-sm leading-relaxed text-slate-200 max-w-md">
                Yıllık planlar, çalışma kağıtları, Scratch, Arduino ve yapay zeka uygulamalarını
                telefonunuzdan düzenleyin; sınıftaki etkileşimli tahtadan tek dokunuşla açın.
              </p>
            </div>
          </div>

          {/* Sağ: Giriş formu */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-7">
              <div className="space-y-2">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                  Öğretmen Girişi
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Dijital Arşivinize Erişin
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ders materyallerinizi yönetmek ve akıllı tahtada sunmak için oturum açın.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-username"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Kullanıcı Adı
                  </label>
                  <div className="relative">
                    <User
                      className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Kullanıcı adınızı girin"
                      className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Şifre
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Şifrenizi girin"
                      className="w-full min-h-[48px] pl-11 pr-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                      aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-blue-700 focus:ring-blue-600 accent-blue-700"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Beni Hatırla
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-semibold text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
                >
                  Giriş Yap
                </button>
              </form>

              {/* Test bilgileri hatırlatma notu */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-0.5">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Test Giriş Bilgileri
                  </p>
                  <p>
                    Kullanıcı adı:{' '}
                    <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {DEFAULT_CREDENTIALS.username}
                    </code>
                    <span className="mx-2 text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    Şifre:{' '}
                    <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {DEFAULT_CREDENTIALS.password}
                    </code>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bilgileri Doldur</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
