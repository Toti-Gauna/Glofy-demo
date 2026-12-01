/* Jobs portal. Roles are a snapshot of the titles and tags shown on Glofy's
   careers page (1 Dec 2026). Area grouping and fit keywords are this concept's own. */
(function(){
var S=window.Site,G=S.G,ST=S.ST,$=S.$,$$=S.$$,reduce=S.reduce;

var JOBS=[
  {t:'DevOps Engineer',g:['Senior','Remote'],a:'Engineering',k:'devops aws docker kubernetes terraform ci cd linux cloud infrastructure'},
  {t:'QA Engineer',g:['Senior','Intermediate','Remote'],a:'QA',k:'qa testing automation cypress playwright selenium manual regression test'},
  {t:'Applied AI Engineer',g:['Senior','Advance','Remote','Full time'],a:'AI & Data',k:'ai llm rag python machine learning prompts embeddings vector evaluation openai langchain production'},
  {t:'Marketing Operations Coordinator',g:['Ssr','Advance','Remote'],a:'Marketing & Ops',k:'marketing operations campaigns crm hubspot analytics coordination'},
  {t:'EDI Specialist (Bilingual English/Spanish)',g:['Senior','Remote','Full time'],a:'Marketing & Ops',k:'edi integration logistics x12 edifact bilingual english spanish operations'},
  {t:'Email Developer Mid-Level',g:['Ssr.','Advance','Remote','Full time'],a:'Engineering',k:'email html css mjml templates responsive marketing'},
  {t:'Lead Engineer',g:['Senior','Advance','Remote','Full time'],a:'Engineering',k:'lead architecture mentoring backend frontend fullstack software design'},
  {t:'Senior Video Editor',g:['Senior','Advance','Remote','Part time'],a:'Design & Media',k:'video editing premiere after effects motion storytelling content'},
  {t:'Data Engineer',g:['Senior','Remote'],a:'AI & Data',k:'data pipelines python sql spark airflow dbt etl warehouse'},
  {t:'Digital Marketing Operations Coordinator',g:['Ssr','Advance','Remote'],a:'Marketing & Ops',k:'digital marketing operations ads analytics campaigns crm'},
  {t:'Software Engineer',g:['Ssr.','Remote','Full time'],a:'Engineering',k:'software javascript typescript node react java python api sql backend frontend'},
  {t:'DevOps & Backend Engineer (Go · Kubernetes)',g:['Senior','Advance','Remote','Full time'],a:'Engineering',k:'go golang kubernetes devops backend docker cloud microservices'},
  {t:'Principal Quality Engineer',g:['Sr','Remote'],a:'QA',k:'qa quality automation testing strategy playwright cypress leadership'},
  {t:'Technical Product Owner',g:['Ssr','Remote'],a:'Product',k:'product owner backlog agile scrum jira stakeholders roadmap technical'},
  {t:'Creative Multimedia Designer',g:['Ssr','Remote'],a:'Design & Media',k:'design multimedia figma adobe illustrator photoshop motion creative video'},
  {t:'Senior .NET Developer',g:['Senior','Intermediate','Remote'],a:'Engineering',k:'net dotnet csharp c# asp sql azure backend'},
  {t:'Senior Full Stack Engineer (AI, Field-Service Platform)',g:['Senior','Advance','Remote','Full time'],a:'AI & Data',k:'fullstack full stack react node typescript ai llm api platform'}
];
JOBS.forEach(function(j,i){
  j.i=i;
  j.level=j.g.some(function(x){return /^(senior|sr)$/i.test(x)})?'Senior':(j.g.some(function(x){return /^ssr\.?$/i.test(x)})?'Semi-senior':'Not specified');
  j.sched=j.g.indexOf('Full time')>-1?'Full time':(j.g.indexOf('Part time')>-1?'Part time':'Not specified');
  j.kw=(j.t+' '+j.k).toLowerCase().replace(/[()·,/]/g,' ').split(/\s+/).filter(function(w){return w.length>1});
});
$('#jCount').textContent=JOBS.length;

var state={q:'',area:'All',level:'Any',fit:null};
var AREAS=['All','Engineering','AI & Data','QA','Design & Media','Marketing & Ops','Product'];
var LEVELS=['Any','Senior','Semi-senior'];
function group(el,items,key){
  items.forEach(function(v){var b=document.createElement('button');b.type='button';b.textContent=v;b.setAttribute('aria-pressed',state[key]===v?'true':'false');
    b.addEventListener('click',function(){state[key]=v;$$('button',el).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});render()});el.appendChild(b)});
}
group($('#fArea'),AREAS,'area');group($('#fLevel'),LEVELS,'level');

function esc(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
var ARR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

function fitScores(text){
  var words=norm(text).replace(/[^a-z0-9#.+ ]/g,' ').split(/\s+/).filter(function(w){return w.length>1}).map(function(w){return w.replace(/\.$/,'').replace(/^\.?net$/,'net')});
  if(!words.length)return null;
  var set={};words.forEach(function(w){set[w]=1});
  var out={};
  JOBS.forEach(function(j){
    var uniq={},hits=0;j.kw.forEach(function(k){if(!uniq[k]){uniq[k]=1;if(set[k])hits++}});
    out[j.i]=Math.min(100,Math.round(hits/Math.min(5,Object.keys(uniq).length)*100));
  });
  return out;
}

var list=$('#jobs'),first=true;
function render(){
  var q=norm(state.q.trim());
  var rows=JOBS.filter(function(j){
    if(state.area!=='All'&&j.a!==state.area)return false;
    if(state.level!=='Any'&&j.level!==state.level)return false;
    if(q&&norm(j.t+' '+j.g.join(' ')+' '+j.a+' '+j.k).indexOf(q)<0)return false;
    return true;
  });
  if(state.fit)rows.sort(function(a,b){return state.fit[b.i]-state.fit[a.i]||a.i-b.i});
  $('#bCount').textContent='Showing '+rows.length+' of '+JOBS.length+' roles';
  $('#bSort').textContent=state.fit?'Sorted by your fit':'Sorted by listing order';
  if(!rows.length){list.innerHTML='<div class="nores"><b>No roles match these filters.</b><span>Try another area, clear the search, or join the talent pool below.</span></div>';return}
  list.innerHTML=rows.map(function(j,n){
    var f=state.fit?state.fit[j.i]:null;
    return '<button type="button" class="job'+(f>=60?' hot':'')+'" data-i="'+j.i+'" data-cursor="View">'+
      (f!==null?'<span class="fit">'+f+'% fit</span>':'')+
      '<span class="idx">'+String(j.i+1).padStart(2,'0')+'</span>'+
      '<span><h3>'+esc(j.t)+'</h3><span class="area">'+esc(j.a)+'</span><span class="tags">'+j.g.map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</span></span>'+
      '<span class="go" aria-hidden="true">'+ARR+'</span></button>';
  }).join('');
  if(G&&!reduce)G.fromTo('#jobs .job',{y:first?40:16,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out',stagger:.03});
  first=false;
}
var tm;$('#q').addEventListener('input',function(e){clearTimeout(tm);tm=setTimeout(function(){state.q=e.target.value;render()},120)});
render();

/* find my fit */
var fb=$('#fitBtn'),fp=$('#fitPanel');
fb.addEventListener('click',function(){var o=fp.hidden;fp.hidden=!o;fb.setAttribute('aria-expanded',o?'true':'false');if(o){$('#fitQ').focus();if(G&&!reduce)G.fromTo(fp,{y:-10,opacity:0},{y:0,opacity:1,duration:.5,ease:'expo.out'})}});
function runFit(){state.fit=fitScores($('#fitQ').value);render();if(S.ST)S.ST.refresh()}
$('#fitGo').addEventListener('click',runFit);
$('#fitQ').addEventListener('keydown',function(e){if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))runFit()});

/* drawer: side panel on desktop, bottom sheet on mobile */
var dr=$('#drawer'),bg=$('#dbg'),lastFocus=null;
function openJob(i){
  var j=JOBS[i];lastFocus=document.activeElement;
  $('#dA').textContent=String(i+1).padStart(2,'0')+' · '+j.a;
  $('#dT').textContent=j.t;
  $('#dG').innerHTML=j.g.map(function(t){return '<span>'+esc(t)+'</span>'}).join('');
  $('#dM').textContent=j.g.indexOf('Remote')>-1?'Remote':'See listing';
  $('#dS').textContent=j.level;
  $('#dH').textContent=j.sched;
  var f=state.fit?state.fit[i]:null;
  $('#dF').textContent=f!==null?f+'% keyword overlap with your skills':'Use “Find my fit” to compare';
  $('#dFm').style.width='0';
  dr.classList.add('on');bg.classList.add('on');dr.setAttribute('aria-hidden','false');
  document.documentElement.style.overflow='hidden';if(S.lenis)S.lenis.stop();
  setTimeout(function(){$('#dFm').style.width=(f||0)+'%';$('#dX').focus()},350);
}
function closeJob(){
  if(!dr.classList.contains('on'))return;
  dr.classList.remove('on');bg.classList.remove('on');dr.setAttribute('aria-hidden','true');dr.style.transform='';
  document.documentElement.style.overflow='';if(S.lenis)S.lenis.start();if(lastFocus)lastFocus.focus();
}
list.addEventListener('click',function(e){var b=e.target.closest('.job');if(b)openJob(+b.getAttribute('data-i'))});
$('#dX').addEventListener('click',closeJob);$('#dBack').addEventListener('click',closeJob);bg.addEventListener('click',closeJob);
addEventListener('keydown',function(e){
  if(!dr.classList.contains('on'))return;
  if(e.key==='Escape'){closeJob();return}
  if(e.key==='Tab'){var f=$$('button,a[href]',dr),first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
});
/* swipe down to close the bottom sheet */
(function(){var y0=null,dy=0;
  dr.addEventListener('touchstart',function(e){if($('.d-body',dr).scrollTop>0)return;y0=e.touches[0].clientY;dy=0;dr.style.transition='none'},{passive:true});
  dr.addEventListener('touchmove',function(e){if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);if(innerWidth<=640)dr.style.transform='translateY('+dy+'px)'},{passive:true});
  dr.addEventListener('touchend',function(){if(y0===null)return;dr.style.transition='';if(dy>110&&innerWidth<=640)closeJob();else dr.style.transform='';y0=null});
})();

/* intro + reveals */
S.onStart(function(){
  if(!G||reduce)return;
  G.from('.jh1 .ln>span',{yPercent:110,duration:1.3,ease:'expo.out',stagger:.1,delay:.15});
  G.from('.jsub,.jpills span,.route,.jstats div',{y:30,opacity:0,duration:.9,ease:'expo.out',stagger:.05,delay:.4});
});
if(G&&ST&&!reduce){
  $$('h2').forEach(function(h){G.from(h,{yPercent:30,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 88%'}})});
  G.from('.jh',{y:50,opacity:0,duration:1,ease:'expo.out',stagger:.08,scrollTrigger:{trigger:'.jhow-grid',start:'top 85%'}});
  G.from('.jperks div',{y:40,opacity:0,duration:1,ease:'expo.out',stagger:.08,scrollTrigger:{trigger:'.jperks',start:'top 88%'}});
  G.from('.ft-word',{yPercent:40,opacity:.2,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
}
})();
