import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SOUNDTRACK_TRACKS,
  buildYouTubeEmbedUrl,
  getNextTrackIndex,
  isValidYouTubeId,
} from './soundtrack';

test('soundtrack playlist contains unique validated YouTube video IDs', () => {
  assert.ok(SOUNDTRACK_TRACKS.length >= 2);
  const seen = new Set<string>();
  for (const track of SOUNDTRACK_TRACKS) {
    assert.equal(isValidYouTubeId(track.youtubeId), true, `Invalid YouTube ID: ${track.youtubeId}`);
    assert.equal(seen.has(track.youtubeId), false, `Duplicate track ID: ${track.youtubeId}`);
    seen.add(track.youtubeId);
  }
});

test('buildYouTubeEmbedUrl enforces youtube-nocookie.com origin and rejects bad IDs', () => {
  const valid = buildYouTubeEmbedUrl('coT-TN5U1V8', { autoplay: true, loop: true });
  assert.ok(valid);
  const parsed = new URL(valid);
  assert.equal(parsed.origin, 'https://www.youtube-nocookie.com');
  assert.equal(parsed.pathname, '/embed/coT-TN5U1V8');
  assert.equal(parsed.searchParams.get('autoplay'), '1');
  assert.equal(parsed.searchParams.get('loop'), '1');
  assert.equal(parsed.searchParams.get('playlist'), 'coT-TN5U1V8');

  assert.equal(buildYouTubeEmbedUrl('javascript:alert(1)'), null);
  assert.equal(buildYouTubeEmbedUrl('../bad'), null);
});

test('getNextTrackIndex wraps cleanly forward and backward', () => {
  assert.equal(getNextTrackIndex(0, 2, 1), 1);
  assert.equal(getNextTrackIndex(1, 2, 1), 0);
  assert.equal(getNextTrackIndex(0, 2, -1), 1);
  assert.equal(getNextTrackIndex(1, 2, -1), 0);
  assert.equal(getNextTrackIndex(0, 0, 1), 0);
});
