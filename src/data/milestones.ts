import { toThumbUrl } from '../utils/imagePaths';

export interface LifeMilestone {
  id: string;
  /** Display date, e.g. '24/08/2026' */
  dateLabel: string;
  /** Optional ISO date (YYYY-MM-DD) for automatic upcoming/past status calculation */
  dateISO?: string;
  title: string;
  description: string;
  icon: string;
  /** Optional photo URL (e.g. '/images/milestones/tuan-minh.jpg' or toThumbUrl(...)) */
  image?: string;
  /** Soft accent theme when a milestone is extra special or has no photo yet */
  accent?: 'rose' | 'baby' | 'gold' | 'soft';
}

/**
 * Danh sách các mốc thời gian đáng nhớ của gia đình Vân Anh & Quốc Tuấn.
 * Để thêm ảnh cho bé Tuấn Minh (hoặc thêm mốc mới trong tương lai):
 * - Chép ảnh vào `public/images/milestones/tuan-minh.jpg`
 * - Điền `image: '/images/milestones/tuan-minh.jpg'` vào mục tương ứng bên dưới.
 */
export const lifeMilestones: LifeMilestone[] = [
  {
    id: 'milestone-an-hoi',
    dateLabel: '21/12/2025',
    dateISO: '2025-12-21',
    title: 'Lễ Ăn Hỏi & Vu Quy',
    description: 'Ngày hai bên gia đình sum vầy ấm cúng tại Yên Bái, chính thức se duyên đôi lứa.',
    icon: '💍',
    image: toThumbUrl('album_4/DAL00003.jpg'),
    accent: 'rose',
  },
  {
    id: 'milestone-thanh-hon',
    dateLabel: '31/12/2025',
    dateISO: '2025-12-31',
    title: 'Lễ Thành Hôn – Về chung một nhà',
    description: 'Ngày trọng đại tại Hà Nội — khởi đầu hành trình hạnh phúc mang tên gia đình.',
    icon: '💒',
    image: toThumbUrl('album_5/MRI06052.jpg'),
    accent: 'rose',
  },
  {
    id: 'milestone-tuan-minh',
    dateLabel: '24/08/2026',
    dateISO: '2026-08-24',
    title: 'Chào đón bé Tuấn Minh ra đời',
    description: 'Thiên thần nhỏ Tuấn Minh cất tiếng khóc chào đời — món quà ngọt ngào nhất của bố mẹ.',
    icon: '👶',
    // image: '/images/milestones/tuan-minh.jpg',
    accent: 'baby',
  },
  {
    id: 'milestone-1st-anniversary',
    dateLabel: '31/12/2026',
    dateISO: '2026-12-31',
    title: 'Kỷ niệm 1 năm ngày cưới',
    description: 'Tròn 1 năm về chung một nhà với thật nhiều tiếng cười, yêu thương và hạnh phúc đong đầy.',
    icon: '🥂',
    image: toThumbUrl('album_1/HAN02210.jpg'),
    accent: 'gold',
  },
  {
    id: 'milestone-future',
    dateLabel: 'Tương lai...',
    title: 'Những chặng đường tiếp theo',
    description: 'Còn thật nhiều chuyến đi, cột mốc và kỷ niệm đẹp đang chờ gia đình nhỏ ở phía trước.',
    icon: '✨',
    accent: 'soft',
  },
];
