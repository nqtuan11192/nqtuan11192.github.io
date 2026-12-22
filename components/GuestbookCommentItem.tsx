import React from 'react';
import {
  GuestbookEntry,
  formatFacebookTime,
  formatFullDateTime,
  getAvatarInitial,
  getAvatarPalette,
} from '../src/data/guestbook';

interface GuestbookCommentItemProps {
  entry: GuestbookEntry;
  isLiked: boolean;
  onToggleLike: (entry: GuestbookEntry) => Promise<void> | void;
  compact?: boolean;
}

const GuestbookCommentItem: React.FC<GuestbookCommentItemProps> = ({
  entry,
  isLiked,
  onToggleLike,
  compact = false,
}) => {
  const palette = getAvatarPalette(entry.name);
  const initial = getAvatarInitial(entry.name);

  return (
    <article className="flex items-start gap-2.5 sm:gap-3">
      {/* Pastel Avatar */}
      <div
        className={`flex-shrink-0 ${compact ? 'w-9 h-9 text-sm' : 'w-10 h-10 text-base'} rounded-full ${palette.bg} ${palette.text} ring-1 ${palette.ring} flex items-center justify-center font-semibold select-none mt-0.5`}
        aria-hidden="true"
      >
        {initial}
      </div>

      {/* Bubble + Action Row */}
      <div className="flex-1 min-w-0">
        {/* Speech Bubble */}
        <div className="relative inline-block max-w-full">
          <div className="bg-slate-100/90 hover:bg-slate-100 rounded-2xl px-3.5 sm:px-4 py-2.5 transition-colors">
            <h4 className="font-semibold text-slate-900 text-sm leading-snug">
              {entry.name}
            </h4>
            <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words mt-0.5">
              {entry.message}
            </p>
          </div>

          {/* Floating Heart Reaction Badge (Facebook-style corner pill) */}
          {entry.likes > 0 && (
            <button
              type="button"
              onClick={() => onToggleLike(entry)}
              className="absolute -bottom-2.5 right-2 inline-flex items-center gap-1 bg-white border border-slate-200 rounded-full pl-1 pr-2 py-0.5 shadow-sm text-xs font-medium text-slate-700 hover:scale-105 transition-transform"
              aria-label={`${entry.likes} lượt thả tim`}
            >
              <span
                className="w-4 h-4 rounded-full bg-rose-500 text-white inline-flex items-center justify-center"
                aria-hidden="true"
              >
                <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <span className="tabular-nums">{entry.likes}</span>
            </button>
          )}
        </div>

        {/* Facebook-style Action Row */}
        <div
          className={`flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 ml-3 ${
            entry.likes > 0 ? 'mt-3' : 'mt-1.5'
          }`}
        >
          <time
            dateTime={entry.timestamp.toISOString()}
            title={formatFullDateTime(entry.timestamp)}
            className="text-slate-400"
          >
            {formatFacebookTime(entry.timestamp)}
          </time>

          <button
            type="button"
            onClick={() => onToggleLike(entry)}
            aria-pressed={isLiked}
            aria-label={isLiked ? 'Bỏ thả tim' : 'Thả tim'}
            title={isLiked ? 'Bỏ thả tim' : 'Thả tim'}
            className={`inline-flex items-center justify-center p-1 -my-1 rounded-full transition-transform hover:scale-125 active:scale-95 ${
              isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
            }`}
          >
            {isLiked ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default GuestbookCommentItem;
