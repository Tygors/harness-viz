import { Link, useLocation } from 'react-router-dom';

import { useLocale } from '../i18n/LocaleContext';
import { switchLocalePath } from '../i18n/links';
import { UI } from '../i18n/ui';
import { LOCALES, type Locale } from '../i18n/types';

export function LangSwitch() {
  const locale = useLocale();
  const { pathname, search } = useLocation();

  const remember = (next: Locale) => {
    try {
      localStorage.setItem('hv.locale', next);
    } catch {
      /* ignore storage failures */
    }
  };

  return (
    <div className="lang-switch" role="group" aria-label={UI.langAria[locale]}>
      {LOCALES.map((l) => (
        <Link
          key={l}
          to={`${switchLocalePath(pathname, l)}${search}`}
          className={l === locale ? 'is-active' : ''}
          aria-current={l === locale ? 'true' : undefined}
          onClick={() => remember(l)}
        >
          {l === 'zh' ? '中' : 'EN'}
        </Link>
      ))}
    </div>
  );
}
