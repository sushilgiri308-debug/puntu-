import type {
  ChapterItem,
  GiftItem,
  LetterItem,
  MemoryItem,
  SiteSettings,
} from '../types';

export const ASSETS = {
  heroSky: '/src/assets/images/hero_magic_sky_1798176588302.jpg',
  birthdayBg: '/src/assets/images/birthday_gala_bg_1798176588907.jpg',
  christmasBg: '/src/assets/images/christmas_winter_bg_1798176589440.jpg',
  newYearBg: '/src/assets/images/newyear_fireworks_bg_1798176589478.jpg',
  memoryTea: '/src/assets/images/memory_friendship_tea_1798176589770.jpg',
  memorySparklers: '/src/assets/images/memory_sparklers_night_1798176590297.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitleEn: 'A Little World of Magic',
  heroTitleNe: 'जादुको एक सानो संसार',
  heroSubtitleEn: 'Made with love for Puntu Sis',
  heroSubtitleNe: 'प्यारी पुन्टु सिसका लागि मायाले बनाइएको',
  personalMessageEn: `Dear Puntu Sis,

Some people make life more beautiful simply by being part of it.

Today, I wanted to create a little world of magic just for you, filled with happiness, beautiful memories, birthday surprises, Christmas sparkle and wonderful wishes for the New Year.

May your smile always shine, your dreams come true, and your life be filled with endless happiness and unforgettable adventures.

You deserve all the beautiful things life has to offer.

Happy Birthday, my dear Puntu Sis!

Merry Christmas and Happy New Year 2027!

With lots of love,
Sanju`,
  personalMessageNe: `प्यारी पुन्टु सिस,

केही मानिसहरू जीवनमा आएर मात्रै पनि जीवनलाई अझ सुन्दर बनाइदिन्छन्।

आज मैले तिम्रो लागि मात्र खुसी, सुन्दर सम्झना, जन्मदिनका सरप्राइज, क्रिसमसको चमक र नयाँ वर्षका शुभकामनाहरूले भरिएको जादुको सानो संसार बनाउने कोसिस गरेकी छु।

तिम्रो मुस्कान सधैं चम्किरहोस्, तिम्रा सबै सपनाहरू पूरा होऊन्, र तिम्रो जीवन अनन्त खुसी र अविस्मरणीय यात्राहरूले भरियोस्।

तिमी जीवनका सबै सुन्दर खुसीहरूको हकदार छौ।

जन्मदिनको धेरै धेरै शुभकामना, मेरी प्यारी पुन्टु सिस!

क्रिसमस र नयाँ वर्ष २०२७ को हार्दिक मंगलमय शुभकामना!

धेरै धेरै मायाका साथ,
सन्जु`,
  birthdayTitleEn: 'Happy Birthday, Aleesha Chaudhary!',
  birthdayTitleNe: 'जन्मदिनको शुभकामना, अलिशा चौधरी!',
  birthdaySubtitleEn: 'Dear Puntu Sis',
  birthdaySubtitleNe: 'प्यारी पुन्टु सिस',
  birthdayRevealEn:
    'Make a silent wish, dear Puntu Sis. May this new year of your life bring gentle mornings, fearless dreams, loud laughter, and every joy your heart deserves. — With love, Sanju',
  birthdayRevealNe:
    'एउटा मीठो इच्छा माग, प्यारी पुन्टु सिस। जीवनको यो नयाँ वर्षले तिमीलाई उज्याला बिहानी, ठूला सपना, निष्कपट हाँसो र मनले चाहेका सबै खुसीहरू ल्याओस्। — मायाका साथ, सन्जु',
  christmasTitleEn: 'Merry Christmas, Puntu Sis!',
  christmasTitleNe: 'क्रिसमसको हार्दिक शुभकामना, पुन्टु सिस!',
  christmasNoteEn:
    'May this winter season wrap you in warm golden light, cozy moments, peaceful smiles, and sweet holiday magic shared with the people you love most.',
  christmasNoteNe:
    'यो जाडो यामले तिमीलाई न्यानो सुनौलो उज्यालो, रमाइला पल, शान्त मुस्कान र प्यारा मान्छेहरूसँगको मीठो क्रिसमस जादुमा समेटोस्।',
  newYearTitleEn: 'Happy New Year 2027!',
  newYearTitleNe: 'नयाँ वर्ष २०२७ को शुभकामना!',
  newYearNoteEn:
    'A brand new horizon awaits. Here is to fresh beginnings, braver chapters, unforgettable adventures, and a friendship that shines brighter every single season.',
  newYearNoteNe:
    'एक नयाँ बिहानी र नयाँ क्षितिज तिमीलाई पर्खिरहेको छ। नयाँ सुरुवात, सुन्दर अध्यायहरू, अविस्मरणीय यात्रा र हरेक मौसममा अझ चम्किने हाम्रो मित्रताको शुभकामना।',
  footerNoteEn: 'Crafted with love by Sanju for her best friend Aleesha Chaudhary (Puntu Sis).',
  footerNoteNe: 'सन्जुद्वारा आफ्नी सबैभन्दा मिल्ने साथी अलिशा चौधरी (पुन्टु सिस) का लागि मायाले बनाइएको।',
};

export const DEFAULT_CHAPTERS: ChapterItem[] = [
  {
    id: 'ch-friendship',
    slug: 'our-friendship',
    order: 1,
    era: 'Friendship',
    dateDisplay: 'Editable Date',
    titleEn: 'Our Friendship',
    titleNe: 'हाम्रो मित्रता',
    subtitleEn: 'A bond built on warmth, laughter, and quiet understanding.',
    subtitleNe: 'न्यानोपन, हाँसो र गहिरो समझदारीमा अडिएको सम्बन्ध।',
    bodyEn:
      'Add your favorite real story about how your friendship began through the Owner Studio whenever you are ready.',
    bodyNe:
      'तिमीहरूको मित्रता कसरी सुरु भयो भन्ने वास्तविक कथा तपाईंले ओनर स्टुडियोबाट थप्न सक्नुहुन्छ।',
    published: true,
  },
  {
    id: 'ch-memories',
    slug: 'beautiful-memories',
    order: 2,
    era: 'Warm Moments',
    dateDisplay: 'Editable Date',
    titleEn: 'Beautiful Memories',
    titleNe: 'सुन्दर सम्झनाहरू',
    subtitleEn: 'Small moments that quietly became timeless treasures.',
    subtitleNe: 'साना तर सधैंभरि यादगार रहने अनमोल पलहरू।',
    bodyEn:
      'Upload real photographs and captions of laughter, tea talks, and calm afternoons you both cherish.',
    bodyNe:
      'हाँसो, चिया गफ र रमाइला दिउँसोका वास्तविक तस्बिर र विवरणहरू यहाँ अपलोड गरेर सजाउनुहोस्।',
    published: true,
  },
  {
    id: 'ch-special',
    slug: 'special-moments',
    order: 3,
    era: 'Celebration',
    dateDisplay: 'Editable Date',
    titleEn: 'Special Moments',
    titleNe: 'विशेष पलहरू',
    subtitleEn: 'The days worth celebrating again and again.',
    subtitleNe: 'बारम्बार सम्झिरहन मन लाग्ने खास दिनहरू।',
    bodyEn:
      'This chapter holds space for real dates, favorite snapshots, and short video clips celebrating Puntu Sis.',
    bodyNe:
      'यो अध्यायले पुन्टु सिससँगका वास्तविक मिति, मनपर्ने तस्बिर र छोटा भिडियोहरूको लागि स्थान राखेको छ।',
    published: true,
  },
  {
    id: 'ch-adventures',
    slug: 'adventures-together',
    order: 4,
    era: 'Warm Moments',
    dateDisplay: 'Editable Date',
    titleEn: 'Adventures Together',
    titleNe: 'सँगैका यात्राहरू',
    subtitleEn: 'Every path feels lighter with your best friend beside you.',
    subtitleNe: 'मिल्ने साथी साथमा हुँदा हरेक बाटो सहज र रमाइलो बन्छ।',
    bodyEn:
      'Replace this placeholder with real trips, spontaneous walks, and bucket-list dreams waiting for 2027.',
    bodyNe:
      'यहाँ आफ्ना वास्तविक यात्राहरू, घुमघामका कथाहरू र २०२७ मा सँगै पूरा गर्ने योजनाहरू थप्नुहोस्।',
    published: true,
  },
  {
    id: 'ch-unforgettable',
    slug: 'unforgettable-days',
    order: 5,
    era: 'Festivals & Colors',
    dateDisplay: 'Editable Date',
    titleEn: 'Unforgettable Days',
    titleNe: 'अविस्मरणीय दिनहरू',
    subtitleEn: 'Chapters of laughter that never fade with time.',
    subtitleNe: 'समयसँगै कहिल्यै नओइलाउने हाँसोका अध्यायहरू।',
    bodyEn:
      'Add real festival colors, celebrations, and milestones that define Sanju and Puntu Sis.',
    bodyNe:
      'सन्जु र पुन्टु सिसको मित्रतालाई विशेष बनाउने वास्तविक पर्व र उत्सवका दिनहरू राख्नुहोस्।',
    published: true,
  },
  {
    id: 'ch-birthday',
    slug: 'birthday-wishes',
    order: 6,
    era: 'Celebration',
    dateDisplay: 'Birthday Edition',
    titleEn: 'Birthday Wishes',
    titleNe: 'जन्मदिनका शुभकामना',
    subtitleEn: 'May every candle you blow out turn into a real blessing.',
    subtitleNe: 'तिमीले निभाउने हरेक मैनबत्ती एक साँचो आशीर्वाद बनोस्।',
    bodyEn:
      'An interactive 3D birthday cake, flickering candles, and a hidden surprise message wait above for Puntu Sis.',
    bodyNe:
      'पुन्टु सिसका लागि थ्रीडी जन्मदिनको केक, बल्ने मैनबत्ती र लुकेको सरप्राइज सन्देश तयार छ।',
    published: true,
  },
  {
    id: 'ch-christmas',
    slug: 'christmas-surprise',
    order: 7,
    era: 'Christmas & 2027',
    dateDisplay: 'December 2026',
    titleEn: 'Christmas Surprise',
    titleNe: 'क्रिसमस सरप्राइज',
    subtitleEn: 'Fairy lights, winter snow, and a warm holiday glow.',
    subtitleNe: 'झिलिमिली बत्ती, हिउँ र न्यानो क्रिसमसको उज्यालो।',
    bodyEn:
      'A cozy evergreen wonderland with twinkling ornaments, gentle snow, and warm holiday wishes.',
    bodyNe:
      'टल्कने सजावट, शान्त हिमपात र न्यानो शुभकामनाले भरिएको जाडोको रमाइलो संसार।',
    published: true,
  },
  {
    id: 'ch-newyear',
    slug: 'new-year-wishes',
    order: 8,
    era: 'Christmas & 2027',
    dateDisplay: 'Ahead · 2027',
    titleEn: 'New Year Wishes 2027',
    titleNe: 'नयाँ वर्ष २०२७ शुभकामना',
    subtitleEn: 'Stepping gently toward a brighter horizon together.',
    subtitleNe: 'उज्यालो भोलितर्फ सँगै रमाइलो कदम।',
    bodyEn:
      'Golden fireworks over misty peaks welcoming dreams, calm peace, and friendship in 2027.',
    bodyNe:
      'सपना, शान्ति र मित्रताको स्वागत गर्दै २०२७ का लागि सुनौलो आतिशबाजी।',
    published: true,
  },
  {
    id: 'ch-letters',
    slug: 'letters-from-sanju',
    order: 9,
    era: 'Friendship',
    dateDisplay: 'Keepsake Notes',
    titleEn: 'Letters from Sanju',
    titleNe: 'सन्जुका चिठीहरू',
    subtitleEn: 'Wax-sealed notes written quietly from the heart.',
    subtitleNe: 'मनदेखि शान्तपूर्वक लेखिएका लाहाको छाप लागेका चिठीहरू।',
    bodyEn:
      'Break the seal on every envelope below to unfold heartfelt English and Nepali letters.',
    bodyNe:
      'तलका खामहरू खोलेर अंग्रेजी र नेपालीमा लेखिएका मनछुने चिठीहरू पढ्नुहोस्।',
    published: true,
  },
  {
    id: 'ch-gifts',
    slug: 'gifts-for-puntu-sis',
    order: 10,
    era: 'Celebration',
    dateDisplay: 'Six Surprises',
    titleEn: 'Gifts for Puntu Sis',
    titleNe: 'पुन्टु सिसका उपहार',
    subtitleEn: 'Untie each velvet ribbon to discover a unique keepsake.',
    subtitleNe: 'विशेष सरप्राइज हेर्न हरेक मखमली रिबन खोल्नुहोस्।',
    bodyEn:
      'Includes a blooming rose, memory slideshow box, gilded promise card, Christmas sparkle, birthday wish, and special letter.',
    bodyNe:
      'फुलेको गुलाब, सम्झनाको स्लाइडशो बाकस, वाचा कार्ड, क्रिसमस चमक, जन्मदिन र विशेष चिठी।',
    published: true,
  },
];

export const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    chapterSlug: 'our-friendship',
    mediaType: 'image',
    mediaUrl: ASSETS.memoryTea,
    titleEn: 'Memory Slot — Tea & Laughter',
    titleNe: 'सम्झना — चिया र हाँसो',
    captionEn: 'Placeholder photo. Upload your real friendship photograph in the Owner Studio.',
    captionNe: 'नमुना तस्बिर। ओनर स्टुडियोबाट आफ्नो वास्तविक तस्बिर अपलोड गर्नुहोस्।',
    dateLabel: 'Editable Date',
    mood: 'Warm Moments',
    order: 1,
    published: true,
  },
  {
    id: 'mem-2',
    chapterSlug: 'special-moments',
    mediaType: 'image',
    mediaUrl: ASSETS.memorySparklers,
    titleEn: 'Memory Slot — Sparkling Evening',
    titleNe: 'सम्झना — झिलिमिली साँझ',
    captionEn: 'Placeholder photo. Replace with a favorite celebration photo or video clip.',
    captionNe: 'नमुना तस्बिर। मनपर्ने उत्सवको वास्तविक तस्बिर वा भिडियो राख्नुहोस्।',
    dateLabel: 'Editable Date',
    mood: 'Celebration',
    order: 2,
    published: true,
  },
  {
    id: 'mem-3',
    chapterSlug: 'beautiful-memories',
    mediaType: 'image',
    mediaUrl: ASSETS.birthdayBg,
    titleEn: 'Birthday Backdrop — Candlelight',
    titleNe: 'जन्मदिनको झल्को — दियोको उज्यालो',
    captionEn: 'Ready for your real birthday snapshots and video memories.',
    captionNe: 'जन्मदिनका वास्तविक तस्बिर र भिडियो सम्झनाहरूको लागि तयार स्थान।',
    dateLabel: 'Editable Date',
    mood: 'Celebration',
    order: 3,
    published: true,
  },
  {
    id: 'mem-4',
    chapterSlug: 'adventures-together',
    mediaType: 'image',
    mediaUrl: ASSETS.christmasBg,
    titleEn: 'Winter Chapter — Evergreen Glow',
    titleNe: 'जाडो अध्याय — हरियाली चमक',
    captionEn: 'Ready for real winter holiday photos and shared stories.',
    captionNe: 'वास्तविक जाडो र क्रिसमस बिदाका तस्बिरहरूको लागि तयार स्थान।',
    dateLabel: 'December 2026',
    mood: 'Christmas & 2027',
    order: 4,
    published: true,
  },
  {
    id: 'mem-5',
    chapterSlug: 'unforgettable-days',
    mediaType: 'image',
    mediaUrl: ASSETS.newYearBg,
    titleEn: 'Toward 2027 — Golden Horizon',
    titleNe: '२०२७ तर्फ — सुनौलो क्षितिज',
    captionEn: 'A sky waiting to be filled with new memories together.',
    captionNe: 'नयाँ सम्झनाहरूले भरिन पर्खिरहेको सुन्दर आकाश।',
    dateLabel: '2027 Ahead',
    mood: 'Christmas & 2027',
    order: 5,
    published: true,
  },
];

export const DEFAULT_LETTERS: LetterItem[] = [
  {
    id: 'letter-main',
    titleEn: 'A Little World of Magic for You',
    titleNe: 'तिम्रो लागि जादुको सानो संसार',
    salutationEn: 'Dear Puntu Sis,',
    salutationNe: 'प्यारी पुन्टु सिस,',
    bodyEn: `Some people make life more beautiful simply by being part of it.

Today, I wanted to create a little world of magic just for you, filled with happiness, beautiful memories, birthday surprises, Christmas sparkle and wonderful wishes for the New Year.

May your smile always shine, your dreams come true, and your life be filled with endless happiness and unforgettable adventures.

You deserve all the beautiful things life has to offer.

Happy Birthday, my dear Puntu Sis!
Merry Christmas and Happy New Year 2027!`,
    bodyNe: `केही मानिसहरू जीवनमा आएर मात्रै पनि जीवनलाई अझ सुन्दर बनाइदिन्छन्।

आज मैले तिम्रो लागि मात्र खुसी, सुन्दर सम्झना, जन्मदिनका सरप्राइज, क्रिसमसको चमक र नयाँ वर्षका शुभकामनाहरूले भरिएको जादुको सानो संसार बनाउने कोसिस गरेकी छु।

तिम्रो मुस्कान सधैं चम्किरहोस्, तिम्रा सबै सपनाहरू पूरा होऊन्, र तिम्रो जीवन अनन्त खुसी र अविस्मरणीय यात्राहरूले भरियोस्।

तिमी जीवनका सबै सुन्दर खुसीहरूको हकदार छौ।

जन्मदिनको धेरै धेरै शुभकामना, मेरी प्यारी पुन्टु सिस!
क्रिसमस र नयाँ वर्ष २०२७ को हार्दिक मंगलमय शुभकामना!`,
    signoffEn: 'With lots of love,\nSanju',
    signoffNe: 'धेरै धेरै मायाका साथ,\nसन्जु',
    dateLabel: 'Holiday Edition · 2026–2027',
    order: 1,
    published: true,
  },
  {
    id: 'letter-newyear',
    titleEn: 'Wishes for a Brighter Tomorrow',
    titleNe: 'उज्यालो भोलिको शुभकामना',
    salutationEn: 'My Dearest Aleesha,',
    salutationNe: 'मेरी प्यारी अलिशा,',
    bodyEn: `As we step toward 2027, I hope you always remember how deeply appreciated you are.

Whenever a day feels heavy, return to this little corner and remember that someone is always cheering for your peace, your courage, and your brightest smiles.

Here is to new dreams, quiet blessings, and another wonderful year of friendship ahead.`,
    bodyNe: `हामी २०२७ तर्फ अघि बढिरहँदा, तिमी कति अमूल्य छौ भन्ने कुरा कहिल्यै नबिर्स।

कुनै दिन मन भारी भएमा यो सानो संसारमा फर्किएर सम्झनू—तिम्रो शान्ति, साहस र उज्यालो मुस्कानको लागि कोही सधैं प्रार्थना गरिरहेकी छ।

नयाँ सपना, मीठा आशीर्वाद र हाम्रो सुन्दर मित्रताको अर्को वर्षको शुभकामना।`,
    signoffEn: 'Always cheering for you,\nSanju',
    signoffNe: 'सधैं तिम्रो साथमा,\nसन्जु',
    dateLabel: 'New Year Note · 2027',
    order: 2,
    published: true,
  },
];

export const DEFAULT_GIFTS: GiftItem[] = [
  {
    id: 'gift-birthday',
    category: 'birthday',
    titleEn: 'Birthday Gift',
    titleNe: 'जन्मदिनको उपहार',
    messageEn:
      'May every candle you blow out turn into a real blessing. Wishing you endless reasons to smile, glow, and celebrate yourself today and always.',
    messageNe:
      'तिमीले निभाउने हरेक मैनबत्ती एक साँचो आशीर्वाद बनोस्। आज र सधैं मुस्कुराइरहने र खुसी मनाउने अनगिन्ती कारणहरू मिलून्।',
    accentColor: '#8C1D35',
    themeName: 'Crimson Velvet',
    order: 1,
    published: true,
  },
  {
    id: 'gift-rose',
    category: 'rose',
    titleEn: 'Velvet Rose Gift',
    titleNe: 'मखमली गुलाब उपहार',
    messageEn:
      'A softly blooming velvet rose under golden candlelight — wishing your days stay gentle, fragrant with joy, and surrounded by kindness.',
    messageNe:
      'सुनौलो उज्यालोमा फक्रिरहेको मखमली गुलाब — तिम्रा दिनहरू सधैं कोमल, सुगन्धित र खुसीले भरिएका होऊन्।',
    accentColor: '#781834',
    themeName: 'Blush Rose',
    order: 2,
    published: true,
  },
  {
    id: 'gift-christmas',
    category: 'christmas',
    titleEn: 'Christmas Surprise',
    titleNe: 'क्रिसमस सरप्राइज',
    messageEn:
      'Fairy lights, gentle winter snow, and a warm wish for 2027 — sending you the coziest holiday magic this December.',
    messageNe:
      'झिलिमिली बत्ती, शान्त हिमपात र २०२७ को लागि न्यानो शुभकामना — यो डिसेम्बरको सबैभन्दा मीठो क्रिसमस जादु।',
    accentColor: '#0E4A36',
    themeName: 'Christmas Emerald',
    order: 3,
    published: true,
  },
  {
    id: 'gift-friendship',
    category: 'friendship',
    titleEn: 'Friendship Promise',
    titleNe: 'मित्रताको वाचा',
    messageEn:
      'I promise to keep cheering for your dreams, listening whenever life feels noisy, and celebrating every small victory right beside you, Puntu Sis.',
    messageNe:
      'तिम्रा सपनाहरूको लागि सधैं साथ दिने, मनको कुरा सुन्ने र हरेक सानो जित सँगै मनाउने वाचा छ, पुन्टु सिस।',
    accentColor: '#997121',
    themeName: 'Champagne Gold',
    order: 4,
    published: true,
  },
  {
    id: 'gift-memory',
    category: 'memory',
    titleEn: 'Memory Box',
    titleNe: 'सम्झनाको बाकस',
    messageEn:
      'Saved for our real snapshots, favorite songs, silly jokes, and unforgettable adventures waiting ahead.',
    messageNe:
      'हाम्रा वास्तविक तस्बिरहरू, मनपर्ने गीतहरू, रमाइला ठट्टाहरू र आउन बाँकी अविस्मरणीय यात्राहरूका लागि साँचिएको बाकस।',
    accentColor: '#3B0D18',
    themeName: 'Deep Burgundy',
    order: 5,
    published: true,
  },
  {
    id: 'gift-letter',
    category: 'letter',
    titleEn: 'Special Letter',
    titleNe: 'विशेष चिठी',
    messageEn:
      'Never dim your light for anyone. Keep laughing loudly, dreaming fearlessly, and knowing how deeply valued you are. Happy Holidays, Puntu Sis!',
    messageNe:
      'कसैको लागि आफ्नो उज्यालो कहिल्यै कम नगर्नू। खुलेर हाँस, निडर भएर सपना देख, र तिमी कति अमूल्य छौ सधैं याद राख। शुभकामना, पुन्टु सिस!',
    accentColor: '#5C4430',
    themeName: 'Antique Ivory',
    order: 6,
    published: true,
  },
];
