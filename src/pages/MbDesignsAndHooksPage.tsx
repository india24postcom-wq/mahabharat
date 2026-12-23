import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetch, buildMediaUrl } from '../services/api';
import {
  MB_EPIC_LABELS,
  MB_HOOK_MOOD_META,
  MB_MOOD_THEMES,
  MB_MOOD_THEME_LIST,
  type MBEpic,
  type MBHookMood,
  type MBMoodThemeId,
  type MBStoryRecord,
} from '../shared/mbRahasyaTypes';

interface DesignItem {
  designKey: string;
  templateId: string;
  displayName: string;
  epic: MBEpic;
  themeId: MBMoodThemeId;
  layoutStyle: string;
  preferredCharacters: string[];
  description: string;
  isLightTheme: boolean;
  isActive: boolean;
}

interface HookItem {
  id: number;
  phraseKey: string;
  mood: MBHookMood;
  epic: MBEpic;
  text: string;
  isActive: boolean;
}

interface CarouselSummary {
  deckKey: string;
  mediaType: string;
  epic: string;
  format: string;
  themeId: string;
  title: string;
  caption: string;
  hashtags: string;
  slideCount: number;
  createdAt: string;
}

type HubTab = 'designs' | 'hooks' | 'carousels';

export const MbDesignsAndHooksPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<HubTab>('designs');
  const [epicFilter, setEpicFilter] = useState<'all' | MBEpic>('all');
  const [moodFilter, setMoodFilter] = useState<'all' | MBHookMood>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add Hook Form
  const [newHookText, setNewHookText] = useState('');
  const [newHookEpic, setNewHookEpic] = useState<MBEpic>('mahabharata');
  const [newHookMood, setNewHookMood] = useState<MBHookMood>('question');

  // Carousel / Image Generator Form
  const [genStoryId, setGenStoryId] = useState<string>('auto');
  const [genEpic, setGenEpic] = useState<MBEpic>('mahabharata');
  const [genMood, setGenMood] = useState<MBHookMood>('question');
  const [genTheme, setGenTheme] = useState<MBMoodThemeId>('kurukshetra_ember');
  const [genFormat, setGenFormat] = useState<'4:5' | '1:1' | '16:9'>('4:5');
  const [genSingle, setGenSingle] = useState(false);
  const [previewDeck, setPreviewDeck] = useState<CarouselSummary | null>(null);

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice((p) => (p?.text === text ? null : p)), 4500);
  };

  const { data: designsData, isLoading: designsLoading } = useQuery({
    queryKey: ['mb-designs', epicFilter],
    queryFn: () =>
      apiFetch<{ designs: DesignItem[] }>(
        `/mb/designs${epicFilter !== 'all' ? `?epic=${epicFilter}` : ''}`
      ),
  });

  const { data: hooksData, isLoading: hooksLoading } = useQuery({
    queryKey: ['mb-hooks', epicFilter, moodFilter],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (epicFilter !== 'all') qs.set('epic', epicFilter);
      if (moodFilter !== 'all') qs.set('mood', moodFilter);
      return apiFetch<{ hooks: HookItem[] }>(`/mb/hooks?${qs.toString()}`);
    },
  });

  const { data: storiesData } = useQuery({
    queryKey: ['mb-stories-picker'],
    queryFn: () => apiFetch<{ stories: MBStoryRecord[] }>('/mb/stories'),
  });

  const { data: carouselsData } = useQuery({
    queryKey: ['mb-carousels'],
    queryFn: () => apiFetch<{ carousels: CarouselSummary[] }>('/mb/carousels'),
  });

  const toggleDesignMut = useMutation({
    mutationFn: (p: { templateId: string; isActive: boolean }) =>
      apiFetch(`/mb/designs/${encodeURIComponent(p.templateId)}/toggle`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: p.isActive }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mb-designs'] }),
  });

  const addHookMut = useMutation({
    mutationFn: () =>
      apiFetch('/mb/hooks', {
        method: 'POST',
        body: JSON.stringify({ text: newHookText.trim(), epic: newHookEpic, mood: newHookMood }),
      }),
    onSuccess: () => {
      setNewHookText('');
      queryClient.invalidateQueries({ queryKey: ['mb-hooks'] });
      flash('ok', 'New Hinglish hook added to MB Rahasya bank.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Could not add hook.'),
  });

  const deleteHookMut = useMutation({
    mutationFn: (id: number) => apiFetch(`/mb/hooks/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mb-hooks'] });
      flash('ok', 'Hook removed.');
    },
  });

  const genCarouselMut = useMutation({
    mutationFn: () =>
      apiFetch<{ deck: CarouselSummary }>('/mb/carousels/generate', {
        method: 'POST',
        body: JSON.stringify({
          storyId: genStoryId !== 'auto' ? Number(genStoryId) : undefined,
          epic: genStoryId === 'auto' ? genEpic : undefined,
          hookMood: genMood,
          themeId: genTheme,
          format: genFormat,
          singleImage: genSingle,
        }),
      }),
    onSuccess: (res) => {
      setPreviewDeck(res.deck);
      queryClient.invalidateQueries({ queryKey: ['mb-carousels'] });
      flash(
        'ok',
        `Generated ${res.deck.slideCount} MB Rahasya ${res.deck.slideCount === 1 ? 'image' : 'carousel slides'} (${res.deck.format}).`
      );
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Generation failed.'),
  });

  const designs = designsData?.designs || [];
  const hooks = hooksData?.hooks || [];
  const carousels = carouselsData?.carousels || [];
  const stories = storiesData?.stories || [];

  const activeDeck = useMemo(
    () => previewDeck || carousels[0] || null,
    [previewDeck, carousels]
  );

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#1D1610] via-[#2B1D12] to-[#1A1A28] text-[#FFF8EB] rounded-2xl p-6 border border-[#C6A45B]/45 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-semibold">
            MB Rahasya — Designs, Hooks & Carousels
          </h1>
          <p className="text-xs text-[#E5D7BF]">
            100% Ramayana, Mahabharata & Epic Connection assets. Zero astrology, zero Rashifal.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="rounded-xl bg-white/10 border border-[#C6A45B]/35 px-3.5 py-2 text-center">
            <div className="text-lg font-bold text-[#FCD34D]">{designs.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-[#E5D7BF]">Designs</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-[#C6A45B]/35 px-3.5 py-2 text-center">
            <div className="text-lg font-bold text-[#FCD34D]">{hooks.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-[#E5D7BF]">Hooks</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-[#C6A45B]/35 px-3.5 py-2 text-center">
            <div className="text-lg font-bold text-[#FCD34D]">{carousels.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-[#E5D7BF]">Decks</div>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-medium border ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C6A45B]/35 pb-2">
        {[
          { id: 'designs' as HubTab, label: 'Epic Designs (36)', icon: Palette },
          { id: 'hooks' as HubTab, label: 'Hinglish Hooks (60+)', icon: Sparkles },
          { id: 'carousels' as HubTab, label: 'Carousels & Images', icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#D99B32] text-[#1C1915]'
                  : 'bg-white border border-[#C6A45B]/35 text-[#4A4236] hover:bg-[#EFE9DC]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Epic Filter (shared for designs & hooks) */}
      {(tab === 'designs' || tab === 'hooks') && (
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'mahabharata', 'ramayana', 'connection'] as const).map((ep) => (
            <button
              key={ep}
              type="button"
              onClick={() => setEpicFilter(ep)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                epicFilter === ep
                  ? 'bg-[#1C1915] text-[#FFF8EB]'
                  : 'bg-white border-[#C6A45B]/35 text-[#4A4236]'
              }`}
            >
              {ep === 'all' ? 'All Epics' : MB_EPIC_LABELS[ep]}
            </button>
          ))}
          {tab === 'hooks' && (
            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value as 'all' | MBHookMood)}
              className="ml-auto px-3 py-1.5 rounded-lg bg-white border border-[#C6A45B]/35 text-xs"
            >
              <option value="all">All Hook Moods</option>
              {(Object.keys(MB_HOOK_MOOD_META) as MBHookMood[]).map((m) => (
                <option key={m} value={m}>
                  {MB_HOOK_MOOD_META[m].label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* TAB 1: DESIGNS */}
      {tab === 'designs' && (
        designsLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#9A7225]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {designs.map((d) => {
              const theme = MB_MOOD_THEMES[d.themeId] || MB_MOOD_THEMES.kurukshetra_ember;
              return (
                <div
                  key={d.designKey}
                  className="bg-white rounded-xl border border-[#C6A45B]/35 overflow-hidden flex flex-col justify-between"
                >
                  <div
                    className="h-28 p-3.5 flex flex-col justify-between"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.badgeBg} 100%)`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-black/50 text-[10px] font-bold uppercase text-[#FCD34D]">
                        {MB_EPIC_LABELS[d.epic]}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: theme.highlightColor }}
                      />
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">{d.displayName}</div>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    <p className="text-[11px] text-[#4A4236]">{d.description}</p>
                    <div className="text-[10px] text-[#6E6557] capitalize">
                      Characters: {d.preferredCharacters.join(', ')}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#EFE9DC]">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#9A7225]">
                        {d.isActive ? 'Active in rotation' : 'Paused'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleDesignMut.mutate({ templateId: d.templateId, isActive: !d.isActive })
                        }
                        className={`px-2.5 py-1 rounded text-[10px] font-semibold border ${
                          d.isActive
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-[#F8F5EE] border-[#C6A45B]/35 text-[#4A4236]'
                        }`}
                      >
                        {d.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* TAB 2: HINGLISH HOOKS BANK */}
      {tab === 'hooks' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#C6A45B]/35 p-4 space-y-3">
            <div className="text-xs font-semibold text-[#1C1915]">Add New Hinglish Viral Hook</div>
            <div className="flex flex-col md:flex-row gap-2.5">
              <input
                value={newHookText}
                onChange={(e) => setNewHookText(e.target.value)}
                placeholder="Write a scroll-stopping Hinglish hook for Ramayana or Mahabharata..."
                className="flex-1 px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              />
              <select
                value={newHookEpic}
                onChange={(e) => setNewHookEpic(e.target.value as MBEpic)}
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                <option value="mahabharata">Mahabharata</option>
                <option value="ramayana">Ramayana</option>
                <option value="connection">Epic Connection</option>
              </select>
              <select
                value={newHookMood}
                onChange={(e) => setNewHookMood(e.target.value as MBHookMood)}
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                {(Object.keys(MB_HOOK_MOOD_META) as MBHookMood[]).map((m) => (
                  <option key={m} value={m}>
                    {MB_HOOK_MOOD_META[m].label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={newHookText.trim().length < 8 || addHookMut.isPending}
                onClick={() => addHookMut.mutate()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D99B32] text-[#1C1915] font-semibold text-xs disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Hook</span>
              </button>
            </div>
          </div>

          {hooksLoading ? (
            <div className="py-10 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#9A7225]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {hooks.map((h) => (
                <div
                  key={h.id}
                  className="bg-white rounded-xl border border-[#C6A45B]/35 p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#FDF4DF] text-[#9A7225] text-[10px] font-bold uppercase">
                        {MB_HOOK_MOOD_META[h.mood]?.label || h.mood}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#F8F5EE] text-[#4A4236] text-[10px] font-semibold uppercase">
                        {MB_EPIC_LABELS[h.epic] || h.epic}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => copyText(String(h.id), h.text)}
                        className="p-1.5 rounded hover:bg-[#EFE9DC] text-[#4A4236]"
                        aria-label="Copy hook"
                      >
                        {copiedId === String(h.id) ? (
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHookMut.mutate(h.id)}
                        className="p-1.5 rounded hover:bg-red-50 text-red-600"
                        aria-label="Delete hook"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-[#1C1915] leading-relaxed">{h.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MB RAHASYA CAROUSEL & IMAGE GENERATOR */}
      {tab === 'carousels' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 bg-white rounded-xl border border-[#C6A45B]/35 p-5 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1C1915]">
              Generate Epic Carousel or Image (100% Free)
            </h2>
            <p className="text-xs text-[#6E6557]">
              Renders character-matched cinematic painting slides with bold Hinglish captions and source attribution.
            </p>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#6E6557]">Story</span>
              <select
                value={genStoryId}
                onChange={(e) => setGenStoryId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                <option value="auto">Auto-pick by Epic</option>
                {stories.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    [{MB_EPIC_LABELS[s.epic]}] {s.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#6E6557]">Epic</span>
                <select
                  value={genEpic}
                  onChange={(e) => setGenEpic(e.target.value as MBEpic)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  <option value="mahabharata">Mahabharata</option>
                  <option value="ramayana">Ramayana</option>
                  <option value="connection">Epic Connection</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#6E6557]">Hook Mood</span>
                <select
                  value={genMood}
                  onChange={(e) => setGenMood(e.target.value as MBHookMood)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  {(Object.keys(MB_HOOK_MOOD_META) as MBHookMood[]).map((m) => (
                    <option key={m} value={m}>
                      {MB_HOOK_MOOD_META[m].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#6E6557]">Theme</span>
                <select
                  value={genTheme}
                  onChange={(e) => setGenTheme(e.target.value as MBMoodThemeId)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  {MB_MOOD_THEME_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#6E6557]">Format</span>
                <select
                  value={genFormat}
                  onChange={(e) => setGenFormat(e.target.value as '4:5' | '1:1' | '16:9')}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  <option value="4:5">4:5 Instagram Portrait</option>
                  <option value="1:1">1:1 Square Post</option>
                  <option value="16:9">16:9 Landscape</option>
                </select>
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGenSingle(false)}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                  !genSingle ? 'bg-[#1C1915] text-[#FFF8EB]' : 'bg-[#F8F5EE] border-[#C6A45B]/35'
                }`}
              >
                Multi-Slide Carousel
              </button>
              <button
                type="button"
                onClick={() => setGenSingle(true)}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                  genSingle ? 'bg-[#1C1915] text-[#FFF8EB]' : 'bg-[#F8F5EE] border-[#C6A45B]/35'
                }`}
              >
                Single Poster Image
              </button>
            </div>

            <button
              type="button"
              disabled={genCarouselMut.isPending}
              onClick={() => genCarouselMut.mutate()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#D99B32] hover:bg-[#C6A45B] text-[#1C1915] font-bold text-xs disabled:opacity-60"
            >
              {genCarouselMut.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImageIcon className="h-4 w-4" />
              )}
              <span>
                {genCarouselMut.isPending
                  ? 'Rendering Slides...'
                  : genSingle
                    ? 'Generate MB Rahasya Image'
                    : 'Generate MB Rahasya Carousel'}
              </span>
            </button>
          </div>

          <div className="xl:col-span-7 space-y-4">
            {activeDeck ? (
              <div className="bg-white rounded-xl border border-[#C6A45B]/40 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A7225]">
                      {activeDeck.epic} · {activeDeck.format} · {activeDeck.slideCount} Slide(s)
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#1C1915]">
                      {activeDeck.title}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Array.from({ length: activeDeck.slideCount }).map((_, idx) => (
                    <div
                      key={`${activeDeck.deckKey}-${idx}`}
                      className="rounded-xl overflow-hidden border border-[#C6A45B]/35 bg-[#181512]"
                    >
                      <img
                        src={buildMediaUrl(
                          `/carousels/${encodeURIComponent(activeDeck.deckKey)}/slide/${idx + 1}.png`
                        )}
                        alt={`Slide ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/25 text-xs text-[#4A4236] whitespace-pre-line">
                  {activeDeck.caption}
                  {'\n\n'}
                  <span className="font-semibold text-[#9A7225]">{activeDeck.hashtags}</span>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-dashed border-[#C6A45B]/50 p-10 text-center text-xs text-[#6E6557]">
                Click &ldquo;Generate MB Rahasya Carousel&rdquo; to render your first Ramayana/Mahabharata deck.
              </div>
            )}

            {carousels.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {carousels.map((c) => (
                  <button
                    key={c.deckKey}
                    type="button"
                    onClick={() => setPreviewDeck(c)}
                    className={`text-left p-3 rounded-xl border transition-colors ${
                      activeDeck?.deckKey === c.deckKey
                        ? 'bg-[#FDF4DF] border-[#D99B32]'
                        : 'bg-white border-[#C6A45B]/35 hover:bg-[#EFE9DC]'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase text-[#9A7225]">
                      {c.epic} · {c.slideCount} slides · {c.format}
                    </div>
                    <div className="text-xs font-semibold text-[#1C1915] truncate">{c.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
