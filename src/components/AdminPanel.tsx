import { useState, type ChangeEvent } from 'react';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  DEFAULT_CHAPTERS,
  DEFAULT_GIFTS,
  DEFAULT_LETTERS,
  DEFAULT_MEMORIES,
} from '../data/defaults';
import type {
  ChapterItem,
  GiftCategory,
  GiftItem,
  LetterItem,
  MediaType,
  MemoryItem,
  SiteSettings,
} from '../types';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  siteSettings: SiteSettings;
  chapters: ChapterItem[];
  memories: MemoryItem[];
  letters: LetterItem[];
  gifts: GiftItem[];
  onClose: () => void;
  onRefresh: () => Promise<void>;
}

type Tab = 'settings' | 'chapters' | 'memories' | 'letters' | 'gifts';

export function AdminPanel({
  user,
  authReady,
  siteSettings,
  chapters,
  memories,
  letters,
  gifts,
  onClose,
  onRefresh,
}: AdminPanelProps) {
  const [tab, setTab] = useState<Tab>('settings');
  const [status, setStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);

  // New memory form state
  const [memForm, setMemForm] = useState<{
    chapterSlug: string;
    mediaType: MediaType;
    mediaUrl: string;
    titleEn: string;
    titleNe: string;
    captionEn: string;
    captionNe: string;
    dateLabel: string;
    published: boolean;
  }>({
    chapterSlug: chapters[0]?.slug || 'our-friendship',
    mediaType: 'image',
    mediaUrl: '',
    titleEn: '',
    titleNe: '',
    captionEn: '',
    captionNe: '',
    dateLabel: '',
    published: true,
  });

  // New chapter form state
  const [chForm, setChForm] = useState({
    slug: '',
    titleEn: '',
    titleNe: '',
    subtitleEn: '',
    subtitleNe: '',
    bodyEn: '',
    bodyNe: '',
    published: true,
  });

  // New letter form state
  const [letterForm, setLetterForm] = useState({
    titleEn: '',
    titleNe: '',
    salutationEn: 'Dear Puntu Sis,',
    salutationNe: 'प्यारी पुन्टु सिस,',
    bodyEn: '',
    bodyNe: '',
    signoffEn: 'With lots of love,\nSanju',
    signoffNe: 'धेरै धेरै मायाका साथ,\nसन्जु',
    dateLabel: '',
    published: true,
  });

  // New gift form state
  const [giftForm, setGiftForm] = useState<{
    category: GiftCategory;
    titleEn: string;
    titleNe: string;
    messageEn: string;
    messageNe: string;
    accentColor: string;
    published: boolean;
  }>({
    category: 'birthday',
    titleEn: '',
    titleNe: '',
    messageEn: '',
    messageNe: '',
    accentColor: '#8C1D35',
    published: true,
  });

  const flash = (msg: string) => {
    setErrorMsg('');
    setStatus(msg);
    window.setTimeout(() => setStatus(''), 4000);
  };

  const fail = (err: unknown) => {
    const raw = err instanceof Error ? err.message : String(err);
    setStatus('');
    setErrorMsg(raw.length > 260 ? `${raw.slice(0, 260)}...` : raw);
  };

  const handleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
      await onRefresh();
    } catch (err) {
      fail(err);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const saveSettings = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const payload = {
        heroTitleEn: draftSettings.heroTitleEn.slice(0, 160),
        heroTitleNe: draftSettings.heroTitleNe.slice(0, 240),
        heroSubtitleEn: draftSettings.heroSubtitleEn.slice(0, 240),
        heroSubtitleNe: draftSettings.heroSubtitleNe.slice(0, 320),
        personalMessageEn: draftSettings.personalMessageEn.slice(0, 4000),
        personalMessageNe: draftSettings.personalMessageNe.slice(0, 5000),
        birthdayTitleEn: draftSettings.birthdayTitleEn.slice(0, 160),
        birthdayTitleNe: draftSettings.birthdayTitleNe.slice(0, 240),
        birthdaySubtitleEn: draftSettings.birthdaySubtitleEn.slice(0, 240),
        birthdaySubtitleNe: draftSettings.birthdaySubtitleNe.slice(0, 320),
        birthdayRevealEn: draftSettings.birthdayRevealEn.slice(0, 1200),
        birthdayRevealNe: draftSettings.birthdayRevealNe.slice(0, 1600),
        christmasTitleEn: draftSettings.christmasTitleEn.slice(0, 160),
        christmasTitleNe: draftSettings.christmasTitleNe.slice(0, 240),
        christmasNoteEn: draftSettings.christmasNoteEn.slice(0, 2000),
        christmasNoteNe: draftSettings.christmasNoteNe.slice(0, 2600),
        newYearTitleEn: draftSettings.newYearTitleEn.slice(0, 160),
        newYearTitleNe: draftSettings.newYearTitleNe.slice(0, 240),
        newYearNoteEn: draftSettings.newYearNoteEn.slice(0, 2000),
        newYearNoteNe: draftSettings.newYearNoteNe.slice(0, 2600),
        footerNoteEn: draftSettings.footerNoteEn.slice(0, 300),
        footerNoteNe: draftSettings.footerNoteNe.slice(0, 400),
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
      await onRefresh();
      flash('Site settings saved.');
    } catch (err) {
      fail(err);
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
    } finally {
      setBusy(false);
    }
  };

  const seedStarterContent = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...draftSettings,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      for (const ch of DEFAULT_CHAPTERS) {
        await setDoc(doc(db, 'chapters', ch.id), {
          slug: ch.slug,
          order: ch.order,
          titleEn: ch.titleEn,
          titleNe: ch.titleNe,
          subtitleEn: ch.subtitleEn,
          subtitleNe: ch.subtitleNe,
          bodyEn: ch.bodyEn,
          bodyNe: ch.bodyNe,
          published: ch.published,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const mem of DEFAULT_MEMORIES) {
        await setDoc(doc(db, 'memories', mem.id), {
          chapterSlug: mem.chapterSlug,
          mediaType: mem.mediaType,
          mediaUrl: mem.mediaUrl,
          titleEn: mem.titleEn,
          titleNe: mem.titleNe,
          captionEn: mem.captionEn,
          captionNe: mem.captionNe,
          dateLabel: mem.dateLabel,
          order: mem.order,
          published: mem.published,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const l of DEFAULT_LETTERS) {
        await setDoc(doc(db, 'letters', l.id), {
          titleEn: l.titleEn,
          titleNe: l.titleNe,
          salutationEn: l.salutationEn,
          salutationNe: l.salutationNe,
          bodyEn: l.bodyEn,
          bodyNe: l.bodyNe,
          signoffEn: l.signoffEn,
          signoffNe: l.signoffNe,
          dateLabel: l.dateLabel,
          order: l.order,
          published: l.published,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const g of DEFAULT_GIFTS) {
        await setDoc(doc(db, 'gifts', g.id), {
          category: g.category,
          titleEn: g.titleEn,
          titleNe: g.titleNe,
          messageEn: g.messageEn,
          messageNe: g.messageNe,
          accentColor: g.accentColor,
          order: g.order,
          published: g.published,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await onRefresh();
      flash('Starter records initialized in Firestore.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setErrorMsg('');
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `memories/${Date.now()}_${safeName}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setMemForm((prev) => ({
        ...prev,
        mediaUrl: url,
        mediaType: file.type.startsWith('video/') ? 'video' : 'image',
      }));
      flash('Media uploaded. Add a title and save to gallery.');
    } catch (err) {
      fail(
        new Error(
          err instanceof Error
            ? `Storage upload note: ${err.message}. You can also paste a direct HTTPS media URL.`
            : 'Upload failed. Paste a direct HTTPS URL instead.',
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  const addMemory = async () => {
    if (!user || !memForm.titleEn.trim() || !memForm.mediaUrl.trim()) {
      fail('Please provide an English title and a valid media URL or upload.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'memories'), {
        ...memForm,
        titleNe: memForm.titleNe || memForm.titleEn,
        captionNe: memForm.captionNe || memForm.captionEn,
        order: memories.length + 1,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMemForm({
        chapterSlug: chapters[0]?.slug || 'our-friendship',
        mediaType: 'image',
        mediaUrl: '',
        titleEn: '',
        titleNe: '',
        captionEn: '',
        captionNe: '',
        dateLabel: '',
        published: true,
      });
      await onRefresh();
      flash('Memory added.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const togglePublish = async (
    colName: 'chapters' | 'memories' | 'letters' | 'gifts',
    id: string,
    current: boolean,
  ) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, colName, id), {
        published: !current,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      flash(!current ? 'Published.' : 'Unpublished.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const removeDoc = async (
    colName: 'chapters' | 'memories' | 'letters' | 'gifts',
    id: string,
  ) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, colName, id));
      await onRefresh();
      flash('Deleted.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const reorderChapter = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= chapters.length) return;
    setBusy(true);
    try {
      const a = chapters[idx];
      const b = chapters[target];
      await updateDoc(doc(db, 'chapters', a.id), { order: b.order, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'chapters', b.id), { order: a.order, updatedAt: serverTimestamp() });
      await onRefresh();
      flash('Chapters reordered.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const addChapter = async () => {
    const cleanSlug = (chForm.slug || chForm.titleEn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
    if (!user || !cleanSlug || !chForm.titleEn.trim()) {
      fail('Enter a chapter title first.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'chapters'), {
        slug: cleanSlug,
        order: chapters.length + 1,
        titleEn: chForm.titleEn,
        titleNe: chForm.titleNe || chForm.titleEn,
        subtitleEn: chForm.subtitleEn,
        subtitleNe: chForm.subtitleNe || chForm.subtitleEn,
        bodyEn: chForm.bodyEn,
        bodyNe: chForm.bodyNe || chForm.bodyEn,
        published: chForm.published,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setChForm({
        slug: '',
        titleEn: '',
        titleNe: '',
        subtitleEn: '',
        subtitleNe: '',
        bodyEn: '',
        bodyNe: '',
        published: true,
      });
      await onRefresh();
      flash('Chapter added.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const addLetter = async () => {
    if (!user || !letterForm.titleEn.trim() || !letterForm.bodyEn.trim()) {
      fail('Provide a letter title and message body.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'letters'), {
        ...letterForm,
        titleNe: letterForm.titleNe || letterForm.titleEn,
        bodyNe: letterForm.bodyNe || letterForm.bodyEn,
        order: letters.length + 1,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setLetterForm({
        titleEn: '',
        titleNe: '',
        salutationEn: 'Dear Puntu Sis,',
        salutationNe: 'प्यारी पुन्टु सिस,',
        bodyEn: '',
        bodyNe: '',
        signoffEn: 'With lots of love,\nSanju',
        signoffNe: 'धेरै धेरै मायाका साथ,\nसन्जु',
        dateLabel: '',
        published: true,
      });
      await onRefresh();
      flash('Letter added.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const addGift = async () => {
    if (!user || !giftForm.titleEn.trim() || !giftForm.messageEn.trim()) {
      fail('Provide a gift title and message.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'gifts'), {
        ...giftForm,
        titleNe: giftForm.titleNe || giftForm.titleEn,
        messageNe: giftForm.messageNe || giftForm.messageEn,
        order: gifts.length + 1,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setGiftForm({
        category: 'birthday',
        titleEn: '',
        titleNe: '',
        messageEn: '',
        messageNe: '',
        accentColor: '#8C1D35',
        published: true,
      });
      await onRefresh();
      flash('Gift added.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[#D9B668]/25 bg-[#0B090A] px-3.5 py-2.5 text-sm text-[#F6F1E7] placeholder:text-[#A8998C]/60 focus:border-[#D9B668] focus:outline-none';

  return (
    <div className="min-h-screen bg-[#0B090A] text-[#F6F1E7]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#D9B668]/20 bg-[#0B090A]/95 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm text-[#C9B38C] transition-colors hover:text-[#F6F1E7] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Website
          </button>

          <h1 className="font-display text-xl text-[#F6E3A6] sm:text-2xl">
            Owner Content Studio
          </h1>

          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/30 px-4 py-1.5 text-xs text-[#E6CB8E] hover:border-[#D9B668] whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          ) : (
            <div className="w-20" />
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {!authReady ? (
          <p className="text-center text-sm text-[#C9B38C]">Checking authentication...</p>
        ) : !user ? (
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-[#D9B668]/30 bg-[#120A0D] p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D9B668]/40 bg-[#2B0A14] text-[#F6E3A6]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-5 text-3xl text-[#F6F1E7]">
              Authorized Owner Sign In
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C9B38C]">
              Sign in with the verified owner Google account to manage photos, videos, memories, letters, gifts, and bilingual content.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-7 inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full bg-[#D9B668] px-7 py-2.5 text-sm font-medium text-[#0B090A] transition-colors hover:bg-[#F0D080]"
            >
              Continue with Google
            </button>
            {errorMsg && (
              <p className="mt-4 text-xs text-red-300">{errorMsg}</p>
            )}
          </div>
        ) : (
          <>
            {/* Feedback Banner */}
            {(status || errorMsg) && (
              <div
                className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                  errorMsg
                    ? 'border-red-500/40 bg-red-950/50 text-red-200'
                    : 'border-[#D9B668]/40 bg-[#1B090E] text-[#F6E3A6]'
                }`}
              >
                {errorMsg || status}
              </div>
            )}

            {/* Tab Navigation */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#D9B668]/20 pb-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['settings', 'Messages & Settings'],
                    ['chapters', 'Chapters'],
                    ['memories', 'Gallery & Media'],
                    ['letters', 'Letters'],
                    ['gifts', 'Gifts'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`min-h-[40px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      tab === key
                        ? 'bg-[#D9B668] text-[#0B090A]'
                        : 'border border-[#D9B668]/25 text-[#C9B38C] hover:border-[#D9B668]/60 hover:text-[#F6F1E7]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={seedStarterContent}
                className="min-h-[40px] cursor-pointer rounded-full border border-[#D9B668]/40 px-4 py-1.5 text-xs text-[#E6CB8E] hover:bg-[#D9B668]/10 disabled:opacity-50 whitespace-nowrap"
              >
                Initialize Starter Records
              </button>
            </div>

            {/* Settings Tab */}
            {tab === 'settings' && (
              <div className="space-y-6 rounded-2xl border border-[#D9B668]/20 bg-[#120A0D] p-7">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Hero Title (EN)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.heroTitleEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, heroTitleEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Hero Title (NE)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.heroTitleNe}
                      onChange={(e) => setDraftSettings({ ...draftSettings, heroTitleNe: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Birthday Title (EN)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.birthdayTitleEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, birthdayTitleEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Birthday Title (NE)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.birthdayTitleNe}
                      onChange={(e) => setDraftSettings({ ...draftSettings, birthdayTitleNe: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Christmas Title (EN)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.christmasTitleEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, christmasTitleEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">New Year Title (EN)</label>
                    <input
                      className={inputClass}
                      value={draftSettings.newYearTitleEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, newYearTitleEn: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Personal Message from Sanju (EN)</label>
                    <textarea
                      rows={9}
                      className={inputClass}
                      value={draftSettings.personalMessageEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, personalMessageEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Personal Message from Sanju (NE)</label>
                    <textarea
                      rows={9}
                      className={inputClass}
                      value={draftSettings.personalMessageNe}
                      onChange={(e) => setDraftSettings({ ...draftSettings, personalMessageNe: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Cake Reveal Surprise (EN)</label>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={draftSettings.birthdayRevealEn}
                      onChange={(e) => setDraftSettings({ ...draftSettings, birthdayRevealEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#C9B38C]">Cake Reveal Surprise (NE)</label>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={draftSettings.birthdayRevealNe}
                      onChange={(e) => setDraftSettings({ ...draftSettings, birthdayRevealNe: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={saveSettings}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-6 py-2.5 text-sm font-medium text-[#0B090A] hover:bg-[#F0D080] disabled:opacity-50"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Changes
                </button>
              </div>
            )}

            {/* Chapters Tab */}
            {tab === 'chapters' && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-[#D9B668]/20 bg-[#120A0D] p-7">
                  <h2 className="font-display mb-5 text-2xl text-[#F6E3A6]">Add Chapter</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      placeholder="English title"
                      className={inputClass}
                      value={chForm.titleEn}
                      onChange={(e) => setChForm({ ...chForm, titleEn: e.target.value })}
                    />
                    <input
                      placeholder="Nepali title"
                      className={inputClass}
                      value={chForm.titleNe}
                      onChange={(e) => setChForm({ ...chForm, titleNe: e.target.value })}
                    />
                    <input
                      placeholder="English subtitle"
                      className={inputClass}
                      value={chForm.subtitleEn}
                      onChange={(e) => setChForm({ ...chForm, subtitleEn: e.target.value })}
                    />
                    <input
                      placeholder="Nepali subtitle"
                      className={inputClass}
                      value={chForm.subtitleNe}
                      onChange={(e) => setChForm({ ...chForm, subtitleNe: e.target.value })}
                    />
                    <textarea
                      rows={3}
                      placeholder="English description"
                      className={inputClass}
                      value={chForm.bodyEn}
                      onChange={(e) => setChForm({ ...chForm, bodyEn: e.target.value })}
                    />
                    <textarea
                      rows={3}
                      placeholder="Nepali description"
                      className={inputClass}
                      value={chForm.bodyNe}
                      onChange={(e) => setChForm({ ...chForm, bodyNe: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={addChapter}
                    className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-5 py-2 text-sm font-medium text-[#0B090A] hover:bg-[#F0D080]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Chapter
                  </button>
                </div>

                <div className="space-y-3">
                  {chapters.map((ch, idx) => (
                    <div
                      key={ch.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D9B668]/20 bg-[#120A0D] px-5 py-4"
                    >
                      <div>
                        <p className="font-display text-xl text-[#F6F1E7]">{ch.titleEn}</p>
                        <p className="text-xs text-[#A8998C]">
                          {ch.slug} · Order {ch.order} · {ch.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reorderChapter(idx, -1)}
                          aria-label="Move chapter up"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/25 text-[#E6CB8E] hover:border-[#D9B668]"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderChapter(idx, 1)}
                          aria-label="Move chapter down"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/25 text-[#E6CB8E] hover:border-[#D9B668]"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePublish('chapters', ch.id, ch.published)}
                          aria-label="Toggle published"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D9B668]/25 text-[#E6CB8E] hover:border-[#D9B668]"
                        >
                          {ch.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDoc('chapters', ch.id)}
                          aria-label="Delete chapter"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-red-500/30 text-red-300 hover:border-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Memories Tab */}
            {tab === 'memories' && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-[#D9B668]/20 bg-[#120A0D] p-7">
                  <h2 className="font-display mb-5 text-2xl text-[#F6E3A6]">
                    Upload Photo or Video Memory
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D9B668]/45 bg-[#0B090A] px-4 py-3 text-sm text-[#E6CB8E] hover:border-[#D9B668]">
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      {uploading ? 'Uploading...' : 'Upload Image / Video'}
                      <input
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <input
                      placeholder="Or paste HTTPS image / video URL"
                      className={inputClass}
                      value={memForm.mediaUrl}
                      onChange={(e) => setMemForm({ ...memForm, mediaUrl: e.target.value })}
                    />

                    <select
                      className={inputClass}
                      value={memForm.chapterSlug}
                      onChange={(e) => setMemForm({ ...memForm, chapterSlug: e.target.value })}
                    >
                      {chapters.map((ch) => (
                        <option key={ch.slug} value={ch.slug}>
                          {ch.titleEn}
                        </option>
                      ))}
                    </select>

                    <select
                      className={inputClass}
                      value={memForm.mediaType}
                      onChange={(e) =>
                        setMemForm({ ...memForm, mediaType: e.target.value as MediaType })
                      }
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>

                    <input
                      placeholder="Title (EN)"
                      className={inputClass}
                      value={memForm.titleEn}
                      onChange={(e) => setMemForm({ ...memForm, titleEn: e.target.value })}
                    />
                    <input
                      placeholder="Title (NE)"
                      className={inputClass}
                      value={memForm.titleNe}
                      onChange={(e) => setMemForm({ ...memForm, titleNe: e.target.value })}
                    />
                    <input
                      placeholder="Caption (EN)"
                      className={inputClass}
                      value={memForm.captionEn}
                      onChange={(e) => setMemForm({ ...memForm, captionEn: e.target.value })}
                    />
                    <input
                      placeholder="Date label (e.g., May 2026)"
                      className={inputClass}
                      value={memForm.dateLabel}
                      onChange={(e) => setMemForm({ ...memForm, dateLabel: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy || uploading}
                    onClick={addMemory}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-5 py-2 text-sm font-medium text-[#0B090A] hover:bg-[#F0D080]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add to Gallery
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {memories.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between rounded-xl border border-[#D9B668]/20 bg-[#120A0D] p-4"
                    >
                      <div>
                        <p className="font-display text-lg text-[#F6F1E7]">{m.titleEn}</p>
                        <p className="text-xs text-[#A8998C]">
                          {m.chapterSlug} · {m.mediaType} · {m.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePublish('memories', m.id, m.published)}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-[#D9B668]/30 px-3 text-xs text-[#E6CB8E]"
                        >
                          {m.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDoc('memories', m.id)}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-red-500/30 px-3 text-xs text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Letters Tab */}
            {tab === 'letters' && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-[#D9B668]/20 bg-[#120A0D] p-7">
                  <h2 className="font-display mb-5 text-2xl text-[#F6E3A6]">Create Letter</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      placeholder="Letter Title (EN)"
                      className={inputClass}
                      value={letterForm.titleEn}
                      onChange={(e) => setLetterForm({ ...letterForm, titleEn: e.target.value })}
                    />
                    <input
                      placeholder="Letter Title (NE)"
                      className={inputClass}
                      value={letterForm.titleNe}
                      onChange={(e) => setLetterForm({ ...letterForm, titleNe: e.target.value })}
                    />
                    <textarea
                      rows={5}
                      placeholder="Message body (EN)"
                      className={inputClass}
                      value={letterForm.bodyEn}
                      onChange={(e) => setLetterForm({ ...letterForm, bodyEn: e.target.value })}
                    />
                    <textarea
                      rows={5}
                      placeholder="Message body (NE)"
                      className={inputClass}
                      value={letterForm.bodyNe}
                      onChange={(e) => setLetterForm({ ...letterForm, bodyNe: e.target.value })}
                    />
                    <input
                      placeholder="Date label"
                      className={inputClass}
                      value={letterForm.dateLabel}
                      onChange={(e) => setLetterForm({ ...letterForm, dateLabel: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={addLetter}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-5 py-2 text-sm font-medium text-[#0B090A]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Save Letter
                  </button>
                </div>

                <div className="space-y-3">
                  {letters.map((l) => (
                    <div
                      key={l.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D9B668]/20 bg-[#120A0D] px-5 py-4"
                    >
                      <div>
                        <p className="font-display text-xl text-[#F6F1E7]">{l.titleEn}</p>
                        <p className="text-xs text-[#A8998C]">
                          {l.dateLabel} · {l.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePublish('letters', l.id, l.published)}
                          className="min-h-[36px] cursor-pointer rounded-full border border-[#D9B668]/30 px-3 text-xs text-[#E6CB8E]"
                        >
                          {l.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDoc('letters', l.id)}
                          className="min-h-[36px] cursor-pointer rounded-full border border-red-500/30 px-3 text-xs text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gifts Tab */}
            {tab === 'gifts' && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-[#D9B668]/20 bg-[#120A0D] p-7">
                  <h2 className="font-display mb-5 text-2xl text-[#F6E3A6]">Create Gift Box</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <select
                      className={inputClass}
                      value={giftForm.category}
                      onChange={(e) =>
                        setGiftForm({ ...giftForm, category: e.target.value as GiftCategory })
                      }
                    >
                      <option value="birthday">Birthday Gift</option>
                      <option value="rose">Velvet Rose Gift</option>
                      <option value="christmas">Christmas Surprise</option>
                      <option value="friendship">Friendship Promise</option>
                      <option value="memory">Memory Box</option>
                      <option value="letter">Special Letter</option>
                    </select>
                    <input
                      placeholder="Box Accent Color (hex, e.g., #8C1D35)"
                      className={inputClass}
                      value={giftForm.accentColor}
                      onChange={(e) => setGiftForm({ ...giftForm, accentColor: e.target.value })}
                    />
                    <input
                      placeholder="Gift Title (EN)"
                      className={inputClass}
                      value={giftForm.titleEn}
                      onChange={(e) => setGiftForm({ ...giftForm, titleEn: e.target.value })}
                    />
                    <input
                      placeholder="Gift Title (NE)"
                      className={inputClass}
                      value={giftForm.titleNe}
                      onChange={(e) => setGiftForm({ ...giftForm, titleNe: e.target.value })}
                    />
                    <textarea
                      rows={3}
                      placeholder="Surprise message (EN)"
                      className={inputClass}
                      value={giftForm.messageEn}
                      onChange={(e) => setGiftForm({ ...giftForm, messageEn: e.target.value })}
                    />
                    <textarea
                      rows={3}
                      placeholder="Surprise message (NE)"
                      className={inputClass}
                      value={giftForm.messageNe}
                      onChange={(e) => setGiftForm({ ...giftForm, messageNe: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={addGift}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#D9B668] px-5 py-2 text-sm font-medium text-[#0B090A]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Gift
                  </button>
                </div>

                <div className="space-y-3">
                  {gifts.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D9B668]/20 bg-[#120A0D] px-5 py-4"
                    >
                      <div>
                        <p className="font-display text-xl text-[#F6F1E7]">{g.titleEn}</p>
                        <p className="text-xs text-[#A8998C]">
                          {g.category} · {g.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePublish('gifts', g.id, g.published)}
                          className="min-h-[36px] cursor-pointer rounded-full border border-[#D9B668]/30 px-3 text-xs text-[#E6CB8E]"
                        >
                          {g.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDoc('gifts', g.id)}
                          className="min-h-[36px] cursor-pointer rounded-full border border-red-500/30 px-3 text-xs text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
