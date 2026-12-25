import { useEffect, useState } from 'react';
import { Gift, RotateCcw, Sparkles } from 'lucide-react';
import type { GiftItem, Language, MemoryItem } from '../types';
import { getCopy } from '../lib/i18n';
import { magicAudio } from '../lib/audio';

interface GiftsSectionProps {
  lang: Language;
  gifts: GiftItem[];
  memories?: MemoryItem[];
}

function BloomingRoseArt() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="mx-auto my-2 h-20 w-20 drop-shadow-[0_0_16px_rgba(245,157,180,0.45)]"
      aria-hidden="true"
    >
      <circle cx="60" cy="56" r="42" fill="rgba(217,75,106,0.16)" />
      <path d="M60 96 C59 78 60 72 60 62" stroke="#1F5C43" strokeWidth="3.5" fill="none" />
      <path d="M60 80 C45 78 39 69 44 62 C52 62 58 70 60 80 Z" fill="#1F5C43" />
      <path d="M60 84 C74 80 80 71 75 65 C67 65 62 73 60 84 Z" fill="#2A7454" />
      <circle cx="60" cy="48" r="24" fill="#8C1D35" />
      <path d="M39 46 C42 26 78 26 81 46 C81 62 60 70 39 46 Z" fill="#B42846" />
      <path d="M46 46 C48 32 72 32 74 46 C74 56 60 62 46 46 Z" fill="#D94B6A" />
      <path d="M52 46 C54 37 66 37 68 46 C68 51 60 55 52 46 Z" fill="#F2B8C8" />
    </svg>
  );
}

export function GiftsSection({ lang, gifts, memories = [] }: GiftsSectionProps) {
  const copy = getCopy(lang);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [slideIdx, setSlideIdx] = useState(0);

  const imageMemories = memories.filter((m) => m.mediaType === 'image' && m.mediaUrl);

  useEffect(() => {
    if (imageMemories.length <= 1) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % imageMemories.length);
    }, 2800);
    return () => window.clearInterval(t);
  }, [imageMemories.length]);

  const toggleGift = (id: string) => {
    setOpened((prev) => {
      const willOpen = !prev[id];
      if (willOpen) {
        magicAudio.chimeBurst();
      }
      return { ...prev, [id]: willOpen };
    });
  };

  return (
    <section
      id="gifts-from-the-heart"
      className="relative border-t border-[#D9B668]/20 bg-[#0B090A] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.22em] text-[#D9B668] uppercase">
            Unwrap With Love
          </p>
          <h2 className="font-display mt-3 text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.08] text-[#F6F1E7]">
            {copy.giftsHeading}
          </h2>
          {lang === 'both' && (
            <p className="mt-1 font-display text-xl text-[#E6CB8E]/80">मनदेखि उपहारहरू</p>
          )}
          <p className="mt-4 text-base text-[#C9B38C]">
            {copy.giftsSubheading}
          </p>
        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map((gift, idx) => {
            const isOpen = !!opened[gift.id];
            const catLabel = copy.giftCategories[gift.category] || gift.category;
            const title = lang === 'ne' ? gift.titleNe : gift.titleEn;
            const message = lang === 'ne' ? gift.messageNe : gift.messageEn;

            return (
              <div
                key={gift.id}
                className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-[#D9B668]/25 bg-[#120A0D] p-7 transition-all duration-500 hover:border-[#D9B668]/55"
              >
                {/* Golden emergence glow when opened */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(240,208,128,0.28),transparent_68%)] transition-opacity duration-700 ${
                    isOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {!isOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleGift(gift.id)}
                    className="relative z-10 flex h-full w-full cursor-pointer flex-col items-center justify-center py-6 text-center focus-visible:outline-2 focus-visible:outline-[#D9B668]"
                  >
                    <div
                      className="gift-float relative flex h-24 w-28 items-center justify-center rounded-md shadow-2xl transition-transform duration-300 hover:scale-105"
                      style={{
                        backgroundColor: gift.accentColor || '#8C1D35',
                        animationDelay: `${idx * 0.35}s`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-gradient-to-b from-[#F6E3A6] via-[#D9B668] to-[#B68932]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-gradient-to-r from-[#B68932] via-[#F6E3A6] to-[#B68932]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -top-3 -inset-x-1.5 h-6 rounded-sm border-b border-[#0B090A]/25"
                        style={{ backgroundColor: gift.accentColor || '#8C1D35' }}
                      >
                        <span className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#F0D080]" />
                      </span>
                      <Gift
                        className="relative z-10 -mt-12 h-7 w-7 text-[#FCE6AA]"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-8 text-xs tracking-[0.14em] text-[#D9B668] uppercase">
                      {gift.themeName ? `${catLabel} · ${gift.themeName}` : catLabel}
                    </p>
                    <h3 className="font-display mt-2 text-2xl text-[#F6F1E7]">
                      {title}
                    </h3>
                    {lang === 'both' && (
                      <p className="mt-0.5 text-xs text-[#E6CB8E]/80">{gift.titleNe}</p>
                    )}
                    <span className="mt-5 inline-flex min-h-[40px] items-center rounded-full border border-[#D9B668]/45 px-5 py-1.5 text-xs tracking-[0.12em] text-[#F6E3A6] uppercase transition-colors hover:bg-[#D9B668]/15 whitespace-nowrap">
                      {copy.openGift}
                    </span>
                  </button>
                ) : (
                  <div className="relative z-10 flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#F0D080]">
                        <span className="inline-flex items-center gap-1.5 tracking-[0.14em] uppercase">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          {catLabel}
                        </span>
                        <span className="text-[#C9B38C]">{copy.giftOpened}</span>
                      </div>

                      <h3 className="font-display mt-3 text-2xl text-[#F6F1E7]">
                        {title}
                      </h3>

                      {/* Unique Reference Keepsake Reveal */}
                      {gift.category === 'rose' && <BloomingRoseArt />}

                      {gift.category === 'memory' && imageMemories.length > 0 && (
                        <div className="relative my-3 aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#D9B668]/30 bg-black">
                          <img
                            src={imageMemories[slideIdx % imageMemories.length].mediaUrl}
                            alt={imageMemories[slideIdx % imageMemories.length].titleEn}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-opacity duration-700"
                          />
                        </div>
                      )}

                      {gift.category === 'letter' && (
                        <div className="my-3 rounded-lg bg-[#F6F1E7] p-4 text-sm leading-relaxed text-[#2B1914]">
                          {message}
                        </div>
                      )}

                      {gift.category !== 'letter' && (
                        <p className="mt-3 text-sm leading-relaxed text-[#EDE4D3]">
                          {message}
                        </p>
                      )}

                      {lang === 'both' && (
                        <p className="mt-2 border-t border-[#D9B668]/15 pt-2 text-xs leading-relaxed text-[#C9B38C]">
                          {gift.messageNe}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleGift(gift.id)}
                      className="mt-5 inline-flex min-h-[40px] self-start cursor-pointer items-center gap-2 text-xs tracking-[0.14em] text-[#D9B668] uppercase transition-colors hover:text-[#F6E3A6] whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.replayGift}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
