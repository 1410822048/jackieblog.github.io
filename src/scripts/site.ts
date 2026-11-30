// Plain-JS replacement for the theme's Vue app (menu, home, image preview, code copy, archive search).
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);

/** Same enter/leave classes Vue's <transition> applied, so the theme CSS animates unchanged. */
const runs = new WeakMap<HTMLElement, number>();
function transition(el: HTMLElement, name: string, show: boolean) {
  const run = (runs.get(el) ?? 0) + 1;
  runs.set(el, run);
  const phase = show ? 'enter' : 'leave';
  el.classList.remove(...['enter', 'leave'].flatMap((p) => [`${name}-${p}-from`, `${name}-${p}-active`, `${name}-${p}-to`]));
  if (show) el.style.display = '';
  el.classList.add(`${name}-${phase}-from`, `${name}-${phase}-active`);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (runs.get(el) !== run) return;
      el.classList.remove(`${name}-${phase}-from`);
      el.classList.add(`${name}-${phase}-to`);
    }),
  );
  const done = (e: TransitionEvent) => {
    if (e.target !== el) return;
    el.removeEventListener('transitionend', done);
    if (runs.get(el) !== run) return;
    el.classList.remove(`${name}-${phase}-active`, `${name}-${phase}-to`);
    if (!show) el.style.display = 'none';
  };
  el.addEventListener('transitionend', done);
}

// Menu
const menu = $('#menu')!;
const items = $('#mobile-menu .items')!;
const curtain = $('#menu-curtain')!;
let menuOpen = false;
const setMenu = (open: boolean) => {
  if (open === menuOpen) return;
  menuOpen = open;
  transition(items, 'slide', open);
  transition(curtain, 'fade', open);
};
$('#mobile-menu .title')!.addEventListener('click', () => setMenu(!menuOpen));
curtain.addEventListener('click', () => setMenu(false));

const postsWrap = $('#home-posts-wrap');
let lastTop = 0;
window.addEventListener(
  'scroll',
  () => {
    const top = document.documentElement.scrollTop;
    if (lastTop < top) {
      menu.classList.add('hidden');
      setMenu(false);
    } else menu.classList.remove('hidden');
    if (postsWrap) {
      menu.classList.toggle('menu-color', top <= window.innerHeight - 100);
      postsWrap.style.top = top <= 400 ? `-${top / 5}px` : '-80px';
    }
    lastTop = top;
  },
  true,
);

// Home: click the title circle to scroll to the posts
$('#home-info')?.addEventListener('click', () => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' }));

// Image preview
const preview = $('#preview')!;
const previewImg = $<HTMLImageElement>('#preview-content')!;
for (const img of document.querySelectorAll<HTMLImageElement>('img:not(#mascot img)'))
  img.addEventListener('click', () => {
    previewImg.alt = img.alt;
    previewImg.src = img.src;
    transition(preview, 'fade', true);
  });
const hidePreview = () => preview.style.display !== 'none' && transition(preview, 'fade', false);
preview.addEventListener('click', hidePreview);
window.addEventListener('resize', hidePreview);

// Code copy buttons
for (const btn of document.querySelectorAll<HTMLElement>('.copycode'))
  btn.addEventListener('click', async () => {
    if (btn.classList.contains('copied')) return;
    const cells = btn.closest('pre')!.querySelectorAll('.hljs-ln-code');
    // empty lines are rendered as a single space so the row keeps its height
    const code = [...cells].map((c) => (c.textContent === ' ' ? '' : c.textContent)).join('\n');
    btn.classList.add('copied');
    await navigator.clipboard.writeText(code).catch(() => {});
    setTimeout(() => btn.classList.remove('copied'), 1000);
  });

// Archive search
const search = $<HTMLInputElement>('#search-bar');
const timeline = $('#timeline-wrap');
search?.addEventListener('input', () => {
  const q = search.value.toLowerCase().replace(/\s+/g, '');
  for (const el of timeline!.children as HTMLCollectionOf<HTMLElement>) {
    const show = !q || el.dataset.title!.includes(q);
    el.style.opacity = show ? '1' : '0';
    el.style.visibility = show ? 'visible' : 'hidden';
    el.style.marginTop = show ? '0' : `${-el.offsetHeight - 30}px`;
  }
});
