import fs from 'fs';
import path from 'path';
import type { AppDb } from '../db/app_db';
import { resolveConfinedPath } from '../core/security';
import { buildCandidateVideoFileNames } from '../../shared/mbRahasyaTypes';

/**
 * Safely resolves the on-disk MP4 path for a rendered video job inside `generatedDir`.
 * Checks `render_jobs` first, then `mb_scripts` (so MB Rahasya Studio videos remain
 * playable even if path roots moved or `render_jobs` metadata drifted).
 */
export async function resolveRenderJobMp4Path(
  db: AppDb,
  generatedDir: string,
  jobId: string
): Promise<string | null> {
  if (!jobId || jobId.length > 140 || !/^[a-zA-Z0-9._-]+$/.test(jobId)) {
    return null;
  }

  const job = await db.get<{ output_path: string | null; status: string }>(
    `SELECT output_path, status FROM render_jobs WHERE job_id = ? LIMIT 1`,
    jobId
  );

  if (job && job.status === 'COMPLETED') {
    if (job.output_path) {
      const exact = resolveConfinedPath(generatedDir, job.output_path);
      if (exact && fs.existsSync(exact)) {
        return exact;
      }
    }
    for (const fileName of buildCandidateVideoFileNames(jobId, job.output_path)) {
      const candidate = resolveConfinedPath(generatedDir, path.join(generatedDir, fileName));
      if (candidate && fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  const mbScript = await db
    .get<{ video_path: string | null; status: string }>(
      `SELECT video_path, status FROM mb_scripts WHERE render_job_id = ? LIMIT 1`,
      jobId
    )
    .catch(() => null);

  if (mbScript) {
    if (mbScript.video_path) {
      const exact = resolveConfinedPath(generatedDir, mbScript.video_path);
      if (exact && fs.existsSync(exact)) {
        return exact;
      }
    }
    for (const fileName of buildCandidateVideoFileNames(jobId, mbScript.video_path)) {
      const candidate = resolveConfinedPath(generatedDir, path.join(generatedDir, fileName));
      if (candidate && fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}
