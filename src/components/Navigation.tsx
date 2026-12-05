import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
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
  mobileSections?: Record<string, typeof artLinks>;
  homeHref?: string;
  brandLabel?: string;
  endLink?: ReactNode;
}

function MobileSection({ label, link, children }: { label: string; link: ReactNode; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  return (
    <>
      <div className="mobile-menu-heading">
        {link}
        <button type="button" className="mobile-menu-expand" aria-label={label + ' submenu'}
          aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded(value => !value)}>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </div>
      <ul id={listId} className="mobile-menu-details" hidden={!expanded}>{children}</ul>
    </>
  );
}

export function Navigation({ currentPage, links = artLinks, mobileSections, homeHref = '/', brandLabel = 'OLGA FELDMAN', endLink }: NavigationProps) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia('(min-width: 64em)');
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, [open]);

  const renderLink = (page: typeof artLinks[number]) => (
    <a href={page.href} aria-current={currentPage === page.id ? 'page' : undefined}
      className={currentPage === page.id ? 'type-menu opacity-100' : 'type-menu opacity-40'}>{page.label}</a>
  );

  const items = (sections?: NavigationProps['mobileSections']) => <>
    {links.map(page => (
      <li key={page.id}>
        {sections?.[page.id]?.length ? (
          <MobileSection label={page.label} link={renderLink(page)}>
            {sections[page.id].map(child => <li key={child.id}>{renderLink(child)}</li>)}
          </MobileSection>
        ) : renderLink(page)}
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
        <ul className="site-nav-links">{items()}</ul>
        <button className="site-nav-toggle" onClick={() => {
          menu.current?.showModal();
          setOpen(true);
        }} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open}>
          <span /><span /><span />
        </button>
      </div>
      <dialog ref={menu} className="mobile-menu-overlay" aria-label="Menu" onClose={event => setOpen(event.currentTarget.open)}>
        <button className="mobile-menu-close" aria-label="Close menu" onClick={close}>&times;</button>
        {open && <ul className="mobile-menu-stack" onClick={event => {
          if (event.target instanceof Element && event.target.closest('a')) close();
        }}>{items(mobileSections)}</ul>}
      </dialog>
    </nav>
  );
}
