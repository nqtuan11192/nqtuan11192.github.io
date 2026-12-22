import React, { useState, useEffect, useCallback, useRef } from 'react';

const base = import.meta.env.BASE_URL;

const slides = [
  // Album 1
  { url: `${base}images/album_1/HAN02210.jpg`, alt: 'HAN02210' },
  { url: `${base}images/album_1/HAN02296.jpg`, alt: 'HAN02296' },
  { url: `${base}images/album_1/HAN02313.jpg`, alt: 'HAN02313' },
  { url: `${base}images/album_1/HAN02325.jpg`, alt: 'HAN02325' },
  { url: `${base}images/album_1/HAN02473.jpg`, alt: 'HAN02473' },
  { url: `${base}images/album_1/HAN02565.jpg`, alt: 'HAN02565' },
  { url: `${base}images/album_1/HAN02641.jpg`, alt: 'HAN02641' },
  { url: `${base}images/album_1/HAN02743.jpg`, alt: 'HAN02743' },
  { url: `${base}images/album_1/HAN02744.jpg`, alt: 'HAN02744' },
  { url: `${base}images/album_1/HAN02790.jpg`, alt: 'HAN02790' },
  { url: `${base}images/album_1/HAN03183.jpg`, alt: 'HAN03183' },
  // Album 2
  { url: `${base}images/album_2/DMI_3044.jpg`, alt: 'DMI_3044' },
  { url: `${base}images/album_2/DMI_3574.jpg`, alt: 'DMI_3574' },
  { url: `${base}images/album_2/DMI_3802.jpg`, alt: 'DMI_3802' },
  { url: `${base}images/album_2/DMI_4604.JPG`, alt: 'DMI_4604' },
  { url: `${base}images/album_2/DMI_4904.jpg`, alt: 'DMI_4904' },
  { url: `${base}images/album_2/DMI_4922.JPG`, alt: 'DMI_4922' },
  // Album 3
  { url: `${base}images/album_3/IMG_0993.jpg`, alt: 'IMG_0993' },
  { url: `${base}images/album_3/IMG_2907.jpg`, alt: 'IMG_2907' },
  { url: `${base}images/album_3/IMG_2920.jpg`, alt: 'IMG_2920' },
  { url: `${base}images/album_3/IMG_5347.jpg`, alt: 'IMG_5347' },
  { url: `${base}images/album_3/IMG_5417.jpg`, alt: 'IMG_5417' },
  { url: `${base}images/album_3/IMG_5499.jpg`, alt: 'IMG_5499' },
  { url: `${base}images/album_3/IMG_5797.jpg`, alt: 'IMG_5797' },
  { url: `${base}images/album_3/IMG_7167.jpg`, alt: 'IMG_7167' },
  { url: `${base}images/album_3/IMG_7266.jpg`, alt: 'IMG_7266' },
  { url: `${base}images/album_3/IMG_7420.jpg`, alt: 'IMG_7420' },
  // Album 4
  { url: `${base}images/album_4/DAL00003.jpg`, alt: 'DAL00003' },
  { url: `${base}images/album_4/DAL00116.jpg`, alt: 'DAL00116' },
  { url: `${base}images/album_4/DAL00228.jpg`, alt: 'DAL00228' },
  { url: `${base}images/album_4/DAL00252.jpg`, alt: 'DAL00252' },
  { url: `${base}images/album_4/DAL00312.jpg`, alt: 'DAL00312' },
  { url: `${base}images/album_4/DAL00453.jpg`, alt: 'DAL00453' },
  { url: `${base}images/album_4/DAL00474.jpg`, alt: 'DAL00474' },
  { url: `${base}images/album_4/DAL00543.jpg`, alt: 'DAL00543' },
  { url: `${base}images/album_4/DAL00804.jpg`, alt: 'DAL00804' },
  { url: `${base}images/album_4/DAL00897.jpg`, alt: 'DAL00897' },
  { url: `${base}images/album_4/DAL01014.jpg`, alt: 'DAL01014' },
  { url: `${base}images/album_4/DAL01034.jpg`, alt: 'DAL01034' },
  { url: `${base}images/album_4/DAL01150.jpg`, alt: 'DAL01150' },
  { url: `${base}images/album_4/DAL01222.jpg`, alt: 'DAL01222' },
  { url: `${base}images/album_4/DAL01243.jpg`, alt: 'DAL01243' },
  { url: `${base}images/album_4/DAL01266.jpg`, alt: 'DAL01266' },
  { url: `${base}images/album_4/DAL01455.jpg`, alt: 'DAL01455' },
  { url: `${base}images/album_4/DAL01680.jpg`, alt: 'DAL01680' },
  { url: `${base}images/album_4/DAL01806.jpg`, alt: 'DAL01806' },
  { url: `${base}images/album_4/DAL01854.jpg`, alt: 'DAL01854' },
  { url: `${base}images/album_4/DAL01983.jpg`, alt: 'DAL01983' },
  { url: `${base}images/album_4/DAL02019.jpg`, alt: 'DAL02019' },
  { url: `${base}images/album_4/DAL02065.jpg`, alt: 'DAL02065' },
  { url: `${base}images/album_4/DAL02094.jpg`, alt: 'DAL02094' },
  // Album 5
  { url: `${base}images/album_5/BAO06080.jpg`, alt: 'BAO06080' },
  { url: `${base}images/album_5/BAO06543.jpg`, alt: 'BAO06543' },
  { url: `${base}images/album_5/MRI06052.jpg`, alt: 'MRI06052' },
  { url: `${base}images/album_5/MRI06277.jpg`, alt: 'MRI06277' },
  { url: `${base}images/album_5/MRI06987.jpg`, alt: 'MRI06987' },
  { url: `${base}images/album_5/MRI07308.jpg`, alt: 'MRI07308' },
  { url: `${base}images/album_5/MRI07548.jpg`, alt: 'MRI07548' },
  { url: `${base}images/album_5/MRI07776.jpg`, alt: 'MRI07776' },
  { url: `${base}images/album_5/A1_05474.jpg`, alt: 'A1_05474' },
];

const MAX_VISIBLE_DOTS = 7;

const getVisibleDotWindow = (current: number, total: number) => {
  if (total <= MAX_VISIBLE_DOTS) {
    return {
      indices: Array.from({ length: total }, (_, i) => i),
      hasMoreLeft: false,
      hasMoreRight: false,
    };
  }

  const half = Math.floor(MAX_VISIBLE_DOTS / 2);
  let start = current - half;
  let end = current + half;

  if (start < 0) {
    start = 0;
    end = MAX_VISIBLE_DOTS - 1;
  } else if (end >= total) {
    end = total - 1;
    start = total - MAX_VISIBLE_DOTS;
  }

  const indices: number[] = [];
  for (let i = start; i <= end; i++) {
    indices.push(i);
  }

  return {
    indices,
    hasMoreLeft: start > 0,
    hasMoreRight: end < total - 1,
  };
};

const HeroSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const trackRef = useRef<HTMLDivElement>(null);
  const currentIndexRef = useRef(0);
  const lastSettledIndexRef = useRef(0);
  const pendingTargetRef = useRef<number | null>(null);
  const pendingStartLeftRef = useRef<number | null>(null);
  const isUserInitiatedRef = useRef(false);
  const isTouchingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const settleTimeoutRef = useRef<number | null>(null);

  const scrollToSlide = useCallback((targetIndex: number, userInitiated = false) => {
    const track = trackRef.current;
    if (!track) return;

    const clamped = ((targetIndex % slides.length) + slides.length) % slides.length;
    const previous = currentIndexRef.current;
    const targetLeft = clamped * track.clientWidth;

    if (Math.abs(track.scrollLeft - targetLeft) < 2) {
      pendingTargetRef.current = null;
      pendingStartLeftRef.current = null;
      currentIndexRef.current = clamped;
      lastSettledIndexRef.current = clamped;
      setCurrentIndex(clamped);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const distance = Math.abs(clamped - previous);

    // Use instant jump when wrapping across many slides to avoid loading all intermediate images
    const isInstant = prefersReducedMotion || distance > 4;
    const behavior: ScrollBehavior = isInstant ? 'instant' : 'smooth';

    pendingTargetRef.current = clamped;
    pendingStartLeftRef.current = track.scrollLeft;
    isUserInitiatedRef.current = userInitiated;
    currentIndexRef.current = clamped;
    setCurrentIndex(clamped);

    track.scrollTo({
      left: targetLeft,
      behavior,
    });

    if (isInstant) {
      pendingTargetRef.current = null;
      pendingStartLeftRef.current = null;
      const changedFromSettled = clamped !== lastSettledIndexRef.current;
      lastSettledIndexRef.current = clamped;
      if (userInitiated && changedFromSettled) {
        setStatusAnnouncement(`Ảnh ${clamped + 1} / ${slides.length}`);
      }
      isUserInitiatedRef.current = false;
    }
  }, []);

  const goToPrevious = useCallback(() => {
    const baseIndex = pendingTargetRef.current ?? currentIndexRef.current;
    const newIndex = baseIndex === 0 ? slides.length - 1 : baseIndex - 1;
    scrollToSlide(newIndex, true);
  }, [scrollToSlide]);

  const goToNext = useCallback(
    (userInitiated = true) => {
      const baseIndex = pendingTargetRef.current ?? currentIndexRef.current;
      const newIndex = baseIndex === slides.length - 1 ? 0 : baseIndex + 1;
      scrollToSlide(newIndex, userInitiated);
    },
    [scrollToSlide]
  );

  const goToSlide = useCallback(
    (slideIndex: number) => {
      scrollToSlide(slideIndex, true);
    },
    [scrollToSlide]
  );

  // Sync state with native scrolling / swiping and settled scroll position
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const getNearestIndex = () => {
      if (track.clientWidth === 0) return currentIndexRef.current;
      const raw = Math.round(track.scrollLeft / track.clientWidth);
      return Math.max(0, Math.min(slides.length - 1, raw));
    };

    const handleSettled = () => {
      // Ignore a stale settle at the exact scroll position where a new scroll was just requested
      if (
        pendingTargetRef.current !== null &&
        pendingStartLeftRef.current !== null &&
        Math.abs(track.scrollLeft - pendingStartLeftRef.current) < 2
      ) {
        return;
      }

      const settledIndex = getNearestIndex();
      const wasUserInitiated =
        isUserInitiatedRef.current || pendingTargetRef.current === null;
      const changedFromSettled = settledIndex !== lastSettledIndexRef.current;

      pendingTargetRef.current = null;
      pendingStartLeftRef.current = null;
      isUserInitiatedRef.current = false;
      currentIndexRef.current = settledIndex;
      lastSettledIndexRef.current = settledIndex;
      setCurrentIndex(settledIndex);

      if (wasUserInitiated && changedFromSettled) {
        setStatusAnnouncement(`Ảnh ${settledIndex + 1} / ${slides.length}`);
      }
    };

    const supportsScrollEnd = 'onscrollend' in window;

    const handleScroll = () => {
      if (!supportsScrollEnd) {
        if (settleTimeoutRef.current !== null) {
          window.clearTimeout(settleTimeoutRef.current);
        }
        settleTimeoutRef.current = window.setTimeout(handleSettled, 150);
      }

      // Skip live updates while a scripted scroll has a pending target (avoids Safari stutter)
      if (pendingTargetRef.current !== null) return;

      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = null;
          const nearest = getNearestIndex();
          if (nearest !== currentIndexRef.current) {
            currentIndexRef.current = nearest;
            setCurrentIndex(nearest);
          }
        });
      }
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', handleSettled);
    }

    const handleResize = () => {
      track.scrollTo({
        left: currentIndexRef.current * track.clientWidth,
        behavior: 'instant',
      });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      track.removeEventListener('scroll', handleScroll);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', handleSettled);
      }
      window.removeEventListener('resize', handleResize);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (settleTimeoutRef.current !== null) {
        window.clearTimeout(settleTimeoutRef.current);
      }
    };
  }, []);

  // Auto-play every 5 seconds (resets timer after any slide change, skips while user is actively swiping)
  useEffect(() => {
    const sliderInterval = window.setInterval(() => {
      if (!isTouchingRef.current) {
        goToNext(false);
      }
    }, 5000);
    return () => window.clearInterval(sliderInterval);
  }, [goToNext, currentIndex]);

  const { indices: visibleDots, hasMoreLeft, hasMoreRight } = getVisibleDotWindow(
    currentIndex,
    slides.length
  );

  const isNearCurrent = (index: number) => {
    const total = slides.length;
    const prev = (currentIndex - 1 + total) % total;
    const next = (currentIndex + 1) % total;
    return index === currentIndex || index === prev || index === next;
  };

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label="Album ảnh cưới Vân Anh và Quốc Tuấn"
      className="relative h-screen w-full -mt-20 overflow-hidden bg-slate-900"
      onTouchStart={() => {
        isTouchingRef.current = true;
      }}
      onTouchEnd={() => {
        isTouchingRef.current = false;
      }}
      onTouchCancel={() => {
        isTouchingRef.current = false;
      }}
    >
      {/* Previous / Next Controls (before track in DOM order) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-3 md:px-6">
        <button
          type="button"
          onClick={goToPrevious}
          aria-label="Ảnh trước"
          className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-sm text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 touch-manipulation"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => goToNext(true)}
          aria-label="Ảnh tiếp theo"
          className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-sm text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 touch-manipulation"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Native Scroll-Snap Slide Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Danh sách ảnh cưới"
        className="hero-slider-track w-full h-full focus-visible:outline-none"
      >
        {slides.map((slide, index) => (
          <div
            key={slide.url}
            role="group"
            aria-roledescription="slide"
            aria-label={`Ảnh ${index + 1} / ${slides.length}`}
            className="flex-none w-full h-full snap-center snap-always relative"
          >
            <img
              src={slide.url}
              alt={slide.alt}
              loading={isNearCurrent(index) ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover object-center select-none"
            />
          </div>
        ))}
      </div>

      {/* Accessible polite status region */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </p>

      {/* Windowed Dot Indicators + Slide Counter (never overflows horizontally) */}
      <nav
        aria-label="Chọn ảnh trong slider"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-2rem)] flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md shadow-lg"
      >
        <div className="flex items-center">
          {visibleDots.map((slideIndex, positionInWindow) => {
            const isActive = currentIndex === slideIndex;
            const isLeftEdge = positionInWindow === 0 && hasMoreLeft;
            const isRightEdge =
              positionInWindow === visibleDots.length - 1 && hasMoreRight;
            const isSmallEdge = isLeftEdge || isRightEdge;

            return (
              <button
                key={slideIndex}
                type="button"
                onClick={() => goToSlide(slideIndex)}
                aria-label={`Chuyển đến ảnh ${slideIndex + 1} / ${slides.length}`}
                aria-current={isActive ? 'true' : undefined}
                className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-1 touch-manipulation"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-5 h-2 bg-white'
                      : isSmallEdge
                        ? 'w-1.5 h-1.5 bg-white/45 hover:bg-white/80'
                        : 'w-2 h-2 bg-white/65 hover:bg-white'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="w-px h-3.5 bg-white/30 flex-shrink-0" aria-hidden="true" />

        <span className="text-white/95 text-xs sm:text-sm font-medium tabular-nums select-none whitespace-nowrap">
          {currentIndex + 1} / {slides.length}
        </span>
      </nav>
    </section>
  );
};

export default HeroSlider;
