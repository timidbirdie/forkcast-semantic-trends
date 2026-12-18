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

function page(slug, en, ru) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${slug} · Forkcast</title>
  <link rel="stylesheet" href="../css/site.css">
  <script>try{var q=new URLSearchParams(location.search).get('lang');var l=(q==='ru'||q==='en')?q:localStorage.getItem('forkcast-lang');if(l==='ru')document.documentElement.lang='ru';if(q==='ru'||q==='en')localStorage.setItem('forkcast-lang',q)}catch(e){}</script>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="logo" href="../index.html">FORKCAST</a>
      <nav class="nav-links">
        <a href="../analyze.html" data-lang-block="en">TRY IT</a>
        <a href="../analyze.html" data-lang-block="ru">ПОПРОБОВАТЬ</a>
        <a href="../method.html" data-lang-block="en">HOW IT WORKS</a>
        <a href="../method.html" data-lang-block="ru">КАК ЭТО РАБОТАЕТ</a>
        <a href="why-this-one.html" data-lang-block="en">ARTICLES</a>
        <a href="why-this-one.html" data-lang-block="ru">СТАТЬИ</a>
        <a href="../index.html#future" data-lang-block="en">FUTURE</a>
        <a href="../index.html#future" data-lang-block="ru">ДАЛЬШЕ</a>
        <a href="https://github.com/timidbirdie/forkcast-semantic-trends" data-lang-block="en">CODE</a>
        <a href="https://github.com/timidbirdie/forkcast-semantic-trends" data-lang-block="ru">КОД</a>
      </nav>
      <div class="langs">
        <button class="lang" type="button" data-set-lang="en">EN</button>
        <button class="lang" type="button" data-set-lang="ru">RU</button>
      </div>
    </header>
    <article class="prose" data-lang-block="en">${en}</article>
    <article class="prose" data-lang-block="ru">${ru}</article>
    <p><a href="why-this-one.html">1</a> · <a href="three-ways.html">2</a> · <a href="reasoning.html">3</a></p>
    <footer><span>Text: CC BY 4.0 · Anastasia, 2026</span></footer>
  </div>
  <script src="../js/site.js"></script>
</body>
</html>`;
}

mkdirSync(join(root, 'docs/articles'), { recursive: true });
for (const slug of slugs) {
  const en = markdown(readFileSync(join(root, 'content/articles/en', `${slug}.md`), 'utf8'));
  const ru = markdown(readFileSync(join(root, 'content/articles/ru', `${slug}.md`), 'utf8'));
  const file = join(root, 'docs/articles', `${slug}.html`);
  writeFileSync(file, page(slug, en, ru));
  console.log(file);
}
