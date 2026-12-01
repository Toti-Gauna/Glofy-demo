/* Home page chapters. Depends on core.js (window.Site). */
(function(){
var S=window.Site,G=S.G,ST=S.ST,$=S.$,$$=S.$$,clamp=S.clamp,reduce=S.reduce,fine=S.fine,ZONES=S.ZONES,OFFS=S.OFFS;

/* hero intro */
S.onStart(function(){
  if(!G||reduce)return;
  G.from('.hl>span',{yPercent:115,duration:1.4,ease:'expo.out',stagger:.1});
  G.from('.capsule',{scale:0,duration:1.2,ease:'back.out(1.6)',delay:.5});
  G.from('.h-meta>*,.h-bottom>*',{y:30,opacity:0,duration:1,ease:'power3.out',stagger:.07,delay:.4});
  G.from('#globe',{opacity:0,duration:2,ease:'expo.out',delay:.2});
});

/* marquee */
(function(){var it=['Staff augmentation','<em class="s">Custom software</em>','QA &amp; testing','<em class="s">AI &amp; data</em>','UX/UI design','<em class="s">IT recruitment</em>'],h='';for(var r=0;r<2;r++)it.forEach(function(t){h+='<span>'+t+'</span><i></i>'});$('#mq').innerHTML=h})();

/* statement words */
(function(){
  var p=$('#stmt');
  function wrap(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){var f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t))f.appendChild(document.createTextNode(t));else{var s=document.createElement('span');s.className='w';s.textContent=t;f.appendChild(s)}});n.replaceWith(f)}
      else if(n.nodeType===1){if(n.classList.contains('pill'))n.classList.add('w');else wrap(n)}
    });
  }
  wrap(p);
  var ws=$$('.w',p);
  if(!ST||reduce){ws.forEach(function(w){w.classList.add('lit')});return}
  ST.create({trigger:p,start:'top 80%',end:'bottom 45%',onUpdate:function(s){var n=Math.round(s.progress*ws.length);ws.forEach(function(w,i){w.classList.toggle('lit',i<n)})}});
})();

/* AI graph in services card */
(function(){
  var L=[[60,[60,130,200]],[200,[40,100,160,220]],[340,[80,180]]],nodes=[],eg='',ng='',k=0;
  L.forEach(function(l,li){l[1].forEach(function(y){nodes.push({x:l[0],y:y,l:li})})});
  nodes.forEach(function(a){nodes.forEach(function(b){if(b.l===a.l+1){eg+='<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>';if(k%3===0)eg+='<line class="p" style="--d:'+k+'" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>';k++}})});
  nodes.forEach(function(n,i){ng+='<circle cx="'+n.x+'" cy="'+n.y+'" r="'+(n.l===1?11:9)+'"'+((i%3===1||n.l===2)?' class="on" style="animation-delay:'+(i*.25)+'s"':'')+'/>'});
  $('#aiEdges').innerHTML=eg;$('#aiNodes').innerHTML=ng;
})();

/* services rail: sticky + horizontal */
(function(){
  if(reduce)return;
  var sec=$('#services'),rail=$('#rail'),prog=$('#railP'),dist=0;
  function size(){dist=Math.max(0,rail.scrollWidth-innerWidth);sec.style.height=(dist+innerHeight)+'px'}
  function apply(p){rail.style.transform='translate3d('+(-p*dist)+'px,0,0)';prog.style.transform='scaleX('+p+')'}
  size();
  if(ST){
    ST.addEventListener('refreshInit',size);
    ST.create({trigger:sec,start:'top top',end:'bottom bottom',onUpdate:function(s){apply(s.progress)},onRefresh:function(s){apply(s.progress)}});
  }else{
    var f=function(){var r=sec.getBoundingClientRect();apply(clamp(-r.top/Math.max(1,r.height-innerHeight),0,1))};
    addEventListener('scroll',f,{passive:true});addEventListener('resize',function(){size();f()});
  }
})();

/* time bridge */
var setHour=(function(){
  var rows=$('#brRows'),html='';
  ZONES.forEach(function(z,i){html+='<div class="br-row" id="br'+i+'"><b>'+z[0]+'</b><div class="br-track" id="brk'+i+'"></div><span class="t" id="brt'+i+'">--:--</span></div>'});
  rows.innerHTML=html+'<div class="br-ov" id="brO"></div><div class="br-cursor" id="brC"></div>';
  var wins=OFFS.map(function(o){var d=o-OFFS[0];return [9-d,18-d]});
  var H0=6,H1=24;
  function pct(h){return (h-H0)/(H1-H0)}
  wins.forEach(function(w,i){var e=document.createElement('div');e.className='br-win';var a=Math.max(H0,w[0]),b=Math.min(H1,w[1]);e.style.left=pct(a)*100+'%';e.style.width=(pct(b)-pct(a))*100+'%';$('#brk'+i).appendChild(e)});
  var os=Math.max.apply(null,wins.map(function(w){return w[0]})),oe=Math.min.apply(null,wins.map(function(w){return w[1]}));
  var geo={l:0,w:1},lastH=10.5;
  function layout(){var tr=$('#brk0').getBoundingClientRect(),wr=rows.getBoundingClientRect();geo.l=tr.left-wr.left;geo.w=tr.width;var O=$('#brO');O.style.left=(geo.l+pct(os)*geo.w)+'px';O.style.width=((pct(oe)-pct(os))*geo.w)+'px'}
  function fmt(h){h=((h%24)+24)%24;var hh=Math.floor(h),mm=Math.floor((h-hh)*4)*15;return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm}
  function set(h){
    lastH=h;
    $('#brC').style.left=(geo.l+pct(h)*geo.w)+'px';
    $('#brT').textContent=fmt(h);
    var on=0;
    wins.forEach(function(w,i){var a=h>=w[0]&&h<w[1];if(a)on++;$('#br'+i).classList.toggle('on',a);$('#brt'+i).textContent=fmt(h+OFFS[i]-OFFS[0])});
    $('#brS').classList.toggle('off',on===0);
    $('#brSt').textContent=on===3?'All 3 cities online · '+(oe-os)+'h overlap':on+' of 3 cities online';
  }
  layout();addEventListener('resize',function(){layout();set(lastH)});
  return set;
})();
setHour(10.5);
if(ST&&!reduce)ST.create({trigger:'#bridge',start:'top top',end:'bottom bottom',onUpdate:function(s){setHour(6.5+s.progress*16.5)}});

/* weeks 8 -> 2 */
(function(){
  if(!ST||!G||reduce)return;
  var N=$('#wkN'),Lb=$('#wkL'),Sb=$('#wkS'),b2=$('#wkB2'),last=8,done=null;
  N.textContent='8';b2.style.transform='scaleX(1)';
  ST.create({trigger:'#weeks',start:'top top',end:'bottom bottom',onUpdate:function(s){
    var p=clamp((s.progress-.1)/.65,0,1),v=Math.round(8-6*p);
    b2.style.transform='scaleX('+(1-.75*p)+')';
    if(v!==last){N.textContent=v;last=v;G.fromTo(N,{yPercent:14,opacity:.4},{yPercent:0,opacity:1,duration:.35,ease:'power3.out'})}
    var d=p>=1;if(d!==done){done=d;Lb.innerHTML=d?'weeks<br>nearshore':'weeks<br>in-house';Sb.textContent=d?'About six weeks back on your roadmap.':'The usual wait for a local hire.'}
  }});
})();

/* compare table */
(function(){
  var Y='<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>',X='<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  var rows=[['Fast to hire',1,0,1],['Top engineers',1,1,0],['Joins your existing team',1,1,0],['You manage the team',1,1,0],['Scale on demand',1,0,0],['Bridge skill gaps',1,0,0],['Value for money',1,0,1]];
  var h='<div class="h"></div><div class="h us">Nearshore staffing</div><div class="h mid">Hiring locally</div><div class="h mid">Outsourcing</div>';
  rows.forEach(function(r,i){var last=i===rows.length-1?' last':'';h+='<div>'+r[0]+'</div>';for(var c=1;c<4;c++)h+='<div class="'+(c===1?'us':'mid')+last+'"><span class="mk '+(r[c]?'y':'n')+'" role="img" aria-label="'+(r[c]?'Yes':'No')+'">'+(r[c]?Y:X)+'</span></div>'});
  $('#cmp3').innerHTML=h;
  if(G&&ST&&!reduce)G.from('#cmp3 .mk',{scale:0,rotate:-90,duration:.7,ease:'back.out(2)',stagger:.03,scrollTrigger:{trigger:'#cmp3',start:'top 75%'}});
})();

/* process stack + reveals */
if(G&&ST&&!reduce){
  var pcs=$$('.pc');
  pcs.forEach(function(c,i){if(i===pcs.length-1)return;G.fromTo(c,{scale:1,filter:'brightness(1)'},{scale:.93,filter:'brightness(0.82)',ease:'none',scrollTrigger:{trigger:pcs[i+1],start:'top bottom',end:'top 20%',scrub:true}})});
  pcs.forEach(function(c){G.from($('.n',c),{yPercent:40,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 70%'}})});
  $$('h2').forEach(function(h){if(h.closest('.rail'))return;G.from(h,{yPercent:30,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 88%'}})});
  $$('.chap').forEach(function(c){if(c.closest('.rail'))return;G.from(c,{clipPath:'inset(0 100% 0 0)',duration:1.2,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 92%'}})});
  G.from('.join-h',{yPercent:20,opacity:0,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:'.join-h',start:'top 85%'}});
  G.from('.perks span',{y:40,opacity:0,duration:.9,ease:'expo.out',stagger:.06,scrollTrigger:{trigger:'.perks',start:'top 90%'}});
  G.from('.ft-word',{yPercent:40,opacity:.2,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
  G.to('#globe',{yPercent:-30,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  G.to('.hero h1',{yPercent:-12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  $$('.st b').forEach(function(b){var o={v:0},n=+b.getAttribute('data-n'),s=b.getAttribute('data-s');b.textContent='0'+s;G.to(o,{v:n,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:b,start:'top 88%'},onUpdate:function(){b.textContent=Math.round(o.v)+s}})});
  var sk=G.quickTo('#techW','skewX',{duration:.5,ease:'power3'});
  ST.create({trigger:'#tech',start:'top bottom',end:'bottom top',onUpdate:function(s){sk(clamp(s.getVelocity()/-200,-10,10))}});
}

/* ---------- matcher ---------- */
var CANDS=[
  {id:'C-014',loc:'Rosario',yrs:6,role:'Backend engineer',txt:'Java 17, Spring Boot, PostgreSQL and AWS ECS. Led a payments migration to event-driven services and mentors two juniors.'},
  {id:'C-027',loc:'Córdoba',yrs:5,role:'Frontend engineer',txt:'React, TypeScript and Next.js. Builds design systems, runs accessibility audits, tests with Storybook and Playwright.'},
  {id:'C-033',loc:'Montevideo',yrs:8,role:'QA automation lead',txt:'Cypress, Playwright and Selenium suites wired into GitHub Actions. Performance testing with k6 and regression strategy for web apps.'},
  {id:'C-041',loc:'Medellín',yrs:4,role:'Data scientist',txt:'Python, pandas and scikit-learn. Demand forecasting, dashboards in Metabase, and Docker for model deployment.'},
  {id:'C-052',loc:'San Juan',yrs:7,role:'Full-stack engineer',txt:'Node.js, Express, React and MongoDB. Custom Shopify apps and theme work for retail brands.'},
  {id:'C-058',loc:'Rosario',yrs:5,role:'AI engineer',txt:'Python and FastAPI. LLM applications with RAG on pgvector, evaluation sets with real questions, deployed on AWS.'},
  {id:'C-066',loc:'Bogotá',yrs:6,role:'Android developer',txt:'Kotlin, Jetpack Compose and MVVM with Firebase. Ships consumer mobile apps and maintains release pipelines.'},
  {id:'C-071',loc:'Lima',yrs:9,role:'DevOps engineer',txt:'AWS, Terraform, Docker and Kubernetes. Observability with Grafana and security hardening for production systems.'},
  {id:'C-079',loc:'Buenos Aires',yrs:4,role:'UX/UI designer',txt:'Figma, design systems and user research. Prototypes for fintech products with front-end teams.'},
  {id:'C-084',loc:'Montevideo',yrs:6,role:'Data engineer',txt:'Python pipelines with Airflow, dbt and Spark on Snowflake. Builds clean datasets for analytics and models.'},
  {id:'C-091',loc:'Santiago',yrs:5,role:'Computer vision specialist',txt:'Computer vision with PyTorch and OpenCV. Object detection, image classification and annotation pipelines.'},
  {id:'C-096',loc:'Quito',yrs:5,role:'NLP engineer',txt:'Python and transformers for text classification, entity extraction and multilingual search.'}
];
var STOP={};'a an the and or of in on for to with we are is our you your need needs looking seeking who has have as at by from be this that will can must plus year years experience senior junior engineer developer role team work working strong good great it'.split(' ').forEach(function(w){STOP[w]=1});
var SYN={js:'javascript',ts:'typescript',k8s:'kubernetes',postgres:'postgresql',reactjs:'react',llms:'llm'};
var EXP={vision:['pytorch','opencv'],nlp:['transformers','text'],pipelines:['airflow','dbt','spark'],rag:['llm','retrieval'],llm:['rag','ai'],ai:['llm'],mobile:['android','kotlin'],android:['kotlin'],qa:['testing','automation'],testing:['qa'],devops:['aws','docker'],designer:['figma','design'],data:['python','analytics'],spring:['java'],java:['spring']};
function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/node\.js/g,'node').replace(/next\.js/g,'nextjs')}
function toks(s){return norm(s).split(/[^a-z0-9+#]+/).filter(Boolean).map(function(t){return SYN[t]||t}).filter(function(t){return t.length>1&&!STOP[t]})}
var docs=CANDS.map(function(c){var tf={};toks(c.role+' '+c.txt).forEach(function(w){tf[w]=(tf[w]||0)+1});return {c:c,tf:tf}});
var df={};docs.forEach(function(d){Object.keys(d.tf).forEach(function(w){df[w]=(df[w]||0)+1})});
function idf(w){return Math.log(1+docs.length/(1+(df[w]||0)))}
function vec(tf){var v={},n=0;Object.keys(tf).forEach(function(w){var x=(1+Math.log(Math.max(1,tf[w])))*idf(w)*(tf[w]<1?tf[w]:1);v[w]=x;n+=x*x});return {v:v,n:Math.sqrt(n)||1}}
docs.forEach(function(d){d.vec=vec(d.tf)});
function rank(q){
  var tf={};toks(q).forEach(function(w){tf[w]=(tf[w]||0)+1;(EXP[w]||[]).forEach(function(x){tf[x]=(tf[x]||0)+.5})});
  var known=Object.keys(tf).filter(function(w){return df[w]});
  if(!known.length)return {known:[],list:[]};
  var qv=vec(tf);
  return {known:known,list:docs.map(function(d){var dot=0,hit=[];Object.keys(qv.v).forEach(function(w){if(d.vec.v[w]){dot+=qv.v[w]*d.vec.v[w];hit.push(w)}});return {c:d.c,score:Math.round(Math.min(1,dot/(qv.n*d.vec.n)/.5)*100),hit:hit}}).sort(function(a,b){return b.score-a.score})};
}
function esc(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function hlite(text,hit){var set={};hit.forEach(function(h){set[h]=1});return text.split(/(\s+)/).map(function(w){var t=toks(w.replace(/[.,;:]+$/,''))[0];return (t&&set[t])?'<mark>'+esc(w)+'</mark>':esc(w)}).join('')}
var jd=$('#jd'),cut=$('#cut'),cutv=$('#cutv'),res=$('#res');
function render(){
  var th=+cut.value;cutv.textContent=th+'%';
  var r=rank(jd.value),ok=r.list.filter(function(x){return x.score>=th&&x.hit.length}),out='';
  if(!ok.length){out='<div class="empty"><b>No match above '+th+'%.</b><span>'+(r.known.length?'Closest profile scores '+r.list[0].score+'%. Better to ask a question than send a weak shortlist.':'None of these words appear in any profile. Name a stack, a seniority or a discipline.')+'</span></div>'}
  else{ok.slice(0,3).forEach(function(x,i){out+='<div class="cand" style="animation-delay:'+(i*80)+'ms"><div class="cand-top"><div><b>'+x.c.role+'</b><em>'+x.c.id+' · '+x.c.loc+' · '+x.c.yrs+' yrs</em></div><span class="score">'+x.score+'%</span></div><div class="meter"><i style="width:'+x.score+'%;animation-delay:'+(i*80+120)+'ms"></i></div><p>'+hlite(x.c.txt,x.hit)+'</p></div>'});var hid=r.list.length-Math.min(3,ok.length);out+='<div class="below mono">+'+hid+' profiles below the cutoff or past top 3</div>'}
  res.innerHTML=out;
}
[['Java backend','Senior backend engineer with Java and Spring Boot, AWS, and PostgreSQL. Payments or event-driven experience is a plus.'],['React + TS','Front-end developer who knows React, TypeScript and Next.js, cares about accessibility and design systems.'],['RAG / LLM','AI engineer to build RAG features with Python, pgvector and an evaluation set, deployed on AWS.'],['QA automation','QA lead for Playwright or Cypress automation in CI, with performance testing.'],['Rust firmware (no match)','Embedded firmware engineer for Rust on microcontrollers and real-time operating systems.']].forEach(function(p){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=p[0];b.addEventListener('click',function(){jd.value=p[1];render()});$('#chips').appendChild(b)});
var tm;jd.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(render,180)});cut.addEventListener('input',render);render();

/* AI roles list + floating preview */
var ROLES=[
  {n:'Data Engineer',d:'Designs, builds and manages data infrastructure, and prepares clean data for analysis.',t:['pipelines','warehouses','quality'],q:'Data engineer to build pipelines in Python with Airflow, dbt and Spark on a cloud warehouse.'},
  {n:'Data Scientist',d:'Develops statistical models and ML algorithms, and extracts insight from large data.',t:['modelling','forecasting'],q:'Data scientist for forecasting and analytics with Python, pandas and scikit-learn.'},
  {n:'ML Engineer',d:'Implements and maintains ML models in production, then optimises and scales them.',t:['deployment','MLOps'],q:'Machine learning engineer to deploy and scale models with Python and Docker on AWS.'},
  {n:'AI Engineer',d:'Develops and deploys AI applications, from retrieval and prompts to evaluation.',t:['LLM apps','RAG','evals'],q:'AI engineer to build RAG features with Python, pgvector and an evaluation set, deployed on AWS.'},
  {n:'Computer Vision',d:'Builds systems that interpret images and video, for recognition and analysis.',t:['detection','video'],q:'Computer vision specialist for object detection and image classification with PyTorch and OpenCV.'},
  {n:'NLP Engineer',d:'Builds systems that understand and generate human language.',t:['text','search'],q:'NLP engineer for text classification, entity extraction and multilingual search with transformers.'}
];
(function(){
  var list=$('#aiList'),pv=$('#preview');
  ROLES.forEach(function(r,i){
    var b=document.createElement('button');b.type='button';b.className='ai-row';b.setAttribute('data-cursor','Match');
    b.innerHTML='<em>0'+(i+1)+'</em><b>'+r.n+'</b><span class="go">Match →</span><span class="desc">'+r.d+'</span>';
    b.addEventListener('pointerenter',function(){$('#pvT').textContent=r.n;$('#pvD').textContent=r.d;$('#pvG').innerHTML=r.t.map(function(x){return '<span>'+x+'</span>'}).join('');pv.classList.add('on')});
    b.addEventListener('pointerleave',function(){pv.classList.remove('on')});
    b.addEventListener('click',function(){$$('.ai-row',list).forEach(function(x){x.classList.toggle('sel',x===b)});jd.value=r.q;render();if(fine)S.go('match')});
    list.appendChild(b);
  });
  if(fine&&G){var px=G.quickTo(pv,'x',{duration:.5,ease:'power3'}),py=G.quickTo(pv,'y',{duration:.5,ease:'power3'});addEventListener('pointermove',function(e){px(e.clientX+30);py(e.clientY-60)})}
})();

/* ---------- contact wizard ---------- */
(function(){
  var W=$('#wiz');if(!W)return;
  var steps=$$('.wz-step',W),bar=$('#wzBar'),labels=$$('.wz-labels span',W),back=$('#wzBack'),next=$('#wzNext'),err=$('#wzErr');
  var st={i:0,need:[],seats:'',when:'',name:'',email:'',company:'',role:''};
  function pills(group,multi){
    $$('[data-g="'+group+'"] button',W).forEach(function(b){
      b.addEventListener('click',function(){
        var v=b.getAttribute('data-v');
        if(multi){var k=st[group].indexOf(v);if(k>-1)st[group].splice(k,1);else st[group].push(v);b.setAttribute('aria-pressed',k>-1?'false':'true')}
        else{st[group]=v;$$('[data-g="'+group+'"] button',W).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
        err.textContent='';
      });
    });
  }
  pills('need',true);pills('seats');pills('when');
  function show(i){
    st.i=i;
    steps.forEach(function(s,k){s.hidden=k!==i});
    labels.forEach(function(l,k){l.classList.toggle('on',k<=i);l.classList.toggle('cur',k===i)});
    bar.style.transform='scaleX('+((i+1)/steps.length)+')';
    back.hidden=i===0||i===steps.length-1;
    next.hidden=i===0||i===steps.length-1;
    next.querySelector('.lbl').textContent=i===steps.length-2?'Send request':'Continue';
    err.textContent='';
    if(G&&!reduce)G.fromTo(steps[i],{y:24,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out'});
    if(i===3){
      $('#wzSum').innerHTML=
        '<div><span class="mono">Looking for</span><b>'+esc(st.need.join(', '))+'</b></div>'+
        '<div><span class="mono">Positions</span><b>'+esc(st.seats)+'</b></div>'+
        '<div><span class="mono">Start</span><b>'+esc(st.when)+'</b></div>'+
        '<div><span class="mono">Contact</span><b>'+esc(st.name)+(st.role?' · '+esc(st.role):'')+'</b><small>'+esc(st.email)+' · '+esc(st.company)+'</small></div>';
    }
  }
  function valid(){
    if(st.i===1){if(!st.need.length)return 'Pick at least one thing you need.';if(!st.seats)return 'Tell us how many people you need.';if(!st.when)return 'Tell us when you want to start.'}
    if(st.i===2){
      st.name=$('#wzName').value.trim();st.email=$('#wzEmail').value.trim();st.company=$('#wzCo').value.trim();st.role=$('#wzRole').value.trim();
      if(!st.name)return 'Add your name.';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.email))return 'Add a valid work email, like you@company.com.';if(!st.company)return 'Add your company name.';
    }
    return '';
  }
  $('#wzHire').addEventListener('click',function(){show(1)});
  next.addEventListener('click',function(){var e=valid();if(e){err.textContent=e;if(G)G.fromTo(err,{x:-8},{x:0,duration:.4,ease:'elastic.out(1,.3)'});return}show(st.i+1)});
  back.addEventListener('click',function(){show(Math.max(0,st.i-1))});
  $('#wzAgain').addEventListener('click',function(){show(0)});
  W.addEventListener('submit',function(e){e.preventDefault()});
  show(0);
})();

/* ---------- geo ---------- */
var POLY=[
  [[-124,48],[-124,40],[-117,32],[-111,31.5],[-104,29],[-97,26],[-97,28],[-94,29],[-89,30],[-84,30],[-82,27],[-80,25.5],[-80,31],[-76,35],[-74,40],[-70,42],[-67,45],[-60,46],[-56,52],[-64,60],[-78,62],[-95,60],[-110,60],[-130,56],[-124,48]],
  [[-117,32],[-114,30],[-110,23],[-105,20],[-97,16],[-92,14],[-88,13],[-84,10],[-80,8],[-77,8],[-78,9.5],[-83,11],[-83.5,15],[-88,16],[-87,21],[-90,21],[-97,22],[-97,26],[-100,28],[-104,29],[-108,31.5],[-111,31.5]],
  [[-77,8],[-72,12],[-62,11],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-39,-18],[-42,-23],[-48,-26],[-53,-34],[-58,-38],[-62,-39],[-65,-45],[-68,-50],[-69,-54],[-73,-52],[-75,-47],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-78,2]],
  [[-85,22],[-80,23],[-74,20],[-77,19.8],[-82,22]],
  [[-74.4,19.8],[-69,19.5],[-68.4,18.3],[-71,17.8],[-74,18.3]]
];
function inside(x,y,p){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
function isLand(lo,la){for(var k=0;k<POLY.length;k++)if(inside(lo,la,POLY[k]))return true;return false}
var OFFICES=[[-80.2,25.8,'Miami'],[-66.1,18.4,'San Juan'],[-60.7,-32.9,'Rosario']];
var CITIES=[[-99.1,19.4],[-84,9.9],[-74.1,4.7],[-75.6,6.2],[-78.5,-0.2],[-77,-12],[-70.7,-33.4],[-64.2,-31.4],[-58.4,-34.6],[-56.2,-34.9],[-46.6,-23.5]];

/* hero globe */
(function(){
  var cv=$('#globe'),c=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
  var pts=[],N=2600,ga=Math.PI*(3-Math.sqrt(5));
  for(var i=0;i<N;i++){var y=1-(i/(N-1))*2,r=Math.sqrt(1-y*y),th=ga*i;var la=Math.asin(y)*180/Math.PI,lo=Math.atan2(Math.sin(th)*r,Math.cos(th)*r)*180/Math.PI;pts.push([lo,la,isLand(lo,la)])}
  var R=Math.PI/180,lon0=-72,lat0=8,mx=0,my=0,tx=0,ty=0;
  function size(){var b=cv.getBoundingClientRect();cv.width=Math.max(1,b.width*dpr);cv.height=Math.max(1,b.height*dpr)}
  function proj(lo,la){var l=(lo-lon0)*R,p=la*R,p0=lat0*R;return [Math.cos(p)*Math.sin(l),Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(l),Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(l)]}
  function slerp(a,b,t){var A=[Math.cos(a[1]*R)*Math.cos(a[0]*R),Math.cos(a[1]*R)*Math.sin(a[0]*R),Math.sin(a[1]*R)],B=[Math.cos(b[1]*R)*Math.cos(b[0]*R),Math.cos(b[1]*R)*Math.sin(b[0]*R),Math.sin(b[1]*R)];var d=Math.acos(clamp(A[0]*B[0]+A[1]*B[1]+A[2]*B[2],-1,1));if(d<1e-6)return a;var s1=Math.sin((1-t)*d)/Math.sin(d),s2=Math.sin(t*d)/Math.sin(d);var x=s1*A[0]+s2*B[0],y=s1*A[1]+s2*B[1],z=s1*A[2]+s2*B[2];return [Math.atan2(y,x)/R,Math.asin(z)/R]}
  var arcs=[];OFFICES.forEach(function(o,oi){CITIES.forEach(function(ci,k){if((k+oi)%3===0)arcs.push([o,ci])})});arcs.push([OFFICES[0],OFFICES[2]],[OFFICES[1],OFFICES[2]]);
  function draw(t){
    var W=cv.width,H=cv.height,cx=W/2,cy=H/2,rad=W*.42;
    tx+=(mx-tx)*.05;ty+=(my-ty)*.05;
    lon0=-72+Math.sin(t*.00012)*18+tx*14;lat0=6+ty*8;
    c.clearRect(0,0,W,H);
    var g=c.createRadialGradient(cx-rad*.3,cy-rad*.35,rad*.1,cx,cy,rad*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e4e8dc');
    c.fillStyle=g;c.beginPath();c.arc(cx,cy,rad,0,6.283);c.fill();
    c.strokeStyle='rgba(22,25,31,.12)';c.lineWidth=dpr;c.stroke();
    for(var i=0;i<pts.length;i++){var p=pts[i],q=proj(p[0],p[1]);if(q[2]<0)continue;var x=cx+q[0]*rad,y=cy-q[1]*rad;
      if(p[2]){c.fillStyle='rgba(22,25,31,'+(.35+q[2]*.6)+')';c.beginPath();c.arc(x,y,(1.5+q[2]*1.6)*dpr,0,6.283);c.fill()}
      else{c.fillStyle='rgba(46,54,70,'+(.06+q[2]*.1)+')';c.fillRect(x,y,1.3*dpr,1.3*dpr)}}
    arcs.forEach(function(a,k){
      c.beginPath();var on=false,tip=null,u=(t*.00025+k*.17)%1;
      for(var s=0;s<=32;s++){var f=s/32,ll=slerp(a[0],a[1],f),q=proj(ll[0],ll[1]),lift=1+Math.sin(f*Math.PI)*.12,x=cx+q[0]*rad*lift,y=cy-q[1]*rad*lift;if(q[2]<-.05){on=false;continue}if(!on){c.moveTo(x,y);on=true}else c.lineTo(x,y);if(Math.abs(f-u)<1/64)tip=[x,y,q[2]]}
      c.strokeStyle='rgba(22,25,31,.35)';c.lineWidth=1.1*dpr;c.stroke();
      if(tip&&tip[2]>0){c.fillStyle='#ccff00';c.strokeStyle='#16191f';c.lineWidth=1.4*dpr;c.beginPath();c.arc(tip[0],tip[1],3.6*dpr,0,6.283);c.fill();c.stroke()}
    });
    OFFICES.forEach(function(o,k){var q=proj(o[0],o[1]);if(q[2]<0)return;var x=cx+q[0]*rad,y=cy-q[1]*rad,pu=(t*.0009+k*.4)%1;
      c.strokeStyle='rgba(22,25,31,'+(.6*(1-pu))+')';c.lineWidth=1.5*dpr;c.beginPath();c.arc(x,y,(8+pu*26)*dpr,0,6.283);c.stroke();
      c.fillStyle='#ccff00';c.strokeStyle='#16191f';c.lineWidth=2.2*dpr;c.beginPath();c.arc(x,y,7*dpr,0,6.283);c.fill();c.stroke();
      c.font='600 '+(11*dpr)+'px JetBrains Mono, monospace';var tw=c.measureText(o[2].toUpperCase()).width;c.fillStyle='#16191f';c.fillRect(x+12*dpr,y-10*dpr,tw+12*dpr,20*dpr);c.fillStyle='#ccff00';c.fillText(o[2].toUpperCase(),x+18*dpr,y+4*dpr)});
  }
  size();draw(0);addEventListener('resize',function(){size();draw(0)});
  if(fine)addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  if(reduce)return;
  var vis=true;new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(cv);
  function loop(t){if(!vis)return;draw(t);requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
})();

/* flat map */
(function(){
  var cv=$('#map'),c=cv.getContext('2d'),W=1,H=1,dpr=Math.min(2,devicePixelRatio||1);
  var X0=-125,X1=-30,Y0=50,Y1=-56,dots=[];
  for(var lo=X0;lo<=X1;lo+=1.5)for(var la=Y0;la>=Y1;la-=1.5)if(isLand(lo,la))dots.push([lo,la]);
  var arcs=[];OFFICES.forEach(function(o,oi){CITIES.forEach(function(ci,k){var d=Math.hypot(o[0]-ci[0],o[1]-ci[1]);if(d>6&&d<60&&(k+oi)%2===0)arcs.push([o,ci])})});
  function P(lo,la){return [(lo-X0)/(X1-X0)*W,(Y0-la)/(Y0-Y1)*H]}
  function size(){var r=cv.getBoundingClientRect();W=cv.width=Math.max(1,r.width*dpr);H=cv.height=Math.max(1,r.height*dpr)}
  function draw(t){
    t=t||0;c.clearRect(0,0,W,H);
    dots.forEach(function(d,i){var p=P(d[0],d[1]),tw=.25+.2*Math.sin(t*.0015+i*.7);c.fillStyle='rgba(255,255,255,'+tw+')';c.beginPath();c.arc(p[0],p[1],1.8*dpr,0,6.283);c.fill()});
    arcs.forEach(function(a,i){var p0=P(a[0][0],a[0][1]),p1=P(a[1][0],a[1][1]),mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2-Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.3;
      c.strokeStyle='rgba(204,255,0,.25)';c.lineWidth=1.2*dpr;c.beginPath();c.moveTo(p0[0],p0[1]);c.quadraticCurveTo(mx,my,p1[0],p1[1]);c.stroke();
      var u=(t*.0002+i*.137)%1,v=1-u,x=v*v*p0[0]+2*v*u*mx+u*u*p1[0],y=v*v*p0[1]+2*v*u*my+u*u*p1[1];c.fillStyle='#ccff00';c.beginPath();c.arc(x,y,3.2*dpr,0,6.283);c.fill()});
    CITIES.forEach(function(ci){var p=P(ci[0],ci[1]);c.fillStyle='#fff';c.beginPath();c.arc(p[0],p[1],3.2*dpr,0,6.283);c.fill()});
    OFFICES.forEach(function(o,k){var p=P(o[0],o[1]),pu=(t*.001+k*.5)%1;c.strokeStyle='rgba(204,255,0,'+(1-pu)+')';c.lineWidth=1.5*dpr;c.beginPath();c.arc(p[0],p[1],(8+pu*26)*dpr,0,6.283);c.stroke();c.fillStyle='#ccff00';c.beginPath();c.arc(p[0],p[1],7*dpr,0,6.283);c.fill();
      c.font='600 '+(11*dpr)+'px JetBrains Mono, monospace';c.fillStyle='#fff';c.fillText(o[2].toUpperCase(),p[0]+14*dpr,p[1]+4*dpr)});
  }
  size();draw(0);addEventListener('resize',function(){size();draw(0)});
  if(reduce)return;
  var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)requestAnimationFrame(loop)},{threshold:.02}).observe(cv);
  function loop(t){if(!vis)return;draw(t);requestAnimationFrame(loop)}
})();
})();
