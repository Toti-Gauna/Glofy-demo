/* Shared behaviour for every page: smooth scroll, loader, page transitions,
   header (indicator, hide on scroll, progress, live status), menu, cursor. */
(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(pointer:fine)').matches;
var G=window.gsap,ST=window.ScrollTrigger;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
if(G&&ST)G.registerPlugin(ST);

var lenis=null;
if(G&&ST&&window.Lenis&&!reduce){
  lenis=new Lenis({lerp:.09});
  lenis.on('scroll',ST.update);
  G.ticker.add(function(t){lenis.raf(t*1000)});
  G.ticker.lagSmoothing(0);
  lenis.stop();
}

var ZONES=[['Miami','America/New_York','MIA'],['San Juan','America/Puerto_Rico','SJU'],['Rosario','America/Argentina/Buenos_Aires','ROS']];
function offH(tz,d){var a=new Date(d.toLocaleString('en-US',{timeZone:tz})),b=new Date(d.toLocaleString('en-US',{timeZone:'UTC'}));return Math.round((a-b)/18e5)/2}
var now=new Date(),OFFS=ZONES.map(function(z){return offH(z[1],now)});

var S=window.Site={reduce:reduce,fine:fine,G:G,ST:ST,$:$,$$:$$,clamp:clamp,lenis:lenis,ZONES:ZONES,OFFS:OFFS,started:false,_q:[]};
S.onStart=function(fn){if(S.started)fn();else S._q.push(fn)};

/* ---------- navigation ---------- */
function go(id,instant){
  var el=id==='top'?0:document.getElementById(id);
  if(el===null){leave('index.html#'+id);return}
  if(lenis)lenis.scrollTo(el,{offset:0,duration:instant?0:1.6,immediate:!!instant});
  else{var y=el===0?0:el.getBoundingClientRect().top+scrollY;scrollTo({top:y,behavior:(reduce||instant)?'auto':'smooth'})}
}
S.go=go;

var pt=$('#pt');
function leave(href){
  if(!G||reduce||!pt){location.href=href;return}
  try{sessionStorage.setItem('glofyNav','1')}catch(e){}
  pt.style.visibility='visible';
  G.fromTo('#pt i',{yPercent:100},{yPercent:0,duration:.6,ease:'power4.inOut',stagger:{each:.05,from:'center'},onComplete:function(){location.href=href}});
}
S.leave=leave;
addEventListener('pageshow',function(e){if(e.persisted&&pt&&G){G.set('#pt i',{yPercent:-100});pt.style.visibility='hidden'}});

document.addEventListener('click',function(e){
  var a=e.target.closest('a,[data-go]');if(!a)return;
  var g=a.getAttribute('data-go');
  if(g){e.preventDefault();closeMenu();go(g);return}
  var href=a.getAttribute('href');
  if(!href||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||/^(https?:|mailto:|tel:|#)/.test(href))return;
  if(/\.html(#[\w-]+)?$/.test(href)){
    var here=location.pathname.split('/').pop()||'index.html',page=href.split('#')[0],hash=href.split('#')[1];
    if(page===here&&hash){e.preventDefault();closeMenu();go(hash);return}
    e.preventDefault();closeMenu();leave(href);
  }
});

/* ---------- start / loader / enter ---------- */
function startPage(){
  if(S.started)return;S.started=true;
  document.body.classList.remove('locked');
  if(lenis)lenis.start();
  S._q.forEach(function(fn){try{fn()}catch(err){console.error(err)}});
  if(ST)ST.refresh();
  var h=location.hash.slice(1);if(h&&document.getElementById(h))setTimeout(function(){go(h,true)},60);
}
S.startPage=startPage;

function enter(){
  if(!G||reduce||!pt){if(pt)pt.style.visibility='hidden';startPage();return}
  pt.style.visibility='visible';G.set('#pt i',{yPercent:0});
  startPage();
  G.to('#pt i',{yPercent:-100,duration:.9,ease:'power4.inOut',stagger:{each:.06,from:'center'},delay:.1,onComplete:function(){pt.style.visibility='hidden'}});
}

(function(){
  var L=$('#loader');
  /* the loader plays on every direct visit and every reload; only an in-site page change skips it */
  var fromNav=false;try{fromNav=sessionStorage.getItem('glofyNav')==='1';sessionStorage.removeItem('glofyNav')}catch(e){}
  if(!L){enter();return}
  if(reduce||!G||fromNav){L.remove();enter();return}
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  scrollTo(0,0);
  if(pt)pt.style.visibility='hidden';
  /* failsafe: whatever happens, show the site */
  var guard=setTimeout(function(){if(!S.started){if(L.parentNode)L.remove();enter()}},9000);
  var w=$('#lword'),bar=$('#lbar');
  var words=['Miami','San Juan','Rosario','React','Python','Java','AI','QA','Design'];
  var gaps=[0,300,240,170,130,110,110,130,170];
  var total=gaps.reduce(function(a,b){return a+b},0)+2200,t0=performance.now();
  (function tick(t){var p=Math.min(1,Math.max(0,(t-t0)/total));bar.style.transform='scaleX('+(1-Math.pow(1-p,2))+')';if(p<1)requestAnimationFrame(tick)})(t0);
  G.set('#ltag',{clipPath:'inset(0 100% 0 0)'});
  var i=0;
  (function show(){
    w.textContent=words[i];w.classList.remove('in');void w.offsetWidth;w.classList.add('in');
    i++;
    if(i<words.length)setTimeout(show,gaps[i]);else setTimeout(mark,280);
  })();
  function mark(){
    G.timeline({onComplete:exit})
      .to('#lwbox',{yPercent:-60,opacity:0,duration:.35,ease:'power3.in'})
      .fromTo('#lmark .wm span',{yPercent:70,rotate:10,opacity:0,filter:'blur(8px)'},{yPercent:0,rotate:0,opacity:1,filter:'blur(0px)',duration:1,ease:'expo.out',stagger:.06},'+=.05')
      .to('#lmark .ldot',{y:0,scale:1,duration:.8,ease:'bounce.out'},'-=.5')
      .to('#lring',{opacity:1,duration:.4},'-=.9')
      .to('#ldraw',{strokeDashoffset:0,duration:1.3,ease:'power2.inOut'},'-=.9')
      .to('#ltag',{clipPath:'inset(0 0% 0 0)',duration:.9,ease:'power3.inOut'},'-=1.1')
      .to({},{duration:.75});
  }
  function exit(){
    clearTimeout(guard);
    var d=$('#lmark .ldot'),r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var far=Math.max(Math.hypot(cx,cy),Math.hypot(innerWidth-cx,cy),Math.hypot(cx,innerHeight-cy),Math.hypot(innerWidth-cx,innerHeight-cy));
    G.timeline({onComplete:function(){L.remove()}})
      .to('#lmark .wm span,#ltag,#lring,.lbar',{opacity:0,duration:.35,ease:'power2.in'})
      .to(d,{scale:(far*2.1)/Math.max(1,r.width),duration:.9,ease:'power3.inOut'},'-=.15')
      .set('.lcols.dark',{opacity:0}).set('.lcontent',{opacity:0})
      .add(startPage)
      .to('.lcols.lime i',{yPercent:-100,duration:1,ease:'power4.inOut',stagger:{each:.07,from:'center'}},'+=.05');
  }
})();

/* ---------- cursor + magnetic ---------- */
var cur=$('#cursor');
if(fine&&G&&!reduce&&cur){
  var cx=G.quickTo(cur,'x',{duration:.25,ease:'power3'}),cy=G.quickTo(cur,'y',{duration:.25,ease:'power3'});
  addEventListener('pointermove',function(e){cx(e.clientX);cy(e.clientY)});
  document.addEventListener('pointerover',function(e){var t=e.target.closest('[data-cursor]');if(t){$('#cursorT').textContent=t.getAttribute('data-cursor');cur.classList.add('big')}});
  document.addEventListener('pointerout',function(e){var t=e.target.closest('[data-cursor]');if(t&&!t.contains(e.relatedTarget))cur.classList.remove('big')});
  S.magnet=function(root){$$('.mag',root).forEach(function(el){
    if(el._mag)return;el._mag=1;
    var xT=G.quickTo(el,'x',{duration:.6,ease:'elastic.out(1,.4)'}),yT=G.quickTo(el,'y',{duration:.6,ease:'elastic.out(1,.4)'});
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();xT((e.clientX-r.left-r.width/2)*.3);yT((e.clientY-r.top-r.height/2)*.3)});
    el.addEventListener('pointerleave',function(){xT(0);yT(0)});
  })};
  S.magnet(document);
}else{if(cur)cur.remove();S.magnet=function(){}}

/* ---------- menu ---------- */
var menu=$('#menu'),mb=$('#menuBtn');
function openMenu(){menu.classList.add('open');mb.setAttribute('aria-expanded','true');if(lenis)lenis.stop();if(G&&!reduce)G.fromTo('.menu nav a span',{yPercent:110},{yPercent:0,duration:1,ease:'expo.out',stagger:.05,delay:.2})}
function closeMenu(){if(!menu||!menu.classList.contains('open'))return;menu.classList.remove('open');mb.setAttribute('aria-expanded','false');if(lenis)lenis.start()}
if(menu&&mb){mb.addEventListener('click',openMenu);$('#menuClose').addEventListener('click',closeMenu)}
addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});

/* ---------- header ---------- */
(function(){
  var hdr=$('#hdr');if(!hdr)return;
  var ind=$('#ind'),links=$$('#nav a'),hp=$('#hprog');
  links.forEach(function(a){var t=a.textContent,h='';for(var i=0;i<t.length;i++){var c=t[i]===' '?' ':t[i];h+='<span class="ch" style="--i:'+i+'"><span class="r" data-c="'+c+'">'+c+'</span></span>'}a.innerHTML='<span aria-hidden="true">'+h+'</span><span class="sr">'+t+'</span>'});
  var fixed=links.filter(function(l){return l.classList.contains('here')})[0]||null;
  function place(a){if(a){ind.style.opacity=1;ind.style.width=a.offsetWidth+'px';ind.style.transform='translateX('+a.offsetLeft+'px)'}else ind.style.opacity=0}
  var cur=undefined;
  function check(){
    var mid=innerHeight*.45,found=null;
    links.forEach(function(l){var id=l.getAttribute('data-sec');if(!id)return;var s=document.getElementById(id);if(!s)return;var r=s.getBoundingClientRect();if(r.top<mid&&r.bottom>mid)found=l});
    if(!found)found=fixed;
    if(found!==cur){cur=found;links.forEach(function(l){l.classList.toggle('on',l===found)});place(found)}
  }
  var lastY=scrollY;
  function onS(){
    var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    hp.style.transform='scaleX('+(h>0?clamp(y/h,0,1):0)+')';
    
    lastY=y;check();
  }
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',function(){cur=undefined;check()});onS();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){cur=undefined;check()});

  function status(){
    var d=new Date(),on=0;
    ZONES.forEach(function(z){var loc=new Date(d.toLocaleString('en-US',{timeZone:z[1]})),h=loc.getHours(),day=loc.getDay();if(h>=9&&h<18&&day>0&&day<6)on++});
    $('#stT').textContent='MIA '+d.toLocaleTimeString('en-GB',{timeZone:ZONES[0][1],hour:'2-digit',minute:'2-digit'});
    $('#stL').textContent=on+(on===1?' city':' cities')+' online';
    $('#status').classList.toggle('off',on===0);
  }
  function ftClock(){var d=new Date();$$('time[data-tz]').forEach(function(t){t.textContent=d.toLocaleTimeString('en-GB',{timeZone:t.getAttribute('data-tz'),hour:'2-digit',minute:'2-digit'})})}
  status();ftClock();setInterval(function(){status();ftClock()},20000);
})();

addEventListener('load',function(){if(ST)ST.refresh()});
})();
