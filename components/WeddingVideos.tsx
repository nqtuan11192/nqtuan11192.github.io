import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { weddingVideos, WeddingVideoItem } from '../src/data/videos';

interface WebkitFullscreenElement extends HTMLDivElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface WebkitFullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

const VideoCard: React.FC<{ video: WeddingVideoItem }> = ({ video }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const playerContainerRef = useRef<WebkitFullscreenElement>(null);

  const hasLocalVideo = Boolean(video.src);
  const hasYoutube = Boolean(video.youtubeId);
  const hasGoogleDrive = Boolean(video.googleDriveId);
  const hasEmbed = hasYoutube || hasGoogleDrive;

  const embedUrl = hasYoutube
    ? `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&fs=1`
    : hasGoogleDrive
      ? `https://drive.google.com/file/d/${video.googleDriveId}/preview`
      : '';

  const youtubeWatchUrl = hasYoutube ? `https://youtu.be/${video.youtubeId}` : '';

  // Lock page scroll + allow ESC key while in expanded/fullscreen view
  useEffect(() => {
    if (!isExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
      }
    };

    const handleFullscreenChange = () => {
      const doc = document as WebkitFullscreenDocument;
      const fsEl = document.fullscreenElement || doc.webkitFullscreenElement;
      if (!fsEl) {
        setIsExpanded(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [isExpanded]);

  const handleEnterFullscreen = () => {
    if (!isLoaded) setIsLoaded(true);
    setIsExpanded(true);

    // Attempt native OS fullscreen on the outer container (works on iPadOS Safari, Android, Desktop);
    // if blocked/unsupported (e.g. iPad Chrome WKWebView, iPhone, Zalo/Messenger), the fixed 100dvh view stays active seamlessly.
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (typeof el.requestFullscreen === 'function') {
        const result = el.requestFullscreen();
        if (result && typeof result.catch === 'function') {
          result.catch(() => {});
        }
      } else if (typeof el.webkitRequestFullscreen === 'function') {
        el.webkitRequestFullscreen();
      }
    } catch {
      // Fallback full-viewport overlay is already active via isExpanded=true
    }
  };

  const handleExitFullscreen = () => {
    setIsExpanded(false);
    const doc = document as WebkitFullscreenDocument;
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        document.exitFullscreen().catch(() => {});
      } else if (doc.webkitFullscreenElement && typeof doc.webkitExitFullscreen === 'function') {
        doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  };

  return (
    <article className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-rose-100 p-4 sm:p-6">
      {/* Header above video */}
      <div className="mb-3 sm:mb-4">
        <p className="text-xs sm:text-sm font-semibold text-rose-600">
          {video.date}
        </p>
        <h3 className="font-serif text-xl sm:text-3xl text-slate-800 mt-1">
          {video.title}
        </h3>
      </div>

      {/* Outer 16:9 layout slot prevents page jump while player is expanded to full-viewport */}
      <div className="aspect-video w-full">
        <div
          ref={playerContainerRef}
          className={
            isExpanded
              ? 'fixed inset-0 z-[80] w-screen h-[100dvh] bg-black flex flex-col'
              : 'relative w-full h-full bg-black rounded-xl shadow-md'
          }
        >
          {/* Top Bar shown only when expanded to full screen */}
          {isExpanded && (
            <div
              key="fs-topbar"
              className="flex-shrink-0 flex items-center justify-between gap-3 px-4 py-2.5 bg-black/95 border-b border-white/15 text-white"
            >
              <span className="text-sm sm:text-base font-medium truncate">
                {video.title}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                {youtubeWatchUrl && (
                  <a
                    href={youtubeWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 text-xs font-medium transition-colors"
                  >
                    <span>Mở YouTube</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  aria-label="Thoát toàn màn hình"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  <span>Thu nhỏ</span>
                </button>
              </div>
            </div>
          )}

          {/* Video / Iframe Slot (stable key keeps playback uninterrupted when toggling fullscreen) */}
          <div
            key="media-slot"
            className={isExpanded ? 'relative flex-1 w-full min-h-0' : 'relative w-full h-full'}
          >
            {hasLocalVideo ? (
              <video
                src={video.src}
                poster={video.poster}
                controls
                preload="none"
                playsInline
                width={1280}
                height={720}
                className={`w-full h-full object-contain ${isExpanded ? '' : 'rounded-xl'}`}
              >
                Trình duyệt của bạn không hỗ trợ phát video.
              </video>
            ) : hasEmbed ? (
              isLoaded ? (
                <iframe
                  ref={(el) => {
                    if (el) {
                      el.setAttribute('webkitallowfullscreen', '');
                      el.setAttribute('mozallowfullscreen', '');
                    }
                  }}
                  src={embedUrl}
                  title={video.title}
                  className={`absolute inset-0 w-full h-full border-0 ${isExpanded ? '' : 'rounded-xl'}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoaded(true)}
                  className="group relative w-full h-full block text-left rounded-xl overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500"
                  aria-label={`Phát video ${video.title}`}
                >
                  <img
                    src={video.poster}
                    alt={video.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors flex flex-col items-center justify-center gap-2.5 sm:gap-3">
                    <span className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-rose-500/95 group-hover:bg-rose-600 group-hover:scale-110 transition-all text-white flex items-center justify-center shadow-xl">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-7 w-7 sm:h-10 sm:w-10 ml-1"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                    <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-black/55 backdrop-blur-sm text-white text-xs sm:text-sm font-medium tracking-wide">
                      Nhấn để phát video
                    </span>
                  </span>
                </button>
              )
            ) : (
              <img
                src={video.poster}
                alt={video.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center brightness-75 rounded-xl"
              />
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions: Fullscreen button (iPad/iOS friendly) + Album Link */}
      <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEnterFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs sm:text-sm font-medium transition-colors"
            aria-label={`Xem toàn màn hình ${video.title}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
              />
            </svg>
            <span>Toàn màn hình</span>
          </button>

          {youtubeWatchUrl && (
            <a
              href={youtubeWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50/70 text-xs sm:text-sm font-medium transition-colors"
            >
              <span>Xem trên YouTube</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          )}
        </div>

        {video.albumHref && (
          <Link
            to={video.albumHref}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-rose-600 hover:text-rose-700 transition-colors ml-auto"
          >
            <span>{video.albumLinkLabel || 'Xem album ảnh'}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        )}
      </div>
    </article>
  );
};

const WeddingVideos: React.FC = () => {
  return (
    <section id="videos" className="py-16 md:py-28 bg-rose-50/70">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="font-vietnamese-script text-2xl md:text-5xl text-slate-700 mb-4">
            Thước phim kỷ niệm
          </h2>
          <p className="text-slate-500 mt-4 max-w-2xl mx-auto text-sm sm:text-base">
            Những khoảnh khắc sống động được lưu giữ qua từng thước phim phóng sự cưới bên gia đình và bạn bè tại Yên Bái và Hà Nội.
          </p>
          <div className="w-24 h-1 bg-rose-300 mx-auto mt-4"></div>
        </div>

        {/* Single Centered Column */}
        <div className="max-w-4xl mx-auto space-y-8 sm:space-y-10">
          {weddingVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WeddingVideos;
