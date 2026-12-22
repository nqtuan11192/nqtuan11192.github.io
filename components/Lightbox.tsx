import React, { useEffect, useRef, useState, useCallback } from 'react';

export interface LightboxImage {
  url: string;
  thumbUrl?: string;
  downloadUrl?: string;
  alt: string;
}

interface LightboxProps {
  images: LightboxImage[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSelect: (index: number) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

const Lightbox: React.FC<LightboxProps> = ({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrev,
  onSelect,
}) => {
  const activeThumbnailRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const isDragging = useRef<boolean>(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });
  const lastTapTimeRef = useRef<number>(0);

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(currentIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDownloading, setIsDownloading] = useState(false);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2)));
      if (next <= 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  const toggleDoubleZoom = useCallback(() => {
    setZoom((prev) => {
      if (prev > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  }, []);

  // Reset zoom whenever image changes
  useEffect(() => {
    resetZoom();
  }, [currentIndex, resetZoom]);

  // Keyboard navigation & zoom shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoom > 1) {
          resetZoom();
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight') {
        onNext();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      } else if (e.key === '+' || e.key === '=') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      } else if (e.key === '0') {
        resetZoom();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrev, zoom, zoomIn, zoomOut, resetZoom]);

  // Lock page scroll while lightbox is open
  useEffect(() => {
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
    };
  }, []);

  const clampPan = (x: number, y: number, scale: number) => {
    const maxOffset = (scale - 1) * 320;
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, x)),
      y: Math.max(-maxOffset, Math.min(maxOffset, y)),
    };
  };

  // Touch handlers (pan when zoomed, swipe to navigate when 1x, double-tap to zoom)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];

    const now = Date.now();
    if (now - lastTapTimeRef.current < 280) {
      lastTapTimeRef.current = 0;
      toggleDoubleZoom();
      return;
    }
    lastTapTimeRef.current = now;

    if (zoom > 1) {
      isDragging.current = true;
      panStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    } else {
      touchStartX.current = touch.clientX;
      touchEndX.current = touch.clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];

    if (zoom > 1 && isDragging.current) {
      const dx = touch.clientX - panStartRef.current.x;
      const dy = touch.clientY - panStartRef.current.y;
      setPan(clampPan(panStartRef.current.panX + dx, panStartRef.current.panY + dy, zoom));
      return;
    }

    touchEndX.current = touch.clientX;
  };

  const handleTouchEnd = () => {
    if (zoom > 1) {
      isDragging.current = false;
      return;
    }
    handleSwipeEnd();
  };

  // Mouse handlers (pan when zoomed, drag-to-swipe when 1x)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isDragging.current = true;
    if (zoom > 1) {
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    } else {
      touchStartX.current = e.clientX;
      touchEndX.current = e.clientX;
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    if (zoom > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan(clampPan(panStartRef.current.panX + dx, panStartRef.current.panY + dy, zoom));
    } else {
      touchEndX.current = e.clientX;
    }
  };

  const handleMouseUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (zoom <= 1) {
      handleSwipeEnd();
    }
  };

  const handleMouseLeave = () => {
    if (isDragging.current) {
      isDragging.current = false;
      touchStartX.current = 0;
      touchEndX.current = 0;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 4) return;
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  };

  const handleSwipeEnd = () => {
    const swipeThreshold = 50;
    const diff = touchStartX.current - touchEndX.current;

    if (touchStartX.current !== 0 && touchEndX.current !== 0 && Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        onNext();
      } else {
        onPrev();
      }
    }

    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const handleDownload = async () => {
    const activeImage = images[currentIndex];
    if (!activeImage || isDownloading) return;

    const targetUrl = activeImage.downloadUrl || activeImage.url;
    const rawFileName = targetUrl.split('/').pop()?.split('?')[0] || `photo-${currentIndex + 1}.jpg`;
    const downloadName = `VanAnh-QuocTuan-${rawFileName}`;

    setIsDownloading(true);
    try {
      const response = await fetch(targetUrl);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      const link = document.createElement('a');
      link.href = targetUrl;
      link.download = downloadName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  };

  // Fade transition between images
  useEffect(() => {
    if (currentIndex !== displayIndex) {
      setIsTransitioning(true);
      const timer = window.setTimeout(() => {
        setDisplayIndex(currentIndex);
        setIsTransitioning(false);
      }, 140);
      return () => window.clearTimeout(timer);
    }
  }, [currentIndex, displayIndex]);

  // Keep active thumbnail centered in strip
  useEffect(() => {
    if (activeThumbnailRef.current) {
      activeThumbnailRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [currentIndex]);

  if (currentIndex === null || !images[displayIndex]) return null;

  return (
    <div
      className="fixed inset-0 bg-black/95 z-50 flex flex-col animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Trình xem ảnh cưới phóng to"
    >
      {/* Top Bar */}
      <header className="flex-shrink-0 w-full flex justify-between items-center px-3 sm:px-5 py-3 text-white z-20 bg-black/40 backdrop-blur-sm">
        <span className="font-semibold text-base sm:text-lg tabular-nums drop-shadow-md">
          {currentIndex + 1} / {images.length}
        </span>

        {/* Action Controls: Zoom, Download, Close */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom Out */}
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed text-white transition-colors"
            aria-label="Thu nhỏ ảnh"
            title="Thu nhỏ (-)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
            </svg>
          </button>

          {/* Zoom Level / Reset */}
          <button
            type="button"
            onClick={resetZoom}
            className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium tabular-nums min-w-[54px] transition-colors"
            aria-label="Đặt lại mức thu phóng 100%"
            title="Đặt lại kích thước (0)"
          >
            {Math.round(zoom * 100)}%
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed text-white transition-colors"
            aria-label="Phóng to ảnh"
            title="Phóng to (+)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
            </svg>
          </button>

          {/* Download Original Photo */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white text-xs sm:text-sm font-medium transition-colors shadow-md ml-1"
            aria-label="Tải ảnh gốc về máy"
            title="Tải ảnh gốc về máy"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="hidden sm:inline">{isDownloading ? 'Đang tải...' : 'Tải ảnh'}</span>
          </button>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors ml-1"
            aria-label="Đóng trình xem ảnh"
            title="Đóng (Esc)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Viewport */}
      <main
        className="flex-1 flex items-center justify-center relative w-full min-h-0 overflow-hidden"
        onClick={() => {
          if (zoom <= 1) onClose();
        }}
      >
        {/* Previous button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/40 hover:bg-black/65 text-white/85 hover:text-white transition-colors z-10"
          aria-label="Ảnh trước"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 md:h-10 md:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Image Container with Zoom & Pan */}
        <div
          className={`relative h-full w-full flex items-center justify-center select-none overflow-hidden ${
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
          }`}
          style={{ touchAction: 'none' }}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={toggleDoubleZoom}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          <img
            src={images[displayIndex].url}
            alt={images[displayIndex].alt}
            draggable={false}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
            className={`block max-w-full max-h-full object-contain rounded-lg shadow-2xl pointer-events-none transition-transform duration-200 ease-out ${
              isTransitioning ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {zoom === 1 && images[displayIndex].alt && (
            <div className="absolute bottom-0 text-center p-3 text-white w-full bg-gradient-to-t from-black/60 to-transparent pointer-events-none">
              <p className="drop-shadow-md text-xs sm:text-sm text-white/90">
                {images[displayIndex].alt}
                <span className="hidden sm:inline text-white/60"> · Nhấp đúp để phóng to</span>
              </p>
            </div>
          )}
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/40 hover:bg-black/65 text-white/85 hover:text-white transition-colors z-10"
          aria-label="Ảnh tiếp theo"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 md:h-10 md:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </main>

      {/* Thumbnail Bar */}
      <footer className="flex-shrink-0 w-full px-4 py-3 bg-black/40" onClick={(e) => e.stopPropagation()}>
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-center">
            <div className="flex space-x-2.5 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
              {images.map((image, index) => (
                <button
                  key={image.url + index}
                  type="button"
                  onClick={() => onSelect(index)}
                  ref={index === currentIndex ? activeThumbnailRef : null}
                  className={`flex-shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-md overflow-hidden transition-all duration-200 ${
                    currentIndex === index
                      ? 'border-2 border-white scale-105 opacity-100'
                      : 'opacity-55 hover:opacity-100'
                  }`}
                  aria-label={`Xem ảnh ${index + 1}`}
                >
                  <img
                    src={image.thumbUrl || image.url}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Lightbox;
