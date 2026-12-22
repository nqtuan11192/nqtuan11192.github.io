import React, { useState, useEffect } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const WEDDING_DATE = new Date('2025-12-31T12:00:00+07:00').getTime();

const calculateTimeLeft = (): TimeLeft | null => {
  const difference = WEDDING_DATE - Date.now();

  if (difference <= 0) {
    return null;
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const Countdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() => calculateTimeLeft());

  useEffect(() => {
    if (!timeLeft) return;

    const timer = window.setInterval(() => {
      const next = calculateTimeLeft();
      setTimeLeft(next);
      if (!next) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [timeLeft === null]);

  const timerComponents: React.ReactElement[] = timeLeft
    ? (Object.keys(timeLeft) as (keyof TimeLeft)[]).map((interval) => {
        const value = timeLeft[interval];
        return (
          <div key={interval} className="flex flex-col items-center mx-2 md:mx-4">
            <span className="text-3xl md:text-5xl font-serif font-bold text-rose-600">
              {value < 10 ? `0${value}` : value}
            </span>
            <span className="text-xs md:text-sm uppercase tracking-widest text-slate-500 mt-1">
              {interval}
            </span>
          </div>
        );
      })
    : [];

  return (
    <section id="countdown" className="py-12 md:py-20 bg-rose-50 scroll-mt-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="font-vietnamese-script text-2xl md:text-4xl text-slate-700 mb-4">
          Đếm ngược đến ngày trọng đại của chúng mình
        </h2>
        <div className="flex justify-center items-center">
          {timerComponents.length > 0 ? (
            timerComponents
          ) : (
            <span className="text-2xl md:text-4xl font-sans text-rose-600">
              Ngày trọng đại của chúng mình đã đến!
            </span>
          )}
        </div>
        <div className="mt-6 sm:mt-8 text-slate-600 font-verdana italic text-lg sm:text-2xl">
          Thứ tư, ngày 31 tháng 12 năm 2025
        </div>
        <div className="text-slate-600 font-verdana italic text-sm sm:text-lg">
          (tức ngày 12 tháng 11 năm Ất Tỵ)
        </div>
      </div>
    </section>
  );
};

export default Countdown;
