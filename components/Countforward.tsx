import React, { useState, useEffect } from 'react';
import MilestonesTimeline from './MilestonesTimeline';

interface ElapsedTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const WEDDING_START = new Date('2025-12-31T12:00:00+07:00').getTime();

const calculateElapsed = (nowMs: number): ElapsedTime => {
  const diff = Math.max(0, nowMs - WEDDING_START);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const pad2 = (value: number) => (value < 10 ? `0${value}` : `${value}`);

const CornerOrnament: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    className={`w-12 h-12 sm:w-16 sm:h-16 text-rose-300/80 pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M6 58V20C6 12.268 12.268 6 20 6H58"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M14 52V24C14 18.477 18.477 14 24 14H52"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="3 4"
      strokeLinecap="round"
    />
    <circle cx="20" cy="20" r="2.5" fill="currentColor" />
  </svg>
);

const Countforward: React.FC = () => {
  const [elapsed, setElapsed] = useState<ElapsedTime>(() => calculateElapsed(Date.now()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed(calculateElapsed(Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const units: { key: keyof ElapsedTime; label: string; value: string; highlight?: boolean; live?: boolean }[] = [
    { key: 'days', label: 'Ngày', value: `${elapsed.days}`, highlight: true },
    { key: 'hours', label: 'Giờ', value: pad2(elapsed.hours) },
    { key: 'minutes', label: 'Phút', value: pad2(elapsed.minutes) },
    { key: 'seconds', label: 'Giây', value: pad2(elapsed.seconds), live: true },
  ];

  return (
    <section
      id="countforward"
      className="relative py-20 md:py-28 bg-gradient-to-b from-white via-rose-50/70 to-rose-100/60 overflow-hidden"
    >
      {/* Soft ambient background glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-rose-200/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-pink-200/35 blur-3xl"
        aria-hidden="true"
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl relative z-10">
        {/* Framed Wedding Keepsake Card */}
        <div className="relative bg-white/85 backdrop-blur-md rounded-3xl border border-rose-200/90 shadow-xl px-5 py-10 sm:px-10 sm:py-14 text-center overflow-hidden max-w-4xl mx-auto">
          {/* 4 Delicate Ornamental Corners */}
          <CornerOrnament className="absolute top-3 left-3" />
          <CornerOrnament className="absolute top-3 right-3 rotate-90" />
          <CornerOrnament className="absolute bottom-3 left-3 -rotate-90" />
          <CornerOrnament className="absolute bottom-3 right-3 rotate-180" />

          {/* Top Heart Emblem with Hairlines */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-12 sm:w-20 h-px bg-gradient-to-r from-transparent to-rose-300" />
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-white shadow-md ring-4 ring-rose-100">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <span className="w-12 sm:w-20 h-px bg-gradient-to-l from-transparent to-rose-300" />
          </div>

          <h2 className="font-vietnamese-script text-2xl sm:text-4xl md:text-5xl text-slate-700 mb-3">
            Đếm ngày hạnh phúc bên nhau
          </h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto mb-9 sm:mb-11">
            Mỗi ngày trôi qua là thêm một kỷ niệm ngọt ngào trong hành trình về chung một nhà của chúng mình.
          </p>

          {/* Decorative Flip-Clock Style Counter */}
          <div
            className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-3 sm:gap-4 max-w-3xl mx-auto"
            aria-live="off"
          >
            {units.map((unit, idx) => (
              <React.Fragment key={unit.key}>
                <div
                  className={`relative flex-1 min-w-[125px] sm:min-w-0 max-w-[165px] rounded-2xl p-4 sm:p-6 transition-transform duration-300 hover:-translate-y-1 ${
                    unit.highlight
                      ? 'bg-gradient-to-b from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-200/80 ring-2 ring-rose-300/60'
                      : 'bg-gradient-to-b from-rose-50/70 via-white to-rose-50/40 text-slate-800 border border-rose-200/90 shadow-md'
                  }`}
                >
                  {/* Subtle classic flip-clock center hairline */}
                  <span
                    className={`pointer-events-none absolute left-3 right-3 top-1/2 -translate-y-2 h-px ${
                      unit.highlight ? 'bg-white/15' : 'bg-rose-100'
                    }`}
                    aria-hidden="true"
                  />

                  {/* Live pulsing heartbeat indicator on Seconds card */}
                  {unit.live && (
                    <span className="absolute top-2.5 right-2.5 flex h-2.5 w-2.5" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                    </span>
                  )}

                  <div
                    className={`relative text-4xl sm:text-5xl md:text-6xl font-serif font-bold tabular-nums leading-none tracking-tight ${
                      unit.highlight ? 'text-white drop-shadow-sm' : 'text-rose-600'
                    }`}
                  >
                    {unit.value}
                  </div>
                  <div
                    className={`mt-3 inline-block px-3 py-0.5 rounded-full text-[11px] sm:text-xs uppercase tracking-[0.2em] font-semibold ${
                      unit.highlight
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-100/70 text-rose-600'
                    }`}
                  >
                    {unit.label}
                  </div>
                </div>

                {/* Decorative Separator between cards on desktop */}
                {idx < units.length - 1 && (
                  <div
                    className="hidden sm:flex flex-col items-center justify-center gap-1.5 text-rose-300 select-none"
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Monogram Signature Flourish */}
          <div className="mt-9 sm:mt-11 flex items-center justify-center gap-3 text-rose-400">
            <span className="w-10 sm:w-16 h-px bg-rose-200" />
            <span className="font-script text-2xl sm:text-3xl text-rose-500">
              Vân Anh &#9829; Quốc Tuấn
            </span>
            <span className="w-10 sm:w-16 h-px bg-rose-200" />
          </div>
        </div>

        {/* Horizontal Family Milestones Timeline */}
        <MilestonesTimeline />
      </div>
    </section>
  );
};

export default Countforward;
