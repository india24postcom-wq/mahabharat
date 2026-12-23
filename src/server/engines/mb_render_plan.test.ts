import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildEasedKenBurnsFilter,
  buildStaticLoopFilter,
  computeRenderJobProgress,
  isAuthFailureError,
  isRetryableTtsError,
  mapToXfadeTransition,
  sanitizeHttpErrorStatus,
} from './mb_render_plan';

test('buildEasedKenBurnsFilter clamps zoompan output to exact frame count with trim & PTS reset', () => {
  const fg = buildEasedKenBurnsFilter('zoom_in_punch', 7.5, 24, 1.0, { width: 1080, height: 1920 });
  assert.match(fg, /:d=180:s=1080x1920:fps=24,trim=end_frame=180,setpts=PTS-STARTPTS$/);

  const bg = buildEasedKenBurnsFilter('pan_left', 5, 24, 0.4, { width: 540, height: 960 });
  assert.match(bg, /:d=120:s=540x960:fps=24,trim=end_frame=120,setpts=PTS-STARTPTS$/);
});

test('buildStaticLoopFilter loops 1 decoded PNG frame across exact frame count at target fps', () => {
  assert.equal(buildStaticLoopFilter(180, 24), 'loop=loop=179:size=1:start=0,setpts=N/(24*TB)');
  assert.equal(buildStaticLoopFilter(1, 24), 'loop=loop=0:size=1:start=0,setpts=N/(24*TB)');
});

test('mapToXfadeTransition preserves smoothleft, fadeblack, and hookShift transitions', () => {
  assert.equal(mapToXfadeTransition('wipeleft', false), 'smoothleft');
  assert.equal(mapToXfadeTransition('fade', true), 'fadeblack');
  assert.equal(mapToXfadeTransition('fade', false), 'fade');
});

test('computeRenderJobProgress produces monotonic percentages across render stages', () => {
  assert.equal(computeRenderJobProgress('queued'), 2);
  assert.equal(computeRenderJobProgress('voice', 6, 6), 35);
  assert.ok(computeRenderJobProgress('scene', 1, 6) > 35);
  assert.equal(computeRenderJobProgress('scene', 6, 6), 84);
  assert.equal(computeRenderJobProgress('mux'), 90);
  assert.equal(computeRenderJobProgress('done'), 100);
});

test('sanitizeHttpErrorStatus maps 502/503/504 to 424 so proxy never strips JSON errors', () => {
  assert.equal(sanitizeHttpErrorStatus(502), 424);
  assert.equal(sanitizeHttpErrorStatus(503), 424);
  assert.equal(sanitizeHttpErrorStatus(504), 424);
  assert.equal(sanitizeHttpErrorStatus(401), 401);
  assert.equal(sanitizeHttpErrorStatus(404), 404);
  assert.equal(sanitizeHttpErrorStatus(undefined), 500);
});

test('isAuthFailureError and isRetryableTtsError classify TTS failures accurately', () => {
  const authErr = Object.assign(new Error('401 Unauthorized'), { statusCode: 401 });
  assert.equal(isAuthFailureError(authErr), true);
  assert.equal(isRetryableTtsError(authErr, 401), false);

  const gatewayErr = Object.assign(new Error('502 Bad Gateway'), { statusCode: 502 });
  assert.equal(isAuthFailureError(gatewayErr), false);
  assert.equal(isRetryableTtsError(gatewayErr, 502), true);

  assert.equal(isRetryableTtsError(new Error('request timed out after 45000ms')), true);
});
