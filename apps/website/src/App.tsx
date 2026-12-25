import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronLeft, Menu, Moon, Snap, Sun, X } from 'snappy-icons/react';
import { About } from './About';
import { Changelog } from './Changelog';
import { Home } from './Home';
import { Install } from './Install';

const pages = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About', Page: About },
  { path: '/install', label: 'Install', Page: Install },
  { path: '/changelog', label: 'Changelog', Page: Changelog },
];

function currentPath() {
  const path = location.pathname.replace(/\/+$/, '');
  return !path || path === '/home' ? '/' : path;
}

export const App = () => {
  const [path, setPath] = useState(currentPath);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onPopState = () => {
      setMenuOpen(false);
      setPath(currentPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMenuOpen(false);
    const next = event.currentTarget.pathname;
    if (next !== path) {
      history.pushState(null, '', next);
      setPath(next);
    }
    window.scrollTo(0, 0);
  };

  const Page = pages.find((page) => page.path === path)?.Page;
  const root = document.documentElement;
  const [dark, setDark] = useState(root.dataset.theme === 'dark');
  const defaultColor = getComputedStyle(root).getPropertyValue('--surface-foreground').trim();

  const toggleTheme = () => {
    const theme = dark ? 'light' : 'dark';
    root.dataset.theme = theme;
    setDark(!dark);
    localStorage.setItem('theme', theme);
  };

  return (
    <>
      <header>
        <a className='brand' href='/' onClick={navigate}><Snap size={48} strokeWidth={4} />snappy icons</a>
        <div
          className='top'
          onKeyDown={(event) => {
            if (menuOpen && event.key === 'Escape') {
              event.stopPropagation();
              setMenuOpen(false);
              menuButton.current?.focus();
            }
          }}
        >
          <button
            ref={menuButton}
            className='plain menu-toggle'
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls='navigation'
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <div id='navigation'>
            <nav aria-label='Pages'>
              {pages.map((page) => (
                <a key={page.path} href={page.path} onClick={navigate} aria-current={page.path === path ? 'page' : undefined}>
                  {page.label}
                </a>
              ))}
            </nav>
            <nav aria-label='Project'>
              <a href='https://github.com/fgrgic/snappy-icons'>GitHub</a>
              <a href='https://www.npmjs.com/package/snappy-icons'>npm</a>
            </nav>
          </div>
          <button
            className='plain'
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <main>
        {Page ? (
          <Page />
        ) : (
          <Home defaultColor={defaultColor} />
        )}
      </main>
    </>
  );
};
