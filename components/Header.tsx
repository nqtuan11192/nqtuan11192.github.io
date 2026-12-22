import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navLinks: { href: string; label: string; isNew?: boolean }[] = [
  // { href: '#hero', label: 'Home' },
  { href: '/#couple', label: 'Cặp đôi' },
  { href: '/#story', label: 'Câu chuyện tình yêu' },
  // Album and Event links removed - now using dropdowns
  { href: '/#videos', label: 'Video', isNew: true },
  { href: '/#rsvp', label: 'Xác nhận tham dự' },
  { href: '/#guestbook', label: 'Sổ lưu bút', isNew: true },
];

const albumLinks = [
  { href: '/album#album-1', label: 'Album 1: Nhật Bản' },
  { href: '/album#album-2', label: 'Album 2: Việt Nam' },
  { href: '/album#album-3', label: 'Album 3: Chuyến đi' },
  { href: '/album#album-4', label: 'Album 4: Lễ Ăn Hỏi và Tiệc Cưới Nhà Gái' },
  { href: '/album#album-5', label: 'Album 5: Lễ Đón Dâu và Tiệc Cưới Nhà Trai' },
];

const eventLinks = [
  { href: '/#event-an-hoi-nha-gai', label: 'Lễ Ăn Hỏi Nhà Gái', time: '08:00 - 21/12' },
  { href: '/#event-tiec-cuoi-nha-gai', label: 'Tiệc Cưới Nhà Gái', time: '11:00 - 21/12' },
  { href: '/#event-thanh-hon-nha-trai', label: 'Lễ Thành Hôn Nhà Trai', time: '09:00 - 31/12' },
  { href: '/#event-tiec-cuoi-nha-trai', label: 'Tiệc Cưới Nhà Trai', time: '11:30 - 31/12' },
];


const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAlbumDropdownOpen, setIsAlbumDropdownOpen] = useState(false);
  const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Use solid rose header on subpages (album, guestbook, event details)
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
    setIsEventDropdownOpen(false);
  };

  const handleGiftBoxClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // Dispatch custom event to open gift box
    window.dispatchEvent(new CustomEvent('openGiftBox'));
    setIsMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${isSubPage || isScrolled
        ? 'bg-rose-500 shadow-md'
        : 'bg-rose-500/15 backdrop-blur-lg shadow-lg border-b border-white/30'
        }`}
    >
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="text-xl md:text-2xl font-script text-white">
          <Link to="/">
            Vân Anh &#9829; Quốc Tuấn
          </Link>
        </div>
        <nav className="hidden md:flex space-x-8 items-center">
          {/* First 2 items */}
          {navLinks.slice(0, 2).map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={handleLinkClick}
              className="text-white/90 hover:text-white transition-colors duration-300 font-medium text-lg"
            >
              {link.label}
            </Link>
          ))}

          {/* Album Dropdown - 3rd position */}
          <div
            className="relative"
            onMouseEnter={() => setIsAlbumDropdownOpen(true)}
            onMouseLeave={() => setIsAlbumDropdownOpen(false)}
          >
            <Link
              to="/#album"
              onClick={handleLinkClick}
              className="relative inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors duration-300 font-medium text-lg whitespace-nowrap"
            >
              <span>Album ảnh</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              <span className="absolute -top-2.5 -right-4 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                New
              </span>
            </Link>
            {isAlbumDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 bg-rose-100 rounded-lg shadow-xl py-2 min-w-[200px] before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-2">
                {albumLinks.map((album) => (
                  <Link
                    key={album.href}
                    to={album.href}
                    onClick={handleLinkClick}
                    className="block px-4 py-2 text-slate-700 hover:bg-rose-200 hover:text-rose-600 transition-colors duration-200"
                  >
                    {album.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Event Dropdown - 4th position */}
          <div
            className="relative"
            onMouseEnter={() => setIsEventDropdownOpen(true)}
            onMouseLeave={() => setIsEventDropdownOpen(false)}
          >
            <Link
              to="/#event"
              onClick={handleLinkClick}
              className="text-white/90 hover:text-white transition-colors duration-300 font-medium text-lg flex items-center gap-1"
            >
              Thiệp mời cưới
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
            {isEventDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 bg-rose-100 rounded-lg shadow-xl py-2 min-w-[240px] before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-2">
                {eventLinks.map((event, index) => (
                  <Link
                    key={index}
                    to={event.href}
                    onClick={handleLinkClick}
                    className="block px-4 py-2 text-slate-700 hover:bg-rose-200 hover:text-rose-600 transition-colors duration-200"
                  >
                    <div className="font-medium text-sm">{event.label}</div>
                    <div className="text-xs text-slate-500">{event.time}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Remaining items */}
          {navLinks.slice(2).map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={handleLinkClick}
              className="relative inline-flex items-center text-white/90 hover:text-white transition-colors duration-300 font-medium text-lg whitespace-nowrap"
            >
              <span>{link.label}</span>
              {link.isNew && (
                <span className="absolute -top-2.5 -right-5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide rounded-full bg-amber-300 text-rose-800 shadow-sm pointer-events-none select-none">
                  New
                </span>
              )}
            </Link>
          ))}

          <button
            onClick={handleGiftBoxClick}
            className="text-white/90 hover:text-white transition-colors duration-300 font-medium text-lg flex items-center gap-1"
          >
            Hộp mừng cưới
          </button>
        </nav>
        <div className="md:hidden relative" ref={mobileMenuRef}>
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white focus:outline-none">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>

          {/* Mobile Menu Dropdown */}
          {isMenuOpen && (
            <div className="absolute top-full right-0 mt-2 bg-rose-500/60 backdrop-blur-lg rounded-lg shadow-xl py-3 min-w-[280px] max-w-[320px] z-50">
              <nav className="flex flex-col space-y-2 px-4">
                {/* First 2 items */}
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

                {/* Mobile Album Dropdown - 3rd position */}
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

                {/* Mobile Event Dropdown - 4th position */}
                <div className="w-full">
                  <button
                    onClick={() => setIsEventDropdownOpen(!isEventDropdownOpen)}
                    className="text-white/90 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base flex items-center gap-1 justify-between w-full py-2 px-3 rounded"
                  >
                    <span>Thiệp mời cưới</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${isEventDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isEventDropdownOpen && (
                    <div className="mt-1 ml-3 space-y-1">
                      {eventLinks.map((event, index) => (
                        <Link
                          key={index}
                          to={event.href}
                          onClick={handleLinkClick}
                          className="block text-white/80 hover:text-white hover:bg-rose-600/50 transition-colors duration-200 py-2 px-3 rounded"
                        >
                          <div className="font-medium text-sm">{event.label}</div>
                          <div className="text-xs text-white/60">{event.time}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Remaining items */}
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

                <button
                  onClick={handleGiftBoxClick}
                  className="text-white/90 hover:text-white hover:bg-rose-600/50 transition-colors duration-300 font-medium text-base flex items-center gap-2 py-2 px-3 rounded"
                >
                  Hộp mừng cưới
                </button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;