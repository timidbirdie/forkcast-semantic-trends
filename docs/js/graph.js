(function () {
  const svg = `
<svg class="graph-svg" viewBox="0 0 1920 1040" role="img" aria-label="Forkcast pair analysis graph without node C, in English" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.2 L 8 5 L 0 8.8 z" fill="#d5deea"></path>
    </marker>
    <marker id="arrow-dash" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.2 L 8 5 L 0 8.8 z" fill="#9aabc0"></path>
    </marker>
  </defs>
  <rect width="1920" height="1040" rx="28" fill="#071018"></rect>
  <text x="960" y="58" text-anchor="middle" fill="#f4f7fb" font-family="Fraunces, Palatino, serif" font-size="34">Forkcast: pair analysis graph without node C</text>
  <text x="960" y="92" text-anchor="middle" fill="#b7c3d4" font-family="Outfit, sans-serif" font-size="16">The order of steps is fixed. Within each step, the model may ask clarifying questions, and they are saved in the log.</text>

  <g class="wires" fill="none" stroke="#d5deea" stroke-width="2">
    <path d="M224 312 H252 V184 H280" marker-end="url(#arrow)"></path>
    <path d="M224 312 H252 V412 H280" marker-end="url(#arrow)"></path>
    <path d="M456 184 H530" marker-end="url(#arrow)"></path>
    <path d="M706 184 H780" marker-end="url(#arrow)"></path>
    <path d="M456 412 H530" marker-end="url(#arrow)"></path>
    <path d="M706 412 H780" marker-end="url(#arrow)"></path>
    <path d="M990 184 H1024 V268 H1060" marker-end="url(#arrow)"></path>
    <path d="M990 412 H1024 V340 H1060" marker-end="url(#arrow)"></path>
    <path d="M1280 286 H1310 V196 H1340" marker-end="url(#arrow)"></path>
    <path d="M1280 322 H1310 V408 H1340" marker-end="url(#arrow)"></path>
    <path d="M1590 196 H1612 V268 H1640" marker-end="url(#arrow)"></path>
    <path d="M1590 408 H1612 V340 H1640" marker-end="url(#arrow)"></path>
    <path d="M1765 380 V548 H1025 V620" marker-end="url(#arrow)"></path>
    <path d="M130 376 V620" marker-end="url(#arrow)"></path>
    <path d="M456 240 V298 H500" ></path>
    <path d="M456 356 V298" ></path>
    <path d="M500 298 V580 H655 V620" marker-end="url(#arrow)"></path>
    <path d="M780 680 H900" marker-end="url(#arrow)"></path>
    <path d="M1150 680 H1280" marker-end="url(#arrow)"></path>
  </g>
  <path d="M130 740 V772 H1405 V740" fill="none" stroke="#9aabc0" stroke-width="2" stroke-dasharray="7 7" marker-end="url(#arrow-dash)"></path>

  <g class="node" data-node="Input">
    <rect x="36" y="248" width="188" height="128" rx="16" fill="#121826" stroke="#d5deea"></rect>
    <text x="130" y="292" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="20">Input</text>
    <text x="130" y="318" text-anchor="middle" fill="#e7edf6" font-family="Outfit, sans-serif" font-size="14">Video 1 and video 2</text>
    <text x="130" y="338" text-anchor="middle" fill="#e7edf6" font-family="Outfit, sans-serif" font-size="14">in random order,</text>
    <text x="130" y="358" text-anchor="middle" fill="#e7edf6" font-family="Outfit, sans-serif" font-size="14">without views or likes</text>
  </g>
  <g class="node" data-node="P1">
    <rect x="280" y="128" width="176" height="112" rx="16" fill="#102033" stroke="#7eb6ff"></rect>
    <text x="368" y="168" text-anchor="middle" fill="#9fd0ff" font-family="Outfit, sans-serif" font-size="22">P1</text>
    <text x="368" y="194" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Description</text>
    <text x="368" y="214" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 1</text>
  </g>
  <g class="node" data-node="S1">
    <rect x="530" y="128" width="176" height="112" rx="16" fill="#102033" stroke="#7eb6ff"></rect>
    <text x="618" y="168" text-anchor="middle" fill="#9fd0ff" font-family="Outfit, sans-serif" font-size="22">S1</text>
    <text x="618" y="194" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Meaning</text>
    <text x="618" y="214" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 1</text>
  </g>
  <g class="node" data-node="M1">
    <rect x="780" y="128" width="210" height="112" rx="16" fill="#10261f" stroke="#7dcea0"></rect>
    <text x="885" y="164" text-anchor="middle" fill="#9be7b8" font-family="Outfit, sans-serif" font-size="22">M1</text>
    <text x="885" y="190" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Deep meaning</text>
    <text x="885" y="210" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">and cultural context</text>
    <text x="885" y="228" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 1</text>
  </g>
  <g class="node" data-node="P2">
    <rect x="280" y="356" width="176" height="112" rx="16" fill="#102033" stroke="#7eb6ff"></rect>
    <text x="368" y="396" text-anchor="middle" fill="#9fd0ff" font-family="Outfit, sans-serif" font-size="22">P2</text>
    <text x="368" y="422" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Description</text>
    <text x="368" y="442" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 2</text>
  </g>
  <g class="node" data-node="S2">
    <rect x="530" y="356" width="176" height="112" rx="16" fill="#102033" stroke="#7eb6ff"></rect>
    <text x="618" y="396" text-anchor="middle" fill="#9fd0ff" font-family="Outfit, sans-serif" font-size="22">S2</text>
    <text x="618" y="422" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Meaning</text>
    <text x="618" y="442" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 2</text>
  </g>
  <g class="node" data-node="M2">
    <rect x="780" y="356" width="210" height="112" rx="16" fill="#10261f" stroke="#7dcea0"></rect>
    <text x="885" y="392" text-anchor="middle" fill="#9be7b8" font-family="Outfit, sans-serif" font-size="22">M2</text>
    <text x="885" y="418" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Deep meaning</text>
    <text x="885" y="438" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">and cultural context</text>
    <text x="885" y="456" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of video 2</text>
  </g>
  <g class="node" data-node="D">
    <rect x="1060" y="230" width="220" height="148" rx="16" fill="#1a1630" stroke="#c4b5ff"></rect>
    <text x="1170" y="268" text-anchor="middle" fill="#d4c8ff" font-family="Outfit, sans-serif" font-size="22">D</text>
    <text x="1170" y="296" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Differences between</text>
    <text x="1170" y="316" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">the videos</text>
    <text x="1170" y="336" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">in meaning, form</text>
    <text x="1170" y="356" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">and cultural context</text>
  </g>
  <g class="node" data-node="F1">
    <rect x="1340" y="118" width="250" height="156" rx="16" fill="#2a2114" stroke="#f0c27a"></rect>
    <text x="1465" y="150" text-anchor="middle" fill="#f6c177" font-family="Outfit, sans-serif" font-size="16">Failure paths of video 1</text>
    <text x="1465" y="174" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">F1.1, F1.2, F1.3</text>
    <text x="1465" y="198" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">Three ways it could</text>
    <text x="1465" y="218" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">have failed to gain reach,</text>
    <text x="1465" y="238" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">and whether</text>
    <text x="1465" y="258" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">they happened</text>
  </g>
  <g class="node" data-node="F2">
    <rect x="1340" y="330" width="250" height="156" rx="16" fill="#2a2114" stroke="#f0c27a"></rect>
    <text x="1465" y="362" text-anchor="middle" fill="#f6c177" font-family="Outfit, sans-serif" font-size="16">Failure paths of video 2</text>
    <text x="1465" y="386" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">F2.1, F2.2, F2.3</text>
    <text x="1465" y="410" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">Three ways it could</text>
    <text x="1465" y="430" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">have failed to gain reach,</text>
    <text x="1465" y="450" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">and whether</text>
    <text x="1465" y="470" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">they happened</text>
  </g>
  <g class="node" data-node="H">
    <rect x="1640" y="220" width="250" height="160" rx="16" fill="#1a1630" stroke="#c4b5ff"></rect>
    <text x="1765" y="258" text-anchor="middle" fill="#d4c8ff" font-family="Outfit, sans-serif" font-size="22">H</text>
    <text x="1765" y="286" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Hypothesis about</text>
    <text x="1765" y="306" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">the difference,</text>
    <text x="1765" y="326" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">and the video</text>
    <text x="1765" y="346" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">the model expects</text>
    <text x="1765" y="366" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">to have greater reach</text>
  </g>
  <g class="node" data-node="T">
    <rect x="36" y="620" width="188" height="120" rx="16" fill="#121826" stroke="#d5deea"></rect>
    <text x="130" y="656" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="22">T</text>
    <text x="130" y="682" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">Viewer traces:</text>
    <text x="130" y="702" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">comments.</text>
    <text x="130" y="722" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="14">Depends on the mode</text>
  </g>
  <g class="node" data-node="B">
    <rect x="530" y="620" width="250" height="120" rx="16" fill="#121826" stroke="#d5deea"></rect>
    <text x="655" y="656" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="22">B</text>
    <text x="655" y="682" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Plain breakdown</text>
    <text x="655" y="702" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">of both videos:</text>
    <text x="655" y="722" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">hook, structure, pace</text>
  </g>
  <g class="node" data-node="E">
    <rect x="900" y="620" width="250" height="120" rx="16" fill="#2a1520" stroke="#f0a0b4"></rect>
    <text x="1025" y="654" text-anchor="middle" fill="#f7b7c6" font-family="Outfit, sans-serif" font-size="22">E</text>
    <text x="1025" y="678" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Comparison of H and B</text>
    <text x="1025" y="698" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">with real views.</text>
    <text x="1025" y="718" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">The answer key opens here</text>
  </g>
  <g class="node" data-node="R">
    <rect x="1280" y="620" width="250" height="120" rx="16" fill="#121826" stroke="#d5deea"></rect>
    <text x="1405" y="656" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="22">R</text>
    <text x="1405" y="686" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">Report for the author</text>
    <text x="1405" y="708" text-anchor="middle" fill="#f4f7fb" font-family="Outfit, sans-serif" font-size="15">and log of all steps</text>
  </g>

  <text x="960" y="860" text-anchor="middle" fill="#d5deea" font-family="Outfit, sans-serif" font-size="15">"What if" check: manually replace the answer of one node, for example the cultural reading in M1, and rerun the steps that depend on it: D, the failure paths and H.</text>
  <text x="960" y="888" text-anchor="middle" fill="#d5deea" font-family="Outfit, sans-serif" font-size="15">Dashed line: comments from T go into report R. In strict blind mode they do not reach hypothesis H. During blind analysis, the nodes have no internet access.</text>
</svg>`;

  const steps = {
    P: { nodes: ['P1', 'P2'], en: ['P · Describe', 'Each video is described on its own', 'P1 and P2 see the input only. They do not see views, likes, or the other video’s later reading.'], ru: ['P · Описание', 'Каждый ролик описывают отдельно', 'P1 и P2 видят только вход. Они не видят просмотры, лайки и дальнейшее чтение другого ролика.'] },
    S: { nodes: ['S1', 'S2'], en: ['S · Meaning', 'Meaning is read from that description', 'S1 sees only P1. S2 sees only P2. The pair has not met yet.'], ru: ['S · Смысл', 'Смысл читают из этого описания', 'S1 видит только P1. S2 видит только P2. Пара ещё не встретилась.'] },
    M: { nodes: ['M1', 'M2'], en: ['M · Culture', 'Deep meaning and cultural context', 'M1 and M2 read culture from the video’s meaning and the model’s cultural knowledge. There is no node C. News and politics are not fetched.'], ru: ['M · Культура', 'Глубинный смысл и культурный контекст', 'M1 и M2 читают культуру из смысла ролика и знаний модели. Узла C нет. Новости и политика не подтягиваются.'] },
    D: { nodes: ['D'], en: ['D · Compare', 'The two readings meet', 'D sees M1 and M2 and writes the differences in meaning, form, and cultural context.'], ru: ['D · Сравнение', 'Два прочтения встречаются', 'D видит M1 и M2 и записывает различия в смысле, форме и культурном контексте.'] },
    F: { nodes: ['F1', 'F2'], en: ['F · Failure paths', 'Six paths, written apart', 'Each failure path sees D and writes one way that video could have failed to travel. It does not see the other five paths.'], ru: ['F · Пути провала', 'Шесть путей, каждый отдельно', 'Каждый путь провала видит D и пишет один способ, как ролик мог не дойти. Остальные пять путей он не видит.'] },
    H: { nodes: ['H'], en: ['H · Hypothesis', 'A choice before the numbers', 'H sees only the six failure paths and chooses which video the model expects to have greater reach. Views are still closed.'], ru: ['H · Гипотеза', 'Выбор до цифр', 'H видит только шесть путей провала и выбирает, какой ролик, по ожиданию модели, наберёт больший охват. Просмотры ещё закрыты.'] },
    E: { nodes: ['E'], en: ['E · Check', 'The answer key opens', 'E compares H and the plain reading B with the real views. This is the first step that sees the numbers.'], ru: ['E · Сверка', 'Ключ открывается', 'E сравнивает H и обычное прочтение B с настоящими просмотрами. Это первый шаг, который видит цифры.'] },
    R: { nodes: ['R'], en: ['R · Report', 'The report and the log', 'R writes the report for the author and keeps the log. Comments from T reach R only as the mode allows, and in strict blind mode they do not reach H.'], ru: ['R · Отчёт', 'Отчёт и журнал', 'R пишет отчёт для автора и хранит журнал. Комментарии из T доходят до R только так, как разрешает режим, и в строгом слепом режиме они не доходят до H.'] },
  };

  let mountCount = 0;
  function mount(target) {
    if (!target || target.dataset.mounted === '1') return;
    mountCount += 1;
    const suffix = String(mountCount);
    target.innerHTML = svg
      .replaceAll('id="arrow-dash"', `id="arrow-dash-${suffix}"`)
      .replaceAll('id="arrow"', `id="arrow-${suffix}"`)
      .replaceAll('url(#arrow-dash)', `url(#arrow-dash-${suffix})`)
      .replaceAll('url(#arrow)', `url(#arrow-${suffix})`);
    target.dataset.mounted = '1';
  }

  document.querySelectorAll('[data-graph]').forEach(mount);

  const dialog = document.querySelector('#graph-dialog');
  const dialogMount = document.querySelector('#graph-dialog [data-graph]');
  if (dialogMount) mount(dialogMount);

  const explorer = document.querySelector('#step-explorer');
  if (!explorer) return;

  let current = 'P';
  let whatIf = false;

  function lang() {
    return document.documentElement.lang === 'ru' ? 'ru' : 'en';
  }

  function paint() {
    const pack = steps[current][lang()];
    explorer.querySelector('[data-step-kicker]').textContent = pack[0];
    explorer.querySelector('[data-step-title]').textContent = pack[1];
    explorer.querySelector('[data-step-body]').textContent = pack[2];
    explorer.querySelectorAll('[data-step]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-step') === current && !whatIf));
    });
    const note = explorer.querySelector('[data-whatif-note]');
    const toggle = explorer.querySelector('[data-whatif]');
    if (whatIf) {
      note.hidden = false;
      note.textContent = lang() === 'ru'
        ? 'Иллюстрация, не запуск. Если вручную заменить культурное прочтение в M1, заново идут D, шесть путей провала, H, затем сверка E и отчёт R. Модель здесь не вызывается, результата нет.'
        : 'An illustration, not a run. If the cultural reading in M1 is replaced by hand, D, the six failure paths, H, then the check E and the report R are rerun. No model is called here, and there is no result.';
      toggle.textContent = lang() === 'ru' ? 'Вернуться к шагам' : 'Back to the steps';
    } else {
      note.hidden = true;
      toggle.textContent = lang() === 'ru' ? 'Показать путь «а если» от M1' : 'Show the what-if path from M1';
    }
    const active = whatIf ? ['M1', 'D', 'F1', 'F2', 'H', 'E', 'R'] : steps[current].nodes;
    document.querySelectorAll('.graph-svg').forEach((diagram) => {
      diagram.classList.add('is-focus');
      diagram.querySelectorAll('.node').forEach((node) => {
        node.classList.toggle('on', active.includes(node.getAttribute('data-node')));
      });
    });
  }

  explorer.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      current = button.getAttribute('data-step');
      whatIf = false;
      paint();
    });
  });
  explorer.querySelector('[data-whatif]').addEventListener('click', () => {
    whatIf = !whatIf;
    paint();
  });
  document.querySelectorAll('[data-set-lang]').forEach((button) => {
    button.addEventListener('click', () => paint());
  });
  paint();
})();
