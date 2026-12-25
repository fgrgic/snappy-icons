import { useEffect, useState } from 'react';
import { About } from './About';
import { Changelog } from './Changelog';
import { Home } from './Home';

const themes = ['light', 'dark', 'oled'] as const;
type Theme = (typeof themes)[number];

const usePath = () => {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const onPop = () => setPath(location.pathname);
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const go = (to: string) => {
    history.pushState(null, '', to);
    setPath(to);
    scrollTo(0, 0);
  };
  return [path, go] as const;
};

export const App = () => {
  const [path, go] = usePath();
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('theme') as Theme) || 'light',
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const link = (to: string, label: string) => (
    <a
      href={to}
      aria-current={path === to ? 'page' : undefined}
      onClick={(e) => {
        e.preventDefault();
        go(to);
      }}
    >
      {label}
    </a>
  );

  return (
    <>
      <header className='header'>
        <nav>
          {link('/', 'Icons')}
          {link('/changelog', 'Changelog')}
          {link('/about', 'About')}
        </nav>
        <select
          aria-label='Theme'
          value={theme}
          onChange={(e) => setTheme(e.target.value as Theme)}
        >
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </header>
      <main>
        {path === '/about' ? (
          <About />
        ) : path === '/changelog' ? (
          <Changelog />
        ) : (
          <Home />
        )}
      </main>
    </>
  );
};
