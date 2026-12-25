import type { Language } from '../types';

export function pickText(lang: Language, en: string, ne: string): string {
  if (lang === 'en') return en;
  if (lang === 'ne') return ne;
  return en === ne ? en : `${en} / ${ne}`;
}

export const UI_COPY: Record<
  'en' | 'ne',
  {
    brand: string;
    navBirthday: string;
    navChristmas: string;
    navNewYear: string;
    navJourney: string;
    navLetters: string;
    navGifts: string;
    enterWorld: string;
    skipIntro: string;
    replayIntro: string;
    playMusic: string;
    pauseMusic: string;
    mute: string;
    unmute: string;
    cakeBlowOut: string;
    cakeRelight: string;
    cakeSwipeHint: string;
    cakeCutButton: string;
    cakeReset: string;
    cakeCandlesLit: string;
    cakeCandlesOut: string;
    cakeSliceRevealed: string;
    cakeKnifeActive: string;
    christmasLabel: string;
    christmasSurpriseBtn: string;
    christmasSurpriseText: string;
    newYearLabel: string;
    newYearWishBtn: string;
    newYearWishText: string;
    newYearDateNote: string;
    journeyHeading: string;
    journeySubheading: string;
    chapterJumpLabel: string;
    galleryHeading: string;
    gallerySubheading: string;
    filterAll: string;
    filterPhotos: string;
    filterVideos: string;
    openLightbox: string;
    close: string;
    prev: string;
    next: string;
    lettersHeading: string;
    lettersSubheading: string;
    openLetter: string;
    closeLetter: string;
    giftsHeading: string;
    giftsSubheading: string;
    openGift: string;
    giftOpened: string;
    replayGift: string;
    messageHeading: string;
    ownerAccess: string;
    giftCategories: {
      birthday: string;
      christmas: string;
      friendship: string;
      memory: string;
      letter: string;
      rose: string;
    };
  }
> = {
  en: {
    brand: 'Sanju & Puntu Sis',
    navBirthday: 'Birthday',
    navChristmas: 'Christmas',
    navNewYear: 'New Year',
    navJourney: 'Story',
    navLetters: 'Letters',
    navGifts: 'Gifts',
    enterWorld: 'Enter the World of Magic',
    skipIntro: 'Skip Intro',
    replayIntro: 'Replay Intro',
    playMusic: 'Play Music',
    pauseMusic: 'Pause Music',
    mute: 'Mute',
    unmute: 'Unmute',
    cakeBlowOut: 'Blow Out Candles',
    cakeRelight: 'Relight Candles',
    cakeSwipeHint: 'Drag across the cake with the knife (or press Cut the Cake) to slice it.',
    cakeCutButton: 'Cut the Cake',
    cakeReset: 'Reset Cake',
    cakeCandlesLit: 'Candles lit — make a wish first',
    cakeCandlesOut: 'Candles out — drag down to slice the cake',
    cakeSliceRevealed: 'Surprise Unlocked',
    cakeKnifeActive: 'Slicing through the cake...',
    christmasLabel: 'Chapter · Winter Wonder',
    christmasSurpriseBtn: 'Open Christmas Sparkle',
    christmasSurpriseText:
      'May every snowflake bring a fresh reason to laugh, and every warm light remind you how cherished you are.',
    newYearLabel: 'Chapter · New Beginning 2027',
    newYearWishBtn: 'Launch Golden Fireworks',
    newYearWishText:
      '2027 is still ahead — may it greet you with peace, brave new dreams, and unforgettable friendship.',
    newYearDateNote: 'Looking ahead to 2027 · December 2026 Edition',
    journeyHeading: 'Our Friendship Chronicle',
    journeySubheading:
      'Dedicated to Aleesha Chaudhary (Puntu Sis) — ten editorial chapters thoughtfully prepared for real memories, photos, and dates.',
    chapterJumpLabel: 'Jump to chapter',
    galleryHeading: 'Memory Gallery',
    gallerySubheading:
      'Filter by photos, videos, or chapters. Click any card for full-screen cinema viewing with arrow navigation.',
    filterAll: 'All',
    filterPhotos: 'Photos',
    filterVideos: 'Videos',
    openLightbox: 'Explore Chapter',
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
    lettersHeading: 'Letters from Sanju',
    lettersSubheading: 'Break the wax seal to open each personal keepsake letter.',
    openLetter: 'Open Envelope',
    closeLetter: 'Seal Letter',
    giftsHeading: 'Gifts from the Heart',
    giftsSubheading: 'Six velvet-wrapped surprises — untie each ribbon to reveal a custom keepsake inside.',
    openGift: 'Untie & Open',
    giftOpened: 'Opened',
    replayGift: 'Wrap Again',
    messageHeading: 'A Personal Note from Sanju',
    ownerAccess: 'Owner Studio',
    giftCategories: {
      birthday: 'Birthday Gift',
      christmas: 'Christmas Surprise',
      friendship: 'Promise Gift',
      memory: 'Memory Box',
      letter: 'Special Letter',
      rose: 'Blooming Rose',
    },
  },
  ne: {
    brand: 'सन्जु र पुन्टु सिस',
    navBirthday: 'जन्मदिन',
    navChristmas: 'क्रिसमस',
    navNewYear: 'नयाँ वर्ष',
    navJourney: 'कथा',
    navLetters: 'चिठीहरू',
    navGifts: 'उपहार',
    enterWorld: 'जादुको संसारमा प्रवेश गर्नुहोस्',
    skipIntro: 'परिचय छोड्नुहोस्',
    replayIntro: 'पुनः हेर्नुहोस्',
    playMusic: 'संगीत बजाउनुहोस्',
    pauseMusic: 'रोक्नुहोस्',
    mute: 'म्युट',
    unmute: 'आवाज खोल्नुहोस्',
    cakeBlowOut: 'मैनबत्ती निभाउनुहोस्',
    cakeRelight: 'पुनः बाल्नुहोस्',
    cakeSwipeHint: 'केक काट्न चक्कुले तल स्वाइप गर्नुहोस् (वा केक काट्नुहोस् थिच्नुहोस्)।',
    cakeCutButton: 'केक काट्नुहोस्',
    cakeReset: 'फेरि सजाउनुहोस्',
    cakeCandlesLit: 'मैनबत्ती बलिरहेका छन् — पहिले इच्छा माग',
    cakeCandlesOut: 'मैनबत्ती निभे — अब केक काटेर सरप्राइज हेर्नुहोस्',
    cakeSliceRevealed: 'सरप्राइज खुल्यो',
    cakeKnifeActive: 'केक काटिँदै छ...',
    christmasLabel: 'अध्याय · जाडोको जादु',
    christmasSurpriseBtn: 'क्रिसमस चमक खोल्नुहोस्',
    christmasSurpriseText:
      'हरेक हिउँको कणले हाँस्ने नयाँ कारण ल्याओस् र हरेक न्यानो उज्यालोले तिमी कति प्यारी छौ भन्ने सम्झाओस्।',
    newYearLabel: 'अध्याय · नयाँ सुरुवात २०२७',
    newYearWishBtn: 'सुनौलो आतिशबाजी चलाउनुहोस्',
    newYearWishText:
      '२०२७ अझै आउँदैछ — यसले तिमीलाई शान्ति, नयाँ सपना र अविस्मरणीय मित्रताको उपहार ल्याओस्।',
    newYearDateNote: '२०२७ को प्रतीक्षामा · डिसेम्बर २०२६ संस्करण',
    journeyHeading: 'हाम्रो मित्रताको कथा',
    journeySubheading:
      'अलिशा चौधरी (पुन्टु सिस) का लागि समर्पित — वास्तविक सम्झना, तस्बिर र मितिहरूको लागि सजाइएका दस अध्याय।',
    chapterJumpLabel: 'अध्याय छान्नुहोस्',
    galleryHeading: 'सम्झना ग्यालरी',
    gallerySubheading:
      'तस्बिर, भिडियो वा अध्याय अनुसार छान्नुहोस्। पूर्ण-स्क्रिनमा हेर्न कुनै पनि कार्डमा क्लिक गर्नुहोस्।',
    filterAll: 'सबै',
    filterPhotos: 'तस्बिर',
    filterVideos: 'भिडियो',
    openLightbox: 'अध्याय हेर्नुहोस्',
    close: 'बन्द गर्नुहोस्',
    prev: 'अघिल्लो',
    next: 'अर्को',
    lettersHeading: 'सन्जुका चिठीहरू',
    lettersSubheading: 'व्यक्तिगत सन्देश पढ्न लाहाको छाप खोल्नुहोस्।',
    openLetter: 'खाम खोल्नुहोस्',
    closeLetter: 'फेरि बन्द गर्नुहोस्',
    giftsHeading: 'मनदेखि उपहारहरू',
    giftsSubheading: 'छ वटा मखमली उपहार — भित्रको सरप्राइज हेर्न हरेक रिबन खोल्नुहोस्।',
    openGift: 'रिबन खोल्नुहोस्',
    giftOpened: 'खोलियो',
    replayGift: 'फेरि बाँध्नुहोस्',
    messageHeading: 'सन्जुको व्यक्तिगत सन्देश',
    ownerAccess: 'ओनर स्टुडियो',
    giftCategories: {
      birthday: 'जन्मदिनको उपहार',
      christmas: 'क्रिसमस सरप्राइज',
      friendship: 'वाचा उपहार',
      memory: 'सम्झनाको बाकस',
      letter: 'विशेष चिठी',
      rose: 'फुलेको गुलाब',
    },
  },
};

export function getCopy(lang: Language) {
  return lang === 'ne' ? UI_COPY.ne : UI_COPY.en;
}
