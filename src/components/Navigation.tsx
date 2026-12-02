import { useEffect, useState, type ReactNode } from 'react';
import logo from '../../favicon.svg';

const artLinks = [
  { id: 'about', label: 'About', href: '/about' },
  { id: 'projects', label: 'Projects', href: '/projects' },
  { id: 'exhibitions', label: 'Exhibitions', href: '/exhibitions' },
  { id: 'contact', label: 'Contact', href: '/contact' },
];

interface NavigationProps {
  currentPage?: string;
  links?: typeof artLinks;
  homeHref?: string;
  brandLabel?: string;
  endLink?: ReactNode;
}

export function Navigation({ currentPage, links = artLinks, homeHref = '/', brandLabel = 'OLGA FELDMAN', endLink }: NavigationProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia('(min-width: 64em)');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    desktop.addEventListener('change', close);
    window.addEventListener('keydown', onKey);
    return () => {
      desktop.removeEventListener('change', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items = <>
    {links.map(page => (
      <li key={page.id}>
        <a href={page.href} onClick={close} aria-current={currentPage === page.id ? 'page' : undefined}
          className={currentPage === page.id ? 'type-menu opacity-100' : 'type-menu opacity-40'}>{page.label}</a>
      </li>
    ))}
    {endLink && <li>{endLink}</li>}
  </>;

  return (
    <nav className="fixed top-0 left-0 right-0 border-b border-black/10 nav-glass" style={{ zIndex: 9999 }}>
      <div className="site-frame site-nav-row">
        <a href={homeHref} className="type-menu flex items-center gap-3">
          <img src={logo} alt="" className="w-[30px] h-[30px] logo-svg" /> {brandLabel}
        </a>
        <ul className="site-nav-links">{items}</ul>
        <button className="site-nav-toggle" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
          <span /><span /><span />
        </button>
      </div>
      {open && <div className="mobile-menu-overlay">
        <div className="flex justify-center p-8">
          <button aria-label="Close menu" onClick={close} autoFocus>&times;</button>
        </div>
        <ul className="mobile-menu-stack">{items}</ul>
      </div>}
    </nav>
  );
}
