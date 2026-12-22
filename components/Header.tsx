import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navLinks: { href: string; label: string; isNew?: boolean }[] = [
  { href: '/#couple', label: 'Cặp đôi' },
  { href: '/#story', label: 'Câu chuyện tình yêu' },
  { href: '/#videos', label: 'Video', isNew: true },
  { href: '/#guestbook', label: 'Sổ lưu bút', isNew: true },
  { href: '/#family-milestones', label: 'Gia đình nhỏ', isNew: true },
];

const albumLinks = [
  { href: '/album#album-1', label: 'Album 1: Nhật Bản' },
  { href: '/album#album-2', label: 'Album 2: Việt Nam' },
  { href: '/album#album-3', label: 'Album 3: Chuyến đi' },
  { href: '/album#album-4', label: 'Album 4: Lễ Ăn Hỏi và Tiệc Cưới Nhà Gái' },
  { href: '/album#album-5', label: 'Album 5: Lễ Đón Dâu và Tiệc Cưới Nhà Trai' },
];

const archivedLinks = [
  { href: '/archived#countdown', label: 'Đếm ngược ngày cưới', subtitle: '31/12/2025 · 12/11 Ất Tỵ' },
  { href: '/archived#event', label: 'Thiệp mời cưới', subtitle: 'Yên Bái (21/12) & Hà Nội (31/12)' },
  { href: '/archived#rsvp', label: 'Xác nhận tham dự', subtitle: 'Biểu mẫu RSVP ngày cưới' },
  { href: '/archived#giftbox', label: 'Hộp mừng cưới', subtitle: 'Thông tin mừng cưới' },
];

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAlbumDropdownOpen, setIsAlbumDropdownOpen] = useState(false);
  const [isArchivedDropdownOpen, setIsArchivedDropdownOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Use solid rose header on subpages (album, guestbook, archived, event details)
  const isSubPage = location.pathname !== '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleLinkClick = () => {
    setIsMenuOpen(false);
    setIsAlbumDropdownOpen(false);
    setIsArchivedDropdownOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isSubPage || isScrolled
          ? 'bg-rose-500 shadow-md'
          : 'bg-rose-500/15 backdrop-blur-lg shadow-lg border-b border-white/30'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 py-3.5 lg:py-4 flex justify-between items-center gap-4">
        <div className="text-xl xl:text-2xl font-script text-white whitespace-nowrap flex-shrink-0">
          <Link to="/">
            Vân Anh &#9829; Quốc Tuấn
          </Link>
        </div>

        {/* Desktop Navigation (1024px+) */}
        <nav className="hidden lg:flex items-center gap-x-5 xl:gap-x-7">
          {/* Cặp đôi & Câu chuyện tình yêu */}
          {navLinks.slice(0, 2).map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={handleLinkClick}
              className="text-white/90 hover:text-white transition-colors duration-300 font-medium text-sm xl:text-base 2xl:text-lg whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}

          {/* Album Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setIsAlbumDropdownOpen(true)}
            onMouseLeave={() => setIsAlbumDropdownOpen(false)}
          >
            <Link
              to="/#album"
              onClick={handleLinkClick}
              className="relative inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors duration-300 font-medium text-sm xl:text-base 2xl:text-lg whitespace-nowrap"
            >
              <span>Album ảnh</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              <span className="absolute -top-2.5 -right-3.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                New
              </span>
            </Link>
            {isAlbumDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 bg-rose-100 rounded-lg shadow-xl py-2 min-w-[220px] before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-2">
                {albumLinks.map((album) => (
                  <Link
                    key={album.href}
                    to={album.href}
                    onClick={handleLinkClick}
                    className="block px-4 py-2 text-slate-700 hover:bg-rose-200 hover:text-rose-600 transition-colors duration-200 text-sm"
                  >
                    {album.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Video, Sổ lưu bút & Gia đình nhỏ */}
          {navLinks.slice(2).map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={handleLinkClick}
              className="relative inline-flex items-center text-white/90 hover:text-white transition-colors duration-300 font-medium text-sm xl:text-base 2xl:text-lg whitespace-nowrap"
            >
              <span>{link.label}</span>
              {link.isNew && (
                <span className="absolute -top-2.5 -right-4 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                  New
                </span>
              )}
            </Link>
          ))}

          {/* Archived Dropdown (Thiệp mời cưới, RSVP, Hộp mừng cưới) */}
          <div
            className="relative"
            onMouseEnter={() => setIsArchivedDropdownOpen(true)}
            onMouseLeave={() => setIsArchivedDropdownOpen(false)}
          >
            <Link
              to="/archived"
              onClick={handleLinkClick}
              className="inline-flex items-center gap-1 text-white/85 hover:text-white transition-colors duration-300 font-medium text-sm xl:text-base 2xl:text-lg whitespace-nowrap"
            >
              <span>Archived</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
            {isArchivedDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 bg-rose-100 rounded-lg shadow-xl py-2 min-w-[240px] before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-2">
                {archivedLinks.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={handleLinkClick}
                    className="block px-4 py-2 text-slate-700 hover:bg-rose-200 hover:text-rose-600 transition-colors duration-200"
                  >
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className="text-xs text-slate-500">{item.subtitle}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Mobile & Tablet Menu Trigger & Dropdown (< 1024px) */}
        <div className="lg:hidden relative" ref={mobileMenuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-white p-1.5 -mr-1.5 focus:outline-none"
            aria-label={isMenuOpen ? 'Đóng menu' : 'Mở menu'}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>

          {isMenuOpen && (
            <div className="absolute top-full right-0 mt-2 bg-rose-500/95 backdrop-blur-lg rounded-lg shadow-xl py-3 w-[min(300px,calc(100vw-2rem))] max-h-[calc(100vh-5rem)] overflow-y-auto z-50">
              <nav className="flex flex-col space-y-2 px-4">
                {navLinks.slice(0, 2).map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={handleLinkClick}
                    className="text-white/90 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base py-2 px-3 rounded"
                  >
                    {link.label}
                  </Link>
                ))}

                {/* Mobile Album Dropdown */}
                <div className="w-full">
                  <button
                    onClick={() => setIsAlbumDropdownOpen(!isAlbumDropdownOpen)}
                    className="text-white/90 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base flex items-center gap-1 justify-between w-full py-2 px-3 rounded"
                  >
                    <span className="relative inline-block pr-1">
                      Album ảnh
                      <span className="absolute -top-1.5 -right-7 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                        New
                      </span>
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${isAlbumDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isAlbumDropdownOpen && (
                    <div className="mt-1 ml-3 space-y-1">
                      {albumLinks.map((album) => (
                        <Link
                          key={album.href}
                          to={album.href}
                          onClick={handleLinkClick}
                          className="block text-white/80 hover:text-white hover:bg-rose-600/50 transition-colors duration-200 text-sm py-2 px-3 rounded"
                        >
                          {album.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Video & Sổ lưu bút */}
                {navLinks.slice(2).map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={handleLinkClick}
                    className="text-white/90 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base py-2 px-3 rounded"
                  >
                    <span className="relative inline-block pr-1">
                      {link.label}
                      {link.isNew && (
                        <span className="absolute -top-1.5 -right-7 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                          New
                        </span>
                      )}
                    </span>
                  </Link>
                ))}

                {/* Mobile Archived Dropdown */}
                <div className="w-full border-t border-white/20 pt-2">
                  <button
                    onClick={() => setIsArchivedDropdownOpen(!isArchivedDropdownOpen)}
                    className="text-white/85 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base flex items-center gap-1 justify-between w-full py-2 px-3 rounded"
                  >
                    <span>Archived</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${isArchivedDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isArchivedDropdownOpen && (
                    <div className="mt-1 ml-3 space-y-1">
                      {archivedLinks.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={handleLinkClick}
                          className="block text-white/80 hover:text-white hover:bg-rose-600/50 transition-colors duration-200 py-2 px-3 rounded"
                        >
                          <div className="font-medium text-sm">{item.label}</div>
                          <div className="text-xs text-white/60">{item.subtitle}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
