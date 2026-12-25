import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { auth, db } from './lib/firebase';
import {
  ASSETS,
  DEFAULT_CHAPTERS,
  DEFAULT_GIFTS,
  DEFAULT_LETTERS,
  DEFAULT_MEMORIES,
  DEFAULT_SITE_SETTINGS,
} from './data/defaults';
import { getCopy } from './lib/i18n';
import { magicAudio } from './lib/audio';
import type {
  ChapterItem,
  GiftItem,
  Language,
  LetterItem,
  MemoryItem,
  SiteSettings,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PetalAtmosphere } from './components/PetalAtmosphere';
import { CinematicIntroScene } from './components/CinematicIntroScene';
import { BirthdayCake3D } from './components/BirthdayCake3D';
import { ChristmasTree3D } from './components/ChristmasTree3D';
import { FireworksCanvas } from './components/FireworksCanvas';
import { GallerySection } from './components/GallerySection';
import { LettersSection } from './components/LettersSection';
import { GiftsSection } from './components/GiftsSection';
import { AdminPanel } from './components/AdminPanel';

const FAIRY_BULBS = Array.from({ length: 18 }, (_, i) => i);

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [showIntro, setShowIntro] = useState(true);
  const [showAdmin, setShowAdmin] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'),
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [christmasSparkleKey, setChristmasSparkleKey] = useState(0);
  const [showChristmasWish, setShowChristmasWish] = useState(false);
  const [newYearBurstKey, setNewYearBurstKey] = useState(0);
  const [showNewYearWish, setShowNewYearWish] = useState(false);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [chapters, setChapters] = useState<ChapterItem[]>(DEFAULT_CHAPTERS);
  const [memories, setMemories] = useState<MemoryItem[]>(DEFAULT_MEMORIES);
  const [letters, setLetters] = useState<LetterItem[]>(DEFAULT_LETTERS);
  const [gifts, setGifts] = useState<GiftItem[]>(DEFAULT_GIFTS);

  const copy = getCopy(lang);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadContent = useCallback(async (isOwnerView = false) => {
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
      if (settingsSnap.exists()) {
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...(settingsSnap.data() as Partial<SiteSettings>),
        });
      }

      const fetchCol = async <T extends { id: string; order: number }>(
        name: string,
      ): Promise<T[] | null> => {
        const refCol = collection(db, name);
        const q = isOwnerView
          ? query(refCol, orderBy('order', 'asc'), limit(60))
          : query(refCol, where('published', '==', true), limit(60));
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as object) }) as T)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      };

      const [ch, mem, letList, gList] = await Promise.all([
        fetchCol<ChapterItem>('chapters'),
        fetchCol<MemoryItem>('memories'),
        fetchCol<LetterItem>('letters'),
        fetchCol<GiftItem>('gifts'),
      ]);

      if (ch) setChapters(ch);
      if (mem) setMemories(mem);
      if (letList) setLetters(letList);
      if (gList) setGifts(gList);
    } catch {
      // Quietly keep curated default friendship content if DB is empty or offline
    }
  }, []);

  useEffect(() => {
    void loadContent(showAdmin && !!user);
  }, [loadContent, showAdmin, user]);

  const toggleMusic = () => {
    if (isPlayingMusic) {
      magicAudio.pause();
      setIsPlayingMusic(false);
    } else {
      magicAudio.start();
      setIsPlayingMusic(true);
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    magicAudio.setMuted(next);
  };

  const openAdmin = () => {
    setShowAdmin(true);
    window.history.pushState({}, '', '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAdmin = () => {
    setShowAdmin(false);
    window.history.pushState({}, '', '/');
  };

  if (showAdmin) {
    return (
      <ErrorBoundary>
        <AdminPanel
          user={user}
          authReady={authReady}
          siteSettings={siteSettings}
          chapters={chapters}
          memories={memories}
          letters={letters}
          gifts={gifts}
          onClose={closeAdmin}
          onRefresh={() => loadContent(true)}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div
        className={`relative min-h-screen bg-[#0B090A] text-[#F6F1E7] ${
          lang === 'ne' ? 'lang-ne' : ''
        }`}
      >
        <PetalAtmosphere />

        {showIntro && (
          <CinematicIntroScene
            title={lang === 'ne' ? siteSettings.heroTitleNe : siteSettings.heroTitleEn}
            subtitle={lang === 'ne' ? siteSettings.heroSubtitleNe : siteSettings.heroSubtitleEn}
            enterLabel={copy.enterWorld}
            skipLabel={copy.skipIntro}
            onEnter={() => setShowIntro(false)}
          />
        )}

        {/* Top Bar Contract: 3 clean single-line zones */}
        <header className="sticky top-0 z-30 border-b border-[#D9B668]/15 bg-[#0B090A]/90 px-5 py-3.5 sm:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8">
            <a
              href="#top"
              className="font-display text-lg font-medium tracking-[0.04em] text-[#F6E3A6] whitespace-nowrap shrink-0 sm:text-xl"
            >
              {copy.brand}
            </a>

            <nav className="hidden items-center gap-6 text-sm text-[#C9B38C] md:flex">
              <a href="#birthday" className="transition-colors hover:text-[#F6F1E7] whitespace-nowrap shrink-0">
                {copy.navBirthday}
              </a>
              <a href="#christmas" className="transition-colors hover:text-[#F6F1E7] whitespace-nowrap shrink-0">
                {copy.navChristmas}
              </a>
              <a href="#pre-new-year-2027" className="transition-colors hover:text-[#F6F1E7] whitespace-nowrap shrink-0">
                {copy.navNewYear}
              </a>
              <a href="#our-story-section" className="transition-colors hover:text-[#F6F1E7] whitespace-nowrap shrink-0">
                {copy.navJourney}
              </a>
              <a href="#gifts-from-the-heart" className="transition-colors hover:text-[#F6F1E7] whitespace-nowrap shrink-0">
                {copy.navGifts}
              </a>
            </nav>

            <a
              href="#gifts-from-the-heart"
              className="inline-flex min-h-[38px] items-center rounded-full border border-[#D9B668]/55 px-4 py-1.5 text-xs font-medium text-[#F6E3A6] transition-colors hover:bg-[#D9B668]/15 whitespace-nowrap shrink-0"
            >
              {copy.navGifts}
            </a>
          </div>
        </header>

        <main id="top" className="relative z-10">
          {/* 1. Cinematic Hero with 3-Way Language Switcher (English | नेपाली | Both) */}
          <section className="relative flex min-h-[88vh] flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
            <img
              src={ASSETS.heroSky}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="ken-burns-subtle absolute inset-0 h-full w-full object-cover opacity-50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0B090A]/75 via-[#0B090A]/30 to-[#0B090A]"
            />

            <div className="relative z-10 mx-auto max-w-3xl">
              <p className="text-xs tracking-[0.26em] text-[#D9B668] uppercase">
                {lang === 'ne'
                  ? 'एउटा डिजिटल सरप्राइज · सन्जु → पुन्टु सिस'
                  : 'A Digital Surprise · Sanju → Puntu Sis'}
              </p>

              <h1 className="font-display text-champagne-shimmer mt-5 text-[clamp(2.6rem,5.8vw,4.9rem)] leading-[1.06] font-medium">
                {lang === 'ne' ? siteSettings.heroTitleNe : siteSettings.heroTitleEn}
              </h1>
              {lang === 'both' && (
                <p className="mt-2 font-display text-2xl text-[#E6CB8E]/90">
                  {siteSettings.heroTitleNe}
                </p>
              )}

              <p className="mt-5 font-script text-[clamp(1.75rem,3.4vw,2.65rem)] text-[#F6F1E7]">
                {lang === 'ne' ? siteSettings.heroSubtitleNe : siteSettings.heroSubtitleEn}
              </p>

              {/* 3-Way Language Switcher matching reference: English | नेपाली | Both */}
              <div
                className="mx-auto mt-8 inline-flex items-center gap-1 rounded-full border border-[#D9B668]/30 bg-[#0B090A]/80 p-1"
                role="tablist"
                aria-label="Language selection"
              >
                {(
                  [
                    ['en', 'English'],
                    ['ne', 'नेपाली'],
                    ['both', 'Both'],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    role="tab"
                    aria-selected={lang === code}
                    onClick={() => setLang(code)}
                    className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      lang === code
                        ? 'bg-[#D9B668] text-[#0B090A]'
                        : 'text-[#C9B38C] hover:text-[#F6F1E7]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Experience Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#birthday"
                  className="inline-flex min-h-[46px] items-center rounded-full bg-[#D9B668] px-7 py-2.5 text-sm font-medium text-[#0B090A] transition-colors hover:bg-[#F0D080] whitespace-nowrap shrink-0"
                >
                  {copy.navBirthday}
                </a>
                <button
                  type="button"
                  onClick={toggleMusic}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/40 bg-[#0B090A]/65 px-5 py-2.5 text-sm text-[#F6E3A6] transition-colors hover:border-[#D9B668] whitespace-nowrap shrink-0"
                >
                  {isPlayingMusic ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isPlayingMusic ? copy.pauseMusic : copy.playMusic}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? copy.unmute : copy.mute}
                  className="inline-flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/35 bg-[#0B090A]/65 text-[#E6CB8E] transition-colors hover:border-[#D9B668]"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setShowIntro(true)}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/30 bg-[#0B090A]/55 px-5 py-2.5 text-xs tracking-[0.12em] text-[#C9B38C] uppercase transition-colors hover:border-[#D9B668]/70 hover:text-[#F6F1E7] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.replayIntro}
                </button>
              </div>
            </div>
          </section>

          {/* 2. Personal Note from Sanju */}
          <section className="relative border-t border-[#D9B668]/15 bg-[#0E090B] px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs tracking-[0.22em] text-[#D9B668] uppercase">
                {copy.messageHeading}
              </p>
              <div className="mt-8 rounded-2xl border border-[#D9B668]/25 bg-[#160B0F]/80 px-7 py-10 text-left sm:px-12 sm:py-12">
                <p className="font-display text-lg leading-[1.85] whitespace-pre-line text-[#F6F1E7]/95 sm:text-xl">
                  {lang === 'ne' ? siteSettings.personalMessageNe : siteSettings.personalMessageEn}
                </p>
                {lang === 'both' && (
                  <p className="mt-8 border-t border-[#D9B668]/20 pt-8 font-display text-base leading-[1.9] whitespace-pre-line text-[#E6CB8E]/90">
                    {siteSettings.personalMessageNe}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 3. Birthday Celebration + Interactive 3D Cake */}
          <section
            id="birthday"
            className="relative scroll-mt-16 overflow-hidden border-t border-[#D9B668]/20 bg-[#1B090E] py-24 sm:py-32"
          >
            <img
              src={ASSETS.birthdayBg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0B090A]/85 via-[#1B090E]/65 to-[#0B090A]/92"
            />

            <div className="relative z-10 mx-auto max-w-6xl px-6">
              <div className="mx-auto mb-12 max-w-3xl text-center">
                <p className="font-script text-3xl text-[#F59DB4] sm:text-4xl">
                  {lang === 'ne' ? siteSettings.birthdaySubtitleNe : siteSettings.birthdaySubtitleEn}
                </p>
                <h2 className="font-display mt-2 text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.08] text-[#F6E3A6]">
                  {lang === 'ne' ? siteSettings.birthdayTitleNe : siteSettings.birthdayTitleEn}
                </h2>
                {lang === 'both' && (
                  <p className="mt-2 font-display text-xl text-[#F6F1E7]/85">
                    {siteSettings.birthdayTitleNe}
                  </p>
                )}
              </div>

              <BirthdayCake3D
                revealMessage={
                  lang === 'both'
                    ? `${siteSettings.birthdayRevealEn}\n\n${siteSettings.birthdayRevealNe}`
                    : lang === 'ne'
                      ? siteSettings.birthdayRevealNe
                      : siteSettings.birthdayRevealEn
                }
                labels={{
                  blowOut: copy.cakeBlowOut,
                  relight: copy.cakeRelight,
                  swipeHint: copy.cakeSwipeHint,
                  cutButton: copy.cakeCutButton,
                  reset: copy.cakeReset,
                  candlesLit: copy.cakeCandlesLit,
                  candlesOut: copy.cakeCandlesOut,
                  sliceRevealed: copy.cakeSliceRevealed,
                  knifeActive: copy.cakeKnifeActive,
                }}
              />
            </div>
          </section>

          {/* 4. Christmas Celebration Chapter with Fairy Light String */}
          <section
            id="christmas"
            className="relative scroll-mt-16 overflow-hidden border-t border-[#D9B668]/20 bg-[#061D15] py-24 sm:py-32"
          >
            <img
              src={ASSETS.christmasBg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#061D15]/90 via-[#0A2218]/65 to-[#0B090A]/95"
            />

            {/* Glowing Fairy-Light Garland along the top */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 z-10 flex justify-around border-t border-[#D9B668]/25 px-2 pt-2"
            >
              {FAIRY_BULBS.map((b) => (
                <span
                  key={b}
                  className="fairy-twinkle h-2.5 w-2.5 rounded-full bg-[#FFE9AE] shadow-[0_0_12px_rgba(255,233,174,0.85)]"
                  style={{
                    animationDelay: `${(b % 5) * 0.55}s`,
                    transform: `translateY(${b % 2 === 0 ? 0 : 8}px)`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
              <div>
                <p className="text-xs tracking-[0.22em] text-[#A6E5C5] uppercase">
                  {copy.christmasLabel}
                </p>
                <h2 className="font-display mt-3 text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.1] text-[#F6F1E7]">
                  {lang === 'ne' ? siteSettings.christmasTitleNe : siteSettings.christmasTitleEn}
                </h2>
                {lang === 'both' && (
                  <p className="mt-1 font-display text-xl text-[#F6E3A6]/85">
                    {siteSettings.christmasTitleNe}
                  </p>
                )}
                <p className="mt-5 max-w-lg text-base leading-relaxed text-[#EDE4D3]/90">
                  {lang === 'ne' ? siteSettings.christmasNoteNe : siteSettings.christmasNoteEn}
                </p>
                {lang === 'both' && (
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#C9B38C]">
                    {siteSettings.christmasNoteNe}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setChristmasSparkleKey((k) => k + 1);
                    setShowChristmasWish(true);
                    magicAudio.chimeBurst();
                  }}
                  className="mt-8 inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/70 bg-[#0E3326] px-7 py-2.5 text-sm font-medium text-[#F6E3A6] transition-colors hover:bg-[#124A38] whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {copy.christmasSurpriseBtn}
                </button>

                {showChristmasWish && (
                  <p className="mt-6 max-w-lg rounded-xl border border-[#D9B668]/30 bg-[#061D15]/85 p-5 font-display text-lg leading-relaxed text-[#FCE6AA]">
                    {copy.christmasSurpriseText}
                  </p>
                )}
              </div>

              <ChristmasTree3D sparkleKey={christmasSparkleKey} />
            </div>
          </section>

          {/* 5. New Year 2027 Celebration Chapter */}
          <section
            id="pre-new-year-2027"
            className="relative scroll-mt-16 overflow-hidden border-t border-[#D9B668]/20 bg-[#070508] py-28 sm:py-36"
          >
            <img
              src={ASSETS.newYearBg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0B090A]/80 via-[#070508]/45 to-[#0B090A]/92"
            />
            <FireworksCanvas active={!showIntro} burstKey={newYearBurstKey} />

            <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
              <p className="text-xs tracking-[0.26em] text-[#E6CB8E] uppercase">
                {copy.newYearDateNote}
              </p>
              <p className="font-display text-champagne-shimmer mt-4 text-[clamp(4rem,10vw,7.5rem)] leading-none font-medium tabular-nums">
                2027
              </p>
              <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.4rem)] text-[#F6F1E7]">
                {lang === 'ne' ? siteSettings.newYearTitleNe : siteSettings.newYearTitleEn}
              </h2>
              {lang === 'both' && (
                <p className="mt-1 font-display text-xl text-[#E6CB8E]/85">
                  {siteSettings.newYearTitleNe}
                </p>
              )}
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EDE4D3]/90">
                {lang === 'ne' ? siteSettings.newYearNoteNe : siteSettings.newYearNoteEn}
              </p>
              {lang === 'both' && (
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#C9B38C]">
                  {siteSettings.newYearNoteNe}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setNewYearBurstKey((k) => k + 1);
                  setShowNewYearWish(true);
                  magicAudio.chimeBurst();
                }}
                className="mt-9 inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-8 py-2.5 text-sm font-medium text-[#0B090A] transition-colors hover:bg-[#F0D080] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {copy.newYearWishBtn}
              </button>

              {showNewYearWish && (
                <p className="mx-auto mt-7 max-w-xl rounded-xl border border-[#D9B668]/35 bg-[#0B090A]/80 px-6 py-4 font-display text-lg text-[#FCE6AA]">
                  {copy.newYearWishText}
                </p>
              )}
            </div>
          </section>

          {/* 6. 10-Chapter Friendship Chronicle & Filterable Photo/Video Gallery */}
          <GallerySection lang={lang} chapters={chapters} memories={memories} />

          {/* 7. Wax-Sealed Interactive Letters */}
          <LettersSection lang={lang} letters={letters} />

          {/* 8. Gifts from the Heart (6 Velvet-Themed Keepsakes) */}
          <GiftsSection lang={lang} gifts={gifts} memories={memories} />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="relative z-10 border-t border-[#D9B668]/20 bg-[#070506] px-6 py-14 text-center">
          <p className="font-display text-2xl text-[#F6E3A6]">
            {copy.brand}
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#A8998C]">
            {lang === 'ne' ? siteSettings.footerNoteNe : siteSettings.footerNoteEn}
          </p>
          <div className="mt-7 flex items-center justify-center gap-6 text-xs text-[#C9B38C]">
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="cursor-pointer transition-colors hover:text-[#F6E3A6]"
            >
              {copy.replayIntro}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[#A8998C] transition-colors hover:text-[#F6E3A6]"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              {copy.ownerAccess}
            </button>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
