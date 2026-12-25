import { useState } from 'react';
import { Mail, MailOpen } from 'lucide-react';
import type { Language, LetterItem } from '../types';
import { getCopy } from '../lib/i18n';
import { magicAudio } from '../lib/audio';

interface LettersSectionProps {
  lang: Language;
  letters: LetterItem[];
}

export function LettersSection({ lang, letters }: LettersSectionProps) {
  const copy = getCopy(lang);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleLetter = (id: string) => {
    setOpenIds((prev) => {
      const next = !prev[id];
      if (next) magicAudio.chimeBurst();
      return { ...prev, [id]: next };
    });
  };

  return (
    <section
      id="letters"
      className="relative border-t border-[#D9B668]/20 bg-[#0E090B] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.22em] text-[#D9B668] uppercase">
            Sanju → Puntu Sis
          </p>
          <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.4rem)] leading-[1.1] text-[#F6F1E7]">
            {copy.lettersHeading}
          </h2>
          {lang === 'both' && (
            <p className="mt-1 font-display text-xl text-[#E6CB8E]/80">सन्जुका चिठीहरू</p>
          )}
          <p className="mt-4 text-base text-[#C9B38C]">
            {copy.lettersSubheading}
          </p>
        </div>

        <div className="mt-14 space-y-8">
          {letters.map((letter) => {
            const isOpen = !!openIds[letter.id];
            const title = lang === 'ne' ? letter.titleNe : letter.titleEn;

            return (
              <div
                key={letter.id}
                className="overflow-hidden rounded-2xl border border-[#D9B668]/25 bg-gradient-to-b from-[#1B0C11] to-[#120A0D] transition-all duration-500"
              >
                <button
                  type="button"
                  onClick={() => toggleLetter(letter.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 px-7 py-6 text-left transition-colors hover:bg-[#2B0A14]/40 sm:px-9"
                >
                  <div>
                    <p className="text-xs text-[#C9B38C]">{letter.dateLabel}</p>
                    <h3 className="font-display mt-1.5 text-2xl text-[#F6F1E7] sm:text-3xl">
                      {title}
                    </h3>
                    {lang === 'both' && (
                      <p className="mt-0.5 text-sm text-[#E6CB8E]/80">{letter.titleNe}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs tracking-[0.14em] text-[#D9B668] uppercase sm:inline whitespace-nowrap">
                      {isOpen ? copy.closeLetter : copy.openLetter}
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B668]/60 bg-[#6B1224] text-[#FCE6AA] shadow-lg">
                      {isOpen ? (
                        <MailOpen className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Mail className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#D9B668]/20 bg-[#F6F1E7] px-7 py-10 text-[#23170D] sm:px-12 sm:py-12">
                    <p className="font-script text-3xl text-[#6B1224] sm:text-4xl">
                      {lang === 'ne' ? letter.salutationNe : letter.salutationEn}
                    </p>
                    <div className="mt-6 max-w-2xl space-y-4 text-base leading-[1.85] whitespace-pre-line text-[#2B1914] sm:text-[1.06rem]">
                      {lang === 'ne' ? letter.bodyNe : letter.bodyEn}
                    </div>
                    <p className="mt-8 font-script text-3xl whitespace-pre-line text-[#6B1224]">
                      {lang === 'ne' ? letter.signoffNe : letter.signoffEn}
                    </p>

                    {lang === 'both' && (
                      <div className="mt-10 border-t border-[#6B1224]/20 pt-8">
                        <p className="font-script text-3xl text-[#6B1224]">
                          {letter.salutationNe}
                        </p>
                        <div className="mt-4 max-w-2xl space-y-4 text-base leading-[1.9] whitespace-pre-line text-[#2B1914]">
                          {letter.bodyNe}
                        </div>
                        <p className="mt-7 font-script text-3xl whitespace-pre-line text-[#6B1224]">
                          {letter.signoffNe}
                        </p>
                      </div>
                    )}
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
