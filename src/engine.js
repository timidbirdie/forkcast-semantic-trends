import { keyForIds, scorePair } from './sealed.js';

export const PARENTS = {
  P1: [],
  P2: [],
  S1: ['P1'],
  S2: ['P2'],
  M1: ['S1'],
  M2: ['S2'],
  D: ['M1', 'M2'],
  'F1.1': ['D'],
  'F1.2': ['D'],
  'F1.3': ['D'],
  'F2.1': ['D'],
  'F2.2': ['D'],
  'F2.3': ['D'],
  H: ['F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3'],
  B: ['P1', 'P2'],
  T: [],
  E: ['H', 'B'],
  R: ['H', 'T', 'E'],
};

export const PHASES = [
  ['P1', 'P2'],
  ['S1', 'S2'],
  ['M1', 'M2'],
  ['D'],
  ['F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3'],
  ['H', 'B'],
  ['T'],
  ['E'],
  ['R'],
];

export const INTERVENTION_NODES = ['D', 'F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3', 'H', 'E', 'R'];

const LENSES = {
  'F1.1': 'Video 1, through meaning and the question left open.',
  'F1.2': 'Video 1, through form: what is shown and how the scene is built.',
  'F1.3': 'Video 1, through cultural reading.',
  'F2.1': 'Video 2, through meaning and the question left open.',
  'F2.2': 'Video 2, through form: what is shown and how the scene is built.',
  'F2.3': 'Video 2, through cultural reading.',
};

function language(locale) {
  return locale === 'ru' ? 'Russian' : 'English';
}

function cardText(card) {
  return [
    `Label: ${card.slot}`,
    `Title: ${card.title}`,
    card.channel ? `Channel: ${card.channel}` : 'Channel: unknown',
    `Material: ${card.materialNote}`,
  ].join('\n');
}

export function buildContext(node, state) {
  const lang = language(state.locale);
  const sources = [];
  const blocks = [];
  const images = [];
  const shared = [
    'You are one isolated step in Forkcast, a blind reading of two videos.',
    'Use only the material in this message. You have no web search and no tools.',
    'Do not guess view counts, likes, comment counts, or which video already won.',
    'CausalCoT here means the procedural dependence of reasoning steps, not a claim about causes in the world.',
    'A cultural reading is a hypothesis. If the country cannot be told, mark that uncertainty.',
    'Do not bring in news, politics, or the channel\'s week.',
    'You may write clarifying questions. They are logged and will not be answered with new data.',
    `Write the answer in ${lang}.`,
    'Reply with JSON only: {"clarifyingQuestions":[],"answer":"","choice":null}',
    'choice is "video1", "video2", or null.',
  ].join('\n');

  for (const parent of PARENTS[node]) {
    const entry = state.journal[parent];
    blocks.push(`Parent ${parent}:\n${entry?.answer || ''}`);
    sources.push(parent);
  }

  if (node === 'P1' || node === 'P2') {
    const index = node === 'P1' ? 0 : 1;
    blocks.push(cardText(state.cards[index]));
    images.push(...(state.frames[index] || []));
    sources.push(node === 'P1' ? 'card1' : 'card2');
  }
  if (node === 'T') {
    const released = state.mode === 'traces-after' && state.hRecorded;
    if (released && state.comments) {
      blocks.push(`Viewer comments, opened only after H was recorded:\n${state.comments}`);
      sources.push('comments');
    } else {
      blocks.push('Comments were not opened for this step.');
      sources.push('comments-withheld');
    }
  }
  if (node === 'E') {
    blocks.push(`Answer key, opened only at this step:\n${JSON.stringify(state.key)}`);
    blocks.push(`Computed score, use these facts and do not invent counts:\n${JSON.stringify(state.score)}`);
    sources.push('key');
  }

  const task = {
    P1: 'Describe video 1 neutrally: what happens, what is shown, what is heard if known. No explanation of why it would travel.',
    P2: 'Describe video 2 neutrally: what happens, what is shown, what is heard if known. No explanation of why it would travel.',
    S1: 'Meaning of video 1: what it is about, what question it leaves, and whether the video itself closes that question.',
    S2: 'Meaning of video 2: what it is about, what question it leaves, and whether the video itself closes that question.',
    M1: 'Deep meaning and cultural context of video 1, from its meaning and your cultural knowledge. Cover, as far as the material allows: a recognizable situation; a motive, desire, or tension; a cultural pain or social problem; the cultural meaning of objects and actions; a reading in the culture of the video and in another country.',
    M2: 'Deep meaning and cultural context of video 2, from its meaning and your cultural knowledge. Cover, as far as the material allows: a recognizable situation; a motive, desire, or tension; a cultural pain or social problem; the cultural meaning of objects and actions; a reading in the culture of the video and in another country.',
    D: 'Differences between the two videos in meaning, form, and cultural context. Use only the two deep readings.',
    H: 'You see only the six failure paths. Choose which video you expect to reach more people. State the hypothesis, including the meaning and cultural contrast carried by those paths, and what would falsify it. Set choice to video1 or video2.',
    B: 'Plain breakdown for comparison: hook, structure, and pace, from the two descriptions only. Set choice to the video a conventional craft reading expects to travel farther. Do not use counterfactual branches.',
    T: 'Read the viewer comments as traces of what people asked or felt. Views stay hidden. Do not choose a winner. If comments were not opened, say so and do not invent comments.',
    E: 'Compare the recorded hypothesis and the plain breakdown with the answer key. Do not change the hypothesis. If the key is null, say it is unavailable and do not invent counts.',
    R: 'Write the report from the hypothesis, the viewer-trace step, and the check. Mark it as a hypothesis. Say whether comments were opened. Do not present this as a validated benchmark.',
  }[node] || `One failure path. ${LENSES[node]} A failure path is a way this video could have failed to gain reach, the conditions under which that branch would have happened, and why that branch does not appear to have happened. It is not a list of flaws. Set choice to null.`;

  return {
    node,
    sources,
    system: shared,
    user: `${task}\n\n${blocks.join('\n\n')}`,
    images,
  };
}

export function parseModelJson(text) {
  const raw = String(text || '').trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) {
    return { clarifyingQuestions: [], answer: raw.slice(0, 8000), choice: null, parsed: false };
  }
  try {
    const data = JSON.parse(raw.slice(start, end + 1));
    const choice = data.choice === 'video1' || data.choice === 'video2' ? data.choice : null;
    const questions = Array.isArray(data.clarifyingQuestions)
      ? data.clarifyingQuestions.map((item) => String(item).slice(0, 500)).slice(0, 8)
      : [];
    return {
      clarifyingQuestions: questions,
      answer: String(data.answer || '').slice(0, 8000),
      choice,
      parsed: true,
    };
  } catch {
    return { clarifyingQuestions: [], answer: raw.slice(0, 8000), choice: null, parsed: false };
  }
}

function localEntry(node, answer, extra = {}) {
  return {
    node,
    parents: PARENTS[node],
    sources: extra.sources || [],
    clarifyingQuestions: [],
    answer,
    choice: extra.choice || null,
    model: null,
    toolsEnabled: false,
    webSearch: false,
    note: extra.note || 'protocol step, no model call',
    at: new Date().toISOString(),
  };
}

async function callNode(node, state, client) {
  if (node === 'T' && !(state.mode === 'traces-after' && state.hRecorded && state.comments)) {
    const context = buildContext(node, state);
    return localEntry(node, 'Viewer traces were not opened. Strict blind mode keeps comments out of the run, and traces-after mode opens them only after H is recorded.', { sources: context.sources, note: 'comments withheld' });
  }
  if (node === 'E' && !state.key) {
    const context = buildContext(node, state);
    const score = state.score;
    return localEntry(node, 'The view-count key is not on file for this pair. The hypothesis is recorded and cannot be scored. No counts were invented.', { sources: context.sources, note: 'key unavailable', score });
  }
  const context = buildContext(node, state);
  const text = await client.complete({
    node,
    system: context.system,
    user: context.user,
    images: context.images,
  });
  const parsed = parseModelJson(text);
  return {
    node,
    parents: PARENTS[node],
    sources: context.sources,
    clarifyingQuestions: parsed.clarifyingQuestions,
    answer: parsed.answer,
    choice: parsed.choice,
    model: client.model || 'grok',
    toolsEnabled: false,
    webSearch: false,
    note: parsed.parsed ? null : 'response was not valid JSON',
    at: new Date().toISOString(),
    ...(node === 'E' ? { score: state.score } : {}),
  };
}

export async function runGraph({ client, cards, frames, ids, locale, mode, comments, onStep }) {
  const journal = {};
  const state = {
    journal,
    cards,
    frames,
    ids,
    locale: locale === 'ru' ? 'ru' : 'en',
    mode: mode === 'traces-after' ? 'traces-after' : 'strict',
    comments: mode === 'traces-after' ? String(comments || '').slice(0, 8000) : '',
    hRecorded: false,
    key: null,
    score: null,
  };
  for (const phase of PHASES) {
    if (phase.includes('T')) state.hRecorded = Boolean(journal.H && journal.B);
    if (phase.includes('E')) {
      state.key = keyForIds(ids);
      state.score = scorePair(journal.H?.choice, journal.B?.choice, state.key);
    }
    const entries = await Promise.all(phase.map((node) => callNode(node, state, client)));
    for (const entry of entries) {
      journal[entry.node] = entry;
      if (onStep) onStep(entry);
    }
  }
  return { journal, ids, cards, mode: state.mode, locale: state.locale };
}

export async function rerunFromCulturalReading({ client, cards, frames, ids, locale, mode, comments, m1, m2, kept, onStep }) {
  const journal = {};
  for (const node of ['P1', 'P2', 'S1', 'S2', 'M2', 'B', 'T']) {
    if (kept?.[node]) journal[node] = kept[node];
  }
  journal.M1 = {
    node: 'M1',
    parents: ['S1'],
    sources: ['manual'],
    clarifyingQuestions: [],
    answer: String(m1 || '').slice(0, 8000),
    choice: null,
    model: null,
    toolsEnabled: false,
    webSearch: false,
    note: 'manual replacement of the cultural reading',
    at: new Date().toISOString(),
  };
  if (m2 && !journal.M2) {
    journal.M2 = { ...journal.M1, node: 'M2', parents: ['S2'], answer: String(m2).slice(0, 8000), note: 'kept deep reading' };
  }
  const state = {
    journal,
    cards,
    frames: frames || [[], []],
    ids,
    locale: locale === 'ru' ? 'ru' : 'en',
    mode: mode === 'traces-after' ? 'traces-after' : 'strict',
    comments: '',
    hRecorded: true,
    key: null,
    score: null,
  };
  const phases = [
    ['D'],
    ['F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3'],
    ['H'],
    ['E'],
    ['R'],
  ];
  for (const phase of phases) {
    if (phase.includes('E')) {
      state.key = keyForIds(ids);
      state.score = scorePair(journal.H?.choice, journal.B?.choice, state.key);
    }
    const entries = await Promise.all(phase.map((node) => callNode(node, state, client)));
    for (const entry of entries) {
      entry.note = entry.note ? `${entry.note}; rerun after M1 replacement` : 'rerun after M1 replacement';
      journal[entry.node] = entry;
      if (onStep) onStep(entry);
    }
  }
  return { journal, ids, cards, mode: state.mode, locale: state.locale, intervention: 'M1' };
}
