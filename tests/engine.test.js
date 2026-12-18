import assert from 'node:assert/strict';
import test from 'node:test';
import { accessOk } from '../src/access.js';
import { buildContext, INTERVENTION_NODES, PARENTS, PHASES, runGraph } from '../src/engine.js';
import { youtubeId } from '../src/media.js';
import { PUBLIC_VIEW_KEY } from '../src/sealed.js';

const cards = [
  { slot: 'video1', title: 'Alpha title', channel: 'Channel A', materialNote: 'frames' },
  { slot: 'video2', title: 'Beta title', channel: 'Channel B', materialNote: 'frames' },
];

function fakeClient() {
  const calls = [];
  return {
    model: 'fake',
    calls,
    async complete(request) {
      calls.push(request);
      const choice = request.node === 'H' || request.node === 'B' ? 'video1' : null;
      return JSON.stringify({
        clarifyingQuestions: [`question for ${request.node}`],
        answer: `answer-${request.node}`,
        choice,
      });
    },
  };
}

test('every node parent is in an earlier phase', () => {
  const seen = new Set();
  for (const phase of PHASES) {
    for (const node of phase) {
      for (const parent of PARENTS[node]) assert.ok(seen.has(parent), `${node} before ${parent}`);
    }
    for (const node of phase) seen.add(node);
  }
  assert.equal(seen.size, Object.keys(PARENTS).length);
});

test('contexts stay isolated and the view key opens only at E', async () => {
  const client = fakeClient();
  const result = await runGraph({
    client,
    cards,
    frames: [[{ mime: 'image/jpeg', base64: 'aaa' }], []],
    ids: { video1: 'Wdak3qXjY5A', video2: '2pae7WRHT-c' },
    locale: 'en',
    mode: 'strict',
    comments: 'secret comment that must not leak',
  });
  const byNode = Object.fromEntries(client.calls.map((call) => [call.node, call]));
  assert.equal(byNode.P1.user.includes('Alpha title'), true);
  assert.equal(byNode.P1.user.includes('Beta title'), false);
  assert.equal(byNode.P1.images.length, 1);
  assert.equal(byNode.P2.images.length, 0);
  assert.equal(byNode.S1.user.includes('answer-P1'), true);
  assert.equal(byNode.S1.user.includes('answer-P2'), false);
  assert.equal(byNode.D.user.includes('answer-M1'), true);
  assert.equal(byNode.D.user.includes('answer-M2'), true);
  assert.equal(byNode.D.user.includes('answer-P1'), false);
  assert.equal(byNode['F1.1'].user.includes('answer-D'), true);
  assert.equal(byNode['F1.1'].user.includes('answer-F'), false);
  assert.equal(byNode.H.user.includes('answer-F1.1'), true);
  assert.equal(byNode.H.user.includes('answer-F2.3'), true);
  assert.equal(byNode.H.user.includes('answer-M1'), false);
  assert.equal(byNode.H.user.includes('answer-D'), false);
  assert.equal(byNode.B.user.includes('answer-P1'), true);
  assert.equal(byNode.B.user.includes('answer-M1'), false);
  assert.equal(byNode.T, undefined);
  assert.match(result.journal.T.answer, /not opened/i);
  for (const call of client.calls.filter((call) => call.node !== 'E' && call.node !== 'R')) {
    assert.equal(call.user.includes(String(PUBLIC_VIEW_KEY.videos.Wdak3qXjY5A.views)), false);
    assert.equal(call.user.includes('secret comment'), false);
    assert.equal(call.user.includes('youtube.com'), false);
  }
  assert.equal(byNode.E.user.includes(String(PUBLIC_VIEW_KEY.videos.Wdak3qXjY5A.views)), true);
  assert.equal(result.journal.E.score.hMatch, true);
  assert.equal(result.journal.H.clarifyingQuestions[0], 'question for H');
  assert.equal(byNode.H.images.length, 0);
});

test('traces-after gives comments to T only after H, and not to H', async () => {
  const client = fakeClient();
  await runGraph({
    client,
    cards,
    frames: [[], []],
    ids: {},
    locale: 'ru',
    mode: 'traces-after',
    comments: 'where did you buy the pan',
  });
  const h = client.calls.find((call) => call.node === 'H');
  const t = client.calls.find((call) => call.node === 'T');
  assert.equal(h.user.includes('where did you buy the pan'), false);
  assert.equal(t.user.includes('where did you buy the pan'), true);
  assert.equal(t.user.includes('answer-H'), false);
});

test('intervention reruns only the cultural descendants', () => {
  const kept = new Set(['P1', 'P2', 'S1', 'S2', 'M1', 'M2', 'B', 'T']);
  for (const node of INTERVENTION_NODES) assert.equal(kept.has(node), false);
  assert.deepEqual(INTERVENTION_NODES, ['D', 'F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3', 'H', 'E', 'R']);
});

test('unknown pairs do not invent a view key', () => {
  const context = buildContext('E', {
    locale: 'en',
    journal: { H: { answer: 'h' }, B: { answer: 'b' } },
    cards,
    frames: [[], []],
    key: null,
    score: { keyStatus: 'unavailable' },
    mode: 'strict',
    hRecorded: true,
  });
  assert.equal(context.user.includes('null'), true);
  assert.equal(context.user.includes(String(PUBLIC_VIEW_KEY.videos.Wdak3qXjY5A.views)), false);
});

test('youtube links are parsed and other hosts are refused', () => {
  assert.equal(youtubeId('https://www.youtube.com/shorts/Wdak3qXjY5A'), 'Wdak3qXjY5A');
  assert.equal(youtubeId('https://youtu.be/2pae7WRHT-c'), '2pae7WRHT-c');
  assert.equal(youtubeId('https://www.youtube.com/watch?v=Wdak3qXjY5A&t=3'), 'Wdak3qXjY5A');
  assert.equal(youtubeId('https://example.com/watch?v=Wdak3qXjY5A'), null);
  assert.equal(youtubeId('not a url'), null);
});

test('access check rejects a missing or different token', () => {
  assert.equal(accessOk('abcd', 'abcd'), true);
  assert.equal(accessOk('abc', 'abcd'), false);
  assert.equal(accessOk('', 'abcd'), false);
  assert.equal(accessOk(undefined, 'abcd'), false);
});
