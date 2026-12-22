import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { weddingVideos, WeddingVideoItem } from '../src/data/videos';

const DRIVE_MIN_PLAYER_WIDTH = 640;
const DRIVE_MIN_PLAYER_HEIGHT = 360;

const VideoCard: React.FC<{ video: WeddingVideoItem }> = ({ video }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [frameWidth, setFrameWidth] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);

  const hasLocalVideo = Boolean(video.src);
  const hasYoutube = Boolean(video.youtubeId);
  const hasGoogleDrive = Boolean(video.googleDriveId);
  const hasEmbed = hasYoutube || hasGoogleDrive;

  const embedUrl = hasYoutube
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`
    : hasGoogleDrive
      ? `https://drive.google.com/file/d/${video.googleDriveId}/preview`
      : '';

  // Track container width so narrow mobile screens scale Google Drive's 640x360 player cleanly
  // without cropping the video or hiding bottom player controls
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !hasGoogleDrive) return;

    const updateWidth = () => {
      setFrameWidth(el.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasGoogleDrive]);

  const shouldScaleDrive =
    hasGoogleDrive && frameWidth > 0 && frameWidth < DRIVE_MIN_PLAYER_WIDTH;
  const driveScale = shouldScaleDrive ? frameWidth / DRIVE_MIN_PLAYER_WIDTH : 1;

  return (
    <article className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-rose-100 p-3 sm:p-6">
      {/* Header above video */}
      <div className="mb-3 sm:mb-4 px-1 sm:px-0">
        <p className="text-xs sm:text-sm font-semibold text-rose-600">
          {video.date}
        </p>
        <h3 className="font-serif text-xl sm:text-3xl text-slate-800 mt-1">
          {video.title}
        </h3>
      </div>

      {/* Wide Centered 16:9 Inline Video Frame */}
      <div
        ref={frameRef}
        className="relative aspect-video w-full bg-black rounded-xl overflow-hidden shadow-md"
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
            className="w-full h-full object-contain"
          >
            Trình duyệt của bạn không hỗ trợ phát video.
          </video>
        ) : hasEmbed ? (
          isLoaded ? (
            shouldScaleDrive ? (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${DRIVE_MIN_PLAYER_WIDTH}px`,
                  height: `${DRIVE_MIN_PLAYER_HEIGHT}px`,
                  transform: `scale(${driveScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <iframe
                  src={embedUrl}
                  title={video.title}
                  width={DRIVE_MIN_PLAYER_WIDTH}
                  height={DRIVE_MIN_PLAYER_HEIGHT}
                  style={{
                    width: `${DRIVE_MIN_PLAYER_WIDTH}px`,
                    height: `${DRIVE_MIN_PLAYER_HEIGHT}px`,
                    border: 0,
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
                {/* Mask Google Drive's built-in top-right pop-out button */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-16 h-16 bg-black z-10"
                />
              </div>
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
            )
          ) : (
            <button
              type="button"
              onClick={() => setIsLoaded(true)}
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
            className="w-full h-full object-cover object-center brightness-75"
          />
        )}
      </div>

      {/* Album Link */}
      {video.albumHref && (
        <div className="mt-3 sm:mt-4 px-1 sm:px-0 flex justify-end">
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
    </article>
  );
};

const WeddingVideos: React.FC = () => {
  return (
    <section id="videos" className="py-16 md:py-28 bg-rose-50/70">
      <div className="container mx-auto px-3 sm:px-6">
        <div className="text-center mb-10 md:mb-16 px-3 sm:px-0">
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
