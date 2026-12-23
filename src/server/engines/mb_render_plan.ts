import type { MBCameraMotion, MBTransition } from '../../shared/mbRahasyaTypes';

export interface RenderDimensions {
  width: number;
  height: number;
}

/**
 * Cosine-eased (easeInOutSine) 2.5D Ken Burns camera filter.
 * Appends `trim=end_frame=${frames},setpts=PTS-STARTPTS` and is designed to pair
 * with a SINGLE-FRAME PNG input (NO `-loop 1`), preventing FFmpeg's `zoompan`
 * frame multiplication hang (d output frames per input frame).
 */
export function buildEasedKenBurnsFilter(
  motion: MBCameraMotion,
  durationSec: number,
  fps: number,
  depthFactor = 1.0,
  outputSize: RenderDimensions = { width: 1080, height: 1920 }
): string {
  const frames = Math.max(fps * 2, Math.round(durationSec * fps));
  const e = `(0.5-0.5*cos(PI*min(1,on/${frames})))`;
  const zAmp = (v: number) => (v * depthFactor).toFixed(4);
  const panBias = depthFactor < 0.8 ? -1 : 1;
  const sizeStr = `${Math.round(outputSize.width)}x${Math.round(outputSize.height)}`;
  const tail = `d=${frames}:s=${sizeStr}:fps=${fps},trim=end_frame=${frames},setpts=PTS-STARTPTS`;

  switch (motion) {
    case 'zoom_in_punch':
      return `zoompan=z='1.0+${zAmp(0.12)}*${e}':x='iw/2-(iw/zoom/2)':y='ih*0.44-(ih/zoom*0.44)':${tail}`;
    case 'pull_out_reveal':
      return `zoompan=z='${(1.0 + 0.12 * depthFactor).toFixed(4)}-${zAmp(0.11)}*${e}':x='iw/2-(iw/zoom/2)':y='ih*0.44-(ih/zoom*0.44)':${tail}`;
    case 'pan_left':
      return `zoompan=z='${(1.0 + 0.095 * depthFactor).toFixed(4)}':x='max(0,(iw-iw/zoom)*(${panBias > 0 ? `1-${e}` : e}))':y='ih*0.45-(ih/zoom*0.45)':${tail}`;
    case 'pan_right':
      return `zoompan=z='${(1.0 + 0.095 * depthFactor).toFixed(4)}':x='min(iw-iw/zoom,(iw-iw/zoom)*(${panBias > 0 ? e : `1-${e}`}))':y='ih*0.45-(ih/zoom*0.45)':${tail}`;
    case 'drift_up':
      return `zoompan=z='${(1.0 + 0.09 * depthFactor).toFixed(4)}':x='iw/2-(iw/zoom/2)':y='max(0,(ih-ih/zoom)*(1-${e}))':${tail}`;
    case 'slow_push':
    default:
      return `zoompan=z='1.0+${zAmp(0.085)}*${e}':x='iw/2-(iw/zoom/2)':y='ih*0.44-(ih/zoom*0.44)':${tail}`;
  }
}

export function buildStaticLoopFilter(frameCount: number, fps: number): string {
  const safeFrames = Math.max(1, Math.round(frameCount));
  const safeFps = Math.max(1, Math.round(fps));
  return `loop=loop=${safeFrames - 1}:size=1:start=0,setpts=N/(${safeFps}*TB)`;
}

export function mapToXfadeTransition(t: MBTransition | undefined, hookShift: boolean): string {
  if (t === 'wipeleft' || t === 'smoothleft') return 'smoothleft';
  if (t === 'fadeblack' || hookShift) return 'fadeblack';
  return 'fade';
}

export function computeRenderJobProgress(
  phase: 'queued' | 'voice' | 'scene' | 'mux' | 'done',
  completedCount = 0,
  totalCount = 1
): number {
  const safeTotal = Math.max(1, totalCount);
  const ratio = Math.max(0, Math.min(1, completedCount / safeTotal));
  switch (phase) {
    case 'queued':
      return 2;
    case 'voice':
      return Math.min(35, Math.round(6 + ratio * 29));
    case 'scene':
      return Math.min(84, Math.round(36 + ratio * 48));
    case 'mux':
      return 90;
    case 'done':
      return 100;
  }
}

/**
 * Translates upstream proxy-style codes (502/503/504) into 424 (Failed Dependency)
 * so reverse proxies/Cloud Run never intercept JSON error bodies with HTML 502 pages.
 */
export function sanitizeHttpErrorStatus(rawStatus: number | undefined | null): number {
  if (!rawStatus || !Number.isFinite(rawStatus) || rawStatus < 400 || rawStatus > 599) {
    return 500;
  }
  if (rawStatus === 502 || rawStatus === 503 || rawStatus === 504) {
    return 424;
  }
  return Math.floor(rawStatus);
}

export function isAuthFailureError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { statusCode?: number; status?: number }).statusCode ?? (err as { status?: number }).status;
  if (status === 401 || status === 403) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(401|403|unauthorized|forbidden|invalid api key)\b/i.test(msg);
}

export function isRetryableTtsError(err: unknown, httpStatus?: number | null): boolean {
  if (isAuthFailureError(err)) return false;
  if (typeof httpStatus === 'number') {
    if (httpStatus === 408 || httpStatus === 429 || httpStatus >= 500) return true;
    if (httpStatus >= 400 && httpStatus < 500) return false;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (/timed? out|abort|econnreset|econnrefused|etimedout|socket|fetch failed|network|502|503|504|429/i.test(msg)) {
    return true;
  }
  return false;
}
