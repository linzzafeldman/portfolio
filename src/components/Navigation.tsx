import { useState, useEffect, type ReactNode } from 'react';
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
  endLink?: ReactNode;
  mobileBreakpoint?: number;
}

// БРЕЙКПОИНТ
const BREAKPOINT = 700; 

export function Navigation({ currentPage, links = artLinks, homeHref = "/", endLink, mobileBreakpoint = BREAKPOINT }: NavigationProps) {
  
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < mobileBreakpoint);

  // --- ЛОГИКА РЕАКТИВНОСТИ ---
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < mobileBreakpoint);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileBreakpoint]);
  // -------------------------

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  
  const closeMenu = () => {
    setIsOpen(false);
  };

  // --- ИНЛАЙН СТИЛИ ДЛЯ ГАРАНТИИ ПРИОРИТЕТА ---
  const menuContainerStyle: React.CSSProperties = {
      position: 'absolute', 
      top: '50%', 
      right: '2rem', 
      transform: 'translateY(-50%)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 1rem', 
  };
  
  const desktopMenuStyle: React.CSSProperties = {
      display: 'flex', 
      gap: '3rem', 
      alignItems: 'center',
  };
  
  const hiddenStyle: React.CSSProperties = {
      display: 'none',
  }
  
  const hamburgerStyle: React.CSSProperties = {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      justifyContent: 'center',
  };
  
  const overlayStyle: React.CSSProperties = {
      position: 'fixed', 
      inset: 0,
      zIndex: 9998,
      backgroundColor: 'rgba(255, 255, 255, 0.5)', 
      backdropFilter: 'blur(6px)',
      WebkitBackdropFilter: 'blur(6px)', 
      transition: 'opacity 300ms',
  }
  // ---------------------------------------------


  return (
    <nav 
      className="fixed top-0 left-0 right-0 border-b border-black/10 nav-glass" 
      style={{ zIndex: 9999 }} 
    >
      <div className="max-w-7xl mx-auto px-8 py-6 relative"> 
        
        <div className="flex items-center justify-between w-full"> 
          {/* ЛОГОТИП (СЛЕВА) — Скрываем, если меню открыто */}
          <div className={`flex-shrink-0 transition-opacity duration-300 ${isOpen && isMobile ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}> 
            <a
              href={homeHref}
              className="tracking-wider text-black hover:opacity-50 transition-opacity flex items-center gap-3"
            >
              <img src={logo} alt="Logo" className="w-[30px] h-[30px] logo-svg" />
              OLGA FELDMAN
            </a>
          </div>
        </div>
          
        <div style={menuContainerStyle}> 
            {/* ДЕСКТОПНОЕ МЕНЮ (без изменений) */}
            <ul style={isMobile ? hiddenStyle : desktopMenuStyle} className="gap-12 items-center"> 
                {links.map((page) => (
                  <li key={page.id}>
                    <a
                      href={page.href}
                      onClick={closeMenu}
                      aria-current={currentPage === page.id ? 'page' : undefined}
                      className={`text-black tracking-wider hover:opacity-50 transition-opacity ${
                        currentPage === page.id ? 'opacity-100' : 'opacity-40'
                      }`}
                    >
                      {page.label}
                    </a>
                  </li>
                ))}
                {endLink && <li>{endLink}</li>}
            </ul>

            {/* ГАМБУРГЕР — Скрываем, если меню открыто (так как внутри меню есть свой крестик) */}
            {!isOpen && (
              <button
                style={isMobile ? hamburgerStyle : hiddenStyle} 
                className="z-[10000]" 
                onClick={toggleMenu}
                aria-label="Open menu"
              >
                <div style={{ width: '24px', height: '2px', backgroundColor: 'black' }}></div>
                <div style={{ width: '24px', height: '2px', backgroundColor: 'black', marginTop: '4px' }}></div>
                <div style={{ width: '24px', height: '2px', backgroundColor: 'black', marginTop: '4px' }}></div>
              </button>
            )}
        </div>
      </div>
      
      {/* 3. МОБИЛЬНЫЙ ОВЕРЛЕЙ */}
      {isOpen && isMobile && ( 
  <div className="mobile-menu-overlay">
      {/* Кнопка закрытия сверху */}
      <div className="flex justify-center p-8">
          <button 
            aria-label="Close menu"
            onClick={closeMenu} 
            className="text-black font-size: 80px font-light"
          >
            &times;
          </button>
      </div>

      {/* Кнопки в столбик */}
      <ul className="mobile-menu-stack">
          {links.map((page) => (
              <li key={page.id}>
                  <a
                      href={page.href}
                      onClick={closeMenu}
                      aria-current={currentPage === page.id ? 'page' : undefined}
                      className={`tracking-wider text-2xl text-black ${
                        currentPage === page.id ? 'opacity-100' : 'opacity-40'
                      }`}
                  >
                      {page.label.toUpperCase()}
                  </a>
              </li>
          ))}
          {endLink && <li>{endLink}</li>}
      </ul>
  </div>
)}
    </nav>
  );
}
