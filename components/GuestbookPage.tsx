import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  doc,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from '../src/firebase';
import SakuraFalling from './SakuraFalling';
import GuestbookCommentItem from './GuestbookCommentItem';
import {
  GuestbookEntry,
  emojiCategories,
  suggestedWishes,
  mapGuestbookDoc,
  normalizeVietnamese,
  loadLikedWishIds,
  saveLikedWishIds,
} from '../src/data/guestbook';

type SortOption = 'newest' | 'oldest' | 'most_liked';

const GuestbookPage: React.FC = () => {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [likedIds, setLikedIds] = useState<Set<string>>(() => loadLikedWishIds());

  // Composer state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showWishSuggestions, setShowWishSuggestions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiPage, setEmojiPage] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Close popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showEmojiPicker && !target.closest('.emoji-picker-container')) {
        setShowEmojiPicker(false);
        setEmojiPage(0);
      }
      if (showWishSuggestions && !target.closest('.wish-suggestions-container')) {
        setShowWishSuggestions(false);
      }
    };

    if (showEmojiPicker || showWishSuggestions) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmojiPicker, showWishSuggestions]);

  // Real-time Firestore listener
  useEffect(() => {
    const q = query(collection(db, 'guestbook'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const list: GuestbookEntry[] = [];
        querySnapshot.forEach((docSnap) => {
          list.push(mapGuestbookDoc(docSnap));
        });
        setEntries(list);
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'guestbook'), {
        name: name.trim(),
        phone: phone.trim() || null,
        message: message.trim(),
        timestamp: Timestamp.now(),
        likes: 0,
        replies: [],
      });

      setName('');
      setPhone('');
      setMessage('');
      setSubmitSuccess(true);
      window.setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (error) {
      console.error('Error adding message:', error);
      alert('Có lỗi xảy ra khi gửi lời chúc. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleLike = async (entry: GuestbookEntry) => {
    const alreadyLiked = likedIds.has(entry.id);
    const delta = alreadyLiked ? -1 : 1;

    // Optimistic update
    const nextLiked = new Set(likedIds);
    if (alreadyLiked) nextLiked.delete(entry.id);
    else nextLiked.add(entry.id);
    setLikedIds(nextLiked);
    saveLikedWishIds(nextLiked);

    setEntries((prev) =>
      prev.map((item) =>
        item.id === entry.id
          ? { ...item, likes: Math.max(0, item.likes + delta) }
          : item
      )
    );

    try {
      await updateDoc(doc(db, 'guestbook', entry.id), {
        likes: increment(delta),
      });
    } catch (error) {
      console.error('Error updating like:', error);
      // Roll back on Firestore permission/network failure
      setLikedIds(likedIds);
      saveLikedWishIds(likedIds);
      setEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id ? { ...item, likes: entry.likes } : item
        )
      );
    }
  };

  const totalLikes = useMemo(
    () => entries.reduce((sum, e) => sum + e.likes, 0),
    [entries]
  );

  const filteredAndSortedEntries = useMemo(() => {
    const q = normalizeVietnamese(searchQuery.trim());
    const filtered = q
      ? entries.filter((entry) => {
          const inName = normalizeVietnamese(entry.name).includes(q);
          const inMsg = normalizeVietnamese(entry.message).includes(q);
          return inName || inMsg;
        })
      : entries;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return a.timestamp.getTime() - b.timestamp.getTime();
      }
      if (sortBy === 'most_liked') {
        if (b.likes !== a.likes) return b.likes - a.likes;
        return b.timestamp.getTime() - a.timestamp.getTime();
      }
      return b.timestamp.getTime() - a.timestamp.getTime();
    });
  }, [entries, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-rose-50/70">
      <SakuraFalling count={8} speed="slow" />

      {/* Back Bar */}
      <div className="bg-white/90 border-b border-rose-100 py-4">
        <div className="container mx-auto px-6">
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
        </div>
      </div>

      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          {/* Header & Stats */}
          <div className="text-center mb-8 md:mb-10">
            <h1 className="font-vietnamese-script text-3xl md:text-5xl text-slate-700 mb-3">
              Sổ Lưu Bút
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Vân Anh &amp; Quốc Tuấn xin gửi lời cảm ơn chân thành nhất đến gia đình, người thân và bạn bè đã đến chung vui và trao gửi những lời chúc phúc tốt đẹp trong ngày trọng đại của chúng mình. Mỗi dòng lời chúc nơi đây sẽ luôn là kỷ niệm quý giá mà tụi mình trân trọng và giữ mãi trong tim. 💕
            </p>

            {/* Quick Stats Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-rose-200 shadow-sm text-xs sm:text-sm font-semibold text-rose-600 tabular-nums">
                <span>💌</span>
                <span>{entries.length} lời chúc</span>
              </span>
              {totalLikes > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-rose-200 shadow-sm text-xs sm:text-sm font-semibold text-slate-700 tabular-nums">
                  <span>❤️</span>
                  <span>{totalLikes} lượt thả tim</span>
                </span>
              )}
              <a
                href="#write-wish"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 shadow-sm text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <span>✍️</span>
                <span>Viết lời chúc</span>
              </a>
            </div>
          </div>

          {/* Search & Sort Controls + Facebook Comments Feed Card */}
          <div className="bg-white rounded-2xl shadow-md border border-rose-100 overflow-hidden">
            {/* Filter Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-white space-y-3">
              {/* Search Box */}
              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên người chúc hoặc nội dung..."
                  aria-label="Tìm kiếm lời chúc"
                  className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-100/80 border border-transparent rounded-full focus:outline-none focus:bg-white focus:border-rose-300 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Sort Pills + Count */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Sắp xếp lời chúc">
                  {(
                    [
                      { id: 'newest', label: 'Mới nhất' },
                      { id: 'oldest', label: 'Cũ nhất' },
                      { id: 'most_liked', label: 'Nhiều tim nhất ❤️' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      aria-pressed={sortBy === opt.id}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        sortBy === opt.id
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs text-slate-400 tabular-nums">
                  {searchQuery.trim()
                    ? `Tìm thấy ${filteredAndSortedEntries.length} / ${entries.length} lời chúc`
                    : `${entries.length} bình luận`}
                </span>
              </div>
            </div>

            {/* Comments Thread List */}
            <div className="p-4 sm:p-6">
              {isLoading ? (
                <div className="space-y-5 py-4" aria-busy="true">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-3 animate-pulse">
                      <div className="w-10 h-10 rounded-full bg-rose-100 flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-16 bg-slate-100 rounded-2xl w-4/5" />
                        <div className="h-3 bg-slate-100 rounded w-36 ml-3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredAndSortedEntries.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  {searchQuery.trim() ? (
                    <>
                      <p className="text-sm mb-2">
                        Không tìm thấy lời chúc nào khớp với “{searchQuery}”.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-sm text-rose-600 hover:underline font-medium"
                      >
                        Hiển thị tất cả lời chúc
                      </button>
                    </>
                  ) : (
                    <p className="text-sm">
                      Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc nhé! 💕
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredAndSortedEntries.map((entry) => (
                    <GuestbookCommentItem
                      key={entry.id}
                      entry={entry}
                      isLiked={likedIds.has(entry.id)}
                      onToggleLike={handleToggleLike}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Facebook-style Composer Card (at bottom) */}
          <div
            id="write-wish"
            className="bg-white rounded-2xl shadow-md border border-rose-100 p-4 sm:p-6 mt-6 scroll-mt-24"
          >
            <h2 className="font-semibold text-slate-800 text-base mb-4 flex items-center gap-2">
              <span className="text-rose-500">✍️</span>
              <span>Viết lời chúc của bạn</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Họ tên của bạn*"
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-rose-400 transition-colors disabled:opacity-50"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Số điện thoại (không bắt buộc)"
                  disabled={isSubmitting}
                  pattern="[0-9]*"
                  inputMode="numeric"
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-rose-400 transition-colors disabled:opacity-50"
                />
              </div>

              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Viết lời chúc gửi đến Vân Anh & Quốc Tuấn...*"
                  required
                  rows={3}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 pb-12 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:bg-white focus:border-rose-400 transition-colors resize-none disabled:opacity-50"
                />

                {/* Bottom toolbar inside textarea */}
                <div className="absolute left-3 right-3 bottom-2.5 flex justify-between items-center">
                  {/* Wish Suggestions */}
                  <div className="relative wish-suggestions-container">
                    <button
                      type="button"
                      onClick={() => setShowWishSuggestions((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-rose-200 text-rose-600 rounded-full hover:bg-rose-50 transition-colors text-xs font-medium"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <span>Gợi ý lời chúc</span>
                    </button>

                    {showWishSuggestions && (
                      <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-2xl border border-rose-200 w-72 sm:w-80 max-w-[calc(100vw-3rem)] max-h-80 overflow-hidden z-50">
                        <div className="bg-rose-500 text-white px-3.5 py-2 text-xs font-semibold">
                          Gợi ý lời chúc
                        </div>
                        <div className="p-2.5 overflow-y-auto max-h-64 space-y-1.5">
                          {suggestedWishes.map((wish, index) => (
                            <button
                              key={index}
                              type="button"
                              onClick={() => {
                                setMessage(wish);
                                setShowWishSuggestions(false);
                              }}
                              className="w-full text-left px-3 py-2 bg-rose-50/70 hover:bg-rose-100 rounded-lg text-xs text-slate-700 hover:text-rose-700 transition-colors"
                            >
                              {wish}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick Emojis + Picker */}
                  <div className="flex items-center gap-1.5">
                    {['💕', '😊', '🎉', '🌸'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setMessage((prev) => prev + em)}
                        className="text-lg hover:scale-125 transition-transform"
                        aria-label={`Thêm emoji ${em}`}
                      >
                        {em}
                      </button>
                    ))}
                    <div className="relative emoji-picker-container">
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        className="text-xs font-bold px-2 py-0.5 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-full transition-colors"
                        aria-label="Thêm emoji khác"
                      >
                        +
                      </button>
                      {showEmojiPicker && (
                        <div className="absolute bottom-full right-0 mb-2 bg-white rounded-xl shadow-2xl border border-rose-200 w-64 overflow-hidden z-50">
                          <div className="bg-rose-500 text-white px-3 py-1.5 flex items-center justify-between text-xs font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                setEmojiPage((prev) =>
                                  prev > 0 ? prev - 1 : emojiCategories.length - 1
                                )
                              }
                              className="px-1.5 py-0.5 hover:bg-rose-600 rounded"
                            >
                              ‹
                            </button>
                            <span>{emojiCategories[emojiPage].name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setEmojiPage((prev) =>
                                  prev < emojiCategories.length - 1 ? prev + 1 : 0
                                )
                              }
                              className="px-1.5 py-0.5 hover:bg-rose-600 rounded"
                            >
                              ›
                            </button>
                          </div>
                          <div className="p-2.5 grid grid-cols-6 gap-1">
                            {emojiCategories[emojiPage].emojis.map((emoji, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setMessage((prev) => prev + emoji);
                                  setShowEmojiPicker(false);
                                }}
                                className="text-lg p-1 hover:bg-rose-100 rounded transition-transform hover:scale-110"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                {submitSuccess ? (
                  <p className="text-xs sm:text-sm text-emerald-600 font-medium">
                    ✓ Đã gửi lời chúc thành công! Cảm ơn bạn rất nhiều 💕
                  </p>
                ) : (
                  <span className="text-xs text-slate-400">
                    Lời chúc sẽ hiển thị ngay lập tức
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang gửi...' : 'Gửi lời chúc'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default GuestbookPage;
