import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { weddingVideos, WeddingVideoItem } from '../src/data/videos';

const VideoCard: React.FC<{ video: WeddingVideoItem }> = ({ video }) => {
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);

  const hasLocalVideo = Boolean(video.src);
  const hasYoutube = Boolean(video.youtubeId);
  const hasGoogleDrive = Boolean(video.googleDriveId);
  const hasEmbed = hasYoutube || hasGoogleDrive;

  const embedUrl = hasYoutube
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`
    : hasGoogleDrive
      ? `https://drive.google.com/file/d/${video.googleDriveId}/preview`
      : '';

  const externalDriveUrl = hasGoogleDrive
    ? `https://drive.google.com/file/d/${video.googleDriveId}/view`
    : null;

  return (
    <article className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col border border-rose-100">
      {/* 16:9 Media Frame */}
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
        {hasLocalVideo ? (
          <video
            src={video.src}
            poster={video.poster}
            controls
            preload="none"
            playsInline
            width={1280}
            height={720}
            className="w-full h-full object-cover"
          >
            Trình duyệt của bạn không hỗ trợ phát video.
          </video>
        ) : hasEmbed ? (
          isPlayingEmbed ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlayingEmbed(true)}
              className="group relative w-full h-full block text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500"
              aria-label={`Phát video ${video.title}`}
            >
              <img
                src={video.poster}
                alt={video.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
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
                <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium tracking-wide">
                  Nhấn để xem video
                </span>
              </span>
            </button>
          )
        ) : (
          <div className="relative w-full h-full">
            <img
              src={video.poster}
              alt={video.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex flex-col items-center justify-center p-4 text-center">
              <span className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white flex items-center justify-center mb-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7 ml-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </span>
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

        {(video.albumHref || externalDriveUrl) && (
          <div className="mt-4 pt-4 border-t border-rose-100 flex flex-wrap items-center justify-between gap-3">
            {video.albumHref && (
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
            )}

            {externalDriveUrl && (
              <a
                href={externalDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs sm:text-sm text-slate-500 hover:text-rose-600 transition-colors"
              >
                <span>Mở trên Google Drive</span>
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
        )}
      </div>
    </article>
  );
};

const WeddingVideos: React.FC = () => {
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
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WeddingVideos;
