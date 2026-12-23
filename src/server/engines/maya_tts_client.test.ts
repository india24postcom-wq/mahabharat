import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildCustomTtsHeaders,
  buildCustomTtsRequestBody,
  detectCustomAudioExtension,
  extractAudioPayloadFromJson,
  maskSecretHint,
  normalizeCustomTtsBaseUrl,
  parseCustomTtsHealthPayload,
} from './maya_tts_client';

test('normalizeCustomTtsBaseUrl validates protocols and trims trailing slashes', () => {
  assert.equal(
    normalizeCustomTtsBaseUrl('https://greeting-hub-tan-stopping.trycloudflare.com/'),
    'https://greeting-hub-tan-stopping.trycloudflare.com'
  );
  assert.equal(
    normalizeCustomTtsBaseUrl('  "http://localhost:8001/v1/"  '),
    'http://localhost:8001/v1'
  );
  assert.equal(normalizeCustomTtsBaseUrl('ftp://invalid.example.com'), null);
  assert.equal(normalizeCustomTtsBaseUrl('not-a-url'), null);
});

test('buildCustomTtsHeaders sets Content-Type and both auth headers when key present', () => {
  const withoutKey = buildCustomTtsHeaders('');
  assert.equal(withoutKey['Content-Type'], 'application/json');
  assert.equal(withoutKey['X-API-Key'], undefined);
  assert.equal(withoutKey['Authorization'], undefined);

  const withKey = buildCustomTtsHeaders('secret_key_123');
  assert.equal(withKey['X-API-Key'], 'secret_key_123');
  assert.equal(withKey['Authorization'], 'Bearer secret_key_123');
});

test('buildCustomTtsRequestBody formats minimal JSON payload cleanly', () => {
  assert.deepEqual(buildCustomTtsRequestBody({ text: '  Namaste Bharat  ' }), {
    text: 'Namaste Bharat',
    lang: 'hi',
  });
  assert.deepEqual(buildCustomTtsRequestBody({ text: 'Hello', lang: 'en', voice: 'vaidehi' }), {
    text: 'Hello',
    lang: 'en',
    voice: 'vaidehi',
  });
});

test('parseCustomTtsHealthPayload detects Maya2 Hindi TTS online status', () => {
  const res = parseCustomTtsHealthPayload(
    { service: 'Maya2 Hindi TTS API', status: 'online' },
    'https://greeting-hub-tan-stopping.trycloudflare.com'
  );
  assert.equal(res.ok, true);
  assert.equal(res.serviceName, 'Maya2 Hindi TTS API');
  assert.match(res.statusText, /online/i);
});

test('extractAudioPayloadFromJson handles base64, data URLs, remote URLs, and errors', () => {
  const b64 = Buffer.from('RIFF1234WAVEfmt ').toString('base64');
  const fromField = extractAudioPayloadFromJson({ audio_base64: b64 });
  assert.ok(fromField.buffer);
  assert.equal(detectCustomAudioExtension(fromField.buffer, ''), '.wav');

  const fromDataUrl = extractAudioPayloadFromJson({ audio: `data:audio/mpeg;base64,${Buffer.from('ID3test').toString('base64')}` });
  assert.ok(fromDataUrl.buffer);
  assert.equal(fromDataUrl.contentType, 'audio/mpeg');
  assert.equal(detectCustomAudioExtension(fromDataUrl.buffer, fromDataUrl.contentType), '.mp3');

  const fromUrl = extractAudioPayloadFromJson({ audio_url: '/files/out.wav' });
  assert.equal(fromUrl.remoteAudioPath, '/files/out.wav');

  assert.throws(() => extractAudioPayloadFromJson({ error: 'Unauthorized' }), /Unauthorized/);
});

test('maskSecretHint never leaks short secrets', () => {
  assert.equal(maskSecretHint(''), '');
  assert.equal(maskSecretHint('abc'), '••••••');
  assert.equal(maskSecretHint('maya_secret_9876'), 'may••••876');
});
