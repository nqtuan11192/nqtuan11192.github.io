import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import WeddingEvents from './WeddingEvents';
import Countdown from './Countdown';
import RSVP from './RSVP';
import SakuraFalling from './SakuraFalling';

interface BankingInfo {
  name: string;
  accountName: string;
  accountNumber: string;
  bank: string;
  qrCode: string;
}

const bankingCards: BankingInfo[] = [
  {
    name: 'Cô Dâu',
    accountName: 'PHẠM THỊ VÂN ANH',
    accountNumber: '19034256497789',
    bank: 'Techcombank',
    qrCode: '/images/qr_anhptv.png',
  },
  {
    name: 'Chú Rể',
    accountName: 'NGUYỄN QUỐC TUẤN',
    accountNumber: '0011004227514',
    bank: 'Vietcombank',
    qrCode: '/images/qr_tuannq.png',
  },
];

const ArchivedPage: React.FC = () => {
  const location = useLocation();
  const [fullSizeQR, setFullSizeQR] = useState<string | null>(null);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.substring(1);
      const timer = window.setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return () => window.clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-rose-50">
      <SakuraFalling count={8} speed="slow" />

      {/* Top Navigation & Archived Banner */}
      <div className="bg-white border-b border-rose-100">
        <div className="container mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Quay lại trang chủ
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <a
              href="#countdown"
              className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium transition-colors"
            >
              Đếm ngược
            </a>
            <a
              href="#event"
              className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium transition-colors"
            >
              Thiệp mời cưới
            </a>
            <a
              href="#rsvp"
              className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium transition-colors"
            >
              Xác nhận tham dự
            </a>
            <a
              href="#giftbox"
              className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium transition-colors"
            >
              Hộp mừng cưới
            </a>
          </div>
        </div>
      </div>

      {/* Intro Notice */}
      <section className="pt-10 pb-2 bg-rose-50">
        <div className="container mx-auto px-6 text-center max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-3">
            Archived · Lưu trữ ngày cưới
          </span>
          <h1 className="font-vietnamese-script text-3xl md:text-5xl text-slate-700 mb-3">
            Lưu giữ thiệp mời cưới
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Toàn bộ thông tin thiệp mời, xác nhận tham dự và hộp mừng cưới trong hai ngày trọng đại
            21/12/2025 (Yên Bái) &amp; 31/12/2025 (Hà Nội) được lưu giữ lại tại đây như một phần kỷ niệm của chúng mình.
          </p>
        </div>
      </section>

      {/* 1. Đếm ngược ngày trọng đại */}
      <Countdown />

      {/* 2. Thiệp mời cưới */}
      <WeddingEvents />

      {/* 2. Xác nhận tham dự (RSVP) */}
      <RSVP />

      {/* 3. Hộp mừng cưới */}
      <section id="giftbox" className="py-16 md:py-24 bg-white scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="text-center mb-10">
            <h2 className="font-vietnamese-script text-2xl md:text-5xl text-slate-700 mb-4">
              Hộp Mừng Cưới
            </h2>
            <div className="w-24 h-0.5 bg-rose-400 mx-auto mb-4"></div>
            <p className="text-slate-600 italic text-base md:text-xl">
              Thật hạnh phúc khi được chia sẻ niềm vui cùng bạn trong ngày trọng đại này!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bankingCards.map((info) => (
              <div
                key={info.accountNumber}
                className="border-4 border-rose-300 rounded-2xl p-4 sm:p-6 bg-rose-50/80 shadow-md"
              >
                <h3 className="text-lg sm:text-xl font-bold text-center text-slate-800 mb-4">
                  Mừng Cưới Đến {info.name}
                </h3>

                <div className="bg-white p-3 sm:p-4 rounded-xl mb-4 flex items-center justify-center">
                  <img
                    src={info.qrCode}
                    alt={`QR Code ${info.name}`}
                    loading="lazy"
                    className="w-full max-w-[240px] aspect-square object-contain cursor-pointer hover:opacity-85 transition-opacity"
                    onClick={() => setFullSizeQR(info.qrCode)}
                    title="Nhấn để phóng to mã QR"
                  />
                </div>

                <div className="space-y-1.5 text-center text-sm sm:text-base">
                  <p className="text-slate-700">
                    <span className="font-semibold">Ngân hàng:</span> {info.bank}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Tên tài khoản:</span> {info.accountName}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Số tài khoản:</span> {info.accountNumber}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Size QR Lightbox */}
      {fullSizeQR && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          onClick={() => setFullSizeQR(null)}
        >
          <div className="relative max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setFullSizeQR(null)}
              aria-label="Đóng mã QR phóng to"
              className="absolute -top-11 right-0 text-white hover:text-rose-300 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div className="bg-white p-6 rounded-2xl shadow-2xl">
              <img
                src={fullSizeQR}
                alt="QR Code Full Size"
                className="w-full h-auto object-contain"
              />
              <p className="text-center text-slate-500 mt-3 text-sm">
                Nhấn bên ngoài để đóng
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArchivedPage;
