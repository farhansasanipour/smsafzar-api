'use strict';
const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const sidebar = document.querySelector('#sidebar');
const search = document.querySelector('#search');
const links = [...sidebar.querySelectorAll('nav a')];
const notice = document.querySelector('#notice');
let notification;
try { root.dataset.theme = localStorage.getItem('smsafzar-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('smsafzar-theme', root.dataset.theme); } catch {}
};
function toggleMenu(open) {
  sidebar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!sidebar.classList.contains('open'));
const normalize = value => value.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/‌/g,' ');
search.oninput = () => {
  const query = normalize(search.value.trim());
  links.forEach(link => { link.hidden = !normalize(link.textContent + ' ' + link.hash + ' ' + (document.getElementById(link.hash.slice(1))?.querySelector('.endpoint')?.textContent || '')).includes(query); });
  sidebar.querySelectorAll('.nav-group').forEach(group => { group.hidden = !group.querySelector('a:not([hidden])'); });
  document.querySelector('#empty').hidden = links.some(link => !link.hidden);
};
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') links.find(link => !link.hidden)?.click();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
  if (event.key === '/' && !event.target.matches('input, textarea, [contenteditable]')) {
    event.preventDefault();
    toggleMenu(true);
    search.focus();
  }
});
function updateCurrent() {
  links.forEach(link => {
    if (link.hash === location.hash) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('hashchange', updateCurrent);
updateCurrent();
links.forEach(link => link.addEventListener('click', () => toggleMenu(false)));
document.querySelectorAll('.tabs').forEach((group, groupIndex) => {
  const panels = [...group.children].filter(child => child.classList.contains('tab-panel'));
  if (!panels.length) return;
  const bar = document.createElement('div');
  bar.className = 'tab-list';
  bar.setAttribute('role','tablist');
  bar.setAttribute('aria-label','نمونه‌های کد');
  bar.dir = 'ltr';
  const buttons = panels.map((panel, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = panel.dataset.label;
    button.id = 'sample-tab-' + groupIndex + '-' + index;
    panel.id = 'sample-panel-' + groupIndex + '-' + index;
    button.setAttribute('role','tab');
    button.setAttribute('aria-controls',panel.id);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',button.id);
    bar.append(button);
    button.onclick = () => select(index);
    button.onkeydown = event => {
      const next = {ArrowRight:(index+1)%panels.length,ArrowLeft:(index+panels.length-1)%panels.length,Home:0,End:panels.length-1}[event.key];
      if (next !== undefined) {event.preventDefault();select(next);buttons[next].focus();}
    };
    return button;
  });
  function select(selected) {
    panels.forEach((panel,index) => {
      panel.hidden = selected !== index;
      buttons[index].setAttribute('aria-selected',selected === index);
      buttons[index].tabIndex = selected === index ? 0 : -1;
    });
  }
  group.prepend(bar);
  select(0);
});
const tokens = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\b(?:curl|var|let|const|new|public|class|using|import|from|def|await|async|return|true|false|null|function|POST|GET|DELETE)\b)|(\b\d+(?:\.\d+)?\b)/g;
document.querySelectorAll('.snippet').forEach(snippet => {
  const code = snippet.querySelector('code');
  const source = code.textContent;
  const head = document.createElement('div');
  head.className = 'snippet-head';
  const label = document.createElement('span');
  label.textContent = snippet.closest('.tab-panel[data-label]')?.parentElement.closest('.tab-panel[data-label]')?.dataset.label ||
    snippet.closest('.tab-panel[data-label]')?.dataset.label || (/^[\[{]/.test(source) ? 'JSON' : 'API');
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'کپی';
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(source);
      notice.textContent = 'نمونه کد کپی شد.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = 'کد انتخاب شد؛ آن را کپی کنید.';
    }
    clearTimeout(notification);
    notification = setTimeout(() => { notice.textContent = ''; }, 2400);
  };
  head.append(label, copy);
  snippet.prepend(head);
  let cursor = 0;
  const fragment = document.createDocumentFragment();
  for (const token of source.matchAll(tokens)) {
    fragment.append(source.slice(cursor,token.index));
    const span = document.createElement('span');
    span.className = 'tok-' + (token[1] ? 'string' : token[2] ? 'comment' : token[3] ? 'keyword' : 'number');
    span.textContent = token[0];
    fragment.append(span);
    cursor = token.index + token[0].length;
  }
  fragment.append(source.slice(cursor));
  code.replaceChildren(fragment);
});
