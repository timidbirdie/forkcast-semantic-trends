const copy = {
  en: {
    public: 'This public page does not run live analysis and cannot spend a Grok key. On the computer that holds the key, run the server and open that address, then enter the access token.',
    restricted: 'Live analysis on this server is only for the access token. The Grok key stays on the server.',
    missing: 'Live analysis is not connected. This server has no Grok key, so Forkcast will not invent a result.',
    denied: 'The access token was not accepted. No model call was made.',
    working: 'Reading the pair. This can take a few minutes.',
    failed: 'The analysis stopped. No result was invented.',
    need: 'Add two YouTube links or two video files.',
    rerun: 'Rerun from this reading',
    replace: 'Replace the cultural reading in M1. This reruns D, the six failure paths, H, the check, and the report.',
  },
  ru: {
    public: 'Эта публичная страница не запускает живой разбор и не тратит ключ Grok. На компьютере, где лежит ключ, запустите сервер, откройте его адрес и введите токен доступа.',
    restricted: 'Живой разбор на этом сервере только по токену доступа. Ключ Grok остаётся на сервере.',
    missing: 'Живой разбор не подключён. На сервере нет ключа Grok, поэтому Forkcast не выдумает результат.',
    denied: 'Токен доступа не принят. Вызова модели не было.',
    working: 'Идёт разбор пары. Это может занять несколько минут.',
    failed: 'Разбор остановился. Результат не выдуман.',
    need: 'Нужны две ссылки YouTube или два видеофайла.',
    rerun: 'Пересчитать от этого прочтения',
    replace: 'Замените культурное прочтение в M1. Заново пойдут D, шесть путей провала, H, сверка и отчёт.',
  },
};

function lang() {
  return document.documentElement.lang === 'ru' ? 'ru' : 'en';
}

const blockOriginals = new WeakMap();
let languageCaptured = false;

function applyLanguage() {
  const current = lang();
  if (!languageCaptured) {
    document.querySelectorAll('[data-swap]').forEach((node) => blockOriginals.set(node, node.innerHTML));
    document.querySelectorAll('[data-ru]').forEach((el) => {
      if (!el.closest('template') && !el.hasAttribute('data-en')) el.setAttribute('data-en', el.textContent);
    });
    languageCaptured = true;
  }
  document.querySelectorAll('[data-ru]').forEach((el) => {
    if (el.closest('template')) return;
    const value = el.getAttribute(current === 'ru' ? 'data-ru' : 'data-en');
    if (value != null) el.textContent = value;
  });
  document.querySelectorAll('[data-swap]').forEach((node) => {
    const ru = document.getElementById(node.getAttribute('data-swap'));
    node.innerHTML = current === 'ru' && ru ? ru.innerHTML : blockOriginals.get(node);
  });
  document.querySelectorAll('[data-set-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === current));
  });
}

function paintStatic() {
  applyLanguage();
  const current = lang();
  document.querySelectorAll('[data-ph-en]').forEach((input) => {
    input.placeholder = input.getAttribute(current === 'ru' ? 'data-ph-ru' : 'data-ph-en') || '';
  });
  document.querySelectorAll('[data-label-en]').forEach((input) => {
    input.setAttribute('aria-label', input.getAttribute(current === 'ru' ? 'data-label-ru' : 'data-label-en') || '');
  });
  const status = document.querySelector('#status');
  if (status && status.dataset.kind && copy[current][status.dataset.kind]) {
    status.textContent = copy[current][status.dataset.kind];
  }
}

document.querySelectorAll('[data-set-lang]').forEach((button) => {
  button.addEventListener('click', () => {
    const next = button.getAttribute('data-set-lang');
    document.documentElement.lang = next;
    try { localStorage.setItem('forkcast-lang', next); } catch (error) {}
    paintStatic();
  });
});

paintStatic();

const enlargeGraph = document.querySelector('#enlarge-graph');
const graphDialog = document.querySelector('#graph-dialog');
if (enlargeGraph && graphDialog) {
  enlargeGraph.addEventListener('click', () => graphDialog.showModal());
  document.querySelector('#close-graph').addEventListener('click', () => graphDialog.close());
  graphDialog.addEventListener('click', (event) => {
    if (event.target === graphDialog) graphDialog.close();
  });
}

document.querySelectorAll('input[type="file"]').forEach((input) => {
  input.addEventListener('change', () => {
    const note = input.parentElement.querySelector('.file-name');
    if (!note) return;
    const name = input.files[0]?.name || '';
    note.textContent = name;
    input.parentElement.classList.toggle('chosen', Boolean(name));
  });
});

const form = document.querySelector('#analyze-form');
if (form) {
  const status = document.querySelector('#status');
  const tokenField = document.querySelector('#token-field');
  const progress = document.querySelector('#progress');
  const results = document.querySelector('#results');
  const log = document.querySelector('#log');
  let health = null;
  let last = null;

  function setStatus(kind, className) {
    status.dataset.kind = kind;
    status.className = className || 'banner';
    status.textContent = copy[lang()][kind];
  }

  fetch('/api/health').then((response) => (response.ok ? response.json() : null)).then((data) => {
    health = data;
    if (data && data.analysis === 'restricted') {
      setStatus('restricted', 'banner ok');
      tokenField.hidden = false;
    } else setStatus('public');
  }).catch(() => setStatus('public'));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!health) return setStatus('public');
    const links = [form.link1.value.trim(), form.link2.value.trim()];
    const files = [form.file1.files[0], form.file2.files[0]];
    if (!(links[0] && links[1]) && !(files[0] && files[1])) return setStatus('need');
    setStatus('working', 'banner ok');
    progress.textContent = '';
    results.replaceChildren();
    log.hidden = true;
    try {
      const uploads = [];
      for (const file of files) uploads.push(file ? { title: file.name, frames: await framesFromFile(file) } : null);
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forkcast-Access': form.token.value.trim() },
        body: JSON.stringify({ links, uploads, locale: lang(), mode: 'strict' }),
      });
      if (response.status === 401) return setStatus('denied');
      if (response.status === 503) return setStatus('missing');
      if (!response.ok || !response.body) return setStatus('failed');
      last = await readStream(response, progress, results);
      setStatus('restricted', 'banner ok');
    } catch (error) {
      setStatus('failed');
    }
  });

  document.querySelector('#show-log').addEventListener('click', () => {
    if (!last) return;
    log.hidden = false;
    log.textContent = JSON.stringify(last.result.journal, null, 2);
  });

  document.querySelector('#traces').addEventListener('click', async () => {
    if (!health) return setStatus('public');
    const links = [form.link1.value.trim(), form.link2.value.trim()];
    if (!(links[0] && links[1])) return setStatus('need');
    setStatus('working', 'banner ok');
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forkcast-Access': form.token.value.trim() },
      body: JSON.stringify({
        links,
        locale: lang(),
        mode: 'traces-after',
        comments: document.querySelector('#comments').value,
      }),
    });
    if (response.status === 401) return setStatus('denied');
    if (response.status === 503) return setStatus('missing');
    if (!response.ok || !response.body) return setStatus('failed');
    last = await readStream(response, progress, results);
  });

  results.addEventListener('click', async (event) => {
    if (event.target.id !== 'intervene' || !last || !health) return;
    setStatus('working', 'banner ok');
    const response = await fetch('/api/intervene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forkcast-Access': form.token.value.trim() },
      body: JSON.stringify({
        locale: lang(),
        mode: 'strict',
        cards: last.result.cards,
        ids: last.result.ids,
        m1: document.querySelector('#m1').value,
        m2: last.result.journal.M2?.answer || '',
        kept: { B: last.result.journal.B, T: last.result.journal.T },
      }),
    });
    if (response.status === 401) return setStatus('denied');
    if (!response.ok || !response.body) return setStatus('failed');
    last = await readStream(response, progress, results);
  });
}

async function readStream(response, progress, results) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let ready = null;
  let done = null;
  const steps = [];
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    buffer += decoder.decode(chunk.value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event.type === 'ready') ready = event;
      if (event.type === 'step') {
        steps.push(event.entry.node);
        progress.textContent = steps.join(' · ');
      }
      if (event.type === 'error') throw new Error(event.error || 'failed');
      if (event.type === 'done') done = event;
    }
  }
  if (!done) throw new Error('failed');
  renderResult(results, ready, done.result);
  return done;
}

function renderResult(root, ready, result) {
  root.replaceChildren();
  const journal = result.journal;
  const titles = Object.fromEntries((ready?.videos || result.cards || []).map((video) => [video.slot, video.title]));
  const choice = journal.H?.choice;
  addBlock(root, 'Hypothesis', choice ? `${choice}: ${titles[choice] || ''}` : 'No choice recorded', journal.H?.answer || '');
  addBlock(root, 'Failure paths', '', ['F1.1', 'F1.2', 'F1.3', 'F2.1', 'F2.2', 'F2.3'].map((id) => `${id}\n${journal[id]?.answer || ''}`).join('\n\n'));
  addBlock(root, 'Plain breakdown', journal.B?.choice || '', journal.B?.answer || '');
  addBlock(root, 'Cultural readings', '', `M1\n${journal.M1?.answer || ''}\n\nM2\n${journal.M2?.answer || ''}`);
  addBlock(root, 'Check', journal.E?.score ? JSON.stringify(journal.E.score) : 'Key not opened', journal.E?.answer || '');
  addBlock(root, 'Report', '', journal.R?.answer || '');
  const label = document.createElement('p');
  label.textContent = copy[lang()].replace;
  const area = document.createElement('textarea');
  area.id = 'm1';
  area.rows = 6;
  area.value = journal.M1?.answer || '';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.id = 'intervene';
  button.textContent = copy[lang()].rerun;
  root.append(label, area, button);
}

function addBlock(root, title, meta, body) {
  const section = document.createElement('article');
  section.className = 'result';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const note = document.createElement('p');
  note.textContent = meta;
  const text = document.createElement('div');
  text.textContent = body;
  section.append(heading, note, text);
  root.append(section);
}

function framesFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = url;
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('file'));
    };
    video.onloadeddata = async () => {
      try {
        const canvas = document.createElement('canvas');
        const frames = [];
        for (const point of [0.05, 0.3, 0.55, 0.8]) {
          const time = Math.min((video.duration || 1) * point, Math.max((video.duration || 1) - 0.05, 0));
          await new Promise((done) => {
            video.onseeked = done;
            video.currentTime = Number.isFinite(time) ? time : 0;
          });
          const width = 640;
          const height = Math.max(64, Math.round(width * (video.videoHeight || 9) / (video.videoWidth || 16)));
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(video, 0, 0, width, height);
          frames.push({ mime: 'image/jpeg', base64: canvas.toDataURL('image/jpeg', 0.72).split(',')[1] });
        }
        URL.revokeObjectURL(url);
        resolve(frames);
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };
  });
}

const params = new URLSearchParams(location.search);
const link1 = document.querySelector('input[name="link1"]');
const link2 = document.querySelector('input[name="link2"]');
if (link1 && params.get('link1')) link1.value = params.get('link1');
if (link2 && params.get('link2')) link2.value = params.get('link2');
