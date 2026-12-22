import { DocumentData, QueryDocumentSnapshot, Timestamp } from 'firebase/firestore';

export interface GuestbookReply {
  id: string;
  name: string;
  message: string;
  isCouple?: boolean;
  timestamp: Date;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  phone?: string;
  message: string;
  timestamp: Date;
  likes: number;
  replies: GuestbookReply[];
}

export const emojiCategories = [
  { name: 'Hearts', emojis: ['💕', '❤️', '💖', '💗', '💓', '💝', '💘', '💞', '💟'] },
  { name: 'Smileys', emojis: ['😊', '😍', '🥰', '😘', '🤗', '😄', '😁', '🎉', '🎊'] },
  { name: 'Flowers', emojis: ['🌸', '🌺', '🌹', '🌷', '🌻', '💐', '🌼', '🏵️', '💮'] },
  { name: 'Celebration', emojis: ['🎂', '🍰', '🥂', '🍾', '🎁', '🎈', '🎀', '✨', '⭐'] },
  { name: 'Wedding', emojis: ['👰', '🤵', '💑', '👫', '💏', '💍', '💒', '🕊️', '🦢'] },
  { name: 'Others', emojis: ['🎶', '🎵', '🔔', '🌟', '💫', '🌈', '☀️', '🌙', '⛪'] },
];

export const suggestedWishes = [
  'Chúc mừng! Chúc hai bạn trăm năm hạnh phúc!',
  'Chúc mừng ngày trọng đại của hai bạn. Hạnh phúc bền lâu và trọn vẹn nhé!',
  'Chúc mừng hạnh phúc hai bạn. Chúc sớm có thiên thần nhỏ nhé!',
  'Gửi ngàn lời chúc hạnh phúc đến bạn tôi! Mãi hạnh phúc nhé!',
  'Chúc chị Vân Anh - anh Quốc Tuấn thiệt là hạnh phúc nhaaaaaaa Yêu thương nà <3❤️',
  'Chúc mừng hạnh phúc hai em',
  'Chúc hai bạn trăm năm hạnh phúc',
  'Chúc mừng hạnh phúc! Mãi bên nhau và yêu thương nhé! 💕',
  'Chúc hai bạn luôn hạnh phúc, yêu thương và thấu hiểu lẫn nhau. Trăm năm hạnh phúc! 🌸',
  'Chúc cô dâu chú rể trăm năm hạnh phúc, sớm có tin vui! 🎉',
  'Chúc mừng ngày vui của hai bạn! Hãy luôn giữ gìn hạnh phúc này nhé! 💑',
];

const AVATAR_PALETTES = [
  { bg: 'bg-rose-100', text: 'text-rose-700', ring: 'ring-rose-200' },
  { bg: 'bg-pink-100', text: 'text-pink-700', ring: 'ring-pink-200' },
  { bg: 'bg-amber-100', text: 'text-amber-700', ring: 'ring-amber-200' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  { bg: 'bg-sky-100', text: 'text-sky-700', ring: 'ring-sky-200' },
  { bg: 'bg-indigo-100', text: 'text-indigo-700', ring: 'ring-indigo-200' },
  { bg: 'bg-violet-100', text: 'text-violet-700', ring: 'ring-violet-200' },
  { bg: 'bg-teal-100', text: 'text-teal-700', ring: 'ring-teal-200' },
  { bg: 'bg-orange-100', text: 'text-orange-700', ring: 'ring-orange-200' },
  { bg: 'bg-fuchsia-100', text: 'text-fuchsia-700', ring: 'ring-fuchsia-200' },
];

export const getAvatarPalette = (name: string) => {
  let hash = 0;
  const normalized = (name || '?').trim().toLowerCase();
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
};

export const getAvatarInitial = (name: string) => {
  const trimmed = (name || '?').trim();
  return trimmed.charAt(0).toUpperCase() || '?';
};

export const normalizeVietnamese = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export const formatFullDateTime = (date: Date) =>
  `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()} lúc ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

export const formatFacebookTime = (date: Date) => {
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return formatFullDateTime(date);

  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} ngày trước`;

  return formatFullDateTime(date);
};

const toDateSafe = (value: unknown): Date => {
  if (value instanceof Timestamp) return value.toDate();
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
};

export const mapGuestbookDoc = (docSnap: QueryDocumentSnapshot<DocumentData>): GuestbookEntry => {
  const data = docSnap.data();
  const rawReplies = Array.isArray(data.replies) ? data.replies : [];

  const replies: GuestbookReply[] = rawReplies.map((r: Record<string, unknown>, idx: number) => ({
    id: typeof r.id === 'string' ? r.id : `${docSnap.id}-reply-${idx}`,
    name: typeof r.name === 'string' ? r.name : 'Khách mời',
    message: typeof r.message === 'string' ? r.message : '',
    isCouple: Boolean(r.isCouple),
    timestamp: toDateSafe(r.timestamp),
  }));

  return {
    id: docSnap.id,
    name: typeof data.name === 'string' ? data.name : 'Ẩn danh',
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    message: typeof data.message === 'string' ? data.message : '',
    timestamp: toDateSafe(data.timestamp),
    likes: typeof data.likes === 'number' && data.likes > 0 ? data.likes : 0,
    replies,
  };
};

const LIKED_STORAGE_KEY = 'weddingLikedWishIds';

export const loadLikedWishIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(LIKED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
};

export const saveLikedWishIds = (ids: Set<string>) => {
  try {
    localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota errors
  }
};
