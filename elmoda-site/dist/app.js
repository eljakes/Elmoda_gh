// Shared by the home page (index.html) and the shop page (shop.html).

// Mobile menu
const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
// Open: the ☰ icon turns into an ✕ and the label reads "Close". It closes from the button, a link,
// a tap anywhere outside the bar, or the Esc key.
const menuLabel=menu.querySelector('.menu-label');
const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);if(menuLabel)menuLabel.textContent=open?'Close':'Menu'};
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('header'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});

// Sticky nav bar: a soft shadow once the page has scrolled, none at the very top
const header=document.querySelector('header');
const markScrolled=()=>header.classList.toggle('is-scrolled',window.scrollY>4);
window.addEventListener('scroll',markScrolled,{passive:true});markScrolled();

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

// Hero slideshow (home and shop). It has no on-screen controls: it advances on its own, holds while
// keyboard focus is inside it, waits while off screen or in a background tab, and stays still for
// people who prefer reduced motion. Each slide is decoded before it is shown.
(()=>{
 const hero=document.querySelector('.campaign-hero');
 if(!hero)return;
 const slides=[...hero.querySelectorAll('.hero-slide')];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,timer=null,held=false,visible=true,request=0;
 const ready=slides.map(slide=>{
  const img=slide.querySelector('img');
  return (img.decode?img.decode():new Promise((resolve,reject)=>{if(img.complete){img.naturalWidth?resolve():reject()}else{img.onload=resolve;img.onerror=reject}})).then(()=>true,()=>false);
 });
 const stop=()=>{clearTimeout(timer);timer=null};
 const schedule=()=>{stop();if(!reduced.matches&&!held&&!document.hidden&&visible)timer=setTimeout(()=>show((current+1)%slides.length),6500)};
 async function show(index){
  stop();const token=++request;
  if(!await ready[index]||token!==request){if(token===request)schedule();return}
  slides.forEach((slide,i)=>{slide.classList.toggle('is-active',i===index);slide.setAttribute('aria-hidden',String(i!==index))});
  current=index;schedule();
 }
 // Hold only for keyboard focus, so a mouse click on the hero button doesn't freeze the slideshow.
 hero.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible')){held=true;stop()}});
 hero.addEventListener('focusout',event=>{if(!hero.contains(event.relatedTarget)){held=false;schedule()}});
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',schedule);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()},{threshold:.15}).observe(hero);
 schedule();
})();
