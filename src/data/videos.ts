import { toWebpUrl } from '../utils/imagePaths';

export interface WeddingVideoItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  duration?: string;
  poster: string;
  /** Local MP4 path under public/, e.g. '/videos/highlight-hanoi.mp4' */
  src?: string;
  /** Or YouTube video ID, e.g. 'dQw4w9WgXcQ' (click-to-load embed) */
  youtubeId?: string;
  /** Or Google Drive file ID from https://drive.google.com/file/d/<ID>/view */
  googleDriveId?: string;
  /** Album link shown below video */
  albumHref?: string;
  albumLinkLabel?: string;
}

/**
 * Danh sách video phóng sự cưới.
 * Hỗ trợ Google Drive (`googleDriveId`), YouTube (`youtubeId`), hoặc file MP4 nội bộ (`src`).
 */
export const weddingVideos: WeddingVideoItem[] = [
  {
    id: 'video-yen-bai',
    title: 'Phóng sự cưới – Nhà Gái Yên Bái',
    subtitle: 'Trọn vẹn cảm xúc Lễ Ăn Hỏi, Lễ Vu Quy và Tiệc Cưới ấm cúng cùng gia đình, bạn bè tại Lào Cai.',
    date: '21/12/2025 · Yên Bái / Lào Cai',
    poster: toWebpUrl('album_4/DAL00003.jpg'),
    googleDriveId: '1nDr5OCNRXi1Q2otJvnprtzHvcZQCHrXb',
    albumHref: '/album#album-4',
    albumLinkLabel: 'Xem bộ ảnh Yên Bái',
  },
  {
    id: 'video-ha-noi',
    title: 'Phóng sự cưới – Nhà Trai Hà Nội',
    subtitle: 'Những thước phim đáng nhớ trong Lễ Đón Dâu, Lễ Thành Hôn và Tiệc Cưới tại Mipec Palace Hà Nội.',
    date: '31/12/2025 · Hà Nội',
    poster: toWebpUrl('album_5/MRI06052.jpg'),
    googleDriveId: '1FBai1flQzC2bl6xPTLOw5tS-6dWiAOWX',
    albumHref: '/album#album-5',
    albumLinkLabel: 'Xem bộ ảnh Hà Nội',
  },
];
