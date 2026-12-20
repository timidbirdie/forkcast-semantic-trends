import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const slugs = ['why-this-one', 'three-ways', 'reasoning'];

function escape(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inline(value) {
  return escape(value)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function markdown(source) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!/^\|\s*-+/.test(lines[i])) rows.push(lines[i].split('|').slice(1, -1).map((cell) => inline(cell.trim())));
        i += 1;
      }
      const head = rows[0].map((cell) => `<th>${cell}</th>`).join('');
      const body = rows.slice(1).map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
      blocks.push(`<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`);
      continue;
    }
    if (/^#{1,3} /.test(line)) {
      const level = line.match(/^#+/)[0].length;
      blocks.push(`<h${level}>${inline(line.replace(/^#+\s/, ''))}</h${level}>`);
      i += 1;
      continue;
    }
    if (line.startsWith('> ')) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quote.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
      continue;
    }
    if (/^(\d+\. |- )/.test(line)) {
      const tag = line.startsWith('- ') ? 'ul' : 'ol';
      const items = [];
      while (i < lines.length && /^(\d+\. |- )/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^(\d+\. |- )/, ''))}</li>`);
        i += 1;
      }
      blocks.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^#{1,3} |^\| |^> |^(\d+\. |- )/.test(lines[i])) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return blocks.join('\n');
}

const order = [
  ['why-this-one', 'Why this one takes off'],
  ['three-ways', 'Three ways it could have failed'],
  ['reasoning', 'Reasoning you can trust'],
];

function page(slug, en) {
  const index = order.findIndex((item) => item[0] === slug);
  const prev = order[index - 1];
  const next = order[index + 1];
  const prevLink = prev
    ? `<a class="btn ghost" href="${prev[0]}.html">Previous: ${prev[1]}</a>`
    : '';
  const nextLink = next
    ? `<a class="btn ghost" href="${next[0]}.html">Next: ${next[1]}</a>`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${slug} · Forkcast</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560&family=IBM+Plex+Mono:wght@400;500&family=Outfit:wght@380;560&display=swap">
  <link rel="stylesheet" href="../css/site.css?v=20261220">
</head>
<body class="article-page">
  <div class="wrap">
    <header class="nav">
      <a class="logo" href="../index.html">FORKCAST</a>
      <nav class="nav-links">
        <a href="../method.html">METHOD</a>
        <a href="index.html">ARTICLES</a>
        <a href="../index.html#who">WHO IT'S FOR</a>
        <a href="../index.html#future">FUTURE</a>
        <a href="https://github.com/timidbirdie/forkcast-semantic-trends">CODE</a>
      </nav>
    </header>
    <p class="article-pager"><a class="btn ghost" href="index.html">All essays</a></p>
    <article class="prose article-shell">${en}</article>
    <nav class="article-pager" aria-label="Essay navigation">
      <a class="btn ghost" href="index.html">All essays</a>
      ${prevLink}
      ${nextLink}
    </nav>
    <footer><span>Text: CC BY 4.0 · Anastasia, 2026</span></footer>
  </div>
  <script src="../js/site.js?v=20261220"></script>
</body>
</html>`;
}

mkdirSync(join(root, 'docs/articles'), { recursive: true });
for (const slug of slugs) {
  const en = markdown(readFileSync(join(root, 'content/articles/en', `${slug}.md`), 'utf8'));
  const file = join(root, 'docs/articles', `${slug}.html`);
  writeFileSync(file, page(slug, en));
  console.log(file);
}
