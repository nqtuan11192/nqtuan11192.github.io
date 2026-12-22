import React, { useRef, useState } from 'react';
import { lifeMilestones, LifeMilestone } from '../src/data/milestones';

const getDateStatus = (dateISO?: string): { text: string; isUpcoming: boolean } | null => {
  if (!dateISO) return null;
  const target = new Date(`${dateISO}T00:00:00+07:00`).getTime();
  const now = new Date();
  const todayVN = new Date(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T00:00:00+07:00`
  ).getTime();

  const diffDays = Math.round((target - todayVN) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return { text: 'Hôm nay 🎉', isUpcoming: true };
  if (diffDays > 0) return { text: `Còn ${diffDays} ngày`, isUpcoming: true };
  return null;
};

const getPlaceholderGradient = (accent?: LifeMilestone['accent']) => {
  switch (accent) {
    case 'baby':
      return 'from-sky-100 via-rose-50 to-amber-100';
    case 'gold':
      return 'from-amber-100 via-rose-50 to-pink-100';
    case 'soft':
      return 'from-rose-100 via-pink-50 to-violet-100';
    default:
      return 'from-rose-100 via-pink-50 to-rose-200';
  }
};

const MilestonesTimeline: React.FC = () => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string } | null>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.min(340, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <div id="family-milestones" className="mb-14 sm:mb-16 scroll-mt-24">
      {/* Sub-header + Scroll Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 px-2">
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-500 mb-1">
            Dấu ấn gia đình nhỏ
          </p>
          <h3 className="font-vietnamese-script text-2xl sm:text-3xl text-slate-700">
            Những cột mốc đáng nhớ
          </h3>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack('prev')}
            aria-label="Cuộn dòng thời gian sang trái"
            className="w-9 h-9 rounded-full bg-white border border-rose-200 text-rose-500 hover:bg-rose-500 hover:text-white shadow-sm flex items-center justify-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('next')}
            aria-label="Cuộn dòng thời gian sang phải"
            className="w-9 h-9 rounded-full bg-white border border-rose-200 text-rose-500 hover:bg-rose-500 hover:text-white shadow-sm flex items-center justify-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline Track */}
      <div
        ref={scrollerRef}
        className="milestones-scroller relative overflow-x-auto pb-4 pt-2 -mx-2 px-2 snap-x snap-mandatory"
        role="region"
        aria-label="Dòng thời gian các mốc sự kiện đáng nhớ"
      >
        <div className="relative inline-flex items-stretch gap-5 sm:gap-6 min-w-full px-1">
          {/* Continuous horizontal rose timeline connector line */}
          <div
            className="pointer-events-none absolute left-8 right-8 top-[46px] h-0.5 bg-gradient-to-r from-rose-300 via-pink-300 to-rose-200"
            aria-hidden="true"
          />

          {lifeMilestones.map((item) => {
            const status = getDateStatus(item.dateISO);
            const isSpecial = item.accent === 'baby' || status?.isUpcoming;

            return (
              <article
                key={item.id}
                className="relative w-[265px] sm:w-[290px] flex-none snap-center flex flex-col items-center"
              >
                {/* Date Pill */}
                <div className="mb-2.5 flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold shadow-sm ${
                      status?.isUpcoming
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : item.accent === 'baby'
                          ? 'bg-rose-500 text-white'
                          : 'bg-white text-rose-600 border border-rose-200'
                    }`}
                  >
                    {item.dateLabel}
                  </span>
                  {status && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500 text-white shadow-sm">
                      {status.text}
                    </span>
                  )}
                </div>

                {/* Timeline Node Dot */}
                <div className="relative z-[1] mb-4 flex items-center justify-center">
                  {isSpecial && (
                    <span
                      className="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-rose-300 opacity-60"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-sm border-2 ${
                      isSpecial
                        ? 'bg-rose-500 border-white text-white ring-2 ring-rose-200'
                        : 'bg-white border-rose-400 text-rose-500'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </div>

                {/* Milestone Card */}
                <div className="w-full flex-1 bg-white rounded-2xl border border-rose-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col text-left">
                  {/* Photo or Styled Keepsake Frame */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-rose-50">
                    {item.image ? (
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto({ url: item.image!, title: item.title })}
                        className="group relative w-full h-full block focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500"
                        aria-label={`Xem ảnh ${item.title}`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${getPlaceholderGradient(
                          item.accent
                        )} flex flex-col items-center justify-center p-4 text-center`}
                      >
                        <span className="text-4xl mb-1.5 drop-shadow-sm" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="text-[11px] font-medium text-rose-700/75 tracking-wide">
                          {item.accent === 'baby'
                            ? 'Chào mừng bé Tuấn Minh 💕'
                            : 'Viết tiếp hành trình...'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="p-4 flex-1 flex flex-col">
                    <h4 className="font-serif text-lg font-semibold text-slate-800 leading-snug mb-1.5">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Mobile swipe hint */}
      <p className="sm:hidden text-center text-xs text-slate-400 mt-1">
        ← Vuốt ngang để xem thêm các cột mốc →
      </p>

      {/* Simple Fullscreen Photo Modal when clicking a milestone image */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={previewPhoto.title}
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              aria-label="Đóng ảnh phóng to"
              className="self-end mb-2 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
            />
            <p className="text-white/90 text-sm mt-3">{previewPhoto.title}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MilestonesTimeline;
