import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lightbox from './Lightbox';
import AlbumSlideshow, { SlideshowSlide } from './AlbumSlideshow';
import { AlbumPhoto, createAlbumPhoto } from '../src/utils/imagePaths';

interface AlbumCollection {
  id: string;
  shortLabel: string;
  title: string;
  images: AlbumPhoto[];
}

const albums: AlbumCollection[] = [
  {
    id: 'album-1',
    shortLabel: 'Nhật Bản',
    title: 'Album 1: Bộ ảnh cưới tại Nhật Bản - nơi tình yêu bắt đầu',
    images: [
      createAlbumPhoto(0, 'album_1/HAN02210.jpg', 'Image HAN02210'),
      createAlbumPhoto(1, 'album_1/HAN02267.jpg', 'Image HAN02267'),
      createAlbumPhoto(2, 'album_1/HAN02296.jpg', 'Image HAN02296'),
      createAlbumPhoto(3, 'album_1/HAN02313.jpg', 'Image HAN02313'),
      createAlbumPhoto(4, 'album_1/HAN02325.jpg', 'Image HAN02325'),
      createAlbumPhoto(5, 'album_1/HAN02427.jpg', 'Image HAN02427'),
      createAlbumPhoto(6, 'album_1/HAN02436.jpg', 'Image HAN02436'),
      createAlbumPhoto(7, 'album_1/HAN02452.jpg', 'Image HAN02452'),
      createAlbumPhoto(8, 'album_1/HAN02473.jpg', 'Image HAN02473'),
      createAlbumPhoto(9, 'album_1/HAN02565.jpg', 'Image HAN02565'),
      createAlbumPhoto(10, 'album_1/HAN02586.jpg', 'Image HAN02586'),
      createAlbumPhoto(12, 'album_1/HAN02641.jpg', 'Image HAN02641'),
      createAlbumPhoto(13, 'album_1/HAN02686.jpg', 'Image HAN02686'),
      createAlbumPhoto(14, 'album_1/HAN02714.jpg', 'Image HAN02714'),
      createAlbumPhoto(15, 'album_1/HAN02715.jpg', 'Image HAN02715'),
      createAlbumPhoto(16, 'album_1/HAN02719.jpg', 'Image HAN02719'),
      createAlbumPhoto(17, 'album_1/HAN02726.jpg', 'Image HAN02726'),
      createAlbumPhoto(18, 'album_1/HAN02743.jpg', 'Image HAN02743'),
      createAlbumPhoto(19, 'album_1/HAN02744.jpg', 'Image HAN02744'),
      createAlbumPhoto(20, 'album_1/HAN02790.jpg', 'Image HAN02790'),
      createAlbumPhoto(21, 'album_1/HAN02796.jpg', 'Image HAN02796'),
      createAlbumPhoto(22, 'album_1/HAN02814.jpg', 'Image HAN02814'),
      createAlbumPhoto(23, 'album_1/HAN02872.jpg', 'Image HAN02872'),
      createAlbumPhoto(24, 'album_1/HAN02892.jpg', 'Image HAN02892'),
      createAlbumPhoto(25, 'album_1/HAN02910.jpg', 'Image HAN02910'),
      createAlbumPhoto(26, 'album_1/HAN02917.jpg', 'Image HAN02917'),
      createAlbumPhoto(27, 'album_1/HAN02963.jpg', 'Image HAN02963'),
      createAlbumPhoto(28, 'album_1/HAN02967.jpg', 'Image HAN02967'),
      createAlbumPhoto(29, 'album_1/HAN02993.jpg', 'Image HAN02993'),
      createAlbumPhoto(30, 'album_1/HAN03001.jpg', 'Image HAN03001'),
      createAlbumPhoto(31, 'album_1/HAN03052.jpg', 'Image HAN03052'),
      createAlbumPhoto(32, 'album_1/HAN03061.jpg', 'Image HAN03061'),
      createAlbumPhoto(33, 'album_1/HAN03119.jpg', 'Image HAN03119'),
      createAlbumPhoto(34, 'album_1/HAN03162.jpg', 'Image HAN03162'),
      createAlbumPhoto(35, 'album_1/HAN03183.jpg', 'Image HAN03183'),
      createAlbumPhoto(36, 'album_1/HAN03207.jpg', 'Image HAN03207'),
      createAlbumPhoto(37, 'album_1/HAN03231.jpg', 'Image HAN03231'),
      createAlbumPhoto(38, 'album_1/HAN03264.jpg', 'Image HAN03264'),
      createAlbumPhoto(39, 'album_1/HAN03279.jpg', 'Image HAN03279'),
    ],
  },
  {
    id: 'album-2',
    shortLabel: 'Việt Nam',
    title: 'Album 2: Bộ ảnh cưới tại Việt Nam',
    images: [
      createAlbumPhoto(0, 'album_2/DMI_1726.jpg', 'Image DMI_1726'),
      createAlbumPhoto(1, 'album_2/DMI_1856.jpg', 'Image DMI_1856'),
      createAlbumPhoto(2, 'album_2/DMI_1868.jpg', 'Image DMI_1868'),
      createAlbumPhoto(3, 'album_2/DMI_2496.jpg', 'Image DMI_2496'),
      createAlbumPhoto(4, 'album_2/DMI_2877.jpg', 'Image DMI_2877'),
      createAlbumPhoto(5, 'album_2/DMI_2923.jpg', 'Image DMI_2923'),
      createAlbumPhoto(6, 'album_2/DMI_3001.jpg', 'Image DMI_3001'),
      createAlbumPhoto(7, 'album_2/DMI_3044.jpg', 'Image DMI_3044'),
      createAlbumPhoto(8, 'album_2/DMI_3574.jpg', 'Image DMI_3574'),
      createAlbumPhoto(9, 'album_2/DMI_3802.jpg', 'Image DMI_3802'),
      createAlbumPhoto(10, 'album_2/DMI_4090.jpg', 'Image DMI_4090'),
      createAlbumPhoto(11, 'album_2/DMI_4092.jpg', 'Image DMI_4092'),
      createAlbumPhoto(12, 'album_2/DMI_4152.jpg', 'Image DMI_4152'),
      createAlbumPhoto(13, 'album_2/DMI_4269.jpg', 'Image DMI_4269'),
      createAlbumPhoto(14, 'album_2/DMI_4365.jpg', 'Image DMI_4365'),
      createAlbumPhoto(15, 'album_2/DMI_4387.jpg', 'Image DMI_4387'),
      createAlbumPhoto(16, 'album_2/DMI_4544.jpg', 'Image DMI_4544'),
      createAlbumPhoto(17, 'album_2/DMI_4575.jpg', 'Image DMI_4575'),
      createAlbumPhoto(18, 'album_2/DMI_4604.JPG', 'Image DMI_4604'),
      createAlbumPhoto(19, 'album_2/DMI_4696.jpg', 'Image DMI_4696'),
      createAlbumPhoto(20, 'album_2/DMI_4831.jpg', 'Image DMI_4831'),
      createAlbumPhoto(21, 'album_2/DMI_4904.jpg', 'Image DMI_4904'),
      createAlbumPhoto(22, 'album_2/DMI_4922.JPG', 'Image DMI_4922'),
      createAlbumPhoto(23, 'album_2/DMI_4967.jpg', 'Image DMI_4967'),
      createAlbumPhoto(24, 'album_2/DMI_4987.jpg', 'Image DMI_4987'),
      createAlbumPhoto(25, 'album_2/DMI_5099.jpg', 'Image DMI_5099'),
      createAlbumPhoto(26, 'album_2/DMI_5230.jpg', 'Image DMI_5230'),
      createAlbumPhoto(27, 'album_2/DMI_5303.jpg', 'Image DMI_5303'),
      createAlbumPhoto(28, 'album_2/DMI_5435.jpg', 'Image DMI_5435'),
      createAlbumPhoto(29, 'album_2/DMI_5463.jpg', 'Image DMI_5463'),
      createAlbumPhoto(30, 'album_2/DMI_5705.jpg', 'Image DMI_5705'),
      createAlbumPhoto(31, 'album_2/DMI_5757.jpg', 'Image DMI_5757'),
      createAlbumPhoto(32, 'album_2/DMI_5874.jpg', 'Image DMI_5874'),
      createAlbumPhoto(33, 'album_2/DMI_5930.jpg', 'Image DMI_5930'),
      createAlbumPhoto(34, 'album_2/DMI_5938.jpg', 'Image DMI_5938'),
      createAlbumPhoto(35, 'album_2/DMI_6184.jpg', 'Image DMI_6184'),
    ],
  },
  {
    id: 'album-3',
    shortLabel: 'Chuyến đi',
    title: 'Album 3: Những chuyến đi bên nhau',
    images: [
      createAlbumPhoto(0, 'album_3/IMG_0118.jpg', 'Image IMG_0118'),
      createAlbumPhoto(1, 'album_3/IMG_0215.jpg', 'Image IMG_0215'),
      createAlbumPhoto(2, 'album_3/IMG_0420.jpg', 'Image IMG_0420'),
      createAlbumPhoto(3, 'album_3/IMG_0445.jpg', 'Image IMG_0445'),
      createAlbumPhoto(4, 'album_3/IMG_0476.jpg', 'Image IMG_0476'),
      createAlbumPhoto(5, 'album_3/IMG_0499.jpg', 'Image IMG_0499'),
      createAlbumPhoto(6, 'album_3/IMG_0507.jpg', 'Image IMG_0507'),
      createAlbumPhoto(7, 'album_3/IMG_0520.jpg', 'Image IMG_0520'),
      createAlbumPhoto(8, 'album_3/IMG_0563.jpg', 'Image IMG_0563'),
      createAlbumPhoto(9, 'album_3/IMG_0656.jpg', 'Image IMG_0656'),
      createAlbumPhoto(10, 'album_3/IMG_0683.jpg', 'Image IMG_0683'),
      createAlbumPhoto(11, 'album_3/IMG_0717.jpg', 'Image IMG_0717'),
      createAlbumPhoto(12, 'album_3/IMG_0993.jpg', 'Image IMG_0993'),
      createAlbumPhoto(13, 'album_3/IMG_1071.jpg', 'Image IMG_1071'),
      createAlbumPhoto(14, 'album_3/IMG_1545.jpg', 'Image IMG_1545'),
      createAlbumPhoto(15, 'album_3/IMG_1554.jpg', 'Image IMG_1554'),
      createAlbumPhoto(16, 'album_3/IMG_1601.jpg', 'Image IMG_1601'),
      createAlbumPhoto(17, 'album_3/IMG_1824.jpg', 'Image IMG_1824'),
      createAlbumPhoto(18, 'album_3/IMG_2026.jpg', 'Image IMG_2026'),
      createAlbumPhoto(19, 'album_3/IMG_2326.jpg', 'Image IMG_2326'),
      createAlbumPhoto(20, 'album_3/IMG_2349.jpg', 'Image IMG_2349'),
      createAlbumPhoto(21, 'album_3/IMG_2578.jpg', 'Image IMG_2578'),
      createAlbumPhoto(22, 'album_3/IMG_2760.jpg', 'Image IMG_2760'),
      createAlbumPhoto(23, 'album_3/IMG_2810.jpg', 'Image IMG_2810'),
      createAlbumPhoto(24, 'album_3/IMG_2839.jpg', 'Image IMG_2839'),
      createAlbumPhoto(25, 'album_3/IMG_2840.jpg', 'Image IMG_2840'),
      createAlbumPhoto(26, 'album_3/IMG_2907.jpg', 'Image IMG_2907'),
      createAlbumPhoto(27, 'album_3/IMG_2920.jpg', 'Image IMG_2920'),
      createAlbumPhoto(28, 'album_3/IMG_2923.jpg', 'Image IMG_2923'),
      createAlbumPhoto(29, 'album_3/IMG_4913.jpg', 'Image IMG_4913'),
      createAlbumPhoto(30, 'album_3/IMG_5344.jpg', 'Image IMG_5344'),
      createAlbumPhoto(31, 'album_3/IMG_5347.jpg', 'Image IMG_5347'),
      createAlbumPhoto(32, 'album_3/IMG_5417.jpg', 'Image IMG_5417'),
      createAlbumPhoto(33, 'album_3/IMG_5499.jpg', 'Image IMG_5499'),
      createAlbumPhoto(34, 'album_3/IMG_5797.jpg', 'Image IMG_5797'),
      createAlbumPhoto(35, 'album_3/IMG_6009.jpg', 'Image IMG_6009'),
      createAlbumPhoto(36, 'album_3/IMG_6097.jpg', 'Image IMG_6097'),
      createAlbumPhoto(37, 'album_3/IMG_6784.jpg', 'Image IMG_6784'),
      createAlbumPhoto(38, 'album_3/IMG_7167.jpg', 'Image IMG_7167'),
      createAlbumPhoto(39, 'album_3/IMG_7266.jpg', 'Image IMG_7266'),
      createAlbumPhoto(40, 'album_3/IMG_7420.jpg', 'Image IMG_7420'),
      createAlbumPhoto(41, 'd3c91715-c1c5-4570-b17d-d671b7a54088.jpeg', 'Kỷ niệm chuyến đi'),
    ],
  },
  {
    id: 'album-4',
    shortLabel: 'Yên Bái',
    title: 'Album 4: Ngày trọng đại tại Yên Bái',
    images: [
      createAlbumPhoto(0, 'album_4/DAL00003.jpg', 'Image DAL00003'),
      createAlbumPhoto(1, 'album_4/DAL00116.jpg', 'Image DAL00116'),
      createAlbumPhoto(2, 'album_4/DAL00228.jpg', 'Image DAL00228'),
      createAlbumPhoto(3, 'album_4/DAL00252.jpg', 'Image DAL00252'),
      createAlbumPhoto(4, 'album_4/DAL00312.jpg', 'Image DAL00312'),
      createAlbumPhoto(5, 'album_4/DAL00411.jpg', 'Image DAL00411'),
      createAlbumPhoto(6, 'album_4/DAL00453.jpg', 'Image DAL00453'),
      createAlbumPhoto(7, 'album_4/DAL00474.jpg', 'Image DAL00474'),
      createAlbumPhoto(8, 'album_4/DAL00488.jpg', 'Image DAL00488'),
      createAlbumPhoto(9, 'album_4/DAL00543.jpg', 'Image DAL00543'),
      createAlbumPhoto(10, 'album_4/DAL00567.jpg', 'Image DAL00567'),
      createAlbumPhoto(11, 'album_4/DAL00608.jpg', 'Image DAL00608'),
      createAlbumPhoto(12, 'album_4/DAL00804.jpg', 'Image DAL00804'),
      createAlbumPhoto(13, 'album_4/DAL00847.jpg', 'Image DAL00847'),
      createAlbumPhoto(14, 'album_4/DAL00897.jpg', 'Image DAL00897'),
      createAlbumPhoto(15, 'album_4/DAL00913.jpg', 'Image DAL00913'),
      createAlbumPhoto(16, 'album_4/DAL00934.jpg', 'Image DAL00934'),
      createAlbumPhoto(17, 'album_4/DAL00986.jpg', 'Image DAL00986'),
      createAlbumPhoto(18, 'album_4/DAL01014.jpg', 'Image DAL01014'),
      createAlbumPhoto(19, 'album_4/DAL01034.jpg', 'Image DAL01034'),
      createAlbumPhoto(20, 'album_4/DAL01150.jpg', 'Image DAL01150'),
      createAlbumPhoto(21, 'album_4/DAL01222.jpg', 'Image DAL01222'),
      createAlbumPhoto(22, 'album_4/DAL01243.jpg', 'Image DAL01243'),
      createAlbumPhoto(23, 'album_4/DAL01266.jpg', 'Image DAL01266'),
      createAlbumPhoto(24, 'album_4/DAL01277.jpg', 'Image DAL01277'),
      createAlbumPhoto(25, 'album_4/DAL01312.jpg', 'Image DAL01312'),
      createAlbumPhoto(26, 'album_4/DAL01320.jpg', 'Image DAL01320'),
      createAlbumPhoto(27, 'album_4/DAL01455.jpg', 'Image DAL01455'),
      createAlbumPhoto(28, 'album_4/DAL01680.jpg', 'Image DAL01680'),
      createAlbumPhoto(29, 'album_4/DAL01755.jpg', 'Image DAL01755'),
      createAlbumPhoto(30, 'album_4/DAL01764.jpg', 'Image DAL01764'),
      createAlbumPhoto(31, 'album_4/DAL01806.jpg', 'Image DAL01806'),
      createAlbumPhoto(32, 'album_4/DAL01854.jpg', 'Image DAL01854'),
      createAlbumPhoto(33, 'album_4/DAL01983.jpg', 'Image DAL01983'),
      createAlbumPhoto(34, 'album_4/DAL02019.jpg', 'Image DAL02019'),
      createAlbumPhoto(35, 'album_4/DAL02065.jpg', 'Image DAL02065'),
      createAlbumPhoto(36, 'album_4/DAL02094.jpg', 'Image DAL02094'),
    ],
  },
  {
    id: 'album-5',
    shortLabel: 'Hà Nội',
    title: 'Album 5: Ngày trọng đại tại Hà Nội',
    images: [
      createAlbumPhoto(0, 'album_5/A1_05771.jpg', 'Image A1_05771'),
      createAlbumPhoto(1, 'album_5/BAO06080.jpg', 'Image BAO06080'),
      createAlbumPhoto(2, 'album_5/BAO06543.jpg', 'Image BAO06543'),
      createAlbumPhoto(3, 'album_5/BAO06556.jpg', 'Image BAO06556'),
      createAlbumPhoto(4, 'album_5/LMD02570.jpg', 'Image LMD02570'),
      createAlbumPhoto(5, 'album_5/MRI06052.jpg', 'Image MRI06052'),
      createAlbumPhoto(6, 'album_5/MRI06277.jpg', 'Image MRI06277'),
      createAlbumPhoto(7, 'album_5/MRI06987.jpg', 'Image MRI06987'),
      createAlbumPhoto(8, 'album_5/MRI06996.jpg', 'Image MRI06996'),
      createAlbumPhoto(9, 'album_5/MRI07308.jpg', 'Image MRI07308'),
      createAlbumPhoto(10, 'album_5/MRI07548.jpg', 'Image MRI07548'),
      createAlbumPhoto(11, 'album_5/MRI07776.jpg', 'Image MRI07776'),
    ],
  },
];

const TOTAL_IMAGES = albums.reduce((sum, album) => sum + album.images.length, 0);

const ALL_SLIDESHOW_SLIDES: SlideshowSlide[] = albums.flatMap((album) =>
  album.images.map((img) => ({
    ...img,
    albumLabel: album.shortLabel,
    albumTitle: album.title,
  }))
);

const PhotoAlbum: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [lightboxState, setLightboxState] = useState<{
    albumId: string;
    index: number;
  } | null>(null);
  const [slideshowStartIndex, setSlideshowStartIndex] = useState<number | null>(null);

  const albumTopRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Sync active tab when navigating via hash (e.g. /album#album-4)
  useEffect(() => {
    const hashId = location.hash.replace('#', '');
    if (hashId && albums.some((a) => a.id === hashId)) {
      setActiveTab(hashId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.hash]);

  const tabItems = [
    { id: 'all', label: 'Tất cả', count: TOTAL_IMAGES },
    ...albums.map((a) => ({ id: a.id, label: a.shortLabel, count: a.images.length })),
  ];

  const handleTabSelect = (tabId: string) => {
    setActiveTab(tabId);
    const btn = tabRefs.current[tabId];
    if (btn) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
    if (albumTopRef.current) {
      const rect = albumTopRef.current.getBoundingClientRect();
      if (rect.top < 64) {
        const targetY = window.scrollY + rect.top - 72;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabItems.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabItems.length) % tabItems.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabItems.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = tabItems[nextIdx];
      handleTabSelect(targetTab.id);
      tabRefs.current[targetTab.id]?.focus();
    }
  };

  const visibleAlbums =
    activeTab === 'all' ? albums : albums.filter((album) => album.id === activeTab);

  const activeLightboxAlbum = lightboxState
    ? albums.find((a) => a.id === lightboxState.albumId)
    : null;

  const openLightbox = (albumId: string, index: number) => {
    setLightboxState({ albumId, index });
  };

  const openSlideshow = () => {
    // Start at the beginning of the active album tab (or photo #1 when viewing "Tất cả")
    // while seamlessly playing through ALL photos across every album
    let startIdx = 0;
    if (activeTab !== 'all') {
      let offset = 0;
      for (const album of albums) {
        if (album.id === activeTab) {
          startIdx = offset;
          break;
        }
        offset += album.images.length;
      }
    }

    // Request native fullscreen synchronously inside the user tap gesture (iPad/Desktop/Android)
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (typeof root.requestFullscreen === 'function') {
        root.requestFullscreen().catch(() => {});
      } else if (typeof root.webkitRequestFullscreen === 'function') {
        root.webkitRequestFullscreen();
      }
    } catch {
      // AlbumSlideshow renders fixed inset-0 h-[100dvh] as seamless fallback
    }

    setSlideshowStartIndex(startIdx);
  };

  const closeSlideshow = () => setSlideshowStartIndex(null);

  const closeLightbox = () => setLightboxState(null);

  const goToNext = () => {
    if (!lightboxState || !activeLightboxAlbum) return;
    setLightboxState({
      albumId: lightboxState.albumId,
      index: (lightboxState.index + 1) % activeLightboxAlbum.images.length,
    });
  };

  const goToPrevious = () => {
    if (!lightboxState || !activeLightboxAlbum) return;
    setLightboxState({
      albumId: lightboxState.albumId,
      index:
        (lightboxState.index - 1 + activeLightboxAlbum.images.length) %
        activeLightboxAlbum.images.length,
    });
  };

  const goToImage = (index: number) => {
    if (!lightboxState) return;
    setLightboxState({ albumId: lightboxState.albumId, index });
  };

  return (
    <>
      <section id="album" className="py-12 md:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="font-vietnamese-script text-2xl md:text-5xl text-slate-700 mb-4">
              Kỷ niệm của chúng mình
            </h2>
            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
              Những khoảnh khắc mà chúng mình sẽ nhớ mãi.<br />
              Mỗi tấm hình là một phần câu chuyện trong hành trình đến bên nhau.
            </p>
            <div className="w-24 h-1 bg-rose-300 mx-auto mt-4"></div>

            {/* Independent Fullscreen Slideshow CTA */}
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={openSlideshow}
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500 focus-visible:outline-offset-2"
              >
                <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 ml-0.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span>Xem Slideshow toàn màn hình</span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-xs font-medium">
                  ♫ Kèm nhạc nền
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Filter Tabs Bar */}
        <div
          ref={albumTopRef}
          className="sticky top-[64px] lg:top-[60px] xl:top-[64px] z-30 bg-white/95 backdrop-blur-md border-y border-rose-100 shadow-sm mb-8 md:mb-14"
        >
          <div className="container mx-auto px-4 md:px-6 flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Lọc album ảnh cưới"
              className="album-tabs-scroller flex-1 flex flex-nowrap items-center md:justify-center gap-1 sm:gap-2 overflow-x-auto py-3"
            >
              {tabItems.map((tab, idx) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleTabSelect(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`album-tab relative flex-none inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500 focus-visible:outline-offset-2 ${
                      isSelected
                        ? 'bg-rose-500 text-white shadow-sm'
                        : 'bg-rose-50 text-slate-600 hover:bg-rose-100 hover:text-rose-700'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full tabular-nums ${
                        isSelected
                          ? 'bg-white/25 text-white'
                          : 'bg-white text-rose-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Compact Slideshow trigger always reachable while scrolling */}
            <button
              type="button"
              onClick={openSlideshow}
              aria-label="Xem Slideshow toàn màn hình"
              title="Xem Slideshow toàn màn hình kèm nhạc nền"
              className="flex-none inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
              <span className="hidden sm:inline">Slideshow</span>
            </button>
          </div>
        </div>

        {/* Filtered Album Content */}
        <div
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="container mx-auto px-4 sm:px-6"
        >
          {visibleAlbums.map((album, albumIdx) => (
            <div
              key={album.id}
              id={album.id}
              className={albumIdx > 0 ? 'mt-14 md:mt-16' : ''}
            >
              <div className="text-center mb-6">
                <h3 className="font-vietnamese-script text-xl md:text-3xl text-slate-600">
                  {album.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {album.images.length} khoảnh khắc · Nhấn vào ảnh để xem phóng to & tải ảnh gốc
                </p>
              </div>
              <div className="columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 md:gap-6 space-y-3 sm:space-y-4 md:space-y-6">
                {album.images.map((image, index) => (
                  <button
                    key={`${album.id}-${image.id}`}
                    type="button"
                    onClick={() => openLightbox(album.id, index)}
                    className="block w-full text-left break-inside-avoid group relative overflow-hidden rounded-xl shadow-md cursor-pointer bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500 focus-visible:outline-offset-2"
                    aria-label={`Xem phóng to ${image.alt}`}
                  >
                    <img
                      src={image.thumbUrl}
                      alt={image.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-end justify-end p-3">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/50 backdrop-blur-sm text-white p-2 rounded-full">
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
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                          />
                        </svg>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {lightboxState && activeLightboxAlbum && (
        <Lightbox
          images={activeLightboxAlbum.images}
          currentIndex={lightboxState.index}
          onClose={closeLightbox}
          onNext={goToNext}
          onPrev={goToPrevious}
          onSelect={goToImage}
        />
      )}

      {slideshowStartIndex !== null && (
        <AlbumSlideshow
          slides={ALL_SLIDESHOW_SLIDES}
          initialIndex={slideshowStartIndex}
          onClose={closeSlideshow}
        />
      )}
    </>
  );
};

export default PhotoAlbum;
