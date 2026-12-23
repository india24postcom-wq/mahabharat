import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, RefreshCw, Save, Trash2, Volume2 } from 'lucide-react';
import { apiFetch, getAccessToken } from '../services/api';

interface MayaTtsConfigResponse {
  url: string;
  hasApiKey: boolean;
  maskedKeyHint: string;
  source: 'database' | 'env' | 'default';
  health: {
    reachable: boolean;
    ok: boolean;
    serviceName: string;
    statusText: string;
    endpoint: string;
    httpStatus: number | null;
  };
}

interface MayaTtsConfigPanelProps {
  defaultTestText?: string;
  compact?: boolean;
}

export const MayaTtsConfigPanel: React.FC<MayaTtsConfigPanelProps> = ({
  defaultTestText = 'नमस्ते, एमबी रहस्य में आपका स्वागत है।',
  compact = false,
}) => {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['mb-tts-config'],
    queryFn: () => apiFetch<MayaTtsConfigResponse>('/mb/tts-config'),
  });

  const [urlInput, setUrlInput] = useState('https://greeting-hub-tan-stopping.trycloudflare.com');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [testText, setTestText] = useState(defaultTestText);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; message: string } | null>(null);
  const [testAudioUrl, setTestAudioUrl] = useState<string | null>(null);
  const [testAudioMeta, setTestAudioMeta] = useState<string | null>(null);

  useEffect(() => {
    if (data?.url) setUrlInput(data.url);
  }, [data?.url]);

  useEffect(() => {
    if (defaultTestText && defaultTestText.trim()) {
      setTestText(defaultTestText.trim());
    }
  }, [defaultTestText]);

  useEffect(() => {
    return () => {
      if (testAudioUrl) URL.revokeObjectURL(testAudioUrl);
    };
  }, [testAudioUrl]);

  const handleSave = async (clearKey = false) => {
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await apiFetch<MayaTtsConfigResponse>('/mb/tts-config', {
        method: 'PATCH',
        body: JSON.stringify({
          url: urlInput.trim(),
          apiKey: !clearKey && apiKeyInput.trim() ? apiKeyInput.trim() : undefined,
          clearApiKey: clearKey || undefined,
        }),
      });
      setApiKeyInput('');
      queryClient.setQueryData(['mb-tts-config'], updated);
      queryClient.invalidateQueries({ queryKey: ['voice-health'] });
      queryClient.invalidateQueries({ queryKey: ['voice-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['mb-overview'] });
      setFeedback({
        kind: updated.health.ok ? 'ok' : 'err',
        message: clearKey
          ? `Cleared stored API key. ${updated.health.statusText}`
          : `Saved TTS endpoint (${updated.url}). ${updated.health.statusText}`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        message: err instanceof Error ? err.message : 'Failed to save Maya2 TTS settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestRequest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const token = getAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'DashamargStudio',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/v1/mb/tts-config/test', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          text: testText.trim() || 'नमस्ते, एमबी रहस्य में आपका स्वागत है।',
          lang: 'hi',
          url: urlInput.trim(),
          apiKey: apiKeyInput.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const errPayload = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errPayload?.error || `TTS API test failed with HTTP ${res.status}.`);
      }

      const voiceName = res.headers.get('X-Voice-Name') || 'Maya2 Hindi TTS API';
      const upstreamBytes = res.headers.get('X-Upstream-Bytes');
      const blob = await res.blob();
      if (testAudioUrl) URL.revokeObjectURL(testAudioUrl);
      const blobUrl = URL.createObjectURL(blob);
      setTestAudioUrl(blobUrl);
      setTestAudioMeta(
        `${voiceName} · ${(blob.size / 1024).toFixed(1)} KB mastered WAV${
          upstreamBytes ? ` (${(Number(upstreamBytes) / 1024).toFixed(1)} KB raw)` : ''
        }`
      );
      setFeedback({
        kind: 'ok',
        message: `Received speech response from ${urlInput.trim()}/tts — ready to play below.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        message: err instanceof Error ? err.message : 'Maya2 TTS test request failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  const healthOk = data?.health?.ok;

  return (
    <div
      className={`rounded-lg bg-[#FFFBF2] border border-[#C6A45B]/50 ${compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}
      data-testid="maya-tts-config-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-[#7A5615]">
            Maya2 Hindi TTS API Endpoint (<span className="font-mono">POST /tts</span>)
          </div>
          <div className="text-[11px] text-[#6E6557]">
            {isLoading
              ? 'Checking Maya2 API status...'
              : data?.health?.statusText || 'Ready to connect to Maya2 Hindi TTS API'}
            {data?.hasApiKey ? ` · API key saved (${data.maskedKeyHint})` : ' · API key not set yet'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
              healthOk
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-100 border-amber-300 text-amber-900'
            }`}
          >
            {healthOk ? `Online · ${data?.health.serviceName}` : 'Check Endpoint'}
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh Maya2 TTS endpoint status"
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#C6A45B]/40 text-[10px] font-semibold text-[#1C1915] hover:bg-[#EFE9DC] disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Check Status</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <label className="space-y-1">
          <span className="text-[10px] font-semibold text-[#6E6557]">TTS API Base URL</span>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://greeting-hub-tan-stopping.trycloudflare.com"
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/40 text-[11px] font-mono text-[#1C1915]"
          />
        </label>

        <label className="space-y-1">
          <span className="text-[10px] font-semibold text-[#6E6557]">
            API Key (sent via X-API-Key &amp; Bearer)
          </span>
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder={
              data?.hasApiKey
                ? `Saved (${data.maskedKeyHint}) — enter new key to replace`
                : 'Enter API key if /tts returns 401 Unauthorized'
            }
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/40 text-[11px] text-[#1C1915]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex-1 min-w-[220px] space-y-1">
          <span className="text-[10px] font-semibold text-[#6E6557]">Test Text for POST /tts</span>
          <input
            type="text"
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Enter Hindi or Hinglish line to synthesize..."
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C6A45B]/40 text-[11px] text-[#1C1915]"
          />
        </label>

        <button
          type="button"
          disabled={saving || !urlInput.trim()}
          onClick={() => handleSave(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99B32] hover:bg-[#C6A45B] text-[#1C1915] text-[11px] font-bold disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
          <span>Save Endpoint</span>
        </button>

        {data?.hasApiKey && (
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear Key</span>
          </button>
        )}

        <button
          type="button"
          disabled={testing || !urlInput.trim() || !testText.trim()}
          onClick={handleTestRequest}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1915] hover:bg-[#332B21] text-[#FCD34D] text-[11px] font-semibold disabled:opacity-50"
        >
          {testing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Volume2 className="h-3 w-3" />}
          <span>{testing ? 'Requesting /tts...' : 'Send Test /tts'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-[11px] border ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          {feedback.kind === 'ok' && <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-700" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {testAudioUrl && (
        <div className="flex flex-wrap items-center gap-3 pt-0.5">
          <audio controls src={testAudioUrl} className="h-8 flex-1 min-w-[200px]" />
          {testAudioMeta && <span className="text-[10px] font-semibold text-[#6E6557]">{testAudioMeta}</span>}
        </div>
      )}
    </div>
  );
};
