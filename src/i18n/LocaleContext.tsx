import { createContext, useContext, useEffect } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';

import { DEFAULT_LOCALE, isLocale, type Locale } from './types';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export const useLocale = () => useContext(LocaleContext);

export function LocaleGate() {
  const { locale: raw } = useParams();
  const location = useLocation();
  const valid = isLocale(raw);

  useEffect(() => {
    if (!valid || !raw) return;
    document.documentElement.lang = raw === 'zh' ? 'zh-CN' : 'en';
    try {
      localStorage.setItem('hv.locale', raw);
    } catch {
      /* ignore storage failures */
    }
  }, [valid, raw]);

  if (!isLocale(raw)) {
    const rest = location.pathname.split('/').slice(2).join('/');
    return <Navigate to={`/${DEFAULT_LOCALE}${rest ? `/${rest}` : ''}`} replace />;
  }

  return (
    <LocaleContext.Provider value={raw}>
      <Outlet />
    </LocaleContext.Provider>
  );
}

const savedLocale = (): Locale => {
  try {
    const saved = localStorage.getItem('hv.locale');
    if (isLocale(saved)) return saved;
  } catch {
    /* ignore */
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : '';
  return browser.startsWith('zh') ? 'zh' : 'en';
};

export function LocaleRedirect() {
  const location = useLocation();
  const locale = savedLocale();
  const rest = location.pathname.replace(/^\//, '');
  return <Navigate to={`/${locale}${rest ? `/${rest}` : ''}${location.search}`} replace />;
}
