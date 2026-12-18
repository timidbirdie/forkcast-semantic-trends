/** Public YouTube figures checked on 18 December 2026. Opened only at node E. */
export const PUBLIC_VIEW_KEY = {
  asOf: '2026-12-18',
  source: 'Public YouTube figures checked on 18 December 2026 for the Mildly Elsewhere pair.',
  videos: {
    Wdak3qXjY5A: { views: 4855090, likes: 86246 },
    '2pae7WRHT-c': { views: 50657, likes: 1642 },
  },
};

export function keyForIds(ids) {
  if (!ids) return null;
  const video1 = ids.video1 ? PUBLIC_VIEW_KEY.videos[ids.video1] || null : null;
  const video2 = ids.video2 ? PUBLIC_VIEW_KEY.videos[ids.video2] || null : null;
  if (!video1 && !video2) return null;
  return {
    asOf: PUBLIC_VIEW_KEY.asOf,
    source: PUBLIC_VIEW_KEY.source,
    video1,
    video2,
  };
}

export function scorePair(hChoice, bChoice, key) {
  if (!key?.video1?.views || !key?.video2?.views) {
    return { keyStatus: 'unavailable', higher: null, hMatch: null, bMatch: null };
  }
  const higher = key.video1.views === key.video2.views
    ? 'tie'
    : key.video1.views > key.video2.views ? 'video1' : 'video2';
  return {
    keyStatus: 'opened',
    higher,
    hMatch: higher !== 'tie' && hChoice === higher,
    bMatch: higher !== 'tie' && bChoice === higher,
    views: { video1: key.video1.views, video2: key.video2.views },
    likes: { video1: key.video1.likes ?? null, video2: key.video2.likes ?? null },
  };
}
