import { paintValley } from './valley.js';
import { syncTheme } from './theme.js';

const $ = selector => document.querySelector(selector);
const meadow = $('.meadow');
const root = document.documentElement;
const mql = matchMedia('(prefers-reduced-motion: reduce)');
function syncMotion() {
  root.classList.toggle('still', mql.matches);
  if (mql.matches) document.querySelector('.hopper-flight')?.getAnimations().forEach(a => a.cancel());
}
syncMotion();
mql.addEventListener('change', syncMotion);

const draw = () => paintValley(root.classList.contains('dusk'));
let frame;
new ResizeObserver(() => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
}).observe(meadow);

syncTheme(draw);
for (let i=0;i<86;i++) {
  const star=document.createElement('i');
  star.style.left=(i*38.19%100)+'%';
  star.style.top=(2+(i*13.475+i*i*.41)%71)+'%';
  $('.starlight').append(star);
}
for (let i=0;i<32;i++) {
  const speck=document.createElement('i');
  speck.style.left=(i*61.8%100)+'%';
  speck.style.top=(12+(i*11.43+i*i*.35)%78)+'%';
  speck.style.animationDelay=-(i%11*1.4)+'s';
  speck.style.animationDuration=(7+i%8)+'s';
  $('.pollen').append(speck);
}

if ($('#generator')) {
  function closeInfo() {
    for (const b of document.querySelectorAll('.info')) b.setAttribute('aria-expanded','false');
  }
  document.addEventListener('click',event => {
    const info=event.target.closest('.info');
    const wasOpen=info?.getAttribute('aria-expanded')==='true';
    closeInfo();
    if(info && !wasOpen)info.setAttribute('aria-expanded','true');

  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeInfo()});
  $('#template').addEventListener('change', closeInfo);
  $('#use-example').addEventListener('click',()=>{
    if(root.classList.contains('still'))return;
    document.querySelectorAll('.field input:not([disabled]),.field textarea').forEach((field,index) => {
      field.animate([{backgroundColor:'var(--input)'},{backgroundColor:'var(--pale)'},{backgroundColor:'var(--input)'}],{duration:660,delay:70*index});
    });
  });
  $('#link-form').addEventListener('submit',()=>requestAnimationFrame(()=>{
    if($('#result').hidden) return;
    if(innerWidth<=820) $('.generator-card').scrollIntoView({block:'nearest',behavior:root.classList.contains('still')?'instant':'smooth'});
  }));
}
