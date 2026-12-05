// Shared by the home page (index.html) and the shop page (shop.html).

// Mobile menu
const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));

// Filters. A card can sit in several categories, e.g. data-category="women sets".
const looks=[...document.querySelectorAll('.look')];
const count=document.querySelector('#shop-count');
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
 let shown=0;
 looks.forEach(card=>{card.hidden=filter!=='all'&&!card.dataset.category.split(' ').includes(filter);if(!card.hidden)shown++});
 if(count)count.textContent=filter==='all'?`Showing all ${looks.length} pieces`:`Showing ${shown} of ${looks.length} pieces`;
}));

// Look / item detail dialog
const dialog=document.querySelector('#look-dialog');
if(dialog){
 const title=dialog.querySelector('#detail-title'),desc=dialog.querySelector('#detail-description'),label=dialog.querySelector('#detail-label'),img=dialog.querySelector('#detail-image');
 looks.forEach(card=>card.addEventListener('click',()=>{
  title.textContent=card.dataset.title;
  if(desc)desc.textContent=card.dataset.description||'';
  if(label&&card.dataset.label)label.textContent=card.dataset.label;
  img.src='assets/'+card.dataset.image;img.alt=card.querySelector('img').alt;
  dialog.setAttribute('aria-labelledby','detail-title');dialog.showModal();document.body.classList.add('modal-open');
 }));
 dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('#detail-visit').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
}
document.querySelector('#year').textContent=new Date().getFullYear();

// Home hero slideshow. Decode every slide before exposing it; keep the current image visible on failure.
(()=>{
 const hero=document.querySelector('.campaign-hero');
 if(!hero)return;
 const slides=[...hero.querySelectorAll('.hero-slide')];
 const choices=[...hero.querySelectorAll('.slide-choice')];
 const pause=hero.querySelector('.carousel-pause');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,timer=null,paused=reduced.matches,visible=true,request=0;
 const ready=slides.map(slide=>{
  const img=slide.querySelector('img');
  return (img.decode?img.decode():new Promise((resolve,reject)=>{if(img.complete){img.naturalWidth?resolve():reject()}else{img.onload=resolve;img.onerror=reject}})).then(()=>true,()=>false);
 });
 const stop=()=>{clearTimeout(timer);timer=null};
 const schedule=()=>{stop();if(!paused&&!document.hidden&&visible)timer=setTimeout(()=>show((current+1)%slides.length),6500)};
 const updatePause=()=>{pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');pause.querySelector('span').textContent=paused?'▶':'Ⅱ'};
 async function show(index){
  stop();const token=++request;
  if(!await ready[index]||token!==request){if(token===request)schedule();return}
  slides.forEach((slide,i)=>{slide.classList.toggle('is-active',i===index);slide.setAttribute('aria-hidden',String(i!==index))});
  choices.forEach((button,i)=>{button.classList.toggle('is-active',i===index);button.setAttribute('aria-pressed',String(i===index))});
  current=index;schedule();
 }
 choices.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
 pause.addEventListener('click',()=>{paused=!paused;updatePause();schedule()});
 hero.addEventListener('focusin',event=>{if(event.target!==pause){paused=true;updatePause();stop()}});
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',()=>{paused=reduced.matches;updatePause();schedule()});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()},{threshold:.15}).observe(hero);
 updatePause();schedule();
})();
