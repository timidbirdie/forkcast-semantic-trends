const ID = /^[A-Za-z0-9_-]{11}$/;

export function youtubeId(input) {
  if (typeof input !== 'string') return null;
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] || '';
    return ID.test(id) ? id : null;
  }
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null;
  const v = url.searchParams.get('v');
  if (v && ID.test(v)) return v;
  const parts = url.pathname.split('/').filter(Boolean);
  const marker = parts.findIndex((part) => part === 'shorts' || part === 'embed' || part === 'live');
  const id = marker >= 0 ? parts[marker + 1] : '';
  return ID.test(id || '') ? id : null;
}

async function getJson(url) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
  if (response.status !== 200) return null;
  return response.json();
}

async function getJpeg(url) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
  if (response.status !== 200) return null;
  const type = response.headers.get('content-type') || '';
  if (!type.includes('image/')) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 400 || bytes.length > 1_200_000) return null;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  return bytes.toString('base64');
}

export async function describeYoutube(id) {
  const page = `https://www.youtube.com/watch?v=${id}`;
  const endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(page)}`;
  const data = await getJson(endpoint);
  const names = ['maxresdefault', 'sddefault', 'hqdefault', '1', '2', '3'];
  const frames = [];
  for (const name of names) {
    if (frames.length >= 4) break;
    const base64 = await getJpeg(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
    if (base64 && !frames.includes(base64)) frames.push(base64);
  }
  return {
    videoId: id,
    title: String(data?.title || 'Untitled video').slice(0, 180),
    channel: data?.author_name ? String(data.author_name).slice(0, 120) : null,
    materialNote: frames.length
      ? 'Public thumbnail frames only. The moving image, audio, view count, likes, and comments were not sent.'
      : 'No frames could be fetched. Only the title and channel were available. View counts were not sent.',
    frames: frames.map((base64) => ({ mime: 'image/jpeg', base64 })),
  };
}

export function sanitizeFrames(frames) {
  if (!Array.isArray(frames)) return [];
  const clean = [];
  for (const frame of frames.slice(0, 4)) {
    const mime = frame?.mime === 'image/png' ? 'image/png' : 'image/jpeg';
    const base64 = typeof frame?.base64 === 'string' ? frame.base64.replace(/\s/g, '') : '';
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length < 80 || base64.length > 500_000) continue;
    clean.push({ mime, base64 });
  }
  return clean;
}

export function shufflePair(items) {
  const pair = items.slice(0, 2);
  if (pair.length !== 2) throw new Error('missing_video');
  if (Math.random() < 0.5) pair.reverse();
  return pair;
}
