(() => {
  'use strict';
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const root = document.documentElement;
  const ko = root.lang === 'ko';

  /* 테마: 고르기 전에는 시스템 설정을 따른다. */
  const toggleTheme = () => {
    const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = (root.dataset.theme || (systemDark ? 'dark' : 'light')) === 'dark';
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* 저장이 막혀 있으면 이번 화면에만 적용 */ }
  };
  for (const button of $$('[data-toggle-theme]')) button.addEventListener('click', toggleTheme);

  /* 검색: 색인은 처음 열 때 한 번만 받는다. */
  const dialog = $('dialog.search');
  const input = $('input', dialog);
  const status = $('.status', dialog);
  const results = $('.results', dialog);
  let index;

  async function openSearch() {
    if (!dialog.open) dialog.showModal();
    input.select();
    if (index) return;
    try {
      const res = await fetch(dialog.dataset.index);
      if (!res.ok) throw new Error(res.status);
      index = (await res.json()).map(p => ({
        ...p,
        inTitle: p.title.toLowerCase(),
        inTags: p.tags.toLowerCase(),
        inText: p.text.toLowerCase(),
      }));
      search();
    } catch {
      status.textContent = dialog.dataset.error;
    }
  }

  function search() {
    const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    results.replaceChildren();
    status.textContent = '';
    if (!index || !terms.length) return;

    const found = index
      .map(p => {
        let score = 0;
        for (const term of terms) {
          const s = (p.inTitle.includes(term) && 8) + (p.inTags.includes(term) && 4) + (p.inText.includes(term) && 1);
          if (!s) return null; // 모든 낱말이 있어야 한다
          score += s;
        }
        return { p, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    if (!found.length) status.textContent = dialog.dataset.none;
    results.append(...found.map(({ p }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = p.url;
      const title = document.createElement('strong');
      title.append(...highlight(p.title, terms));
      const text = document.createElement('span');
      text.append(...highlight(snippet(p, terms), terms));
      a.append(title, text);
      li.append(a);
      return li;
    }));
  }

  function snippet(p, terms) {
    const hits = terms.map(t => p.inText.indexOf(t)).filter(i => i >= 0);
    const start = hits.length ? Math.max(0, Math.min(...hits) - 30) : 0;
    const end = start + (ko ? 100 : 160);
    return (start > 0 ? '…' : '') + p.text.slice(start, end) + (end < p.text.length ? '…' : '');
  }

  function highlight(text, terms) {
    const pattern = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return text.split(new RegExp(`(${pattern})`, 'gi')).map((part, i) => {
      if (i % 2 === 0) return part;
      const mark = document.createElement('mark');
      mark.textContent = part;
      return mark;
    });
  }

  $('[data-open-search]').addEventListener('click', openSearch);
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    // Enter 는 첫 결과로 이동한다. 한글 조합 중의 Enter 는 무시한다.
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const first = $('a', results);
    if (first) location.href = first.href;
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.isComposing) return;
    const stops = [input, ...$$('a', results)];
    const next = stops[stops.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)];
    if (next) { e.preventDefault(); next.focus(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || dialog.open) return;
    if (e.target.closest('input, textarea, select, [contenteditable], .CodeMirror')) return;
    e.preventDefault();
    openSearch();
  });

  /* 여기부터는 글 화면에서만 */
  const prose = $('.post .prose');
  if (!prose) return;

  /* 코드 블록: 언어 이름과 복사 버튼 */
  const names = {
    bash: 'Shell', batchfile: 'Batch', c: 'C', cmake: 'CMake', console: 'Shell', cpp: 'C++', csharp: 'C#',
    css: 'CSS', diff: 'Diff', glsl: 'GLSL', go: 'Go', hlsl: 'HLSL', html: 'HTML', java: 'Java',
    javascript: 'JavaScript', js: 'JavaScript', json: 'JSON', kotlin: 'Kotlin', make: 'Makefile',
    objective_c: 'Objective-C', powershell: 'PowerShell', python: 'Python', ruby: 'Ruby', rust: 'Rust',
    sh: 'Shell', shell: 'Shell', sql: 'SQL', swift: 'Swift', typescript: 'TypeScript', xml: 'XML', yaml: 'YAML',
  };
  const label = ko ? ['복사', '복사됨'] : ['Copy', 'Copied'];
  for (const pre of $$('pre', prose)) {
    pre.tabIndex = 0; // 가로로 긴 코드를 키보드로도 스크롤할 수 있게
    const block = pre.closest('[class*="language-"]') || pre;
    const lang = names[/language-(\S+)/.exec(block.className)?.[1]];
    const bar = document.createElement('div');
    bar.className = 'code-bar';
    if (lang) bar.append(lang);
    if (navigator.clipboard) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label[0];
      button.addEventListener('click', async () => {
        await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, ''));
        button.textContent = label[1];
        setTimeout(() => { button.textContent = label[0]; }, 1600);
      });
      bar.append(button);
    }
    const box = document.createElement('div');
    box.className = 'code';
    block.replaceWith(box);
    box.append(block, bar);
  }

  /* 제목 링크 */
  const headings = $$('h2[id], h3[id], h4[id]', prose);
  for (const h of headings) {
    const a = document.createElement('a');
    a.className = 'anchor';
    a.href = '#' + encodeURIComponent(h.id);
    a.setAttribute('aria-label', (ko ? '이 부분의 링크: ' : 'Link to: ') + h.textContent);
    a.textContent = '#';
    h.prepend(a);
  }

  /* 목차: 넓은 화면에서는 펼쳐 두고, 읽고 있는 제목을 표시한다. */
  const toc = $('.toc details');
  if (toc) {
    const wide = matchMedia('(min-width: 70rem)');
    const sync = () => { toc.open = wide.matches; };
    wide.addEventListener('change', sync);
    sync();
  }
  const links = new Map($$('.toc a').map(a => [decodeURIComponent(a.hash.slice(1)), a]));
  const tracked = headings.filter(h => links.has(h.id));

  /* 읽은 만큼 헤더 아래 줄이 자란다. */
  let current;
  let queued = false;
  function onScroll() {
    queued = false;
    const box = prose.getBoundingClientRect();
    const distance = box.height - innerHeight * .7;
    const read = distance > 0 ? Math.min(1, Math.max(0, -box.top / distance)) : 0;
    root.style.setProperty('--read', read.toFixed(4));

    const passed = tracked.filter(h => h.getBoundingClientRect().top < 120).pop();
    if (passed !== current) {
      if (current) links.get(current.id).removeAttribute('aria-current');
      if (passed) links.get(passed.id).setAttribute('aria-current', 'location');
      current = passed;
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  onScroll();

  /* 댓글: 가까이 스크롤했을 때 Disqus 를 불러온다. */
  const thread = $('#disqus_thread');
  if (thread) {
    new IntersectionObserver((entries, observer) => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      const { shortname, url, title, lang } = thread.dataset;
      window.disqus_config = function () {
        this.page.url = url;
        this.page.identifier = new URL(url).pathname;
        this.page.title = title;
        this.language = lang;
      };
      const script = document.createElement('script');
      script.src = `https://${shortname}.disqus.com/embed.js`;
      script.dataset.timestamp = Date.now();
      document.head.append(script);
    }, { rootMargin: '600px' }).observe(thread);
  }
})();
