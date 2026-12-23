import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { config } from '../config';
import { decryptCredentialPayload, encryptCredentialPayload } from '../core/crypto_vault';
import type { AppDb } from '../db/app_db';
import { isRetryableTtsError } from './mb_render_plan';

const execFileAsync = promisify(execFile);

export const DEFAULT_MAYA_TTS_URL = 'https://greeting-hub-tan-stopping.trycloudflare.com';

export interface EffectiveCustomTtsConfig {
  url: string;
  apiKey: string;
  hasApiKey: boolean;
  maskedKeyHint: string;
  source: 'database' | 'env' | 'default';
}

export interface CustomTtsHealthStatus {
  reachable: boolean;
  ok: boolean;
  serviceName: string;
  statusText: string;
  endpoint: string;
  httpStatus: number | null;
}

export interface CustomTtsTestResult {
  ok: boolean;
  httpStatus: number | null;
  serviceName: string;
  contentType: string;
  error?: string;
  audioBytes?: number;
  wavPath?: string;
}

export function normalizeCustomTtsBaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function maskSecretHint(secret: string): string {
  const trimmed = secret.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 6) return '••••••';
  return `${trimmed.slice(0, 3)}••••${trimmed.slice(-3)}`;
}

export function buildCustomTtsHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'audio/wav, audio/mpeg, audio/*, application/json, */*',
  };
  const key = apiKey.trim();
  if (key) {
    headers['X-API-Key'] = key;
    headers['Authorization'] = `Bearer ${key}`;
  }
  return headers;
}

export function buildCustomTtsRequestBody(params: {
  text: string;
  lang?: string;
  voice?: string;
}): Record<string, string> {
  const body: Record<string, string> = {
    text: params.text.trim(),
    lang: (params.lang || 'hi').trim() || 'hi',
  };
  if (params.voice && params.voice.trim()) {
    body.voice = params.voice.trim();
  }
  return body;
}

export function parseCustomTtsHealthPayload(
  rawBody: unknown,
  fallbackUrl: string
): { ok: boolean; serviceName: string; statusText: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, serviceName: 'Custom TTS API', statusText: `Unexpected response from ${fallbackUrl}` };
  }
  const obj = rawBody as Record<string, unknown>;
  const serviceName =
    (typeof obj.service === 'string' && obj.service.trim()) ||
    (typeof obj.model === 'string' && obj.model.trim()) ||
    'Custom TTS API';
  const rawStatus = typeof obj.status === 'string' ? obj.status.trim().toLowerCase() : '';
  const hasLoadedFlag = typeof obj.loaded === 'boolean';
  const statusOk = ['online', 'ok', 'healthy', 'ready', 'running'].includes(rawStatus);
  const ok = obj.modelDirExists !== false && (statusOk || hasLoadedFlag || obj.modelDirExists === true);
  const statusText = ok
    ? `${serviceName} is ${rawStatus || 'online'}`
    : `${serviceName} reported status: ${rawStatus || 'unavailable'}`;
  return { ok, serviceName, statusText };
}

export function isWavAudioBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  );
}

export function detectCustomAudioExtension(buf: Buffer, contentType: string): string {
  if (isWavAudioBuffer(buf)) return '.wav';
  const ct = contentType.toLowerCase();
  if (buf.length >= 3 && buf.subarray(0, 3).toString('ascii') === 'ID3') return '.mp3';
  if (buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return '.mp3';
  if (ct.includes('mpeg') || ct.includes('mp3')) return '.mp3';
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'OggS') return '.ogg';
  if (ct.includes('ogg')) return '.ogg';
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'fLaC') return '.flac';
  if (ct.includes('flac')) return '.flac';
  if (buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp') return '.m4a';
  if (ct.includes('mp4') || ct.includes('m4a') || ct.includes('aac')) return '.m4a';
  return '.audio';
}

export function extractAudioPayloadFromJson(
  payload: Record<string, unknown>,
  contentTypeHint = ''
): { buffer?: Buffer; remoteAudioPath?: string; contentType: string } {
  if (typeof payload.error === 'string' && payload.error.trim()) {
    throw new Error(`TTS API error: ${payload.error.trim()}`);
  }
  if (typeof payload.detail === 'string' && payload.detail.trim() && !payload.audio && !payload.data) {
    throw new Error(`TTS API error: ${payload.detail.trim()}`);
  }

  const candidateFields = [
    payload.audio,
    payload.audio_base64,
    payload.audioBase64,
    payload.wav_base64,
    payload.wavBase64,
    payload.wav,
    payload.file,
    payload.data,
  ];
  const rawStr = candidateFields.find((v): v is string => typeof v === 'string' && v.trim().length > 0);
  if (rawStr) {
    const trimmed = rawStr.trim();
    const dataUrlMatch = /^data:([^;,]+);base64,(.+)$/i.exec(trimmed);
    if (dataUrlMatch) {
      return {
        buffer: Buffer.from(dataUrlMatch[2], 'base64'),
        contentType: dataUrlMatch[1].toLowerCase(),
      };
    }
    return {
      buffer: Buffer.from(trimmed, 'base64'),
      contentType: contentTypeHint,
    };
  }

  const remotePath = [payload.audio_url, payload.audioUrl, payload.url, payload.download_url].find(
    (v): v is string => typeof v === 'string' && v.trim().length > 0
  );
  if (remotePath) {
    return { remoteAudioPath: remotePath.trim(), contentType: contentTypeHint };
  }

  throw new Error('TTS API JSON response did not include audio data or an audio URL.');
}

function readEnvClean(key: string): string {
  return (process.env[key] || '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

export async function getEffectiveCustomTtsConfig(db?: AppDb | null): Promise<EffectiveCustomTtsConfig> {
  const envUrl =
    normalizeCustomTtsBaseUrl(readEnvClean('MAYA_TTS_URL')) ||
    normalizeCustomTtsBaseUrl(readEnvClean('MITHI_TTS_URL')) ||
    '';
  const envKey = readEnvClean('MAYA_TTS_API_KEY') || readEnvClean('MITHI_TTS_API_KEY') || '';

  let dbUrl = '';
  let dbKey = '';
  if (db) {
    try {
      const row = await db.get<{ value: string }>(`SELECT value FROM app_settings WHERE key = 'voice' LIMIT 1`);
      if (row?.value) {
        const parsed = JSON.parse(row.value) as Record<string, unknown>;
        if (typeof parsed.customTtsUrl === 'string') {
          dbUrl = normalizeCustomTtsBaseUrl(parsed.customTtsUrl) || '';
        }
        if (typeof parsed.customTtsApiKeyEncrypted === 'string' && parsed.customTtsApiKeyEncrypted.trim()) {
          try {
            const dec = decryptCredentialPayload(parsed.customTtsApiKeyEncrypted);
            if (typeof dec.apiKey === 'string') dbKey = dec.apiKey.trim();
          } catch {
            // Ephemeral key rotated across server restarts — ignore stale ciphertext
          }
        }
      }
    } catch {
      // Ignore DB lookup issues and fall back cleanly
    }
  }

  const resolvedUrl = dbUrl || envUrl || DEFAULT_MAYA_TTS_URL;
  const resolvedKey = dbKey || envKey;
  const source: EffectiveCustomTtsConfig['source'] = dbUrl || dbKey ? 'database' : envUrl || envKey ? 'env' : 'default';

  return {
    url: resolvedUrl,
    apiKey: resolvedKey,
    hasApiKey: Boolean(resolvedKey),
    maskedKeyHint: maskSecretHint(resolvedKey),
    source,
  };
}

export async function saveCustomTtsConfig(
  db: AppDb,
  params: { url: string; apiKey?: string; clearApiKey?: boolean }
): Promise<EffectiveCustomTtsConfig> {
  const normalizedUrl = normalizeCustomTtsBaseUrl(params.url);
  if (!normalizedUrl) {
    throw new Error('Invalid TTS API URL. Must start with http:// or https://');
  }

  const row = await db.get<{ value: string }>(`SELECT value FROM app_settings WHERE key = 'voice' LIMIT 1`);
  let existing: Record<string, unknown> = {};
  if (row?.value) {
    try {
      existing = JSON.parse(row.value) as Record<string, unknown>;
    } catch {
      existing = {};
    }
  }

  const nextSettings: Record<string, unknown> = {
    ...existing,
    customTtsUrl: normalizedUrl,
  };

  if (params.clearApiKey) {
    delete nextSettings.customTtsApiKeyEncrypted;
  } else if (typeof params.apiKey === 'string' && params.apiKey.trim().length > 0) {
    nextSettings.customTtsApiKeyEncrypted = encryptCredentialPayload({ apiKey: params.apiKey.trim() });
  }

  await db.run(
    `INSERT INTO app_settings (key, value, updated_at) VALUES ('voice', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    JSON.stringify(nextSettings)
  );

  return getEffectiveCustomTtsConfig(db);
}

export async function probeCustomTtsHealth(
  baseUrl: string,
  apiKey = '',
  timeoutMs = 5000
): Promise<CustomTtsHealthStatus> {
  const cleanUrl = normalizeCustomTtsBaseUrl(baseUrl);
  if (!cleanUrl) {
    return {
      reachable: false,
      ok: false,
      serviceName: 'Custom TTS API',
      statusText: 'Invalid URL',
      endpoint: baseUrl,
      httpStatus: null,
    };
  }

  const headers: Record<string, string> = {};
  if (apiKey.trim()) {
    headers['X-API-Key'] = apiKey.trim();
    headers['Authorization'] = `Bearer ${apiKey.trim()}`;
  }

  for (const probePath of ['/', '/health']) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${cleanUrl}${probePath}`, { headers, signal: controller.signal });
      if (res.ok) {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/json')) {
          const json = await res.json().catch(() => null);
          const parsed = parseCustomTtsHealthPayload(json, cleanUrl);
          return {
            reachable: true,
            ok: parsed.ok,
            serviceName: parsed.serviceName,
            statusText: parsed.statusText,
            endpoint: `${cleanUrl}${probePath}`,
            httpStatus: res.status,
          };
        }
        return {
          reachable: true,
          ok: true,
          serviceName: 'Custom TTS API',
          statusText: `Reachable at ${cleanUrl}${probePath} (HTTP ${res.status})`,
          endpoint: `${cleanUrl}${probePath}`,
          httpStatus: res.status,
        };
      }
    } catch {
      // Try next probe path
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    reachable: false,
    ok: false,
    serviceName: 'Custom TTS API',
    statusText: `Could not reach ${cleanUrl}/ or ${cleanUrl}/health`,
    endpoint: cleanUrl,
    httpStatus: null,
  };
}

export async function synthesizeViaCustomTtsApi(params: {
  baseUrl: string;
  apiKey?: string;
  text: string;
  lang?: string;
  voice?: string;
  outWavPath: string;
  timeoutMs?: number;
}): Promise<{ serviceName: string; byteLength: number }> {
  const cleanUrl = normalizeCustomTtsBaseUrl(params.baseUrl);
  if (!cleanUrl) {
    throw new Error('Custom TTS API URL is invalid. Expected an http:// or https:// URL.');
  }

  const trimmedText = params.text.trim();
  if (!trimmedText) {
    throw new Error('Cannot synthesize empty text.');
  }

  const timeoutMs = Math.max(4000, Math.min(120_000, params.timeoutMs ?? config.mithiTtsTimeoutMs ?? 45_000));
  const apiKey = (params.apiKey || '').trim();
  const headers = buildCustomTtsHeaders(apiKey);
  const reqBody = buildCustomTtsRequestBody({
    text: trimmedText,
    lang: params.lang || 'hi',
    voice: params.voice,
  });

  const maxAttempts = 3;
  let lastErr: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let tmpInputPath: string | null = null;
    let httpStatus: number | null = null;

    try {
      const response = await fetch(`${cleanUrl}/tts`, {
        method: 'POST',
        headers,
        body: JSON.stringify(reqBody),
        signal: controller.signal,
      });
      httpStatus = response.status;

      if (response.status === 401 || response.status === 403) {
        const err = new Error(
          apiKey
            ? `Maya2 TTS API (${cleanUrl}/tts) returned ${response.status} Unauthorized — check your API key in the Maya2 TTS settings.`
            : `Maya2 TTS API (${cleanUrl}/tts) returned ${response.status} Unauthorized — enter your Maya2 API key in the Maya2 TTS settings panel.`
        );
        (err as Error & { statusCode?: number }).statusCode = response.status;
        throw err;
      }

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        const err = new Error(
          `Custom TTS API (${cleanUrl}/tts) returned HTTP ${response.status}${errText ? `: ${errText.slice(0, 200)}` : ''}`
        );
        (err as Error & { statusCode?: number }).statusCode = response.status >= 500 ? 424 : response.status;
        throw err;
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      let audioBuf: Buffer;
      let hintedContentType = contentType;

      if (contentType.includes('application/json')) {
        const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
        if (!json) {
          throw new Error('Custom TTS API returned invalid JSON.');
        }
        const extracted = extractAudioPayloadFromJson(json, contentType);
        hintedContentType = extracted.contentType;
        if (extracted.buffer) {
          audioBuf = extracted.buffer;
        } else if (extracted.remoteAudioPath) {
          const target = extracted.remoteAudioPath.startsWith('http')
            ? new URL(extracted.remoteAudioPath)
            : new URL(extracted.remoteAudioPath, `${cleanUrl}/`);
          if (target.origin !== new URL(cleanUrl).origin) {
            throw new Error('Refusing off-origin audio URL returned by TTS API.');
          }
          const dlRes = await fetch(target.toString(), { headers, signal: controller.signal });
          if (!dlRes.ok) {
            const dlErr = new Error(`Failed downloading TTS audio (${dlRes.status}) from ${target.pathname}`);
            (dlErr as Error & { statusCode?: number }).statusCode = dlRes.status >= 500 ? 424 : dlRes.status;
            throw dlErr;
          }
          hintedContentType = (dlRes.headers.get('content-type') || '').toLowerCase();
          audioBuf = Buffer.from(await dlRes.arrayBuffer());
        } else {
          throw new Error('Custom TTS API returned neither inline audio nor audio URL.');
        }
      } else {
        audioBuf = Buffer.from(await response.arrayBuffer());
      }

      if (audioBuf.length < 256) {
        const err = new Error('Custom TTS API returned an empty or truncated audio payload.');
        (err as Error & { statusCode?: number }).statusCode = 424;
        throw err;
      }

      if (isWavAudioBuffer(audioBuf)) {
        fs.writeFileSync(params.outWavPath, audioBuf);
      } else {
        const ext = detectCustomAudioExtension(audioBuf, hintedContentType);
        tmpInputPath = `${params.outWavPath}.custom_in${ext}`;
        fs.writeFileSync(tmpInputPath, audioBuf);
        await execFileAsync('ffmpeg', ['-y', '-v', 'error', '-i', tmpInputPath, '-ar', '48000', '-ac', '2', params.outWavPath]);
      }

      return {
        serviceName: 'Maya2 Hindi TTS API',
        byteLength: audioBuf.length,
      };
    } catch (err) {
      let wrapped: Error & { statusCode?: number };
      if (err instanceof Error && err.name === 'AbortError') {
        wrapped = new Error(`Custom TTS API request to ${cleanUrl}/tts timed out after ${timeoutMs}ms.`);
        wrapped.statusCode = 424;
      } else if (err instanceof Error) {
        wrapped = err as Error & { statusCode?: number };
        if (!wrapped.statusCode && isRetryableTtsError(wrapped, httpStatus)) {
          wrapped.statusCode = 424;
        }
      } else {
        wrapped = new Error(String(err));
      }
      lastErr = wrapped;

      if (attempt < maxAttempts && isRetryableTtsError(wrapped, httpStatus)) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw wrapped;
    } finally {
      clearTimeout(timer);
      if (tmpInputPath && fs.existsSync(tmpInputPath)) {
        try {
          fs.unlinkSync(tmpInputPath);
        } catch {
          // ignore cleanup
        }
      }
    }
  }

  throw lastErr || new Error('Custom TTS API request failed.');
}
