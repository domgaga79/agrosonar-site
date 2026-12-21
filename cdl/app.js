(()=>{'use strict';const slides=[...document.querySelectorAll('.slide')];const $=id=>document.getElementById(id);let current=0,timer=null,touch=null;let effects=true;
slides.forEach(slide=>{const content=document.createElement('div');content.className='slide-content';while(slide.firstChild)content.append(slide.firstChild);slide.append(content);});
function fitSlide(){
 const slide=slides[current];if(!slide)return;
 const content=slide.querySelector('.slide-content');
 const scale=Math.min(1,slide.clientHeight/Math.max(1,content.scrollHeight),slide.clientWidth/Math.max(1,content.scrollWidth));
 content.style.setProperty('--fit',String(scale));
 slide.scrollTop=0;
}
let fitFrame=0;
function scheduleFit(){cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fitSlide);}
window.addEventListener('resize',scheduleFit);
window.addEventListener('load',scheduleFit);
if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleFit);
if(document.fonts)document.fonts.ready.then(scheduleFit);
document.querySelectorAll('img').forEach(img=>img.addEventListener('load',scheduleFit));

slides.forEach(s=>s.querySelectorAll('.reveal').forEach((e,i)=>e.style.setProperty('--delay',Math.min(i*75,450)+'ms')));
const menu=$('indexDialog');slides.forEach((s,i)=>{const b=document.createElement('button');const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');b.append(n,document.createTextNode(s.dataset.name));b.onclick=()=>{stop();show(i);menu.close();};$('slideIndex').append(b);});
let sceneFrame=0, sceneGeneration=0;
slides.forEach(slide=>{
 slide.querySelectorAll('h1,h2,h3').forEach(heading=>{
  heading.setAttribute('aria-label',heading.textContent);heading.classList.add('type-title');let index=0;
  const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(part=>{
   if(!part.trim()){fragment.append(document.createTextNode(part));return;}
   const word=document.createElement('span');word.className='type-word';word.setAttribute('aria-hidden','true');
   Array.from(part).forEach(char=>{const letter=document.createElement('span');letter.className='type-letter';letter.textContent=char;letter.style.setProperty('--letter-delay',(180+index++*30)+'ms');word.append(letter);});fragment.append(word);
  });node.replaceWith(fragment);});
 });
 slide.querySelectorAll('.duo article,.people-list article,.product-list>div,.order-flow li,.pilot-numbers>div,.closing-asks p,.range-control,.produce-photo,.radar-demo,.hero-radar,.offline-story,.closing-sign').forEach((box,i)=>{box.classList.add('box-enter');box.style.setProperty('--box-delay',(240+Math.min(i*220,880))+'ms');});
 slide.querySelectorAll('[data-count]').forEach(e=>{e.setAttribute('aria-label',e.dataset.count);e.textContent='0';});
});
function count(slide){
 const brand=document.querySelector('.brand');
 brand.classList.remove('brand-arriving');
 // Commit the reset so entry animations also replay on the same slide.
 void brand.offsetWidth;
 if(effects)brand.classList.add('brand-arriving');
 cancelAnimationFrame(sceneFrame);const generation=++sceneGeneration;
 const items=[...slide.querySelectorAll('.type-title,.box-enter,[data-count]')].map(e=>({e,start:null,letters:e.classList.contains('type-title')?[...e.querySelectorAll('.type-letter')]:null,shown:0}));
 slides.forEach(s=>s.querySelectorAll('.box-enter').forEach(e=>e.classList.remove('motion-ready','in-view')));
 items.forEach(item=>{const {e,letters}=item;if(letters)letters.forEach(l=>l.style.opacity=effects?'0':'1');if(e.hasAttribute('data-count'))e.textContent=effects?'0':e.dataset.count;if(e.classList.contains('box-enter')&&effects)e.classList.add('motion-ready');});
 if(!effects)return;
 void slide.offsetWidth;
 function tick(now){
  if(generation!==sceneGeneration)return;
  const viewport=slide.getBoundingClientRect();let unfinished=false;
  items.forEach(item=>{
   const {e,letters}=item;
   if(item.done)return;
   if(item.start===null){const r=e.getBoundingClientRect();if(r.bottom<=viewport.top||r.top>=viewport.bottom){unfinished=true;return;}item.start=now;e.classList.add('in-view');}
   const elapsed=now-item.start;
   if(letters){const visible=Math.min(letters.length,Math.max(0,Math.floor((elapsed-120)/30)));while(item.shown<visible)letters[item.shown++].style.opacity='1';item.done=visible===letters.length;}
   else if(e.hasAttribute('data-count')){const t=Math.max(0,Math.min(1,(elapsed-300)/2200));e.textContent=String(Math.floor(Number(e.dataset.count)*(1-Math.pow(1-t,2))));item.done=t===1;}
   else item.done=true;
   if(!item.done)unfinished=true;
  });
  if(unfinished)sceneFrame=requestAnimationFrame(tick);
 }
 sceneFrame=requestAnimationFrame(tick);
}
function show(n,write=true){current=Math.max(0,Math.min(slides.length-1,n));slides.forEach((s,i)=>{let active=i===current;s.hidden=!active;s.inert=!active;s.classList.toggle('active',active);if(active)s.scrollTop=0;});$('chapter').textContent=slides[current].dataset.name;$('counter').innerHTML=String(current+1).padStart(2,'0')+' <small>/ 10</small>';$('progress').style.width=((current+1)/slides.length*100)+'%';$('prev').disabled=current===0;$('next').disabled=current===slides.length-1;[...$('slideIndex').children].forEach((b,i)=>{if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});if(write){try{history.replaceState(null,'','#'+(current+1));}catch{ /* Navigation also works when opened directly from the ZIP. */ }}fitSlide();count(slides[current]);if(current===slides.length-1)stop();}
$('motion').onclick=()=>{effects=!effects;document.body.classList.toggle('motion-paused',!effects);$('motion').setAttribute('aria-pressed',String(effects));$('motion').textContent=effects?'Efeitos: ligados':'Efeitos: pausados';count(slides[current]);};
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶';$('play').setAttribute('aria-label','Iniciar apresentação automática');$('play').setAttribute('aria-pressed','false');}
$('play').onclick=()=>{if(timer){stop();return;}if(current===slides.length-1)show(0);$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar apresentação automática');$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>show(current+1),18000);};
$('prev').onclick=()=>{stop();show(current-1)};$('next').onclick=()=>{stop();show(current+1)};
document.querySelector('.brand').onclick=e=>{e.preventDefault();stop();show(0)};
$('openMenu').onclick=()=>{stop();menu.showModal();};$('closeMenu').onclick=()=>menu.close();menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();}});
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch{$('full').title='Tela cheia indisponível neste navegador';}};if(!document.fullscreenEnabled)$('full').hidden=true;document.addEventListener('fullscreenchange',()=>{$('full').setAttribute('aria-label',document.fullscreenElement?'Sair da tela cheia':'Entrar em tela cheia')});
document.addEventListener('keydown',e=>{if(menu.open||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,button,a,[contenteditable]'))return;let next;if(['ArrowRight','PageDown',' '].includes(e.key))next=current+1;else if(['ArrowLeft','PageUp'].includes(e.key))next=current-1;else if(e.key==='Home')next=0;else if(e.key==='End')next=slides.length-1;if(next!==undefined){e.preventDefault();stop();show(next)}});
$('deck').addEventListener('touchstart',e=>{if(e.target.closest('input,button,a')){touch=null;return;}touch={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY}},{passive:true});$('deck').addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){stop();show(current+(dx<0?1:-1));}touch=null},{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const offers=[[12,310],[22,40],[18,125],[44,225],[49,75],[60,175],[68,280],[82,15],[90,140],[96,240]];offers.forEach(([d,a])=>{const e=document.createElement('i');e.className='demo-point';e.dataset.distance=d;const rad=a*Math.PI/180;e.style.left=(50+d*.48*Math.sin(rad))+'%';e.style.top=(50-d*.48*Math.cos(rad))+'%';e.style.animationDelay=(a/90)+'s';$('demoRadar').append(e)});
function radius(){const v=Number($('radius').value);$('radiusValue').textContent=v+' km';$('coverage').style.width=v+'%';$('coverage').style.height=v+'%';$('coverage').style.left=(100-v)/2+'%';$('coverage').style.top=(100-v)/2+'%';let count=0;document.querySelectorAll('.demo-point').forEach(e=>{e.hidden=Number(e.dataset.distance)>v;if(!e.hidden)count++});$('demoResult').textContent=count+' '+(count===1?'oferta ilustrativa':'ofertas ilustrativas')+' no raio';$('radius').setAttribute('aria-valuetext',v+' quilômetros');} $('radius').addEventListener('input',()=>{stop();radius()});radius();
function hash(){const value=Number(location.hash.slice(1));show(Number.isInteger(value)&&value>=1&&value<=10?value-1:0,false)}window.addEventListener('hashchange',()=>{stop();hash()});hash();})();
