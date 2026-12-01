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
  var guard=setTimeout(function(){if(!S.started){if(L.parentNode)L.remove();enter()}},10000);
  var bar=$('#lbar'),cv=$('#lmap'),c=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
  var W,H,box,dots=[],target=null,t0=performance.now(),stopped=false,canvasAlpha=1;
  var X0=-125,X1=-30,Y0=50,Y1=-56;
  var POLY=[
    [[-124,48],[-124,40],[-117,32],[-111,31.5],[-104,29],[-97,26],[-97,28],[-94,29],[-89,30],[-84,30],[-82,27],[-80,25.5],[-80,31],[-76,35],[-74,40],[-70,42],[-67,45],[-60,46],[-56,52],[-64,60],[-78,62],[-95,60],[-110,60],[-130,56],[-124,48]],
    [[-117,32],[-114,30],[-110,23],[-105,20],[-97,16],[-92,14],[-88,13],[-84,10],[-80,8],[-77,8],[-78,9.5],[-83,11],[-83.5,15],[-88,16],[-87,21],[-90,21],[-97,22],[-97,26],[-100,28],[-104,29],[-108,31.5],[-111,31.5]],
    [[-77,8],[-72,12],[-62,11],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-39,-18],[-42,-23],[-48,-26],[-53,-34],[-58,-38],[-62,-39],[-65,-45],[-68,-50],[-69,-54],[-73,-52],[-75,-47],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-78,2]],
    [[-85,22],[-80,23],[-74,20],[-77,19.8],[-82,22]],
    [[-74.4,19.8],[-69,19.5],[-68.4,18.3],[-71,17.8],[-74,18.3]]
  ];
  function inside(x,y,p){var r=false;for(var i=0,k=p.length-1;i<p.length;k=i++){var xi=p[i][0],yi=p[i][1],xk=p[k][0],yk=p[k][1];if(((yi>y)!==(yk>y))&&(x<(xk-xi)*(y-yi)/(yk-yi)+xi))r=!r}return r}
  var raw=[];for(var lo=X0;lo<=X1;lo+=1.7)for(var la=Y0;la>=Y1;la-=1.7){for(var q=0;q<POLY.length;q++)if(inside(lo,la,POLY[q])){raw.push([lo,la]);break}}
  var OFF=[[-80.2,25.8,'MIAMI',650],[-66.1,18.4,'SAN JUAN',900],[-60.7,-32.9,'ROSARIO',1150]];
  var TAL=[[-99.1,19.4],[-74.1,4.7],[-77,-12],[-70.7,-33.4],[-46.6,-23.5],[-58.4,-34.6]];
  var ARCS=[[OFF[2],OFF[0]],[OFF[2],OFF[1]],[OFF[0],OFF[1]],[OFF[0],TAL[0]],[OFF[1],TAL[1]],[OFF[2],TAL[2]],[OFF[2],TAL[3]],[OFF[2],TAL[4]],[OFF[0],TAL[5]]];
  var CHIPS=['React','Python','Java','AI','QA','Design'];
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function back(x){var c1=1.7,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)}
  function cl(v){return Math.max(0,Math.min(1,v))}
  function size(){
    W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr;
    var bw=Math.min(innerWidth*.86,innerHeight*.8*95/106),bh=bw*106/95;
    box={l:(innerWidth-bw)/2,t:(innerHeight-bh)/2,w:bw,h:bh};
    dots=raw.map(function(d,i){var p=P(d[0],d[1]);return {x:p[0],y:p[1],d:(Y0-d[1])/(Y0-Y1)*650+Math.random()*220,cd:Math.random()*420}});
  }
  function P(lo,la){return [(box.l+(lo-X0)/(X1-X0)*box.w)*dpr,(box.t+(Y0-la)/(Y0-Y1)*box.h)*dpr]}
  function arcPt(a,u){var p0=P(a[0][0],a[0][1]),p1=P(a[1][0],a[1][1]),mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2-Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.32,v=1-u;return [v*v*p0[0]+2*v*u*mx+u*u*p1[0],v*v*p0[1]+2*v*u*my+u*u*p1[1]]}
  size();addEventListener('resize',function(){if(!stopped)size()});
  var CONV=3050,MARK=3150;
  function frame(now){
    if(stopped)return;
    var t=now-t0;c.clearRect(0,0,W,H);c.globalAlpha=canvasAlpha;
    var conv=t>CONV;
    if(conv&&!target){var r=$('#lmark .ldot').getBoundingClientRect();target=[(r.left+r.width/2)*dpr,(r.top+r.height/2)*dpr]}
    /* dots */
    for(var i=0;i<dots.length;i++){var d=dots[i],a=cl((t-d.d)/320);if(a<=0)continue;var x=d.x,y=d.y,r=1.7*dpr,al=.42*a;
      if(conv){var k=ease(cl((t-CONV-d.cd)/650));x=d.x+(target[0]-d.x)*k;y=d.y+(target[1]-d.y)*k;r=(1.7+k*.8)*dpr;al=.42+.5*k;if(k>=1)continue;c.fillStyle='rgba(204,255,0,'+(al*(1-k*.3))+')'}
      else c.fillStyle='rgba(255,255,255,'+al+')';
      c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}
    var fade=conv?1-cl((t-CONV)/300):1;
    if(fade>0){
      /* arcs */
      c.lineWidth=1.4*dpr;
      ARCS.forEach(function(a,k){var st=1250+k*90,u=ease(cl((t-st)/650));if(u<=0)return;c.strokeStyle='rgba(204,255,0,'+(.45*fade)+')';c.beginPath();var p=arcPt(a,0);c.moveTo(p[0],p[1]);for(var s=1;s<=28;s++){var q=arcPt(a,u*s/28);c.lineTo(q[0],q[1])}c.stroke()});
      /* talent cities */
      TAL.forEach(function(ci,k){var a=cl((t-1500-k*80)/300)*fade;if(a<=0)return;var p=P(ci[0],ci[1]);c.fillStyle='rgba(255,255,255,'+a+')';c.beginPath();c.arc(p[0],p[1],3.2*dpr,0,6.283);c.fill()});
      /* chips travelling */
      CHIPS.forEach(function(w,k){var st=1900+k*150,u=ease(cl((t-st)/850));if(u<=0||u>=1)return;var p=arcPt(ARCS[k],u),al=Math.sin(u*Math.PI)*fade;
        c.font='600 '+(11*dpr)+'px JetBrains Mono, monospace';var tw=c.measureText(w).width,pw=tw+16*dpr,ph=22*dpr;
        c.globalAlpha=al*canvasAlpha;c.fillStyle='#ccff00';c.beginPath();if(c.roundRect)c.roundRect(p[0]-pw/2,p[1]-ph/2,pw,ph,11*dpr);else c.rect(p[0]-pw/2,p[1]-ph/2,pw,ph);c.fill();
        c.fillStyle='#16191f';c.fillText(w,p[0]-tw/2,p[1]+4*dpr);c.globalAlpha=canvasAlpha});
      /* offices */
      OFF.forEach(function(o){var k=cl((t-o[3])/450);if(k<=0)return;var p=P(o[0],o[1]),s=back(k),pu=((t-o[3])/1400)%1;
        c.globalAlpha=fade*canvasAlpha;
        c.strokeStyle='rgba(204,255,0,'+(1-pu)+')';c.lineWidth=1.5*dpr;c.beginPath();c.arc(p[0],p[1],(8+pu*30)*dpr,0,6.283);c.stroke();
        c.fillStyle='#ccff00';c.beginPath();c.arc(p[0],p[1],7*dpr*s,0,6.283);c.fill();
        c.font='600 '+(11*dpr)+'px JetBrains Mono, monospace';var tw=c.measureText(o[2]).width;
        c.fillStyle='rgba(255,255,255,'+k+')';c.fillText(o[2],p[0]+14*dpr,p[1]+4*dpr);c.globalAlpha=canvasAlpha});
    }
    bar.style.transform='scaleX('+cl(t/(MARK+900))+')';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(function(){
    G.timeline({onComplete:exit})
      .fromTo('#lmark .wm span',{yPercent:70,rotate:10,opacity:0,filter:'blur(8px)'},{yPercent:0,rotate:0,opacity:1,filter:'blur(0px)',duration:.9,ease:'expo.out',stagger:.06})
      .to('#lmark .ldot',{scale:1,duration:.6,ease:'back.out(3)'},'-=.25')
      .to('#lmark .ldot',{scale:1.35,duration:.16,yoyo:true,repeat:1,ease:'power2.inOut'},'+=.1')
      .to({},{duration:.2});
  },MARK);
  function exit(){
    clearTimeout(guard);
    var d=$('#lmark .ldot'),r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var far=Math.max(Math.hypot(cx,cy),Math.hypot(innerWidth-cx,cy),Math.hypot(cx,innerHeight-cy),Math.hypot(innerWidth-cx,innerHeight-cy));
    var o={a:1};
    G.timeline({onComplete:function(){stopped=true;L.remove()}})
      .to(o,{a:0,duration:.35,onUpdate:function(){canvasAlpha=o.a}})
      .to('#lmark .wm span,.lbar',{opacity:0,duration:.35,ease:'power2.in'},'<')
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
