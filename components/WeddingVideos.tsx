import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { weddingVideos, WeddingVideoItem } from '../src/data/videos';

interface VideoModalProps {
  video: WeddingVideoItem;
  onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ video, onClose }) => {
  const frameContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hasLocalVideo = Boolean(video.src);
  const hasYoutube = Boolean(video.youtubeId);
  const hasGoogleDrive = Boolean(video.googleDriveId);

  const embedUrl = hasYoutube
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`
    : hasGoogleDrive
      ? `https://drive.google.com/file/d/${video.googleDriveId}/preview`
      : '';

  // Lock page scroll while modal is open & handle Escape
  useEffect(() => {
    const origHtml = document.documentElement.style.overflow;
    const origBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.documentElement.style.overflow = origHtml;
      document.body.style.overflow = origBody;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, [onClose]);

  const toggleFullscreen = async () => {
    const el = frameContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback if browser blocks fullscreen API
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Trình phát video: ${video.title}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl mx-auto flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Controls Bar */}
        <div className="w-full flex items-center justify-between gap-3 text-white px-1">
          <div className="min-w-0">
            <h3 className="font-serif text-lg sm:text-xl text-white truncate">
              {video.title}
            </h3>
            <p className="text-xs text-white/60 truncate">{video.date}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-medium transition-colors"
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'}
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'}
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
              <span className="hidden sm:inline">Toàn màn hình</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Đóng trình phát video"
              title="Đóng (Esc)"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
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
            </button>
          </div>
        </div>

        {/* Centered 16:9 Video Frame */}
        <div
          ref={frameContainerRef}
          className="relative w-full aspect-video max-h-[80vh] bg-black rounded-xl overflow-hidden shadow-2xl flex items-center justify-center"
        >
          {hasLocalVideo ? (
            <video
              src={video.src}
              poster={video.poster}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            >
              Trình duyệt của bạn không hỗ trợ phát video.
            </video>
          ) : (
            <>
              <iframe
                src={embedUrl}
                title={video.title}
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
              {/* Mask Google Drive's built-in top-right pop-out button */}
              {hasGoogleDrive && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-16 h-16 bg-black z-10"
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const VideoCard: React.FC<{
  video: WeddingVideoItem;
  onPlay: (video: WeddingVideoItem) => void;
}> = ({ video, onPlay }) => {
  const hasPlayableSource = Boolean(video.src || video.youtubeId || video.googleDriveId);

  return (
    <article className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col border border-rose-100">
      {/* Centered 16:9 Poster Frame */}
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden flex items-center justify-center">
        {hasPlayableSource ? (
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="group relative w-full h-full block text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500"
            aria-label={`Phát video ${video.title}`}
          >
            <img
              src={video.poster}
              alt={video.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors flex flex-col items-center justify-center gap-3">
              <span className="w-16 h-16 rounded-full bg-rose-500/95 group-hover:bg-rose-600 group-hover:scale-110 transition-all text-white flex items-center justify-center shadow-xl">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 ml-1"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="px-3.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-xs font-medium tracking-wide">
                Nhấn để xem video
              </span>
            </span>
          </button>
        ) : (
          <div className="relative w-full h-full">
            <img
              src={video.poster}
              alt={video.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex flex-col items-center justify-center p-4 text-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium tracking-wide">
                Đang cập nhật phóng sự cưới
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Video Metadata & Actions */}
      <div className="p-6 flex-1 flex flex-col">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-500 mb-1.5">
          {video.date}
        </p>
        <h3 className="font-serif text-xl md:text-2xl text-slate-800 mb-2">
          {video.title}
        </h3>
        <p className="text-slate-600 text-sm leading-relaxed flex-1">
          {video.subtitle}
        </p>

        {video.albumHref && (
          <div className="mt-4 pt-4 border-t border-rose-100">
            <Link
              to={video.albumHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-700 transition-colors"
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
          </div>
        )}
      </div>
    </article>
  );
};

const WeddingVideos: React.FC = () => {
  const [activeVideo, setActiveVideo] = useState<WeddingVideoItem | null>(null);

  return (
    <section id="videos" className="py-20 md:py-28 bg-rose-50/70">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-vietnamese-script text-2xl md:text-5xl text-slate-700 mb-4">
            Thước phim kỷ niệm
          </h2>
          <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
            Những khoảnh khắc sống động được lưu giữ qua từng thước phim phóng sự cưới bên gia đình và bạn bè tại Yên Bái và Hà Nội.
          </p>
          <div className="w-24 h-1 bg-rose-300 mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          {weddingVideos.map((video) => (
            <VideoCard key={video.id} video={video} onPlay={setActiveVideo} />
          ))}
        </div>
      </div>

      {activeVideo && (
        <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      )}
    </section>
  );
};

export default WeddingVideos;
