import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Play, X } from 'lucide-react';
import type { ChapterItem, Language, MemoryItem } from '../types';
import { getCopy } from '../lib/i18n';

interface GallerySectionProps {
  lang: Language;
  chapters: ChapterItem[];
  memories: MemoryItem[];
}

export function GallerySection({ lang, chapters, memories }: GallerySectionProps) {
  const copy = getCopy(lang);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const photoCount = memories.filter((m) => m.mediaType === 'image').length;
  const videoCount = memories.filter((m) => m.mediaType === 'video').length;

  const visibleMemories = memories.filter((m) => {
    const matchesChapter = chapterFilter === 'all' || m.chapterSlug === chapterFilter;
    const matchesMedia =
      mediaFilter === 'all' ||
      (mediaFilter === 'photo' && m.mediaType === 'image') ||
      (mediaFilter === 'video' && m.mediaType === 'video');
    return matchesChapter && matchesMedia;
  });

  const activeMemory = activeIndex !== null ? visibleMemories[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % Math.max(1, visibleMemories.length),
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleMemories.length) % Math.max(1, visibleMemories.length),
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, visibleMemories.length]);

  const handleJump = (slug: string) => {
    setChapterFilter(slug);
    if (slug !== 'all') {
      document.getElementById('chapter-linked-media')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="our-story-section"
      className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32"
    >
      {/* Editorial Chapter Timeline + Jump Selector */}
      <div className="mb-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] text-[#D9B668] uppercase">
              Sanju &amp; Aleesha · 2026 — 2027
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.08] text-[#F6F1E7]">
              {copy.journeyHeading}
            </h2>
            {lang === 'both' && (
              <p className="mt-1 font-display text-xl text-[#E6CB8E]/85">
                हाम्रो मित्रताको कथा
              </p>
            )}
            <p className="mt-4 text-base leading-relaxed text-[#C9B38C]">
              {copy.journeySubheading}
            </p>
          </div>

          {/* Reference Chapter Jump Dropdown */}
          <div className="shrink-0">
            <label htmlFor="chapter-jump-select" className="mb-1.5 block text-xs tracking-[0.14em] text-[#C9B38C] uppercase">
              {copy.chapterJumpLabel}
            </label>
            <select
              id="chapter-jump-select"
              value={chapterFilter}
              onChange={(e) => handleJump(e.target.value)}
              className="min-h-[42px] w-full min-w-[220px] cursor-pointer rounded-full border border-[#D9B668]/40 bg-[#120A0D] px-4 py-2 text-sm text-[#F6E3A6] focus:border-[#D9B668] focus:outline-none"
            >
              <option value="all">All Chapters ({chapters.length})</option>
              {chapters.map((ch, idx) => (
                <option key={ch.slug} value={ch.slug}>
                  {String(idx + 1).padStart(2, '0')}. {lang === 'ne' ? ch.titleNe : ch.titleEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chronological Chapter Cards */}
        <div className="mt-12 grid gap-5 border-t border-[#D9B668]/20 pt-10 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((ch, idx) => (
            <article
              key={ch.id}
              className="flex flex-col justify-between rounded-xl border border-[#D9B668]/15 bg-gradient-to-b from-[#160B0F]/80 to-[#0E090B]/90 p-6 transition-colors duration-200 hover:border-[#D9B668]/50"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#C9B38C]">
                  <span className="text-[#D9B668] tabular-nums">
                    Chapter {String(idx + 1).padStart(2, '0')}
                  </span>
                  {ch.era && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{ch.era}</span>
                    </>
                  )}
                </div>

                <h3 className="font-display mt-3 text-2xl text-[#F6F1E7]">
                  {lang === 'ne' ? ch.titleNe : ch.titleEn}
                </h3>
                {lang === 'both' && (
                  <p className="mt-0.5 text-sm text-[#E6CB8E]/80">{ch.titleNe}</p>
                )}

                <p className="mt-2 text-sm text-[#E6CB8E]/90">
                  {lang === 'ne' ? ch.subtitleNe : ch.subtitleEn}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#A8998C]">
                  {lang === 'ne' ? ch.bodyNe : ch.bodyEn}
                </p>
                {lang === 'both' && (
                  <p className="mt-2 border-t border-[#D9B668]/10 pt-2 text-xs leading-relaxed text-[#A8998C]/90">
                    {ch.bodyNe}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleJump(ch.slug)}
                className="mt-5 self-start cursor-pointer text-xs tracking-[0.14em] text-[#D9B668] uppercase underline-offset-4 transition-colors hover:text-[#F6E3A6] hover:underline whitespace-nowrap shrink-0"
              >
                {copy.openLightbox}
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Reference Media Gallery with All (N) / Videos (N) / Photos (N) */}
      <div id="chapter-linked-media" className="scroll-mt-24 border-t border-[#D9B668]/20 pt-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#F6F1E7]">
              {copy.galleryHeading}
            </h2>
            {lang === 'both' && (
              <p className="mt-1 font-display text-lg text-[#E6CB8E]/80">सम्झना ग्यालरी</p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-[#C9B38C]">
              {copy.gallerySubheading}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#D9B668]/25 bg-[#120A0D] p-1"
            role="tablist"
            aria-label="Filter gallery media type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mediaFilter === 'all'}
              onClick={() => {
                setMediaFilter('all');
                setActiveIndex(null);
              }}
              className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                mediaFilter === 'all'
                  ? 'bg-[#D9B668] text-[#0B090A]'
                  : 'text-[#C9B38C] hover:text-[#F6F1E7]'
              }`}
            >
              {copy.filterAll} ({memories.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mediaFilter === 'video'}
              onClick={() => {
                setMediaFilter('video');
                setActiveIndex(null);
              }}
              className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                mediaFilter === 'video'
                  ? 'bg-[#D9B668] text-[#0B090A]'
                  : 'text-[#C9B38C] hover:text-[#F6F1E7]'
              }`}
            >
              {copy.filterVideos} ({videoCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mediaFilter === 'photo'}
              onClick={() => {
                setMediaFilter('photo');
                setActiveIndex(null);
              }}
              className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                mediaFilter === 'photo'
                  ? 'bg-[#D9B668] text-[#0B090A]'
                  : 'text-[#C9B38C] hover:text-[#F6F1E7]'
              }`}
            >
              {copy.filterPhotos} ({photoCount})
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMemories.map((mem, idx) => {
            const title = lang === 'ne' ? mem.titleNe : mem.titleEn;
            const caption = lang === 'ne' ? mem.captionNe : mem.captionEn;
            const isBroken = brokenIds[mem.id] || !mem.mediaUrl;
            return (
              <button
                key={mem.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#D9B668]/15 bg-[#120A0D]/80 text-left transition-all duration-300 hover:border-[#D9B668]/50 focus-visible:outline-2 focus-visible:outline-[#D9B668]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1B090E]">
                  {isBroken ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2B0A14] to-[#0B090A] p-6 text-center text-[#C9B38C]">
                      <ImageIcon className="h-7 w-7 text-[#D9B668]/70" aria-hidden="true" />
                      <span className="text-xs">{title}</span>
                    </div>
                  ) : mem.mediaType === 'video' ? (
                    <>
                      <video
                        src={mem.mediaUrl}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B668] bg-[#0B090A]/80 text-[#F6E3A6]">
                          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                        </span>
                      </div>
                    </>
                  ) : (
                    <img
                      src={mem.mediaUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenIds((prev) => ({ ...prev, [mem.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B090A]/85 via-transparent to-transparent"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9B38C]">
                    <span>{mem.dateLabel}</span>
                    {mem.mood && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{mem.mood}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{mem.mediaType}</span>
                  </div>
                  <h3 className="font-display mt-2 text-xl text-[#F6F1E7]">
                    {title}
                  </h3>
                  {lang === 'both' && (
                    <p className="text-xs text-[#E6CB8E]/80">{mem.titleNe}</p>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#A8998C]">
                    {caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {visibleMemories.length === 0 && (
          <p className="mt-10 text-center text-sm text-[#A8998C]">
            {lang === 'ne'
              ? 'यो छनोटमा अहिलेसम्म कुनै सम्झना छैन।'
              : 'No memories match this filter yet. Upload photos or videos in the Owner Studio.'}
          </p>
        )}
      </div>

      {/* Full-Screen Cinematic Lightbox with Prev / Next */}
      {activeMemory && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050406]/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ne' ? activeMemory.titleNe : activeMemory.titleEn}
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label={copy.close}
            className="absolute top-5 right-5 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/40 bg-[#0B090A] text-[#F6F1E7] transition-colors hover:border-[#D9B668]"
          >
            <X className="h-5 w-5" />
          </button>

          {visibleMemories.length > 1 && (
            <>
              <button
                type="button"
                aria-label={copy.prev}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + visibleMemories.length) % visibleMemories.length);
                }}
                className="absolute top-1/2 left-4 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/40 bg-[#0B090A]/85 text-[#F6E3A6] hover:border-[#D9B668]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={copy.next}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % visibleMemories.length);
                }}
                className="absolute top-1/2 right-4 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/40 bg-[#0B090A]/85 text-[#F6E3A6] hover:border-[#D9B668]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#D9B668]/30 bg-[#120A0D]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative max-h-[68vh] w-full bg-black">
              {activeMemory.mediaType === 'video' ? (
                <video
                  src={activeMemory.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[68vh] w-full object-contain"
                />
              ) : (
                <img
                  src={activeMemory.mediaUrl}
                  alt={lang === 'ne' ? activeMemory.titleNe : activeMemory.titleEn}
                  referrerPolicy="no-referrer"
                  className="max-h-[68vh] w-full object-contain"
                />
              )}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 p-6 sm:p-7">
              <div>
                <p className="text-xs text-[#D9B668]">
                  {activeMemory.dateLabel}
                  {activeMemory.mood ? ` · ${activeMemory.mood}` : ''}
                </p>
                <h3 className="font-display mt-1 text-2xl text-[#F6F1E7]">
                  {lang === 'ne' ? activeMemory.titleNe : activeMemory.titleEn}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C9B38C]">
                  {lang === 'ne' ? activeMemory.captionNe : activeMemory.captionEn}
                </p>
                {lang === 'both' && (
                  <p className="mt-1 text-xs leading-relaxed text-[#A8998C]">
                    {activeMemory.captionNe}
                  </p>
                )}
              </div>
              <span className="text-xs text-[#C9B38C] tabular-nums">
                {activeIndex + 1} / {visibleMemories.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
