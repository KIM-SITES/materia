const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')].map(element => ({
  element, bottle: element.querySelector<HTMLElement>('.bottle')!, surface: element.querySelector<HTMLElement>('.surface')!
}));
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-select]')];
const journey = document.querySelector<HTMLElement>('.journey')!;
const bar = document.querySelector<HTMLElement>('.product-nav')!;
const hero = document.querySelector<HTMLElement>('.hero')!;
const menu = document.querySelector<HTMLDetailsElement>('.menu')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const room = matchMedia('(min-height: 520px)');
const events = new AbortController();
const {signal} = events;
const tones = [[234,213,173],[227,190,178],[231,224,210]];
const clamp = (value:number, min=0, max=1) => Math.min(max, Math.max(min,value));
let frame = 0;
let positions:number[] = [];
let navHeight = 0;
let heroHeight = 1;
let enhanced = false;
let lastProgress = -1;
let current = -1;
let viewport = '';
let chapterFraction = 0;
let insideCollection = false;

function measure() {
  const nextViewport = innerWidth + 'x' + innerHeight;
  const keepPlace = enhanced && insideCollection && viewport !== nextViewport;
  viewport = nextViewport;
  enhanced = !reduced.matches && room.matches;
  document.documentElement.classList.toggle('enhanced',enhanced);
  navHeight = bar.offsetHeight;
  heroHeight = hero.offsetHeight;
  positions = chapters.map(chapter => chapter.getBoundingClientRect().top + scrollY - navHeight);
  positions.push(positions[2] + chapters[2].offsetHeight);
  if (keepPlace && enhanced) {
    const index = Math.min(2,Math.floor(chapterFraction));
    scrollTo(0,positions[index]+(chapterFraction-index)*(positions[index+1]-positions[index]));
  }
  lastProgress = -1;
  schedule();
}

function paint() {
  frame = 0;
  if (!positions.length) return;
  if (enhanced && scrollY < heroHeight * 1.3) {
    const travel = clamp(scrollY / heroHeight);
    hero.style.setProperty('--zoom', String(1 + .14 * travel));
    hero.style.setProperty('--oil-edge', (travel * travel * 155) + '%');
  }
  insideCollection = scrollY >= positions[0] && scrollY < positions[3];
  const chapterIndex = scrollY >= positions[2] ? 2 : scrollY >= positions[1] ? 1 : 0;
  chapterFraction = chapterIndex + clamp((scrollY-positions[chapterIndex])/(positions[chapterIndex+1]-positions[chapterIndex]));
  const section = scrollY >= positions[1] ? 1 : 0;
  const local = clamp((scrollY - positions[section]) / (positions[section+1] - positions[section]));
  // Hold each still for reading. The next surface enters as its caption approaches.
  const mix = clamp((local - .35) / .65);
  const blend = mix * mix * (3 - 2 * mix);
  const progress = section + blend;
  if (progress === lastProgress) return;
  lastProgress = progress;
  const index = Math.round(progress);
  if (current !== index) {
    links.forEach((link,i) => {
      if (index === i) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    current = index;
  }
  if (!enhanced) return;
  const color = tones[section].map((start,i) => Math.round(start + (tones[section+1][i]-start)*blend));
  journey.style.setProperty('--atmosphere','rgb('+color.join(',')+')');
  scenes.forEach(({element,bottle,surface},i) => {
    const distance = clamp(progress-i,-1,1);
    const visible = Math.abs(progress-i) < 1;
    element.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) return;
    // The outgoing photograph stays opaque underneath the incoming material.
    element.style.opacity = String(i <= progress ? 1 : 1-Math.abs(distance));
    // Outline of a spreading drop for the serum, a broader sweep for the cream.
    if (distance < 0) {
      const spread = 1 + distance;
      const rx = spread * (i === 1 ? 110 : 180);
      const ry = spread * (i === 1 ? 165 : 120);
      const origin = i === 1 ? '64% 78%' : '12% 54%';
      element.style.clipPath = 'ellipse('+rx+'% '+ry+'% at '+origin+')';
    } else {
      element.style.clipPath = 'none';
    }
    // Retire the outgoing label before the new label resolves against the macro.
    bottle.style.opacity = String(distance >= 0
      ? 1 - clamp(distance / .52)
      : clamp((1 + distance - .30) / .53));
    const bend = [13,-7,3][i];
    const lift = [12,7,2.5][i];
    bottle.style.transform = 'translate('+(-distance*lift)+'%, '+(-distance*lift)+'%) rotate('+(-bend/2 + distance*bend)+'deg)';
    surface.style.transform = 'scale('+(1.04 + Math.abs(distance)*[.16,.09,.04][i])+') translateY('+distance*2+'%)';
  });
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
measure();
const resize = new ResizeObserver(measure);
[hero, bar, ...chapters].forEach(el => resize.observe(el));
window.addEventListener('scroll',schedule,{passive:true,signal});
window.addEventListener('resize',measure,{passive:true,signal});
reduced.addEventListener('change',measure,{signal});
room.addEventListener('change',measure,{signal});

menu.addEventListener('click',event => {
  if ((event.target as Element).closest('a')) menu.open=false;
},{signal});
document.addEventListener('pointerdown',event => {
  if (menu.open && !menu.contains(event.target as Node)) menu.open=false;
},{signal});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open=false;
    menu.querySelector('summary')?.focus();
  }
},{signal});

// Restore direct product links after progressive enhancement changes the layout.
const initial = chapters.find(chapter => '#'+chapter.id === location.hash);
if (initial) requestAnimationFrame(() => initial.scrollIntoView());
window.addEventListener('pagehide',event => {
  if (event.persisted) return;
  events.abort();
  resize.disconnect();
  cancelAnimationFrame(frame);
},{once:false});
