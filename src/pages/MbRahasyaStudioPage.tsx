import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Film,
  Flame,
  Image as ImageIcon,
  Loader2,
  Mic,
  Music2,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { apiFetch, downloadAuthenticatedFile, getAccessToken } from '../services/api';
import { AuthenticatedVideoPlayer } from '../components/AuthenticatedVideoPlayer';
import { MayaTtsConfigPanel } from '../components/MayaTtsConfigPanel';
import { MbRahasyaPreview } from '../components/MbRahasyaPreview';
import {
  MB_BRAND_DEFAULTS,
  MB_CHARACTER_BIBLE,
  MB_CROP_PRESETS,
  MB_DURATION_TARGETS,
  MB_EPIC_LABELS,
  MB_HOOK_MOOD_META,
  MB_MOOD_THEME_LIST,
  MB_NARRATION_STYLES,
  MB_PILLAR_LABELS,
  MB_SOURCE_LABELS,
  MB_VOICE_CATALOG,
  buildSceneImagePrompt,
  defaultStudioRightTab,
  hasRenderableVideo,
  isGeminiNarrationVoice,
  isMaya2Voice,
  type MBCameraMotion,
  type MBCropPreset,
  type MBDurationSec,
  type MBEpic,
  type MBHookMood,
  type MBMoodThemeId,
  type MBNarrationStyleId,
  type MBPillar,
  type MBSceneBeat,
  type MBScriptBlueprint,
  type MBScriptRecord,
  type MBShotType,
  type MBStoryRecord,
  type MBVisualAssetRecord,
  type MBVoiceId,
} from '../shared/mbRahasyaTypes';

interface OverviewResponse {
  brand: {
    id: number | null;
    name: string;
    wordmark: string;
    handle: string;
    website: string;
    tagline: string;
    voiceProvider: MBVoiceId;
  };
  geminiConfigured: boolean;
  stats: {
    stories: number;
    visualAssets: number;
    scripts: number;
    renderedVideos: number;
  };
  characters: typeof MB_CHARACTER_BIBLE;
  themes: typeof MB_MOOD_THEME_LIST;
  assets: MBVisualAssetRecord[];
  recentScripts: MBScriptRecord[];
}

type StudioTab = 'stories' | 'studio' | 'vault' | 'saved';

const VOICE_OPTIONS = MB_VOICE_CATALOG;

const CAMERA_MOTION_OPTIONS: Array<{ id: MBCameraMotion; label: string }> = [
  { id: 'zoom_in_punch', label: 'Hook Zoom Punch' },
  { id: 'slow_push', label: 'Slow Push In' },
  { id: 'pull_out_reveal', label: 'Pull-Out Reveal' },
  { id: 'pan_left', label: 'Pan Left' },
  { id: 'pan_right', label: 'Pan Right' },
  { id: 'drift_up', label: 'Drift Up' },
];

function parseStudioTab(raw: string | null): StudioTab {
  if (raw === 'studio' || raw === 'vault' || raw === 'saved' || raw === 'stories') return raw;
  return 'stories';
}

export const MbRahasyaStudioPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<StudioTab>(() => parseStudioTab(searchParams.get('tab')));
  const [savedFilter, setSavedFilter] = useState<'all' | 'rendered' | 'draft'>('all');
  const [theaterScript, setTheaterScript] = useState<MBScriptRecord | null>(null);
  const [rightPreviewTab, setRightPreviewTab] = useState<'video' | 'storyboard'>('storyboard');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const urlTab = parseStudioTab(searchParams.get('tab'));
    setActiveTab(urlTab);
  }, [searchParams]);

  useEffect(() => {
    if (!theaterScript) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterScript(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theaterScript]);

  const selectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    if (tab === 'stories') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  // Filters for Story Vault & Visual Vault
  const [epicFilter, setEpicFilter] = useState<'all' | MBEpic>('all');
  const [pillarFilter, setPillarFilter] = useState<'all' | MBPillar>('all');
  const [charFilter, setCharFilter] = useState<string>('all');
  const [vaultCharFilter, setVaultCharFilter] = useState<string>('all');

  // Script Generator Form State
  const [topic, setTopic] = useState('');
  const [genEpic, setGenEpic] = useState<MBEpic>('mahabharata');
  const [genPillar, setGenPillar] = useState<MBPillar>('secret_event');
  const [genHookMood, setGenHookMood] = useState<MBHookMood>('question');
  const [genDuration, setGenDuration] = useState<MBDurationSec>(60);
  const [genTheme, setGenTheme] = useState<MBMoodThemeId>('kurukshetra_ember');
  const [genVoice, setGenVoice] = useState<MBVoiceId>('maya2_tts');
  const [genCharacters, setGenCharacters] = useState<string[]>(['krishna', 'arjun']);

  // Active Script Workbench State
  const [activeScript, setActiveScript] = useState<MBScriptRecord | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [musicVolume, setMusicVolume] = useState<number>(0.45);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [narrationStyle, setNarrationStyle] = useState<MBNarrationStyleId>('epic_mystery');
  const [customStylePrompt, setCustomStylePrompt] = useState<string>('');
  const [auditioning, setAuditioning] = useState<boolean>(false);
  const [auditionUrl, setAuditionUrl] = useState<string | null>(null);
  const [auditionMeta, setAuditionMeta] = useState<string | null>(null);
  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);
  const [lastRenderReport, setLastRenderReport] = useState<{
    durationSec: number;
    sizeBytes: number;
    voiceProviderUsed: string;
    voiceName: string;
    fallbackUsed: boolean;
    warnings: string[];
    musicEnabled: boolean;
    sfxEnabled: boolean;
  } | null>(null);
  const [renderProgress, setRenderProgress] = useState<number>(0);

  // Add Story Form State
  const [showAddStory, setShowAddStory] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStorySummary, setNewStorySummary] = useState('');
  const [newStoryEpic, setNewStoryEpic] = useState<MBEpic>('mahabharata');
  const [newStoryPillar, setNewStoryPillar] = useState<MBPillar>('hidden_fact');
  const [newStorySourceRef, setNewStorySourceRef] = useState('');
  const [newStoryChars, setNewStoryChars] = useState<string[]>(['krishna', 'arjun']);

  // Upload Visual Asset State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadEpic, setUploadEpic] = useState<MBEpic>('mahabharata');
  const [uploadShot, setUploadShot] = useState<MBShotType>('hero_portrait');
  const [uploadChars, setUploadChars] = useState<string[]>(['krishna']);
  const [uploadMood, setUploadMood] = useState<MBMoodThemeId>('kurukshetra_ember');
  const [uploadDataUrl, setUploadDataUrl] = useState<string>('');

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice((prev) => (prev?.text === text ? null : prev)), 5000);
  };

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['mb-overview'],
    queryFn: () => apiFetch<OverviewResponse>('/mb/overview'),
  });

  const { data: storiesData } = useQuery({
    queryKey: ['mb-stories', epicFilter, pillarFilter, charFilter],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (epicFilter !== 'all') qs.set('epic', epicFilter);
      if (pillarFilter !== 'all') qs.set('pillar', pillarFilter);
      if (charFilter !== 'all') qs.set('character', charFilter);
      return apiFetch<{ stories: MBStoryRecord[] }>(`/mb/stories?${qs.toString()}`);
    },
  });

  const { data: scriptsData } = useQuery({
    queryKey: ['mb-scripts'],
    queryFn: () => apiFetch<{ scripts: MBScriptRecord[] }>('/mb/scripts'),
  });

  const assets = overview?.assets || [];
  const stories = storiesData?.stories || [];
  const savedScripts = scriptsData?.scripts || overview?.recentScripts || [];
  const renderedScripts = useMemo(
    () => savedScripts.filter((sc) => hasRenderableVideo(sc)),
    [savedScripts]
  );
  const draftScripts = useMemo(
    () => savedScripts.filter((sc) => !hasRenderableVideo(sc)),
    [savedScripts]
  );
  const displayedSavedScripts = useMemo(() => {
    if (savedFilter === 'rendered') return renderedScripts;
    if (savedFilter === 'draft') return draftScripts;
    return savedScripts;
  }, [savedFilter, renderedScripts, draftScripts, savedScripts]);

  const getScriptPosterUrl = (sc: MBScriptRecord): string | undefined => {
    const scene0 = sc.script?.scenes?.[0];
    const matched =
      assets.find((a) => scene0?.imageAssetId && a.id === scene0.imageAssetId) ||
      assets.find((a) => scene0?.imageAssetKey && a.assetKey === scene0.imageAssetKey) ||
      assets.find((a) => sc.script?.characters?.some((c) => a.characters.includes(c))) ||
      assets[0];
    return matched?.imageUrl;
  };

  const openScriptInStudio = (sc: MBScriptRecord) => {
    setActiveScript(sc);
    setActiveSceneIdx(0);
    setRightPreviewTab(defaultStudioRightTab(sc));
    selectTab('studio');
  };

  const filteredVaultAssets = useMemo(() => {
    if (vaultCharFilter === 'all') return assets;
    return assets.filter((a) => a.characters.includes(vaultCharFilter));
  }, [assets, vaultCharFilter]);

  const loadFromStoryMut = useMutation({
    mutationFn: (storyId: number) =>
      apiFetch<{ script: MBScriptRecord }>('/mb/scripts/from-story', {
        method: 'POST',
        body: JSON.stringify({ storyId, voiceProvider: genVoice }),
      }),
    onSuccess: (res) => {
      setActiveScript(res.script);
      setActiveSceneIdx(0);
      setRightPreviewTab('storyboard');
      selectTab('studio');
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', `Loaded "${res.script.title}" with strictly matched character artwork.`);
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to load story.'),
  });

  const generateScriptMut = useMutation({
    mutationFn: () =>
      apiFetch<{ script: MBScriptRecord }>('/mb/scripts/generate', {
        method: 'POST',
        body: JSON.stringify({
          topic: topic.trim(),
          epic: genEpic,
          pillar: genPillar,
          hookMood: genHookMood,
          durationSec: genDuration,
          themeId: genTheme,
          voiceProvider: genVoice,
          characters: genCharacters,
        }),
      }),
    onSuccess: (res) => {
      setActiveScript(res.script);
      setActiveSceneIdx(0);
      setRightPreviewTab('storyboard');
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', `Generated ${res.script.durationSec}s Hinglish script via Gemini (free tier).`);
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Gemini script generation failed.'),
  });

  const saveScriptMut = useMutation({
    mutationFn: (payload: {
      id: number;
      selectedHookIndex?: number;
      themeId?: MBMoodThemeId;
      voiceProvider?: MBVoiceId;
      script?: MBScriptBlueprint;
    }) =>
      apiFetch<{ script: MBScriptRecord }>(`/mb/scripts/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          selectedHookIndex: payload.selectedHookIndex,
          themeId: payload.themeId,
          voiceProvider: payload.voiceProvider,
          script: payload.script,
        }),
      }),
    onSuccess: (res) => {
      setActiveScript(res.script);
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to save script update.'),
  });

  interface RenderCompleteResponse {
    renderJobId: string;
    durationSec: number;
    sizeBytes: number;
    voiceProviderUsed: string;
    voiceName: string;
    fallbackUsed: boolean;
    warnings: string[];
    musicEnabled: boolean;
    sfxEnabled: boolean;
    script: MBScriptRecord;
  }

  interface RenderJobPollResponse {
    job: {
      jobId: string;
      status: string;
      progress: number;
      errorMessage: string | null;
      report: {
        durationSec?: number;
        sizeBytes?: number;
        voiceProviderUsed?: string;
        voiceName?: string;
        fallbackUsed?: boolean;
        warnings?: string[];
        musicEnabled?: boolean;
        sfxEnabled?: boolean;
      } | null;
    };
    script: MBScriptRecord | null;
  }

  const renderVideoMut = useMutation({
    mutationFn: async (params: { id: number; voiceProvider: MBVoiceId }): Promise<RenderCompleteResponse> => {
      setRenderProgress(2);
      const startRes = await apiFetch<
        | ({ queued: true; jobId: string; status: string; progress?: number } & Partial<RenderCompleteResponse>)
        | ({ queued?: false } & RenderCompleteResponse)
      >(`/mb/scripts/${params.id}/render-video`, {
        method: 'POST',
        body: JSON.stringify({
          voiceProvider: params.voiceProvider,
          narrationStyle,
          customStylePrompt: customStylePrompt.trim() || undefined,
          musicEnabled,
          musicVolume,
          sfxEnabled,
        }),
      });

      if (!('queued' in startRes && startRes.queued)) {
        return startRes as RenderCompleteResponse;
      }

      const jobId = startRes.jobId;
      const deadlineMs = Date.now() + 10 * 60 * 1000;
      let transientErrors = 0;

      while (Date.now() < deadlineMs) {
        await new Promise((resolve) => setTimeout(resolve, 1400));
        let poll: RenderJobPollResponse;
        try {
          poll = await apiFetch<RenderJobPollResponse>(`/mb/render-jobs/${encodeURIComponent(jobId)}`);
          transientErrors = 0;
        } catch (err) {
          transientErrors += 1;
          if (transientErrors >= 4) throw err;
          continue;
        }

        const pct = Number(poll.job.progress || 0);
        setRenderProgress((prev) => Math.max(prev, pct));

        if (poll.job.status === 'COMPLETED' && poll.script) {
          const rep = poll.job.report || {};
          return {
            renderJobId: jobId,
            durationSec: Number(rep.durationSec || poll.script.durationSec || 0),
            sizeBytes: Number(rep.sizeBytes || 0),
            voiceProviderUsed: String(rep.voiceProviderUsed || params.voiceProvider),
            voiceName: String(rep.voiceName || rep.voiceProviderUsed || params.voiceProvider),
            fallbackUsed: Boolean(rep.fallbackUsed),
            warnings: Array.isArray(rep.warnings) ? rep.warnings : [],
            musicEnabled: rep.musicEnabled !== false,
            sfxEnabled: rep.sfxEnabled !== false,
            script: poll.script,
          };
        }

        if (poll.job.status === 'FAILED' || poll.job.status === 'CANCELLED') {
          throw new Error(poll.job.errorMessage || 'Video rendering failed.');
        }
      }

      throw new Error('Video rendering timed out while polling progress.');
    },
    onSuccess: (res) => {
      setRenderProgress(100);
      setActiveScript(res.script);
      setRightPreviewTab('video');
      setLastRenderReport({
        durationSec: res.durationSec,
        sizeBytes: res.sizeBytes,
        voiceProviderUsed: res.voiceProviderUsed,
        voiceName: res.voiceName || res.voiceProviderUsed,
        fallbackUsed: Boolean(res.fallbackUsed),
        warnings: res.warnings || [],
        musicEnabled: res.musicEnabled,
        sfxEnabled: res.sfxEnabled,
      });
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash(
        'ok',
        `Rendered ${res.durationSec.toFixed(1)}s 1080×1920 MP4 (${(res.sizeBytes / (1024 * 1024)).toFixed(1)} MB) · Voice: ${res.voiceName || res.voiceProviderUsed}. Playable now on the right!`
      );
    },
    onError: (err) => {
      setRenderProgress(0);
      flash('err', err instanceof Error ? err.message : 'Video rendering failed.');
    },
  });

  const uploadCustomVoiceMut = useMutation({
    mutationFn: (params: { id: number; dataUrl: string; fileName: string }) =>
      apiFetch<{ script: MBScriptRecord }>(`/mb/scripts/${params.id}/upload-voice`, {
        method: 'POST',
        body: JSON.stringify({ dataUrl: params.dataUrl, fileName: params.fileName }),
      }),
    onSuccess: (res) => {
      setActiveScript(res.script);
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      if (voiceFileInputRef.current) voiceFileInputRef.current.value = '';
      flash('ok', 'Custom voiceover attached! Click Render 9:16 MP4 to master with epic drone & SFX.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Voiceover upload failed.'),
  });

  const removeCustomVoiceMut = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ script: MBScriptRecord }>(`/mb/scripts/${id}/custom-voice`, { method: 'DELETE' }),
    onSuccess: (res) => {
      setActiveScript(res.script);
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      flash('ok', 'Removed custom voiceover. Switched back to Neural Hindi TTS.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to remove voiceover.'),
  });

  const handleAuditionVoice = async () => {
    if (!activeScript) return;
    setAuditioning(true);
    try {
      const token = getAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'DashamargStudio',
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`/api/v1/mb/scripts/${activeScript.id}/preview-voice`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          voiceProvider: activeScript.voiceProvider,
          narrationStyle,
          customStylePrompt: customStylePrompt.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || 'Voice preview failed.');
      }
      const vName = res.headers.get('X-Voice-Name') || activeScript.voiceProvider;
      const isFallback = res.headers.get('X-Voice-Fallback') === '1';
      const blob = await res.blob();
      if (auditionUrl) URL.revokeObjectURL(auditionUrl);
      const url = URL.createObjectURL(blob);
      setAuditionUrl(url);
      setAuditionMeta(`${vName}${isFallback ? ' (fallback used)' : ' · Mastered 48kHz'}`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not preview voice.');
    } finally {
      setAuditioning(false);
    }
  };

  const handleCustomVoiceSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeScript) return;
    if (file.size > 15 * 1024 * 1024) {
      flash('err', 'Please choose an audio file smaller than 15 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        uploadCustomVoiceMut.mutate({ id: activeScript.id, dataUrl: reader.result, fileName: file.name });
      }
    };
    reader.readAsDataURL(file);
  };

  const addStoryMut = useMutation({
    mutationFn: () =>
      apiFetch<{ story: MBStoryRecord }>('/mb/stories', {
        method: 'POST',
        body: JSON.stringify({
          title: newStoryTitle.trim(),
          summary: newStorySummary.trim(),
          epic: newStoryEpic,
          pillar: newStoryPillar,
          sourceRef: newStorySourceRef.trim(),
          characters: newStoryChars,
        }),
      }),
    onSuccess: () => {
      setShowAddStory(false);
      setNewStoryTitle('');
      setNewStorySummary('');
      setNewStorySourceRef('');
      queryClient.invalidateQueries({ queryKey: ['mb-stories'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', 'Story added to Story Vault.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to add story.'),
  });

  const uploadAssetMut = useMutation({
    mutationFn: () =>
      apiFetch<{ asset: MBVisualAssetRecord }>('/mb/assets/upload', {
        method: 'POST',
        body: JSON.stringify({
          title: uploadTitle.trim(),
          epic: uploadEpic,
          characters: uploadChars,
          moodTags: [uploadMood],
          shotType: uploadShot,
          dataUrl: uploadDataUrl,
        }),
      }),
    onSuccess: () => {
      setUploadTitle('');
      setUploadDataUrl('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', 'Custom artwork added to Character Vault.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to upload image.'),
  });

  const deleteAssetMut = useMutation({
    mutationFn: (id: number) => apiFetch(`/mb/assets/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', 'Uploaded image removed.');
    },
    onError: (err) => flash('err', err instanceof Error ? err.message : 'Failed to delete image.'),
  });

  const deleteScriptMut = useMutation({
    mutationFn: (id: number) => apiFetch(`/mb/scripts/${id}`, { method: 'DELETE' }),
    onSuccess: (_res, id) => {
      if (activeScript?.id === id) setActiveScript(null);
      queryClient.invalidateQueries({ queryKey: ['mb-scripts'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      flash('ok', 'Script removed.');
    },
  });

  const toggleCharacter = (list: string[], setList: (next: string[]) => void, id: string) => {
    if (list.includes(id)) {
      if (list.length > 1) setList(list.filter((c) => c !== id));
    } else {
      setList([...list, id]);
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      flash('err', 'Please choose an image smaller than 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadDataUrl(reader.result);
        if (!uploadTitle) {
          setUploadTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    });
  };

  const updateActiveScene = (sceneIdx: number, patch: Partial<MBSceneBeat>) => {
    if (!activeScript) return;
    const nextScenes = activeScript.script.scenes.map((s, i) => (i === sceneIdx ? { ...s, ...patch } : s));
    const nextBlueprint: MBScriptBlueprint = { ...activeScript.script, scenes: nextScenes };
    setActiveScript({ ...activeScript, script: nextBlueprint });
    saveScriptMut.mutate({ id: activeScript.id, script: nextBlueprint });
  };

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="bg-gradient-to-r from-[#1D1610] via-[#2B1D12] to-[#1A1A28] text-[#FFF8EB] rounded-2xl p-6 border border-[#C6A45B]/45 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-[#FCD34D]">
            <Flame className="h-3.5 w-3.5" />
            <span>{overview?.brand.name || MB_BRAND_DEFAULTS.name} · 100% Free Hinglish Short-Video Studio</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            Ramayana & Mahabharata ke Ansune Rahasya
          </h1>
          <p className="text-xs sm:text-sm text-[#E5D7BF] leading-relaxed">
            Create 45s–2min Hinglish reels with emotional, strange, question & twist hooks, strictly character-matched cinematic realistic paintings, and free local FFmpeg MP4 rendering.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          {[
            { label: 'Stories', value: overview?.stats.stories ?? 0, targetTab: 'stories' as StudioTab },
            { label: 'Paintings', value: overview?.stats.visualAssets ?? 0, targetTab: 'vault' as StudioTab },
            { label: 'Scripts', value: overview?.stats.scripts ?? 0, targetTab: 'saved' as StudioTab },
            { label: 'MP4 Videos', value: Math.max(renderedScripts.length, overview?.stats.renderedVideos ?? 0), targetTab: 'saved' as StudioTab, highlight: true },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => {
                if (stat.targetTab === 'saved' && stat.label === 'MP4 Videos') {
                  setSavedFilter('rendered');
                } else if (stat.targetTab === 'saved') {
                  setSavedFilter('all');
                }
                selectTab(stat.targetTab);
              }}
              className={`rounded-xl px-3.5 py-2.5 text-center backdrop-blur-sm transition-colors border ${
                stat.highlight && stat.value > 0
                  ? 'bg-[#D99B32]/25 border-[#FCD34D]/60 hover:bg-[#D99B32]/40'
                  : 'bg-white/10 border-[#C6A45B]/35 hover:bg-white/20'
              }`}
              aria-label={`Open ${stat.label}`}
            >
              <div className="text-lg font-bold text-[#FCD34D] tabular-nums">{stat.value}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#E5D7BF]">{stat.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Transient Feedback Banner */}
      {notice && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-medium border flex items-center justify-between gap-3 ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Studio Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C6A45B]/35 pb-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'stories' as StudioTab, label: 'Story Vault', icon: BookOpen },
            { id: 'studio' as StudioTab, label: 'Script & Hook Studio', icon: Wand2 },
            { id: 'vault' as StudioTab, label: 'Character Vault', icon: ImageIcon },
            {
              id: 'saved' as StudioTab,
              label: renderedScripts.length > 0
                ? `Saved Videos (${renderedScripts.length} MP4 Ready)`
                : `Saved Videos (${savedScripts.length})`,
              icon: Film,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#D99B32] text-[#1C1915]'
                    : 'bg-white border border-[#C6A45B]/35 text-[#4A4236] hover:bg-[#EFE9DC]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {renderedScripts.length > 0 && activeTab !== 'saved' && (
          <button
            type="button"
            onClick={() => setTheaterScript(renderedScripts[0])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1915] hover:bg-[#332B21] text-[#FCD34D] text-xs font-semibold transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Watch Latest Video</span>
          </button>
        )}
      </div>

      {/* ===================== TAB 1: STORY VAULT ===================== */}
      {activeTab === 'stories' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#C6A45B]/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={epicFilter}
                onChange={(e) => setEpicFilter(e.target.value as 'all' | MBEpic)}
                className="px-3 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs text-[#1C1915]"
              >
                <option value="all">All Epics</option>
                <option value="mahabharata">Mahabharata</option>
                <option value="ramayana">Ramayana</option>
                <option value="connection">Epic Connections</option>
              </select>
              <select
                value={pillarFilter}
                onChange={(e) => setPillarFilter(e.target.value as 'all' | MBPillar)}
                className="px-3 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs text-[#1C1915]"
              >
                <option value="all">All Pillars</option>
                {(Object.keys(MB_PILLAR_LABELS) as MBPillar[]).map((p) => (
                  <option key={p} value={p}>
                    {MB_PILLAR_LABELS[p]}
                  </option>
                ))}
              </select>
              <select
                value={charFilter}
                onChange={(e) => setCharFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs text-[#1C1915]"
              >
                <option value="all">All Characters</option>
                {MB_CHARACTER_BIBLE.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddStory((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1C1915] text-[#FFF8EB] text-xs font-semibold hover:bg-[#332B21]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Story Idea</span>
            </button>
          </div>

          {showAddStory && (
            <div className="bg-white rounded-xl border border-[#C6A45B]/45 p-5 space-y-4">
              <h3 className="font-display text-base font-semibold">Add Custom Mystery to Story Vault</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={newStoryTitle}
                  onChange={(e) => setNewStoryTitle(e.target.value)}
                  placeholder="Title (e.g. Karna ne Arjun par Nagastra dobara kyun nahi chalaya?)"
                  className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                />
                <input
                  value={newStorySourceRef}
                  onChange={(e) => setNewStorySourceRef(e.target.value)}
                  placeholder="Source ref (e.g. Vyasa Mahabharata, Karna Parva)"
                  className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                />
                <select
                  value={newStoryEpic}
                  onChange={(e) => setNewStoryEpic(e.target.value as MBEpic)}
                  className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  <option value="mahabharata">Mahabharata</option>
                  <option value="ramayana">Ramayana</option>
                  <option value="connection">Epic Connection</option>
                </select>
                <select
                  value={newStoryPillar}
                  onChange={(e) => setNewStoryPillar(e.target.value as MBPillar)}
                  className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                >
                  {(Object.keys(MB_PILLAR_LABELS) as MBPillar[]).map((p) => (
                    <option key={p} value={p}>
                      {MB_PILLAR_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                value={newStorySummary}
                onChange={(e) => setNewStorySummary(e.target.value)}
                placeholder="Short Hinglish story summary..."
                className="w-full px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              />
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#6E6557]">Tag Characters</div>
                <div className="flex flex-wrap gap-1.5">
                  {MB_CHARACTER_BIBLE.slice(0, 10).map((c) => {
                    const selected = newStoryChars.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCharacter(newStoryChars, setNewStoryChars, c.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                          selected
                            ? 'bg-[#D99B32] text-[#1C1915] border-[#B47F20]'
                            : 'bg-[#F8F5EE] text-[#4A4236] border-[#C6A45B]/30'
                        }`}
                      >
                        {c.name.replace('Lord ', '')}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStory(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#C6A45B]/35 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!newStoryTitle.trim() || !newStorySummary.trim() || addStoryMut.isPending}
                  onClick={() => addStoryMut.mutate()}
                  className="px-4 py-1.5 rounded-lg bg-[#D99B32] text-[#1C1915] font-semibold text-xs disabled:opacity-50"
                >
                  {addStoryMut.isPending ? 'Saving...' : 'Save Story'}
                </button>
              </div>
            </div>
          )}

          {overviewLoading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#9A7225]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {stories.map((story) => {
                const thumbAsset =
                  assets.find((a) => story.characters.some((c) => a.characters.includes(c))) || assets[0];
                return (
                  <div
                    key={story.id}
                    className="bg-white rounded-xl border border-[#C6A45B]/35 overflow-hidden flex flex-col hover:border-[#C6A45B] transition-colors"
                  >
                    <div className="relative h-36 bg-[#1B1612] overflow-hidden">
                      {thumbAsset && (
                        <img
                          src={thumbAsset.imageUrl}
                          alt={thumbAsset.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#18120E]/95 via-[#18120E]/45 to-transparent" />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-black/70 text-[#FCD34D] text-[10px] font-bold uppercase tracking-wide">
                          {MB_EPIC_LABELS[story.epic]}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#D99B32]/90 text-[#1C1915] text-[10px] font-bold">
                          {MB_PILLAR_LABELS[story.pillar]}
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3 text-xs font-semibold text-[#FFF8EB] leading-snug">
                        {story.title}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <p className="text-xs text-[#4A4236] leading-relaxed">{story.summary}</p>
                        <div className="text-[11px] text-[#9A7225] font-medium">
                          {MB_SOURCE_LABELS[story.sourceType]} · {story.sourceRef}
                        </div>
                        <div className="text-[11px] text-[#6E6557]">
                          Characters: <span className="text-[#1C1915] font-medium">{story.characters.join(', ')}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE9DC]">
                        <span className="text-[10px] text-[#6E6557] uppercase tracking-wider font-semibold">
                          {story.script.scenes?.length || 0} scenes · {story.script.hooks?.length || 1} hooks
                        </span>
                        <button
                          type="button"
                          disabled={loadFromStoryMut.isPending}
                          onClick={() => loadFromStoryMut.mutate(story.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99B32] hover:bg-[#C6A45B] text-[#1C1915] text-xs font-semibold transition-colors disabled:opacity-60"
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>Open in Studio</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 2: SCRIPT & HOOK STUDIO ===================== */}
      {activeTab === 'studio' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column: Generator + Hook Selector + Storyboard */}
          <div className="xl:col-span-8 space-y-5">
            {/* Free Gemini Script Generator Panel */}
            <div className="bg-white rounded-xl border border-[#C6A45B]/35 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1915]">
                    Create Hinglish Script (45s – 2 min)
                  </h2>
                  <p className="text-xs text-[#6E6557]">
                    Uses free-tier Gemini (`gemini-helium`) for custom topics or load any curated Story Vault blueprint instantly.
                  </p>
                </div>
                {!overview?.geminiConfigured && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900">
                    Curated Story Vault Ready (add GEMINI_API_KEY env for AI custom scripts)
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Write topic (e.g., Jab Arjun ne Krishna se poochha: Yuddh ke baad Mera Gandiva kyun kamzor pad gaya?)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-sm text-[#1C1915] focus:outline-none focus:border-[#C6A45B]"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                  <span className="text-[11px] font-semibold text-[#6E6557]">Duration</span>
                  <select
                    value={genDuration}
                    onChange={(e) => setGenDuration(Number(e.target.value) as MBDurationSec)}
                    className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                  >
                    {([45, 60, 90, 120] as MBDurationSec[]).map((d) => (
                      <option key={d} value={d}>
                        {MB_DURATION_TARGETS[d].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] font-semibold text-[#6E6557]">Hook Mood</span>
                  <select
                    value={genHookMood}
                    onChange={(e) => setGenHookMood(e.target.value as MBHookMood)}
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
                  <span className="text-[11px] font-semibold text-[#6E6557]">Pillar</span>
                  <select
                    value={genPillar}
                    onChange={(e) => setGenPillar(e.target.value as MBPillar)}
                    className="w-full px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                  >
                    {(Object.keys(MB_PILLAR_LABELS) as MBPillar[]).map((p) => (
                      <option key={p} value={p}>
                        {MB_PILLAR_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#6E6557]">
                  Lock Visuals to Script Characters (strictly filters paintings)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MB_CHARACTER_BIBLE.slice(0, 12).map((c) => {
                    const active = genCharacters.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCharacter(genCharacters, setGenCharacters, c.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                          active
                            ? 'bg-[#D99B32] text-[#1C1915] border-[#B47F20]'
                            : 'bg-[#F8F5EE] text-[#4A4236] border-[#C6A45B]/30 hover:bg-[#EFE9DC]'
                        }`}
                      >
                        {c.name.replace('Lord ', '')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={genTheme}
                    onChange={(e) => setGenTheme(e.target.value as MBMoodThemeId)}
                    className="px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                  >
                    {MB_MOOD_THEME_LIST.map((t) => (
                      <option key={t.id} value={t.id}>
                        Theme: {t.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={genVoice}
                    onChange={(e) => setGenVoice(e.target.value as MBVoiceId)}
                    className="px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        Voice: {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={!topic.trim() || generateScriptMut.isPending}
                  onClick={() => generateScriptMut.mutate()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1C1915] hover:bg-[#332B21] text-[#FCD34D] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {generateScriptMut.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5" />
                  )}
                  <span>{generateScriptMut.isPending ? 'Writing Hinglish Script...' : 'Generate with Gemini (Free)'}</span>
                </button>
              </div>

              {!activeScript && isMaya2Voice(genVoice) && (
                <MayaTtsConfigPanel compact />
              )}
            </div>

            {/* Active Script Workbench */}
            {activeScript ? (
              <div className="space-y-4">
                {/* Active Script Header & Controls */}
                <div className="bg-white rounded-xl border border-[#C6A45B]/45 p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#9A7225]">
                        <span>{MB_EPIC_LABELS[activeScript.epic]}</span>
                        <span>·</span>
                        <span>{MB_PILLAR_LABELS[activeScript.pillar]}</span>
                        <span>·</span>
                        <span>{MB_SOURCE_LABELS[activeScript.script.sourceType]}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#1C1915]">
                        {activeScript.title}
                      </h2>
                      <p className="text-[11px] text-[#6E6557]">
                        Source: {activeScript.script.sourceRef} · Characters locked:{' '}
                        <span className="font-semibold text-[#1C1915]">
                          {activeScript.script.characters?.join(', ')}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={activeScript.themeId}
                        onChange={(e) =>
                          saveScriptMut.mutate({
                            id: activeScript.id,
                            themeId: e.target.value as MBMoodThemeId,
                          })
                        }
                        className="px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                      >
                        {MB_MOOD_THEME_LIST.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={activeScript.voiceProvider}
                        onChange={(e) =>
                          saveScriptMut.mutate({
                            id: activeScript.id,
                            voiceProvider: e.target.value as MBVoiceId,
                          })
                        }
                        className="px-2.5 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
                      >
                        {VOICE_OPTIONS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={renderVideoMut.isPending}
                        onClick={() =>
                          renderVideoMut.mutate({
                            id: activeScript.id,
                            voiceProvider: activeScript.voiceProvider,
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D99B32] hover:bg-[#C6A45B] text-[#1C1915] text-xs font-bold transition-colors disabled:opacity-60"
                      >
                        {renderVideoMut.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Video className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {renderVideoMut.isPending
                            ? `Rendering HD MP4... ${Math.max(2, renderProgress)}%`
                            : 'Render 9:16 MP4 (Free)'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {renderVideoMut.isPending && (
                    <div
                      data-testid="mb-render-progress"
                      className="rounded-lg bg-[#FFFBF2] border border-[#C6A45B]/55 px-3.5 py-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#7A5615]">
                        <span>
                          {renderProgress < 36
                            ? 'Synthesizing Hindi voice narration across scenes...'
                            : renderProgress < 86
                              ? 'Rendering 2.5D Ken Burns cinema scenes & kinetic captions...'
                              : 'Cross-fading scenes & mastering final 1080×1920 MP4...'}
                        </span>
                        <span className="tabular-nums font-bold">{Math.max(2, renderProgress)}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EFE6D2] overflow-hidden">
                        <div
                          className="h-full bg-[#D99B32] transition-all duration-300"
                          style={{ width: `${Math.max(4, Math.min(100, renderProgress))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Studio Audio & Cinema Mastering Bar */}
                  <div className="rounded-xl bg-[#F8F5EE] border border-[#C6A45B]/35 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1C1915] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={musicEnabled}
                            onChange={(e) => setMusicEnabled(e.target.checked)}
                            className="accent-[#D99B32]"
                          />
                          <Music2 className="h-3.5 w-3.5 text-[#9A7225]" />
                          <span>Epic Ambient Drone</span>
                        </label>
                        {musicEnabled && (
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6E6557]">
                            <span>Vol</span>
                            <input
                              type="range"
                              min={0.1}
                              max={0.9}
                              step={0.05}
                              value={musicVolume}
                              onChange={(e) => setMusicVolume(Number(e.target.value))}
                              className="w-20 accent-[#D99B32]"
                            />
                            <span className="tabular-nums w-7">{Math.round(musicVolume * 100)}%</span>
                          </label>
                        )}
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1C1915] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sfxEnabled}
                            onChange={(e) => setSfxEnabled(e.target.checked)}
                            className="accent-[#D99B32]"
                          />
                          <Sparkles className="h-3.5 w-3.5 text-[#9A7225]" />
                          <span>Hook Boom & Whoosh SFX</span>
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={auditioning}
                          onClick={handleAuditionVoice}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/40 text-[11px] font-semibold text-[#1C1915] hover:bg-[#EFE9DC] disabled:opacity-50"
                        >
                          {auditioning ? <Loader2 className="h-3 w-3 animate-spin" /> : <Volume2 className="h-3 w-3 text-[#9A7225]" />}
                          <span>{auditioning ? 'Generating...' : 'Audition Voice'}</span>
                        </button>

                        <input
                          ref={voiceFileInputRef}
                          type="file"
                          accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/m4a,audio/ogg,audio/webm"
                          onChange={handleCustomVoiceSelected}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadCustomVoiceMut.isPending}
                          onClick={() => voiceFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1C1915] text-[#FCD34D] text-[11px] font-semibold hover:bg-[#332B21] disabled:opacity-50"
                        >
                          <Mic className="h-3 w-3" />
                          <span>{activeScript.customVoiceAvailable ? 'Replace My Voice' : 'Upload My Voice (MP3/WAV)'}</span>
                        </button>

                        {activeScript.customVoiceAvailable && (
                          <button
                            type="button"
                            onClick={() => removeCustomVoiceMut.mutate(activeScript.id)}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-50 border border-red-200 text-[11px] font-medium text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Use TTS</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isMaya2Voice(activeScript.voiceProvider) && (
                      <MayaTtsConfigPanel
                        compact
                        defaultTestText={
                          activeScript.script.hooks?.[activeScript.selectedHookIndex]?.spokenDevanagari ||
                          activeScript.script.hooks?.[activeScript.selectedHookIndex]?.spokenLine ||
                          activeScript.script.scenes?.[0]?.narrationLine ||
                          'नमस्ते, एमबी रहस्य में आपका स्वागत है।'
                        }
                      />
                    )}

                    {isGeminiNarrationVoice(activeScript.voiceProvider) && (
                      <div className="rounded-lg bg-[#FFFBF2] border border-[#C6A45B]/45 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#7A5615]">
                            Gemini Narration Mode (Google AI Studio–style human delivery)
                          </span>
                          {!overview?.geminiConfigured && (
                            <span className="text-[10px] font-semibold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
                              Add GEMINI_API_KEY in Settings &gt; Secrets
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <label className="space-y-1">
                            <span className="text-[10px] font-semibold text-[#6E6557]">Narration Persona</span>
                            <select
                              value={narrationStyle}
                              onChange={(e) => setNarrationStyle(e.target.value as MBNarrationStyleId)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/35 text-[11px]"
                            >
                              {MB_NARRATION_STYLES.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {st.label} — {st.shortHint}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1">
                            <span className="text-[10px] font-semibold text-[#6E6557]">
                              Optional Director Prompt (overrides preset)
                            </span>
                            <input
                              type="text"
                              value={customStylePrompt}
                              onChange={(e) => setCustomStylePrompt(e.target.value)}
                              placeholder="e.g. Whispered awe, slow theatrical pause before secret reveal..."
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/35 text-[11px]"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {activeScript.customVoiceAvailable && (
                      <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        Custom voiceover active: <span className="font-semibold">{activeScript.customVoiceName}</span> — will be mastered with EQ, loudness normalization, ambient drone & SFX.
                      </div>
                    )}

                    {auditionUrl && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <audio controls src={auditionUrl} className="h-8 flex-1 min-w-[200px]" />
                        {auditionMeta && <span className="text-[10px] font-semibold text-[#6E6557]">{auditionMeta}</span>}
                      </div>
                    )}

                    {lastRenderReport && (
                      <div
                        className={`text-[11px] rounded-lg px-3 py-2 border ${
                          lastRenderReport.fallbackUsed
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}
                      >
                        <div className="font-semibold">
                          Last render: {lastRenderReport.durationSec.toFixed(1)}s · 1080×1920 H.264 ·{' '}
                          {(lastRenderReport.sizeBytes / (1024 * 1024)).toFixed(1)} MB · Voice: {lastRenderReport.voiceName}
                          {lastRenderReport.musicEnabled ? ' · Epic Drone' : ''}
                          {lastRenderReport.sfxEnabled ? ' · SFX' : ''}
                        </div>
                        {lastRenderReport.warnings?.length > 0 && (
                          <div className="mt-0.5 text-[10px]">{lastRenderReport.warnings.join(' · ')}</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 3-Hook Selector */}
                  {activeScript.script.hooks?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#EFE9DC]">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E6557]">
                        Select Opening Hook (shifts Scene 1 narration & bold headline)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {activeScript.script.hooks.map((h, idx) => {
                          const selected = activeScript.selectedHookIndex === idx;
                          return (
                            <button
                              key={`${h.mood}-${idx}`}
                              type="button"
                              onClick={() => {
                                setActiveSceneIdx(0);
                                saveScriptMut.mutate({ id: activeScript.id, selectedHookIndex: idx });
                              }}
                              className={`text-left p-3 rounded-xl border transition-colors ${
                                selected
                                  ? 'bg-[#FDF4DF] border-[#D99B32] ring-1 ring-[#D99B32]'
                                  : 'bg-[#F8F5EE] border-[#C6A45B]/30 hover:bg-[#EFE9DC]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7225]">
                                  {h.label}
                                </span>
                                {selected && <Check className="h-3.5 w-3.5 text-[#9A7225]" />}
                              </div>
                              <p className="text-[11px] text-[#1C1915] leading-snug">{h.spokenLine}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Scene-by-Scene Storyboard Cards */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-[#1C1915]">
                      Scene-by-Scene Visual Shift Storyboard ({activeScript.script.scenes?.length || 0} scenes)
                    </h3>
                    <span className="text-[11px] text-[#6E6557]">
                      Click a scene to preview it live on the right
                    </span>
                  </div>

                  {activeScript.script.scenes?.map((scene, idx) => {
                    const isActive = idx === activeSceneIdx;
                    const sceneAsset =
                      assets.find((a) => scene.imageAssetId && a.id === scene.imageAssetId) ||
                      assets.find((a) => scene.imageAssetKey && a.assetKey === scene.imageAssetKey);
                    return (
                    <div
                      key={`scene-${idx}`}
                      onClick={() => {
                        setActiveSceneIdx(idx);
                        setRightPreviewTab('storyboard');
                      }}
                      className={`bg-white rounded-xl border p-4 cursor-pointer transition-all ${
                        isActive
                          ? 'border-[#D99B32] ring-1 ring-[#D99B32]'
                          : 'border-[#C6A45B]/30 hover:border-[#C6A45B]'
                      }`}
                    >
                        <div className="flex flex-col sm:flex-row gap-4">
                          {/* Matched Painting Thumbnail */}
                          <div className="w-full sm:w-24 h-36 sm:h-36 rounded-lg overflow-hidden bg-[#181512] shrink-0 relative border border-[#C6A45B]/35">
                            {sceneAsset && (
                              <img
                                src={sceneAsset.imageUrl}
                                alt={sceneAsset.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top"
                              />
                            )}
                            <div className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] text-[#FCD34D] font-bold text-center">
                              {scene.durationSec}s · {scene.hookShift ? 'SHIFT' : `S${idx + 1}`}
                            </div>
                          </div>

                          {/* Editable Scene Controls */}
                          <div className="flex-1 space-y-2.5 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-semibold text-xs text-[#1C1915]">
                                {idx + 1}. {scene.label}{' '}
                                <span className="text-[11px] font-normal text-[#6E6557]">
                                  ({scene.characters.join(', ')})
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyText(`prompt-${idx}`, buildSceneImagePrompt(scene, activeScript.epic));
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDF4DF] border border-[#C6A45B]/50 text-[10px] font-semibold text-[#7A5615] hover:bg-[#F5E4BC]"
                                title="Copy ready-to-use 9:16 cinematic oil-painting prompt for Leonardo, Ideogram, or Bing Image Creator"
                              >
                                {copiedKey === `prompt-${idx}` ? (
                                  <Check className="h-3 w-3 text-emerald-700" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                <span>{copiedKey === `prompt-${idx}` ? '9:16 Prompt Copied!' : 'Copy 9:16 Painting Prompt'}</span>
                              </button>
                            </div>

                            <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                              <label className="block text-[10px] font-semibold text-[#6E6557]">
                                Caption & Hinglish Narration
                              </label>
                              <textarea
                                rows={2}
                                value={scene.narrationLine}
                                onChange={(e) => {
                                  const nextScenes = activeScript.script.scenes.map((s, i) =>
                                    i === idx ? { ...s, narrationLine: e.target.value } : s
                                  );
                                  setActiveScript({
                                    ...activeScript,
                                    script: { ...activeScript.script, scenes: nextScenes },
                                  });
                                }}
                                onBlur={() => saveScriptMut.mutate({ id: activeScript.id, script: activeScript.script })}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/25 text-xs text-[#1C1915]"
                              />
                              <label className="block text-[10px] font-semibold text-[#9A7225]">
                                Spoken Hindi (Devanagari — optional, gives cleanest native hi-IN pronunciation)
                              </label>
                              <textarea
                                rows={1}
                                value={scene.narrationDevanagari || ''}
                                placeholder="e.g. युद्ध जीतने के बाद कृष्ण ने अर्जुन को रथ से पहले क्यों उतारा?"
                                onChange={(e) => {
                                  const nextScenes = activeScript.script.scenes.map((s, i) =>
                                    i === idx ? { ...s, narrationDevanagari: e.target.value } : s
                                  );
                                  setActiveScript({
                                    ...activeScript,
                                    script: { ...activeScript.script, scenes: nextScenes },
                                  });
                                }}
                                onBlur={() => saveScriptMut.mutate({ id: activeScript.id, script: activeScript.script })}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF2] border border-[#C6A45B]/35 text-xs text-[#1C1915]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={scene.imageAssetId || sceneAsset?.id || ''}
                                onChange={(e) => {
                                  const picked = assets.find((a) => a.id === Number(e.target.value));
                                  if (picked) {
                                    updateActiveScene(idx, {
                                      imageAssetId: picked.id,
                                      imageAssetKey: picked.assetKey,
                                      imageTitle: picked.title,
                                    });
                                  }
                                }}
                                className="px-2 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/30 text-[11px]"
                              >
                                {assets.map((a) => (
                                  <option key={a.id} value={a.id}>
                                    {a.title}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={scene.cropPreset}
                                onChange={(e) =>
                                  updateActiveScene(idx, { cropPreset: e.target.value as MBCropPreset })
                                }
                                className="px-2 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/30 text-[11px]"
                              >
                                {(Object.keys(MB_CROP_PRESETS) as MBCropPreset[]).map((cp) => (
                                  <option key={cp} value={cp}>
                                    Shot: {MB_CROP_PRESETS[cp].label}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={scene.cameraMotion}
                                onChange={(e) =>
                                  updateActiveScene(idx, { cameraMotion: e.target.value as MBCameraMotion })
                                }
                                className="px-2 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/30 text-[11px]"
                              >
                                {CAMERA_MOTION_OPTIONS.map((m) => (
                                  <option key={m.id} value={m.id}>
                                    {m.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-dashed border-[#C6A45B]/60 p-10 text-center space-y-3">
                <BookOpen className="h-7 w-7 text-[#9A7225] mx-auto" />
                <div className="font-display text-lg font-semibold text-[#1C1915]">
                  No Script Loaded Yet
                </div>
                <p className="text-xs text-[#6E6557] max-w-md mx-auto">
                  Enter any topic above to generate a fresh Hinglish script with free-tier Gemini, or open any ready story from the Story Vault.
                </p>
                <button
                  type="button"
                  onClick={() => selectTab('stories')}
                  className="px-4 py-2 rounded-lg bg-[#D99B32] text-[#1C1915] font-semibold text-xs"
                >
                  Browse Story Vault
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Rendered MP4 Video Player & Live 9:16 Storyboard */}
          <div className="xl:col-span-4 space-y-4 xl:sticky xl:top-20">
            <div className="bg-white rounded-xl border border-[#C6A45B]/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9A7225]">
                  {hasRenderableVideo(activeScript) && rightPreviewTab === 'video'
                    ? 'Rendered MP4 Video (1080×1920)'
                    : 'Live 9:16 Preview'}
                </span>
                {hasRenderableVideo(activeScript) && (
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                    MP4 Ready
                  </span>
                )}
              </div>

              {hasRenderableVideo(activeScript) && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F4EFE4] border border-[#C6A45B]/30">
                  <button
                    type="button"
                    onClick={() => setRightPreviewTab('video')}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                      rightPreviewTab === 'video'
                        ? 'bg-[#1C1915] text-[#FCD34D]'
                        : 'text-[#4A4236] hover:text-[#1C1915]'
                    }`}
                  >
                    <Play className="h-3 w-3" />
                    <span>Watch MP4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightPreviewTab('storyboard')}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                      rightPreviewTab === 'storyboard'
                        ? 'bg-[#1C1915] text-[#FCD34D]'
                        : 'text-[#4A4236] hover:text-[#1C1915]'
                    }`}
                  >
                    <Film className="h-3 w-3" />
                    <span>Live Storyboard</span>
                  </button>
                </div>
              )}

              {activeScript ? (
                hasRenderableVideo(activeScript) && rightPreviewTab === 'video' ? (
                  <AuthenticatedVideoPlayer
                    key={activeScript.renderJobId!}
                    playbackUrlEndpoint={`/videos/${encodeURIComponent(activeScript.renderJobId!)}/playback-url`}
                    fallbackDownloadEndpoint={`/videos/${encodeURIComponent(activeScript.renderJobId!)}/download`}
                    poster={getScriptPosterUrl(activeScript)}
                    downloadFileName={`mb-rahasya-${activeScript.id}.mp4`}
                    className="w-full max-w-[300px] mx-auto block rounded-xl aspect-[9/16] bg-black"
                  />
                ) : (
                  <MbRahasyaPreview
                    blueprint={activeScript.script}
                    assets={assets}
                    activeSceneIndex={activeSceneIdx}
                    onSceneChange={setActiveSceneIdx}
                    brandWordmark={overview?.brand.wordmark}
                    brandHandle={overview?.brand.handle}
                  />
                )
              ) : (
                <div className="aspect-[9/16] max-w-[300px] mx-auto rounded-2xl bg-[#181512] border border-[#C6A45B]/30 flex flex-col items-center justify-center p-6 text-center gap-2">
                  <Film className="h-7 w-7 text-[#D99B32]" />
                  <p className="text-xs text-[#E5D7BF]">
                    Your animated 9:16 preview appears here once a story or script is loaded.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 3: CHARACTER & VISUAL VAULT ===================== */}
      {activeTab === 'vault' && (
        <div className="space-y-5">
          {/* Upload Custom Painting Panel */}
          <div className="bg-white rounded-xl border border-[#C6A45B]/35 p-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1915]">
                Upload Free Character / Scene Painting
              </h2>
              <p className="text-xs text-[#6E6557]">
                Copy any scene&apos;s painting prompt into your favorite free image generator, then upload the artwork here tagged by character so scripts match it automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Painting title"
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              />
              <select
                value={uploadEpic}
                onChange={(e) => setUploadEpic(e.target.value as MBEpic)}
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                <option value="mahabharata">Mahabharata</option>
                <option value="ramayana">Ramayana</option>
                <option value="connection">Epic Connection</option>
              </select>
              <select
                value={uploadShot}
                onChange={(e) => setUploadShot(e.target.value as MBShotType)}
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                <option value="hero_portrait">Hero Portrait</option>
                <option value="duo_confrontation">Duo Confrontation</option>
                <option value="establishing_wide">Establishing Wide</option>
                <option value="action_midshot">Action Midshot</option>
                <option value="dramatic_closeup">Dramatic Close-up</option>
                <option value="divine_reveal">Divine Reveal</option>
                <option value="artifact_detail">Artifact / Detail</option>
              </select>
              <select
                value={uploadMood}
                onChange={(e) => setUploadMood(e.target.value as MBMoodThemeId)}
                className="px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/35 text-xs"
              >
                {MB_MOOD_THEME_LIST.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MB_CHARACTER_BIBLE.slice(0, 12).map((c) => {
                const selected = uploadChars.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCharacter(uploadChars, setUploadChars, c.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                      selected
                        ? 'bg-[#D99B32] text-[#1C1915] border-[#B47F20]'
                        : 'bg-[#F8F5EE] text-[#4A4236] border-[#C6A45B]/30'
                    }`}
                  >
                    {c.name.replace('Lord ', '')}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileSelected}
                  className="text-xs text-[#4A4236]"
                />
                {uploadDataUrl && (
                  <span className="text-[11px] text-emerald-700 font-medium">Image ready to save</span>
                )}
              </div>
              <button
                type="button"
                disabled={!uploadDataUrl || !uploadTitle.trim() || uploadAssetMut.isPending}
                onClick={() => uploadAssetMut.mutate()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D99B32] text-[#1C1915] font-semibold text-xs disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadAssetMut.isPending ? 'Uploading...' : 'Save to Vault'}</span>
              </button>
            </div>
          </div>

          {/* Filter Vault */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVaultCharFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                vaultCharFilter === 'all'
                  ? 'bg-[#1C1915] text-[#FFF8EB]'
                  : 'bg-white border-[#C6A45B]/35 text-[#4A4236]'
              }`}
            >
              All ({assets.length})
            </button>
            {['krishna', 'arjun', 'karna', 'hanuman', 'ram', 'barbarika', 'ashwatthama'].map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => setVaultCharFilter(cid)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border ${
                  vaultCharFilter === cid
                    ? 'bg-[#D99B32] text-[#1C1915] border-[#B47F20]'
                    : 'bg-white border-[#C6A45B]/35 text-[#4A4236]'
                }`}
              >
                {cid}
              </button>
            ))}
          </div>

          {/* Paintings Gallery */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {filteredVaultAssets.map((asset) => (
              <div
                key={asset.id}
                className="bg-white rounded-xl border border-[#C6A45B]/35 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[9/16] bg-[#181512]">
                  <img
                    src={asset.imageUrl}
                    alt={asset.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-bold uppercase text-[#FCD34D]">
                    {asset.source === 'builtin' ? 'Built-in' : 'Custom'}
                  </span>
                  {asset.source === 'uploaded' && (
                    <button
                      type="button"
                      onClick={() => deleteAssetMut.mutate(asset.id)}
                      className="absolute top-2 right-2 p-1 rounded bg-red-600/90 text-white hover:bg-red-700"
                      aria-label="Delete uploaded artwork"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="p-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-[#1C1915] leading-snug line-clamp-2">
                    {asset.title}
                  </div>
                  <div className="text-[10px] text-[#6E6557] capitalize">
                    {asset.characters.slice(0, 3).join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 4: SAVED SCRIPTS & VIDEOS ===================== */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1915]">
                Generated MP4 Videos &amp; Saved Drafts
              </h2>
              <p className="text-xs text-[#6E6557]">
                Watch any rendered 9:16 MP4 directly here, download the video file, or reopen it in the Studio.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all' as const, label: `All (${savedScripts.length})` },
                { id: 'rendered' as const, label: `MP4 Ready (${renderedScripts.length})` },
                { id: 'draft' as const, label: `Drafts (${draftScripts.length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSavedFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    savedFilter === f.id
                      ? 'bg-[#1C1915] text-[#FCD34D] border-[#1C1915]'
                      : 'bg-white border-[#C6A45B]/35 text-[#4A4236] hover:bg-[#EFE9DC]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['mb-scripts'] })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#C6A45B]/35 text-xs hover:bg-[#EFE9DC]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {displayedSavedScripts.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-[#C6A45B]/50 p-10 text-center text-xs text-[#6E6557]">
              {savedFilter === 'rendered'
                ? 'No rendered MP4 videos yet. Open a story in Studio and click Render 9:16 MP4.'
                : 'No scripts saved yet. Open any story from the Story Vault to begin.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedSavedScripts.map((sc) => {
                const isReady = hasRenderableVideo(sc);
                const posterUrl = getScriptPosterUrl(sc);
                return (
                  <div
                    key={sc.id}
                    className="bg-white rounded-xl border border-[#C6A45B]/35 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-48 bg-[#181512] overflow-hidden">
                      {posterUrl && (
                        <img
                          src={posterUrl}
                          alt={sc.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isReady
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {isReady ? 'MP4 Ready · 1080×1920' : 'Draft'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/70 text-[10px] font-medium text-[#FCD34D]">
                          {sc.durationSec}s · {MB_EPIC_LABELS[sc.epic]}
                        </span>
                      </div>

                      {isReady && (
                        <button
                          type="button"
                          onClick={() => setTheaterScript(sc)}
                          aria-label={`Watch video: ${sc.title}`}
                          className="absolute inset-0 flex items-center justify-center group"
                        >
                          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D99B32] group-hover:bg-[#FCD34D] text-[#1C1915] font-bold text-xs shadow-lg transition-transform group-hover:scale-105">
                            <Play className="h-4 w-4 fill-current" />
                            <span>Watch Video</span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-sm text-[#1C1915] leading-snug">{sc.title}</h3>
                        <div className="text-[11px] text-[#6E6557]">
                          Hook: {MB_HOOK_MOOD_META[sc.hookMood]?.label || sc.hookMood} · {sc.script.scenes?.length || 0} scenes
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE9DC]">
                        <button
                          type="button"
                          onClick={() => {
                            if (theaterScript?.id === sc.id) setTheaterScript(null);
                            deleteScriptMut.mutate(sc.id);
                          }}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${sc.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {isReady && sc.renderJobId && (
                            <>
                              <button
                                type="button"
                                onClick={() => setTheaterScript(sc)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1915] hover:bg-[#332B21] text-[#FCD34D] font-semibold text-xs"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span>Watch</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadAuthenticatedFile(
                                    `/videos/${encodeURIComponent(sc.renderJobId!)}/download?download=1`,
                                    `mb-rahasya-${sc.id}.mp4`
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F5EE] border border-[#C6A45B]/40 text-[#1C1915] font-semibold text-xs hover:bg-[#EFE9DC]"
                                aria-label={`Download MP4 for ${sc.title}`}
                              >
                                <Download className="h-3 w-3" />
                                <span>MP4</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => openScriptInStudio(sc)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99B32] hover:bg-[#C6A45B] text-[#1C1915] font-semibold text-xs"
                          >
                            <span>Open Studio</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== VIDEO THEATER MODAL ===================== */}
      {theaterScript && hasRenderableVideo(theaterScript) && theaterScript.renderJobId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={theaterScript.title}
          onClick={() => setTheaterScript(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-[#C6A45B]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-4 py-3 bg-[#1C1915] text-[#FFF8EB]">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#FCD34D]">
                  {MB_EPIC_LABELS[theaterScript.epic]} · {theaterScript.durationSec}s · 1080×1920 MP4
                </div>
                <h3 className="text-sm font-semibold truncate mt-0.5">{theaterScript.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setTheaterScript(null)}
                aria-label="Close video player"
                className="p-1.5 rounded-lg text-[#E5D7BF] hover:text-white hover:bg-white/10 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 bg-[#F8F5EE]">
              <AuthenticatedVideoPlayer
                key={theaterScript.renderJobId}
                autoPlay
                playbackUrlEndpoint={`/videos/${encodeURIComponent(theaterScript.renderJobId)}/playback-url`}
                fallbackDownloadEndpoint={`/videos/${encodeURIComponent(theaterScript.renderJobId)}/download`}
                poster={getScriptPosterUrl(theaterScript)}
                downloadFileName={`mb-rahasya-${theaterScript.id}.mp4`}
                className="w-full max-w-[300px] mx-auto block rounded-xl aspect-[9/16] bg-black"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const sc = theaterScript;
                    setTheaterScript(null);
                    openScriptInStudio(sc);
                  }}
                  className="text-xs font-semibold text-[#9A7225] hover:underline"
                >
                  Open Script in Studio →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
