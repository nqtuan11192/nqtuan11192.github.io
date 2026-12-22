import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlbumPhoto } from '../src/utils/imagePaths';
import { slideshowPlaylist, SlideshowTrack } from '../src/data/slideshowPlaylist';

export interface SlideshowSlide extends AlbumPhoto {
  albumLabel: string;
  albumTitle: string;
}

interface AlbumSlideshowProps {
  slides: SlideshowSlide[];
  initialIndex?: number;
  onClose: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (videoId: string) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId?: string;
      width?: number | string;
      height?: number | string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface WebkitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

let ytApiPromise: Promise<YTNamespace> | null = null;

const loadYouTubeIframeApi = (): Promise<YTNamespace> => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      }
    };

    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(tag);
    }

    // Fallback poll in case onYouTubeIframeAPIReady already fired
    const poll = window.setInterval(() => {
      if (window.YT && window.YT.Player) {
        window.clearInterval(poll);
        resolve(window.YT);
      }
    }, 200);

    window.setTimeout(() => {
      window.clearInterval(poll);
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error('YouTube IFrame API timed out'));
      }
    }, 12000);
  });

  return ytApiPromise;
};

const SPEED_OPTIONS = [
  { label: '3s', ms: 3000 },
  { label: '5s', ms: 5000 },
  { label: '8s', ms: 8000 },
];

const AlbumSlideshow: React.FC<AlbumSlideshowProps> = ({
  slides,
  initialIndex = 0,
  onClose,
}) => {
  const [isShuffle, setIsShuffle] = useState(false);
  const [order, setOrder] = useState<number[]>(() => slides.map((_, idx) => idx));
  const [cursor, setCursor] = useState<number>(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, slides.length - 1))
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [intervalMs, setIntervalMs] = useState<number>(5000);
  const [progress, setProgress] = useState<number>(0);
  const [showHud, setShowHud] = useState(true);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(() => {
    const doc = document as WebkitDocument;
    return Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
  });

  // Music playlist state
  const [trackIndex, setTrackIndex] = useState<number>(0);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [musicBlockedHint, setMusicBlockedHint] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showPlaylist, setShowPlaylist] = useState<boolean>(false);

  const ytHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const errorStreakRef = useRef<number>(0);
  const hudTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const elapsedRef = useRef<number>(0);

  const playlist: SlideshowTrack[] = slideshowPlaylist;
  const currentTrack = playlist[trackIndex] || playlist[0];
  const currentSlide = slides[order[cursor]] || slides[0];

  // Lock body scroll while slideshow is mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Track native fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as WebkitDocument;
      setIsNativeFullscreen(
        Boolean(document.fullscreenElement || doc.webkitFullscreenElement)
      );
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const exitNativeFullscreen = useCallback(() => {
    const doc = document as WebkitDocument;
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        document.exitFullscreen().catch(() => {});
      } else if (doc.webkitFullscreenElement && typeof doc.webkitExitFullscreen === 'function') {
        doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }, []);

  const toggleNativeFullscreen = useCallback(() => {
    const doc = document as WebkitDocument;
    const isFs = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
    if (isFs) {
      exitNativeFullscreen();
      return;
    }
    const root = document.documentElement as WebkitElement;
    try {
      if (typeof root.requestFullscreen === 'function') {
        root.requestFullscreen().catch(() => {});
      } else if (typeof root.webkitRequestFullscreen === 'function') {
        root.webkitRequestFullscreen();
      }
    } catch {
      // Already full-viewport fixed overlay
    }
  }, [exitNativeFullscreen]);

  const handleClose = useCallback(() => {
    try {
      ytPlayerRef.current?.pauseVideo();
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = null;
    } catch {
      // Ignore cleanup errors
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    exitNativeFullscreen();
    onClose();
  }, [exitNativeFullscreen, onClose]);

  // Auto-hide HUD after inactivity while playing
  const bumpHud = useCallback(() => {
    setShowHud(true);
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    if (isPlaying && !showPlaylist) {
      hudTimerRef.current = window.setTimeout(() => {
        setShowHud(false);
      }, 3500);
    }
  }, [isPlaying, showPlaylist]);

  useEffect(() => {
    bumpHud();
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, [bumpHud]);

  // Slide navigation helpers
  const goToNextSlide = useCallback(() => {
    elapsedRef.current = 0;
    setProgress(0);
    setCursor((prev) => (prev + 1) % order.length);
  }, [order.length]);

  const goToPrevSlide = useCallback(() => {
    elapsedRef.current = 0;
    setProgress(0);
    setCursor((prev) => (prev - 1 + order.length) % order.length);
  }, [order.length]);

  // Toggle shuffle keeping the current photo in place
  const handleToggleShuffle = () => {
    const currentPhotoIdx = order[cursor];
    if (!isShuffle) {
      const rest = slides
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentPhotoIdx);
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      setOrder([currentPhotoIdx, ...rest]);
      setCursor(0);
      setIsShuffle(true);
    } else {
      const sequential = slides.map((_, idx) => idx);
      setOrder(sequential);
      setCursor(currentPhotoIdx);
      setIsShuffle(false);
    }
    elapsedRef.current = 0;
    setProgress(0);
  };

  // Auto-advance timer with smooth progress bar
  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;

    const tickMs = 50;
    const timer = window.setInterval(() => {
      elapsedRef.current += tickMs;
      if (elapsedRef.current >= intervalMs) {
        elapsedRef.current = 0;
        setProgress(0);
        setCursor((prev) => (prev + 1) % order.length);
      } else {
        setProgress((elapsedRef.current / intervalMs) * 100);
      }
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, intervalMs, order.length, slides.length]);

  // Preload next 2 photos and previous photo for seamless transitions
  useEffect(() => {
    if (order.length <= 1) return;
    const preloadIndices = [
      order[(cursor + 1) % order.length],
      order[(cursor + 2) % order.length],
      order[(cursor - 1 + order.length) % order.length],
    ];
    preloadIndices.forEach((idx) => {
      const slide = slides[idx];
      if (slide?.url) {
        const img = new Image();
        img.src = slide.url;
      }
    });
  }, [cursor, order, slides]);

  // Playlist navigation
  const nextTrack = useCallback(() => {
    setTrackIndex((prev) => (prev + 1) % playlist.length);
  }, [playlist.length]);

  const prevTrack = useCallback(() => {
    setTrackIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
  }, [playlist.length]);

  // Initialize YouTube IFrame API player once for YouTube-backed tracks
  useEffect(() => {
    const firstYtTrack = playlist.find((t) => t.youtubeId);
    if (!firstYtTrack?.youtubeId) return;

    let cancelled = false;
    let autoplayCheckTimeout: number | null = null;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytHostRef.current) return;

        // Create inner mount node so React never loses track of ytHostRef
        const mountNode = document.createElement('div');
        ytHostRef.current.innerHTML = '';
        ytHostRef.current.appendChild(mountNode);

        ytPlayerRef.current = new YT.Player(mountNode, {
          width: 200,
          height: 200,
          videoId: currentTrack.youtubeId || firstYtTrack.youtubeId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              event.target.setVolume(70);
              if (currentTrack.youtubeId) {
                event.target.playVideo();
              }
              // If mobile/iPad Safari blocks unmuted autoplay, show a 1-tap "Bật nhạc" hint
              autoplayCheckTimeout = window.setTimeout(() => {
                if (cancelled) return;
                try {
                  const st = event.target.getPlayerState();
                  if (st !== 1 && st !== 3) {
                    setMusicBlockedHint(true);
                  }
                } catch {
                  setMusicBlockedHint(true);
                }
              }, 2200);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                errorStreakRef.current = 0;
                setMusicPlaying(true);
                setMusicBlockedHint(false);
              } else if (event.data === YT.PlayerState.PAUSED) {
                setMusicPlaying(false);
              } else if (event.data === YT.PlayerState.ENDED) {
                setTrackIndex((prev) => (prev + 1) % playlist.length);
              }
            },
            onError: () => {
              if (cancelled) return;
              errorStreakRef.current += 1;
              if (errorStreakRef.current < playlist.length) {
                setTrackIndex((prev) => (prev + 1) % playlist.length);
              } else {
                setMusicPlaying(false);
              }
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setMusicBlockedHint(true);
        }
      });

    return () => {
      cancelled = true;
      ytReadyRef.current = false;
      if (autoplayCheckTimeout !== null) {
        window.clearTimeout(autoplayCheckTimeout);
      }
      try {
        ytPlayerRef.current?.destroy();
        ytPlayerRef.current = null;
      } catch {
        // Ignore destroy errors
      }
    };
    // Mount YouTube player once per slideshow session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch active track whenever trackIndex changes
  const isInitialTrackMountRef = useRef(true);
  useEffect(() => {
    if (isInitialTrackMountRef.current) {
      isInitialTrackMountRef.current = false;
      // Handle local MP3 if first track is audioUrl
      if (currentTrack.audioUrl && audioRef.current) {
        audioRef.current.src = currentTrack.audioUrl;
        audioRef.current
          .play()
          .then(() => {
            setMusicPlaying(true);
            setMusicBlockedHint(false);
          })
          .catch(() => setMusicBlockedHint(true));
      }
      return;
    }

    if (currentTrack.audioUrl) {
      try {
        ytPlayerRef.current?.pauseVideo();
      } catch {
        // Ignore
      }
      if (audioRef.current) {
        audioRef.current.src = currentTrack.audioUrl;
        audioRef.current.muted = isMuted;
        audioRef.current
          .play()
          .then(() => {
            setMusicPlaying(true);
            setMusicBlockedHint(false);
          })
          .catch(() => setMusicBlockedHint(true));
      }
    } else if (currentTrack.youtubeId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ytReadyRef.current && ytPlayerRef.current) {
        try {
          ytPlayerRef.current.loadVideoById(currentTrack.youtubeId);
          if (isMuted) ytPlayerRef.current.mute();
          else ytPlayerRef.current.unMute();
        } catch {
          // Ignore
        }
      }
    }
  }, [trackIndex, currentTrack, isMuted]);

  const toggleMusicPlayback = useCallback(() => {
    if (currentTrack.audioUrl && audioRef.current) {
      if (musicPlaying) {
        audioRef.current.pause();
        setMusicPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => {
            setMusicPlaying(true);
            setMusicBlockedHint(false);
          })
          .catch(() => {});
      }
      return;
    }

    const player = ytPlayerRef.current;
    if (!player || !ytReadyRef.current) return;
    try {
      if (musicPlaying) {
        player.pauseVideo();
        setMusicPlaying(false);
      } else {
        player.unMute();
        setIsMuted(false);
        player.playVideo();
        setMusicBlockedHint(false);
      }
    } catch {
      // Ignore
    }
  }, [currentTrack.audioUrl, musicPlaying]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        if (nextMuted) ytPlayerRef.current.mute();
        else ytPlayerRef.current.unMute();
      } catch {
        // Ignore
      }
    }
  }, [isMuted]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      bumpHud();
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        goToNextSlide();
      } else if (e.key === 'ArrowLeft') {
        goToPrevSlide();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        toggleNativeFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bumpHud, goToNextSlide, goToPrevSlide, handleClose, toggleMute, toggleNativeFullscreen]);

  // Touch swipe handlers (iPad & smartphone)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      bumpHud();
      if (dx < 0) goToNextSlide();
      else goToPrevSlide();
    }
  };

  const cycleSpeed = () => {
    setIntervalMs((prev) => {
      const currentIdx = SPEED_OPTIONS.findIndex((o) => o.ms === prev);
      const nextOption = SPEED_OPTIONS[(currentIdx + 1) % SPEED_OPTIONS.length];
      return nextOption.ms;
    });
    elapsedRef.current = 0;
    setProgress(0);
  };

  const currentSpeedLabel = useMemo(
    () => SPEED_OPTIONS.find((o) => o.ms === intervalMs)?.label || '5s',
    [intervalMs]
  );

  if (!currentSlide) return null;

  return (
    <div
      className="fixed inset-0 z-[80] w-screen h-[100dvh] bg-black text-white select-none overflow-hidden flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Trình chiếu Slideshow ảnh cưới toàn màn hình"
      onMouseMove={bumpHud}
      onClick={bumpHud}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Hidden YouTube IFrame API Host & Local Audio Fallback */}
      <div
        ref={ytHostRef}
        className="pointer-events-none fixed bottom-0 left-0 w-px h-px opacity-0 overflow-hidden"
        aria-hidden="true"
      />
      <audio
        ref={audioRef}
        preload="none"
        onEnded={nextTrack}
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />

      {/* Top Auto-Advance Progress Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/15 z-30 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-rose-400 via-pink-400 to-rose-500 transition-[width] duration-75 ease-linear"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>

      {/* Blurred Ambient Backdrop for Edge-to-Edge Cinema Feel */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <img
          key={`bg-${currentSlide.url}`}
          src={currentSlide.thumbUrl || currentSlide.url}
          alt=""
          className="w-full h-full object-cover scale-110 blur-2xl opacity-30 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/75" />
      </div>

      {/* Main Photo Stage */}
      <div className="relative flex-1 w-full min-h-0 flex items-center justify-center p-2 sm:p-6 md:p-10">
        <div
          key={`slide-${currentSlide.url}-${cursor}`}
          className="slideshow-slide-enter relative w-full h-full flex items-center justify-center overflow-hidden"
        >
          <img
            src={currentSlide.url}
            alt={currentSlide.alt}
            draggable={false}
            className={`max-w-full max-h-full object-contain rounded-lg shadow-2xl slideshow-ken-burns ${
              isPlaying ? '' : 'slideshow-ken-burns-paused'
            }`}
          />
        </div>

        {/* Left / Right Navigation Arrows */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            bumpHud();
            goToPrevSlide();
          }}
          aria-label="Ảnh trước"
          className={`absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-300 ${
            showHud ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            bumpHud();
            goToNextSlide();
          }}
          aria-label="Ảnh tiếp theo"
          className={`absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-300 ${
            showHud ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Top HUD Bar */}
      <header
        onClick={(e) => e.stopPropagation()}
        className={`absolute top-1 left-0 right-0 z-20 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 transition-opacity duration-300 ${
          showHud ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Couple Branding + Album Badge + Counter */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="font-script text-lg sm:text-2xl text-rose-200 whitespace-nowrap hidden sm:inline">
            Vân Anh ♥ Quốc Tuấn
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-medium text-white truncate max-w-[140px] sm:max-w-xs">
            {currentSlide.albumLabel}
          </span>
          <span className="text-xs sm:text-sm font-medium text-white/80 tabular-nums whitespace-nowrap">
            {cursor + 1} / {slides.length}
          </span>
        </div>

        {/* Fullscreen Toggle + Close Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={toggleNativeFullscreen}
            aria-label={isNativeFullscreen ? 'Thoát chế độ toàn màn hình trình duyệt' : 'Mở rộng toàn màn hình'}
            title="Toàn màn hình (F)"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white transition-colors"
          >
            {isNativeFullscreen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng Slideshow"
            title="Đóng (Esc)"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-rose-500/90 hover:bg-rose-600 text-white text-xs sm:text-sm font-medium shadow-lg transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Đóng</span>
          </button>
        </div>
      </header>

      {/* Bottom HUD Bar: Slideshow Controls + Music Playlist Bar */}
      <footer
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 left-0 right-0 z-20 px-3 sm:px-6 pb-4 sm:pb-6 pt-8 bg-gradient-to-t from-black/85 via-black/45 to-transparent transition-opacity duration-300 ${
          showHud || musicBlockedHint ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Slideshow Play/Pause, Speed, Shuffle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Tạm dừng chuyển ảnh' : 'Tiếp tục chuyển ảnh'}
              title="Phát / Tạm dừng (Space)"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-900 hover:bg-rose-50 font-semibold text-xs sm:text-sm shadow-md transition-colors"
            >
              {isPlaying ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                  </svg>
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span>Chạy tiếp</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              title="Thay đổi tốc độ chuyển ảnh"
              className="px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs sm:text-sm font-medium tabular-nums transition-colors"
            >
              {currentSpeedLabel}/ảnh
            </button>

            <button
              type="button"
              onClick={handleToggleShuffle}
              aria-pressed={isShuffle}
              title={isShuffle ? 'Tắt trộn ảnh' : 'Trộn ngẫu nhiên ảnh'}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs sm:text-sm font-medium backdrop-blur-md transition-colors ${
                isShuffle
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white/90'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
              <span className="hidden md:inline">Trộn</span>
            </button>
          </div>

          {/* Right: Wedding Music Playlist Controls */}
          <div className="relative flex items-center gap-1.5 sm:gap-2 bg-white/15 backdrop-blur-md border border-white/15 rounded-full px-2.5 sm:px-3 py-1.5 max-w-full">
            {/* Equalizer / Music Icon */}
            <button
              type="button"
              onClick={toggleMusicPlayback}
              aria-label={musicPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                musicBlockedHint
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-rose-500/90 hover:bg-rose-600 text-white'
              }`}
            >
              {musicPlaying && !isMuted ? (
                <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className="w-0.5 h-full bg-white rounded-full eq-bar-1" />
                  <span className="w-0.5 h-full bg-white rounded-full eq-bar-2" />
                  <span className="w-0.5 h-full bg-white rounded-full eq-bar-3" />
                </span>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Current Track Title (clickable to open playlist) */}
            <button
              type="button"
              onClick={() => {
                if (musicBlockedHint) {
                  toggleMusicPlayback();
                } else {
                  setShowPlaylist((prev) => !prev);
                }
              }}
              className="text-left min-w-0 max-w-[140px] sm:max-w-[200px] px-1"
              title="Mở danh sách nhạc nền"
            >
              <div className="text-xs font-semibold text-white truncate leading-tight">
                {musicBlockedHint ? 'Nhấn để bật nhạc 🎵' : currentTrack.title}
              </div>
              <div className="text-[11px] text-white/70 truncate leading-tight">
                {currentTrack.artist}
              </div>
            </button>

            {/* Prev / Next Track */}
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Bài trước"
              title="Bài trước"
              className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Bài tiếp theo"
              title="Bài tiếp theo"
              className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>

            {/* Mute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Bật âm lượng' : 'Tắt âm lượng'}
              title="Tắt / Bật tiếng (M)"
              className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors"
            >
              {isMuted ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>

            {/* Playlist Drawer Toggle */}
            <button
              type="button"
              onClick={() => setShowPlaylist((prev) => !prev)}
              aria-expanded={showPlaylist}
              aria-label="Danh sách bài hát"
              title="Danh sách nhạc nền"
              className={`p-1.5 rounded-full transition-colors ${
                showPlaylist
                  ? 'bg-rose-500 text-white'
                  : 'hover:bg-white/15 text-white/85 hover:text-white'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h10m6-6v6m0 0l-2-2m2 2l2-2" />
              </svg>
            </button>

            {/* Playlist Popover */}
            {showPlaylist && (
              <div className="absolute bottom-full right-0 mb-3 w-72 max-w-[calc(100vw-2rem)] bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-30">
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                    Playlist nhạc cưới ({playlist.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPlaylist(false)}
                    className="text-white/60 hover:text-white text-xs"
                    aria-label="Đóng danh sách nhạc"
                  >
                    ✕
                  </button>
                </div>
                <ul className="max-h-60 overflow-y-auto divide-y divide-white/5">
                  {playlist.map((track, idx) => {
                    const isActive = idx === trackIndex;
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setTrackIndex(idx);
                            setMusicBlockedHint(false);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                            isActive
                              ? 'bg-rose-500/25 text-white'
                              : 'hover:bg-white/10 text-white/80'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className={`text-xs sm:text-sm font-medium truncate ${isActive ? 'text-rose-200' : ''}`}>
                              {track.title}
                            </div>
                            <div className="text-[11px] text-white/60 truncate">
                              {track.artist}
                            </div>
                          </div>
                          {isActive && (
                            <span className="flex-shrink-0 text-rose-400 text-xs font-semibold">
                              {musicPlaying ? '♫ Đang phát' : '• Đã chọn'}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AlbumSlideshow;
