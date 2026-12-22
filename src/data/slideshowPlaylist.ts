export interface SlideshowTrack {
  id: string;
  title: string;
  artist: string;
  /** Verified embeddable YouTube video ID */
  youtubeId?: string;
  /** Optional local MP3 path under public/audio/, e.g. '/audio/beautiful-in-white.mp3' */
  audioUrl?: string;
}

/**
 * Playlist nhạc nền phát khi xem Slideshow toàn màn hình trên trang Album.
 * Tất cả youtubeId bên dưới đã được kiểm tra hỗ trợ nhúng trực tiếp (không bị lỗi Error 150).
 * Bạn cũng có thể thay bằng file MP3 nội bộ qua trường `audioUrl`.
 */
export const slideshowPlaylist: SlideshowTrack[] = [
  {
    id: 'beautiful-in-white-acoustic',
    title: 'Beautiful In White (Acoustic)',
    artist: 'Westlife / Shane Filan · Cover',
    youtubeId: 'XAJLrZu-TWM',
  },
  {
    id: 'em-dong-y',
    title: 'Em Đồng Ý (I Do)',
    artist: 'Đức Phúc ft. 911',
    youtubeId: 'IOe0tNoUGv8',
  },
  {
    id: 'perfect-violin-piano',
    title: 'Perfect (Piano & Violin)',
    artist: 'Ed Sheeran · Wedding Instrumental',
    youtubeId: 'l6v9CjZhlhI',
  },
  {
    id: 'ngay-dau-tien',
    title: 'Ngày Đầu Tiên',
    artist: 'Đức Phúc',
    youtubeId: 'rIXhXaQ8tiM',
  },
  {
    id: 'canon-in-d',
    title: 'Canon in D (Cello & Piano)',
    artist: 'Brooklyn Duo · Wedding Version',
    youtubeId: 'Ptk_1Dc2iPY',
  },
  {
    id: 'cuoi-nhau-di',
    title: 'Cưới Nhau Đi (Yes I Do)',
    artist: 'Hiền Hồ x Bùi Anh Tuấn',
    youtubeId: 'PXmU3HdGS_M',
  },
  {
    id: 'beautiful-in-white-piano',
    title: 'Beautiful In White (Piano)',
    artist: 'Shane Filan · Piano Version',
    youtubeId: '_XT6zPaekDw',
  },
];
