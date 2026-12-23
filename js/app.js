(function(){
'use strict';
var S=window.Store,$=function(id){return document.getElementById(id)};
var WD=['일','월','화','수','목','금','토'];
// 화면 색 (다크 = v9, 화이트 = v10). 저장 데이터와 무관
var PAL={
 dark:{AC:'#3FC8C4',TRACK:'#232B3B',RTX:'#ffffff',TEAL:'#5AD1C8',SUB:'#8B95A8',EMPTY:'#4A5366',AMB:'#F2B53A',
  STC:{'완료':'#3FC8C4','위임':'#2E8F9A','진행 중':'#5AD1C8','보류':'#F2B53A','진행 전':'#47506A'},
  CC:{'경영업무 지원':'#4C7BE0','중기부과제':'#5AD1C8','산자부과제':'#7A8CFF','공통':'#FF8FB1','사무업무 지원':'#B9C2D3','학습·회의·기타':'#5B6478'},
  HEAT:['#1A2540','#23406E','#2A6A93','#3FC8C4'],HTX:['#E8ECF4','#E8ECF4','#E8ECF4','#0E121B'],HTXF:'#E8ECF4',META:'#0D1428'},
 light:{AC:'#207E8C',TRACK:'#E3E7EE',RTX:'#141A24',TEAL:'#0B7A70',SUB:'#414C60',EMPTY:'#56627A',AMB:'#9A5B00',
  STC:{'완료':'#207E8C','위임':'#6BB6BC','진행 중':'#22B3A5','보류':'#F0A92A','진행 전':'#9AA3B2'},
  CC:{'경영업무 지원':'#3D5BB5','중기부과제':'#1FA595','산자부과제':'#5B6CF0','공통':'#EE6A96','사무업무 지원':'#9AA3B2','학습·회의·기타':'#4A5468'},
  HEAT:['#E6EAF0','#C9D8F0','#8FB4D8','#3E9AA6'],HTX:['#5B6578','#141A24','#141A24','#FFFFFF'],HTXF:'#5B6578',META:'#EEF3FA'}};
var P=PAL.dark,AC,TRACK,STC,CC,HEAT;
function usePal(){P=PAL[document.documentElement.getAttribute('data-theme')==='light'?'light':'dark'];AC=P.AC;TRACK=P.TRACK;STC=P.STC;CC=P.CC;HEAT=P.HEAT}
usePal();
/* 화면 모드: 'dark'(기본) | 'light' | 'auto' — 키 workreporter.theme */
var TKEY='workreporter.theme',MQL=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
function themePref(){try{var m=localStorage.getItem(TKEY);return m==='light'||m==='auto'?m:'dark'}catch(e){return 'dark'}}
function applyTheme(){var m=themePref(),l=m==='light'||(m==='auto'&&MQL&&MQL.matches);
  document.documentElement.setAttribute('data-theme',l?'light':'dark');usePal();
  var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',P.META);
  [].forEach.call(document.querySelectorAll('[data-thm]'),function(b){b.textContent=l?'🌙':'☀️';b.title=l?'다크 모드로 전환':'화이트 모드로 전환';b.setAttribute('aria-label',b.title)})}
function setTheme(m){try{localStorage.setItem(TKEY,m)}catch(e){}applyTheme();VIEWS.forEach(function(v){Anim.reset(v)});render()}
function N(v,o){o=o||{};return '<span data-a="num" data-v="'+v+'"'+(o.dec?' data-dec="'+o.dec+'"':'')+(o.suf?' data-suf="'+o.suf+'"':'')+'>'+v+(o.suf||'')+'</span>'}
function anim(id){Anim.run($(id),id)}
var st={view:'projects',open:{},doneN:10,catOpen:false,mSort:'time',mN:10,asel:{},aq:'',aN:30,fN:5,day:S.today(),week:S.monday(S.today()),month:S.today().slice(0,7),addCat:S.catList()[0],ed:null};
try{var lc=localStorage.getItem('workreporter.lastCat');if(S.catList().indexOf(lc)>=0)st.addCat=lc}catch(e){}
function ccOf(c){return P.CC[c]||S.catColor(c)}
function oldMark(c){return S.isActiveCat(c)?'':' <em class="oldc">이전 분류</em>'}

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){var t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true},2000)}
function d(s){return S.parse(s)}
function md(s){var x=d(s);return (x.getMonth()+1)+'/'+x.getDate()}
function mdt(dt){return dt?md(dt)+' '+String(dt).slice(11,16):''}
function on(el,ev,fn){el.addEventListener(ev,fn)}
function seg(el,list,sel,pick,lab){
  el.innerHTML=list.map(function(v){return '<b role="button" class="'+(v===sel?'on':'')+'" data-v="'+esc(v)+'">'+(lab?lab(v):esc(v))+'</b>'}).join('');
  [].forEach.call(el.children,function(b){b.onclick=function(){pick(b.dataset.v)}});
}
function dur(h){return fmtH(h)}
function nowDT(){return S.today()+'T'+S.nowHM()}
function stampFor(day){return day===S.today()?nowDT():day+'T'+S.nowHM()}

/* ---------- 탭 (v13: 5개) ---------- */
var VIEWS=['projects','weekly','monthly','avg','data'];
function show(v){
  closeFontPop();closePri();if(VIEWS.indexOf(v)<0)v='projects';   /* v37: 탭 전환 시 우선순위 메뉴 닫음 */st.view=v;Anim.reset(v);
  VIEWS.forEach(function(k){$(k).classList.toggle('on',k===v)});
  [].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.classList.toggle('on',b.dataset.v===v)});
  document.body.classList.toggle('wr-on-data',v==='data');   // v30: 설정 화면에서는 ☰ 줄을 숨김
  window.scrollTo(0,0);render();
}
function render(){({projects:rProj,weekly:rWeek,monthly:rMonth,avg:rAvg,data:rData})[st.view]()}

/* ---------- 공통 ---------- */
function ringSVG(p){var r=15.5,c=2*Math.PI*r,l=c*p/100;
  return '<svg width="92" height="92" viewBox="0 0 36 36"><circle cx="18" cy="18" r="'+r+'" fill="none" stroke="'+TRACK+'" stroke-width="4"/>'+
  '<circle data-a="ring" data-v="'+p+'" data-c="'+c.toFixed(2)+'" cx="18" cy="18" r="'+r+'" fill="none" stroke="'+AC+'" stroke-width="4" stroke-dasharray="'+l.toFixed(1)+' '+c.toFixed(1)+'" stroke-linecap="round" transform="rotate(-90 18 18)"'+(p>0?'':' style="opacity:0"')+'/>'+
  '<text x="18" y="20.5" text-anchor="middle" font-size="8" font-weight="700" fill="'+P.RTX+'"><tspan data-a="num" data-v="'+p+'" data-suf="%">'+p+'%</tspan></text></svg>'}
function pbar(p,k){return '<div class="pg"><i><b data-a="w" data-k="'+k+'" data-v="'+p+'" style="width:'+p+'%"></b></i><span>'+N(p,{suf:'%'})+'</span></div>'}
// 소요·경과 시간: 1시간 미만 = N분 · 하루 미만 = N시간 M분 · 그 이상 = N일 M시간
function fmtH(h){var m=Math.max(0,Math.round(h*60));if(m<60)return m+'분';var H=Math.floor(m/60),M=m%60;if(H<24)return H+'시간'+(M?' '+M+'분':'');var D=Math.floor(H/24),HH=H%24;return D+'일'+(HH?' '+HH+'시간':'')}
// v14: 「더 보기」로 펼친 뒤 「접기」
function moreBar(id,total,shown,base,unit){var a=total>shown,b=shown>base&&total>base;if(!a&&!b)return '';
  return '<div class="morebar">'+(a?'<button type="button" class="more" id="'+id+'More">더 보기 · '+(total-shown)+unit+' 더</button>':'')+(b?'<button type="button" class="more less" id="'+id+'Less">접기 ▴</button>':'')+'</div>'}
function bindMore(id,more,less){if($(id+'More'))$(id+'More').onclick=more;if($(id+'Less'))$(id+'Less').onclick=function(){less();var c=$(id+'Less')||$(id+'More');}}
function flag(k,def){try{var v=localStorage.getItem(k);return v===null?def:v==='1'}catch(e){return def}}
function setFlag(k,v){try{localStorage.setItem(k,v?'1':'0')}catch(e){}}
var TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
function isDef(it){var f=it.fix13;return !!(f&&f.orig&&!f.manual&&(f.auto||f.kept)&&S.hoursBetween(it.start,it.doneAt)<=S.DEF_H+0.01)}
function defTag(it){return isDef(it)?' <em class="deft">기본 2시간</em>':''}

/* ---------- 프로젝트 (v13: 일간 대체) ---------- */
function openItems(){return S.liveItems().filter(function(it){return !S.isDone(it)&&!it.until})}
function byStartDesc(a,b){return String(b.start).localeCompare(String(a.start))||String(b.createdAt).localeCompare(String(a.createdAt))}
function byDoneDesc(a,b){return String(b.doneAt).localeCompare(String(a.doneAt))||String(b.start).localeCompare(String(a.start))}
function elTxt(it){return S.startD(it)>S.today()||it.start>nowDT()?'시작 전':fmtH(S.spentH(it))+' 경과'}
/* ---------- v35: 우선순위 ---------- */
function priOf(it){return S.priorityOf?S.priorityOf(it):null}
function byPri(get){return function(list){return list.map(function(x,i){return {x:x,i:i,p:get(x)}}).sort(function(a,b){
  if(a.p==null&&b.p==null)return a.i-b.i;if(a.p==null)return 1;if(b.p==null)return -1;return a.p-b.p||a.i-b.i}).map(function(o){return o.x})}}
function priBtn(id,it,title){var p=priOf(it);
  return '<button type="button" class="pbtn'+(p?' set':'')+'" data-pri="'+esc(id)+'" aria-haspopup="dialog" aria-label="'+esc(title)+' 우선순위 '+(p?p+' · 바꾸기':'설정')+'" title="우선순위 설정">'+(p?'<small>순위</small>'+p:'순위 +')+'</button>'}
/* v37: 버튼 바로 아래 1~10 · 해제 작은 메뉴. 누르면 바로 적용·닫힘 */
var priCur=null,priBtnEl=null,priOpenedAt=0;
function priPopOpen(){var p=$('priPop');return !!(p&&!p.hidden)}
function priAnchor(){if(!priCur)return null;var L=document.querySelectorAll('#projects .pbtn[data-pri]'),k;
  for(k=0;k<L.length;k++)if(L[k].dataset.pri===priCur&&L[k].offsetParent!==null)return L[k];return null}
function openPri(id,btn){var it=S.get(id),p=$('priPop');if(!it||!p)return;
  if(priPopOpen()&&priCur===id){closePri(true);return}   /* 같은 버튼 다시 누르면 닫힘 */
  [].forEach.call(document.querySelectorAll('#projects .pbtn[aria-expanded=true]'),function(x){x.setAttribute('aria-expanded','false')});   /* 다른 버튼으로 옮길 때 이전 버튼 표시 해제 */
  priCur=id;priBtnEl=btn||null;priOpenedAt=Date.now();
  var pv=priOf(it);
  $('priPopGrid').innerHTML=[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<button type="button" class="ppn'+(pv===n?' on':'')+'" data-pn="'+n+'" aria-pressed="'+(pv===n)+'" aria-label="우선순위 '+n+'">'+n+'</button>'}).join('');
  [].forEach.call($('priPopGrid').children,function(b){b.onclick=function(ev){ev.stopPropagation();applyPri(+b.dataset.pn)}});
  p.setAttribute('aria-label',it.title+' 우선순위 고르기');
  p.hidden=false;placePri();
  if(btn)btn.setAttribute('aria-expanded','true')}
function placePri(){var p=$('priPop');if(!priPopOpen())return;
  var btn=priAnchor();if(!btn){closePri();return}priBtnEl=btn;
  var r=btn.getBoundingClientRect(),vw=document.documentElement.clientWidth||window.innerWidth,vh=window.innerHeight,m=8,gap=6;
  var tabs=$('tabs'),tb=tabs&&tabs.offsetParent!==null?tabs.getBoundingClientRect().top:vh,bottom=Math.min(vh,tb)-m;
  if(r.bottom<0||r.top>vh){closePri();return}   /* 버튼이 화면 밖으로 스크롤되면 닫음 */
  var pw=p.offsetWidth,ph=p.offsetHeight;
  var left=r.right-pw;   /* 버튼 오른쪽 끝에 맞춤 (버튼이 카드 오른쪽에 있음) */
  left=Math.max(m,Math.min(left,vw-m-pw));
  var top=r.bottom+gap,up=false;
  if(top+ph>bottom){var t2=r.top-gap-ph;if(t2>=m){top=t2;up=true}else top=Math.max(m,bottom-ph)}
  p.style.left=Math.round(left)+'px';p.style.top=Math.round(top)+'px';p.classList.toggle('up',up)}
function closePri(focus){var p=$('priPop');if(!p)return;var was=!p.hidden;p.hidden=true;p.classList.remove('up');
  var b=priBtnEl;priCur=null;priBtnEl=null;
  [].forEach.call(document.querySelectorAll('#projects .pbtn[aria-expanded=true]'),function(x){x.setAttribute('aria-expanded','false')});
  if(focus&&was&&b&&b.focus&&document.contains(b)){try{b.focus({preventScroll:true})}catch(e){}}}
function applyPri(v){var id=priCur,it=S.get(id);if(!it)return closePri();
  var r=S.setPriority(id,v);if(r.error)return;
  closePri();rProj();
  var nb=priFindBtn(id);if(nb){try{nb.focus({preventScroll:true})}catch(e){}}
  toast(r.priority?'「'+it.title+'」 우선순위 '+r.priority+' · 숫자가 작을수록 위로':'「'+it.title+'」 우선순위를 해제했어요')}
function priFindBtn(id){var L=document.querySelectorAll('#projects .pbtn[data-pri]'),k;for(k=0;k<L.length;k++)if(L[k].dataset.pri===id)return L[k];return null}
function bindPri(){
  [].forEach.call(document.querySelectorAll('#projects .pbtn'),function(b){b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');
    b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();openPri(b.dataset.pri,b)}});
  if(priPopOpen())placePri()}   /* 화면을 다시 그리면 버튼 위치가 바뀔 수 있어 다시 맞춤 */
function bindPriPop(){var p=$('priPop');if(!p||p.dataset.bound)return;p.dataset.bound='1';
  $('priPopClear').onclick=function(ev){ev.stopPropagation();applyPri(null)};
  p.onclick=function(ev){ev.stopPropagation()};
  on(document,'click',function(e){if(!priPopOpen())return;if(p.contains(e.target))return;if(e.target.closest&&e.target.closest('#projects .pbtn'))return;closePri()});
  on(document,'keydown',function(e){if(e.key==='Escape'&&priPopOpen())closePri(true)});
  var onScroll=function(){if(!priPopOpen())return;if(Date.now()-priOpenedAt<350){placePri();return}closePri()};
  window.addEventListener('scroll',onScroll,{passive:true,capture:true});
  window.addEventListener('resize',function(){if(priPopOpen())placePri()});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',function(){if(priPopOpen())placePri()})}
function pcard(it){var op=!!st.open[it.id],p=it.progress;
  var q=[25,50,75,100].map(function(v){return '<button type="button" class="q'+(p>=v?' on':'')+(v===100?' q100':'')+'" data-q="'+v+'" aria-label="'+v+'%로 기록">'+v+'</button>'}).join('');
  var det=op?'<div class="pdet"><div class="meta"><span class="chip'+(S.isActiveCat(it.cat)?'':' gone')+'">'+esc(it.cat)+'</span>'+(it.sub?'<span>'+esc(it.sub)+'</span>':'')+'<span>'+esc(it.status)+'</span></div>'+
    '<div class="when">시작 '+esc(mdt(it.start))+(it.due?' · 마감 '+esc(mdt(it.due)):'')+'</div>'+(it.memo?'<div class="memo">'+esc(it.memo)+'</div>':'')+
    '<div class="pbtns"><button type="button" class="mini" data-act="ed">수정</button><button type="button" class="mini" data-act="dele">위임 처리</button><button type="button" class="mini" data-act="hold">'+(it.status==='보류'?'보류 풀기':'보류')+'</button></div></div>':'';
  return '<div class="card pc'+(op?' open':'')+'" data-id="'+it.id+'"><div class="pt"><div class="pn">'+esc(it.title)+'</div>'+priBtn(it.id,it,it.title)+'<button type="button" class="ptog" aria-expanded="'+op+'">'+(op?'숨기기 ▴':'펼치기 ▾')+'</button></div>'+
    pbar(p,'p'+it.id)+'<div class="pq">'+q+'<span class="el" data-el="'+it.id+'">'+elTxt(it)+'</span></div>'+det+'</div>'}
function susProg(g){var l=g.items[g.items.length-1];return S.isDone(l)?S.preOf(l).p:l.progress}
function scard(g){var op=!!st.open['s'+g.id],f=g.items[0],p=susProg(g);
  var q=[25,50,75,100].map(function(v){return '<button type="button" class="q'+(p>=v?' on':'')+(v===100?' q100':'')+'" data-q="'+v+'" aria-label="'+v+'%로 기록">'+v+'</button>'}).join('');
  var det=op?'<div class="pdet"><div class="meta"><span class="chip'+(S.isActiveCat(g.cat)?'':' gone')+'">'+esc(g.cat)+'</span><span>예전 기록 '+g.items.length+'건</span></div>'+
    '<div class="when">기록일 '+g.days.map(md).join(' · ')+'</div><div class="when">25·50·75 = 이어서 진행 · 100 = 지금 완료</div>'+
    '<div class="pbtns"><button type="button" class="mini" data-act="gofix">시작·종료 일시 넣기 ›</button><button type="button" class="trash" data-act="trash" aria-label="폐기" title="폐기">'+TRASH+'</button></div></div>':'';
  return '<div class="card pc sus'+(op?' open':'')+'" data-gid="'+g.id+'"><div class="pt"><div class="pn">'+esc(g.title)+'<em class="susp" data-act="gofix" role="button">보완 필요</em></div>'+priBtn(g.id,f,g.title)+'<button type="button" class="ptog" aria-expanded="'+op+'">'+(op?'숨기기 ▴':'펼치기 ▾')+'</button></div>'+
    pbar(p,'s'+g.id)+'<div class="pq">'+q+'<span class="el" data-sel="'+g.id+'">'+fmtH(S.hoursBetween(f.start,nowDT()))+' 경과</span></div>'+det+'</div>'}
function goFix(id){if(!(window.WRSettings&&WRSettings.open))show('data');setTimeout(function(){var x=document.querySelector('#fixList .fx[data-id="'+id+'"]')||$('fixCard');if(x)x.scrollIntoView({block:'center'})},40)}
function trashGroup(id,then){var g=S.groupOf(id);if(!g)return;
  if(!confirm('「'+g.title+'」 기록 '+g.items.length+'건을 폐기할까요?\n진행 중 목록·통계에서 빠져요. 원래 기록은 남아 있어 「보완한 항목 보기」에서 되살릴 수 있어요.'))return;
  S.discardSuspect(id);toast('폐기했어요 · 되살리기는 보완·설정에서');then()}
function drow(it){var op=!!st.open['d'+it.id],sus=st.sus&&st.sus[it.id];
  return '<div class="drow'+(op?' open':'')+'" data-id="'+it.id+'"><button type="button" class="dtb"><span class="dn">'+esc(it.title)+(it.status==='위임'?' <em class="dlg8">위임</em>':'')+'</span>'+
    '<span class="dm">'+esc(mdt(it.doneAt))+' 완료 · '+(sus?'<em class="needfix">시간 보완 필요</em>':'소요 <b>'+fmtH(S.durH(it))+'</b>'+defTag(it))+'</span></button>'+
    (op?'<div class="pdet"><div class="meta"><span class="chip'+(S.isActiveCat(it.cat)?'':' gone')+'">'+esc(it.cat)+'</span>'+(it.sub?'<span>'+esc(it.sub)+'</span>':'')+'<span>시작 '+esc(mdt(it.start))+'</span></div>'+
      '<div class="pbtns"><button type="button" class="mini" data-act="reopen">다시 열기</button><button type="button" class="mini" data-act="ed">수정</button></div></div>':'')+'</div>'}
function rProj(){syncSampleBtn();st.sus=S.suspectIds();
  var all=openItems(),hold=all.filter(function(it){return it.status==='보류'}).sort(byStartDesc),act=all.filter(function(it){return it.status!=='보류'}).sort(byStartDesc);
  /* v35: 우선순위 숫자가 작을수록 위로, 미설정은 아래(기존 순서), 같은 숫자는 기존 순서 */
  var priSort=byPri(function(x){return priOf(x.items?x.items[0]:x)});act=priSort(act);hold=priSort(hold);
  var done=S.liveItems().filter(function(it){return S.isDone(it)&&!S.isJoined(it)}).sort(byDoneDesc),td=S.today(),tdn=done.filter(function(it){return S.dOf(it.doneAt)===td}).length;
  var x=d(td);$('pSub').textContent=(x.getMonth()+1)+'월 '+x.getDate()+'일 ('+WD[x.getDay()]+') · 진행 중 '+(act.length+S.suspects().length)+'건 · 오늘 완료 '+tdn+'건';
  var SG=priSort(S.suspects());$('pOpenN').textContent=act.length+SG.length;drawCats();
  $('pList').innerHTML=(act.length?act.map(pcard).join(''):(SG.length?'':'<div class="card"><div class="empty">진행 중인 프로젝트가 없어요. 위에서 이름만 적고 추가해 주세요.</div></div>'))+
    (SG.length?'<div class="sush">보완 필요 '+SG.length+'건 <span>예전 기록 · 2주 안에 다시 나온 업무</span></div>'+SG.map(scard).join(''):'');
  var ho=false;try{ho=localStorage.getItem('workreporter.holdOpen')==='1'}catch(e){}
  $('pHold').innerHTML=hold.length?'<div class="card grp hold'+(ho?' open':'')+'"><button type="button" class="ct holdTog" id="holdTog" aria-expanded="'+ho+'"><span class="gt"><i style="background:'+STC['보류']+'"></i>보류 <em>'+hold.length+'건</em> <b class="car">'+(ho?'▾':'▸')+'</b></span><span>달성률 계산은 그대로</span></button></div>'+(ho?hold.map(pcard).join(''):''):'';
  var lim=st.doneN;
  var dOpen=flag('workreporter.doneOpen',true);$('pDoneCard').classList.toggle('fold',!dOpen);$('pDoneTog').textContent=dOpen?'숨기기 ▴':'펼치기 ▾ · '+done.length+'건';$('pDoneTog').setAttribute('aria-expanded',String(dOpen));
  $('pDone').hidden=!dOpen;
  $('pDone').innerHTML=!dOpen?'':done.length?done.slice(0,lim).map(drow).join('')+moreBar('p',done.length,Math.min(lim,done.length),10,'건'):'<div class="empty">100을 누르면 여기에 쌓여요</div>';
  if($('holdTog'))$('holdTog').onclick=function(){try{localStorage.setItem('workreporter.holdOpen',ho?'0':'1')}catch(e){}rProj()};
  bindMore('p',function(){st.doneN+=10;rProj()},function(){st.doneN=10;rProj();$('pDoneCard').scrollIntoView({block:'start'})});
  [].forEach.call(document.querySelectorAll('#projects .pc'),function(c){var id=c.dataset.id;
    c.querySelector('.ptog').onclick=function(){st.open[id]=!st.open[id];rProj()};
    c.querySelector('.pn').onclick=function(){st.open[id]=!st.open[id];rProj()};
    [].forEach.call(c.querySelectorAll('[data-q]'),function(b){b.onclick=function(){var v=+b.dataset.q,it=S.get(id);if(!it||it.progress===v)return;
      var r=S.update(id,{progress:v},nowDT());if(r&&r.item&&S.isDone(r.item)){delete st.open[id];toast('완료! '+mdt(r.item.doneAt)+' · 소요 '+fmtH(S.durH(r.item)))}else toast(v+'%로 기록했어요');rProj()}});
    [].forEach.call(c.querySelectorAll('[data-act]'),function(b){b.onclick=function(){var a=b.dataset.act,it=S.get(id);
      if(a==='ed')return openEd(id);
      if(a==='dele'){S.update(id,{status:'위임'},nowDT());toast('위임 처리 · 완료로 계산해요');rProj()}
      if(a==='hold'){S.update(id,{status:it.status==='보류'?(it.progress>0?'진행 중':'진행 전'):'보류'},nowDT());rProj()}}})});
  [].forEach.call(document.querySelectorAll('#projects .pc.sus'),function(c){var id=c.dataset.gid;
    c.querySelector('.ptog').onclick=function(){st.open['s'+id]=!st.open['s'+id];rProj()};
    [].forEach.call(c.querySelectorAll('[data-act=gofix]'),function(b){b.onclick=function(ev){ev.stopPropagation();goFix(id)}});
    if(c.querySelector('[data-act=trash]'))c.querySelector('[data-act=trash]').onclick=function(){trashGroup(id,rProj)};
    [].forEach.call(c.querySelectorAll('[data-q]'),function(b){b.onclick=function(){var v=+b.dataset.q,g=S.groupOf(id);if(!g)return;
      if(v===100){if(!confirm('「'+g.title+'」을 지금 완료로 기록할까요?\n시작 '+mdt(g.items[0].start)+' → 지금 완료. 시각을 직접 넣으려면 보완·설정 탭에서 입력해 주세요.'))return;
        var r=S.resolveSuspect(id,g.items[0].start,nowDT());if(r.error){toast('완료하지 못했어요');return}toast('보완 완료 · 소요 '+fmtH(S.durH(r.item)))}
      else{S.continueSuspect(id,v,nowDT());toast('이어진 프로젝트로 진행해요 · '+v+'%')}
      delete st.open['s'+id];rProj()}})});
  [].forEach.call(document.querySelectorAll('#pDone .drow'),function(r){var id=r.dataset.id;
    r.querySelector('.dtb').onclick=function(){st.open['d'+id]=!st.open['d'+id];rProj()};
    [].forEach.call(r.querySelectorAll('[data-act]'),function(b){b.onclick=function(){if(b.dataset.act==='ed')return openEd(id);
      var x=S.toggle(id,nowDT());delete st.open['d'+id];toast('다시 열었어요 · '+(x&&x.item?x.item.progress:0)+'%');rProj()}})});
  bindPri();
  anim('projects');
}
// 경과 시간은 30초마다 다시 계산 (화면 전체를 다시 그리지 않음)
setInterval(function(){if(st.view!=='projects')return;[].forEach.call(document.querySelectorAll('[data-el]'),function(s){var it=S.get(s.dataset.el);if(it)s.textContent=elTxt(it)});
  [].forEach.call(document.querySelectorAll('[data-sel]'),function(s){var it=S.get(s.dataset.sel);if(it)s.textContent=fmtH(S.hoursBetween(it.start,nowDT()))+' 경과'})},30000);
function drawCats(){var l=S.catList();if(l.indexOf(st.addCat)<0)st.addCat=l[0];
  $('catCur').textContent=st.addCat;$('catBox').hidden=!st.catOpen;$('catTog').setAttribute('aria-expanded',String(!!st.catOpen));$('catTogTx').textContent=st.catOpen?'숨기기 ▴':'펼치기 ▾';
  seg($('addCats'),l,st.addCat,function(v){st.addCat=v;try{localStorage.setItem('workreporter.lastCat',v)}catch(e){}drawCats()});
  $('addCats').insertAdjacentHTML('beforeend','<b role="button" class="catEdit" id="catEditGo" aria-label="분류 편집">✎ 편집</b>');
  var ec=$('wrEmptyCat');   // v28: 분류가 하나도 없으면 첫 분류 만들기 안내
  if(!l.length){if(!ec){ec=document.createElement('div');ec.id='wrEmptyCat';ec.className='wr-empty-cat';var cb=$('catBox');cb.parentNode.insertBefore(ec,cb)}
   var isGuest=!!(S.inMem&&S.inMem())&&!(window.CloudSync&&CloudSync.authState&&CloudSync.authState().user);   // v29: 둘러보기(로그인 전)에서만
   ec.innerHTML='<b>아직 분류가 없어요</b><small>내 업무에 맞는 분류를 직접 만들어 보세요.<br>분류를 고르면 업무를 나눠서 볼 수 있어요.</small><button type="button" id="wrEmptyCatBtn">+ 첫 분류 만들기</button>'+(isGuest?'<button type="button" class="wr-empty-sample" id="wrEmptySampleBtn">🧪 예시 데이터 보기</button>':'');
   ec.hidden=false;$('catCur').textContent='없음';
   $('wrEmptyCatBtn').onclick=function(){if(window.WRGate&&WRGate.mode()!=='user'){WRGate.askLogin();return}catDialog('add','')};
   if(isGuest&&$('wrEmptySampleBtn'))$('wrEmptySampleBtn').onclick=function(){WRGate.toggleSample()}}
  else if(ec)ec.hidden=true;
  $('catEditGo').onclick=function(){if(window.WRSettings&&WRSettings.openRow){WRSettings.openRow('cat');return}show('data');setTimeout(function(){var c=$('catCard');if(c)c.scrollIntoView({block:'start'})},30)}}
function autosize(t){t.style.height='auto';t.style.height=Math.max(42,t.scrollHeight+2)+'px'}

/* 수정 시트 */
function openEd(id){var it=S.get(id);if(!it)return;st.ed={id:id,status:it.status,cat:it.cat,progress:it.progress};
  $('edText').value=it.title;$('edSub').value=it.sub||'';$('edStart').value=it.start||'';$('edDue').value=it.due||'';$('edDone').value=it.doneAt||'';$('edMemo').value=it.memo||'';
  var hh=it.hist||[];$('edHist').innerHTML=(hh.length>8?'<i>앞 '+(hh.length-8)+'일 …</i>':'')+hh.slice(-8).map(function(h){return '<span>'+md(h.d)+' <b>'+h.p+'%</b> '+h.s+'</span>'}).join('<i>→</i>')+(it.legacyIds&&it.legacyIds.length>1?'<div class="hnote">예전 기록 '+it.legacyIds.length+'줄을 한 건으로 합쳤어요</div>':'');
  $('edResume').hidden=!it.until;drawEd();$('sheetBg').hidden=false;autosize($('edMemo'))}
function drawEd(){var s=st.ed;
  seg($('edStatus'),S.STATUSES,s.status,function(v){s.status=v;if(v==='완료')s.progress=100;else if(v==='진행 전')s.progress=0;else if(v!=='위임'&&s.progress>=100){var it0=S.get(s.id);s.progress=it0&&S.isDone(it0)?S.preOf(it0).p:90}
    if((v==='완료'||v==='위임')&&!$('edDone').value)$('edDone').value=nowDT();if(!(v==='완료'||v==='위임'))$('edDone').value='';drawEd()});
  var el=S.catList();if(el.indexOf(s.cat)<0)el=el.concat([s.cat]); // 지운 분류의 예전 기록도 그대로 고를 수 있게
  seg($('edCats'),el,s.cat,function(v){s.cat=v;drawEd()},function(v){return esc(v)+(S.isActiveCat(v)?'':' <small>(이전 분류)</small>')});
  $('edProg').value=s.progress;$('edPv').textContent=s.progress+'%';
  seg($('edProgQ'),['0','25','50','75','100'],String(s.progress),function(v){setProg(+v)});
  [].forEach.call($('edProgQ').children,function(b){b.textContent=b.dataset.v+'%'});
  $('edDoneRow').style.display=s.status==='완료'||s.status==='위임'?'block':'none';
}
function setProg(v){var s=st.ed;s.progress=v;if(v>=100){if(s.status!=='위임')s.status='완료';if(!$('edDone').value)$('edDone').value=nowDT()}
  else{if(s.status==='완료'||s.status==='위임'){s.status=v>0?'진행 중':'진행 전';$('edDone').value=''}else if(v>0&&s.status==='진행 전')s.status='진행 중';else if(v===0&&s.status==='진행 중')s.status='진행 전'}drawEd()}
function closeEd(){$('sheetBg').hidden=true;st.ed=null}

/* ---------- 집계 공통 ---------- */
function kpis(el,items){el.innerHTML=items.map(function(i){var v=i[0],dec=String(v).indexOf('.')>=0?1:0;return '<div class="kpi"><div class="n">'+(i[3]||'')+N(v,{dec:dec,suf:i[2]})+'</div><div class="l">'+i[1]+'</div></div>'}).join('')}
function bars(el,items){
  var max=Math.max.apply(null,items.map(function(i){return i.total}).concat([1]));
  el.innerHTML=items.map(function(i,k){var h=i.total?Math.max(6,i.total*100/max):0,hd=i.total?Math.min(100,i.done*100/i.total):0,dl=k*60;
    return '<div class="bar'+(i.total?'':' zero')+'"><span class="v">'+(i.total?N(i.total):'')+'</span><i data-a="h" data-v="'+h.toFixed(2)+'" data-d="'+dl+'" style="height:'+h.toFixed(2)+'%">'+(i.total?'<em data-a="h" data-v="'+hd.toFixed(2)+'" data-d="'+(dl+120)+'" style="height:'+hd.toFixed(2)+'%"></em>':'')+'</i><span class="x">'+i.x+'</span></div>'}).join('');
}
function catRows(el,R){
  var m=R.byCat.filter(function(c){return c.total||S.isActiveCat(c.cat)}),t=R.list.length;m.sort(function(a,b){return b.total-a.total});
  el.innerHTML=t?m.map(function(c,k){var w=(c.total*100/t).toFixed(2);return '<div class="hb"><span>'+esc(c.cat)+oldMark(c.cat)+'</span><span class="t"><i data-a="w" data-k="hb'+esc(c.cat)+'" data-v="'+w+'" data-d="'+(k*50)+'" style="width:'+w+'%;background:'+ccOf(c.cat)+'"></i></span><span class="r">'+N(c.total)+'건</span></div>'}).join(''):'<div class="empty">기록 없음</div>';
}
function avgTxt(R){return R.nDone?(R.avgH<24?[+(R.avgH).toFixed(1),'시간']:[+(R.avgH/24).toFixed(1),'일']):[0,'일']}
function weekDone(R,b){return R.list.filter(function(it){var s=S.at(it,b).s;return (s==='완료'||s==='위임')&&S.isDone(it)}).sort(function(x,y){return String(x.doneAt).localeCompare(String(y.doneAt))})}
function doneList(R,b,lim){var l=weekDone(R,b);
  var sus=S.suspectIds();return l.length?'<ul class="note">'+l.slice(0,lim).map(function(it){return '<li>'+esc(it.title)+' <span class="dim">'+md(it.doneAt)+' · '+(sus[it.id]?'<em class="needfix">시간 보완 필요</em>':dur(S.durH(it)))+(it.status==='위임'?' · 위임':'')+'</span></li>'}).join('')+'</ul>'+(l.length>lim?'<div class="small" style="margin-top:4px">외 '+(l.length-lim)+'건</div>':''):'<div class="empty">완료한 업무가 없어요</div>'}
// v34: 진행 중인 업무 — 그 주 일요일 기준 상태가 '진행 중'인 업무만 (보류·진행 전·완료·위임·폐기·예전 기록 제외), 시작 순서는 기간 집계 순서 그대로
function weekOpen(R,b){return R.list.filter(function(it){return !it.until&&S.at(it,b).s==='진행 중'})}
// 경과 시간: 완료 카드의 소요 시간과 같은 전체 시간(시작~끝). 이번 주는 지금 시각까지, 지난 주는 그 주 일요일 24:00까지, 아직 시작 전이면 0
function openElapsed(it,a){var sun=S.addDays(a,6),t=S.today(),end=sun<t?S.addDays(sun,1)+'T00:00':(S.startD(it)>t?it.start:t+'T'+S.nowHM());return S.hoursBetween(it.start,end)}
function openCard(R,a,b,lim){var l=weekOpen(R,b);return l.length?'<ul class="note">'+l.slice(0,lim).map(function(it){return '<li>'+esc(it.title)+' ('+S.at(it,b).p+'%) <span class="dim">'+md(it.start)+' · '+dur(openElapsed(it,a))+'</span></li>'}).join('')+'</ul>'+(l.length>lim?'<div class="small" style="margin-top:4px">외 '+(l.length-lim)+'건</div>':''):'<div class="empty">진행 중인 업무가 없어요</div>'}
function openList(R,a,b,lim){var prev=S.addDays(a,-1),l=R.list.filter(function(it){var s=S.at(it,b).s;return !(s==='완료'||s==='위임')});
  l=l.map(function(it){var e=S.at(it,b),f=S.startD(it)>prev?{p:0}:S.at(it,prev);return {it:it,e:e,g:e.p-f.p}}).sort(function(x,y){return y.e.p-x.e.p});
  return l.length?l.slice(0,lim).map(function(o){return '<div class="orow"><span class="ot">'+esc(o.it.title)+(o.it.until?' <span class="dim">(예전 기록)</span>':'')+'</span><span class="'+(o.e.s==='보류'?'prog':'dim')+'">'+o.e.s+'</span>'+pbar(o.e.p,'o'+o.it.id)+'<span class="gn">'+(o.g>0?'+'+o.g+'%p':'–')+'</span></div>'}).join('')+(l.length>lim?'<div class="small" style="margin-top:4px">외 '+(l.length-lim)+'건</div>':''):'<span class="empty">없어요</span>'}
function weekOf(mon){var th=S.addDays(mon,3),t=d(th);return {m:t.getMonth()+1,n:Math.ceil(t.getDate()/7)}}

/* ---------- 주간 (v13: 달성률 링을 주간으로, 상단 6칸·진행 중 목록은 숨김) ---------- */
function rWeek(){
  var a=st.week,days=[];for(var i=0;i<7;i++){var s=S.addDays(a,i);if(i<5||S.touchDays(s,s).length)days.push(s)}
  var b=days[days.length-1],wk=weekOf(a),cur=a===S.monday(S.today()),R=S.stats(a,S.addDays(a,6)),c=R.c;
  $('wTitle').textContent=cur?'이번 주':(a===S.addDays(S.monday(S.today()),-7)?'지난주':wk.m+'월 '+wk.n+'주차');
  $('wSub').textContent=wk.m+'월 '+wk.n+'주차 · '+md(a)+' ~ '+md(b);
  // 보류(숨김): 예전 상단 6칸 — 다시 보이려면 index.html의 hidden만 빼면 돼요
  // var av=avgTxt(R);kpis($('wKpis'),[[c.total,'업무','건'],[R.rate,'달성률','%'],[c.done,'완료·위임','건']]);kpis($('wKpis2'),[[c['진행 중'],'진행 중','건'],[R.moved,'진척 있었던 업무','건'],[av[0],'평균 소요',av[1]]]);
  $('wRing').innerHTML=ringSVG(R.rate);
  $('wBig').innerHTML=N(c.done)+'<small> / '+c.total+'건 완료</small>';
  $('wKv').innerHTML='진행 중 '+c['진행 중']+' · 진행 전 '+c['진행 전']+(c['보류']?' · 보류 '+c['보류']:'')+(c['위임']?'<br>위임 '+c['위임']+'건은 완료로 계산':'');
  var order=['완료','위임','진행 중','보류','진행 전'],tot=c.total;
  $('wStack').innerHTML=tot?order.map(function(s){var w=c[s]?(c[s]*100/tot).toFixed(2):0;return '<i data-a="w" data-k="st'+s+'" data-v="'+w+'" style="width:'+w+'%;background:'+STC[s]+'"></i>'}).join(''):'';
  $('wLeg').innerHTML=order.filter(function(s){return c[s]}).map(function(s){return '<span><i style="background:'+STC[s]+'"></i>'+s+' '+c[s]+'</span>'}).join('');
  bars($('wBars'),days.map(function(s){var l=S.liveItems().filter(function(it){return S.touched(it,s)});
    return {x:WD[d(s).getDay()],total:l.length,done:l.filter(function(it){return S.isDone(it)&&S.dOf(it.doneAt)===s}).length}}));
  catRows($('wCats'),R);
  $('wDone').innerHTML=doneList(R,S.addDays(a,6),6);
  $('wOpen').innerHTML=openCard(R,a,S.addDays(a,6),6);
  anim('weekly');
}
function copyText(t){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise(function(res,rej){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy')?res():rej()}catch(e){rej(e)}ta.remove()});
}

/* ---------- 월간 (v13: 상단 6칸·날짜별 처리율 제거 → 프로젝트별 월 최종 소요 시간) ---------- */
// 그날 손댄(진척·완료한) 업무 중 그날 기준 완료·위임 비율 (v14: 날짜별 처리율 복원)
function dayRate(s){var l=S.liveItems().filter(function(it){return S.touched(it,s)}),n=l.filter(function(it){return S.isDone({status:S.at(it,s).s})}).length;return l.length?Math.round(n*100/l.length):0}
function heat(p){return p<=40?0:p<=70?1:p<=90?2:3}
// v15: 이 달에 완료한 업무 + 이 달에 진행 중이던 업무. 바 = 진행도(완료·위임 100%, 진행 중은 현재 %), 같은 이름은 한 줄로 묶어 평균 진행도
function monthActive(it,a,b){var sd=S.startD(it);if(!sd||sd>b)return false;var t=S.today();if(sd>=a)return true;if(a<=t&&t<=b)return true;return (it.hist||[]).some(function(h){return h.d>=a&&h.d<=b})}
function monthProjects(a,b){var g={},sus=S.suspectIds(),now=nowDT();monthProjects.skip=0;
  S.liveItems().forEach(function(it){if(S.isJoined(it))return;var dn=S.isDone(it);
    if(sus[it.id]){if(dn){var d0=S.dOf(it.doneAt);if(d0>=a&&d0<=b)monthProjects.skip++}return}
    if(dn){var dd=S.dOf(it.doneAt);if(dd<a||dd>b)return}else if(!monthActive(it,a,b))return;
    var k=S.tkey(it.title,'');var o=g[k]=g[k]||{title:it.title,cat:it.cat,n:0,h:0,last:'',first:'',def:0,ids:[],nd:0,na:0,ps:0,eh:0,act:null,dlg:0,pri:null,priDone:null};
    /* v35: 묶음 우선순위 = 진행 중인 건의 우선순위(여럿이면 가장 작은 숫자), 진행 중인 건이 없으면 완료 건의 우선순위 */
    var pv=priOf(it);if(pv){if(dn){if(o.priDone==null||pv<o.priDone)o.priDone=pv}else if(o.pri==null||pv<o.pri)o.pri=pv}
    var key=dn?String(it.doneAt):String(it.start||'');if(!o.first||key<o.first)o.first=key;o.n++;o.ids.push(it.id);
    if(dn){o.nd++;o.ps+=100;o.h+=S.durH(it);if(isDef(it))o.def++;if(it.status==='위임')o.dlg++;if(String(it.doneAt)>o.last){o.last=it.doneAt;o.title=it.title;o.cat=it.cat}}
    else{o.na++;o.ps+=Math.max(0,Math.min(99,+it.progress||0));var e=S.startD(it)>S.today()||String(it.start)>now?0:S.spentH(it);o.eh+=e;if(!o.act||String(it.start)>String(o.act.start))o.act=it;if(!o.last){o.title=it.title;o.cat=it.cat}}});
  return Object.keys(g).map(function(k){var o=g[k];o.p=o.na?Math.round(o.ps/o.n):100;o.done=!o.na;if(o.pri==null)o.pri=o.priDone;o.t=o.h+o.eh;o.eff=o.t>0?o.p/o.t:null;return o})}
function fmtEff(v){if(v>=100)return String(Math.round(v));var t=v>=10?v.toFixed(1):v.toFixed(2);return t.replace(/0+$/,'').replace(/\.$/,'')}
function rMonth(){
  var ym=st.month,y=+ym.slice(0,4),m=+ym.slice(5,7),last=new Date(y,m,0).getDate(),a=ym+'-01',b=ym+'-'+S.pad(last),R=S.stats(a,b),rd=S.touchDays(a,b),rec={};rd.forEach(function(x){rec[x]=1});
  $('mTitle').textContent=(y!==new Date().getFullYear()?y+'년 ':'')+m+'월';
  $('mSub').textContent=rd.length?y+'.'+S.pad(m)+'.'+rd[0].slice(8)+' ~ '+S.pad(m)+'.'+rd[rd.length-1].slice(8)+' · 근무 '+rd.length+'일':y+'.'+S.pad(m)+' · 기록 없음';
  var h=WD.slice(1).concat(['일']).map(function(w){return '<span>'+w+'</span>'}).join(''),start=1;
  while(start<=last&&S.isWeekend(ym+'-'+S.pad(start))&&!rec[ym+'-'+S.pad(start)])start++;
  var off=(d(ym+'-'+S.pad(start)).getDay()+6)%7;for(var k0=0;k0<off;k0++)h+='<s></s>';
  for(var i=start;i<=last;i++){var s0=ym+'-'+S.pad(i);
    if(rec[s0]){var p0=dayRate(s0),lv=heat(p0),tx=P.HTX[lv];h+='<s data-a="heat" data-k="c'+i+'" data-from="'+HEAT[0]+'" data-to="'+HEAT[lv]+'" data-d="'+(i*14)+'" data-tx="'+tx+'" data-txf="'+P.HTXF+'" style="background:'+HEAT[lv]+';color:'+tx+'" title="'+p0+'%">'+i+'</s>'}
    else h+='<s style="color:'+P.EMPTY+'">'+i+'</s>'}
  $('mCal').innerHTML=h;
  $('mHeatLeg').innerHTML=['0~40%','41~70%','71~90%','91% 이상'].map(function(t,k){return '<span><i style="background:'+HEAT[k]+'"></i>'+t+'</span>'}).join('');
  var L=monthProjects(a,b),sum=L.reduce(function(s,o){return s+o.h},0),cnt=L.reduce(function(s,o){return s+o.nd},0),act=L.reduce(function(s,o){return s+o.na},0);
  /* v35 정렬 (카드 하단 버튼 4개)
     pri  우선순위 순: 우선순위 숫자가 작을수록 위, 미설정은 아래
     prog 진행률 순: 진행률이 낮은 순 (먼저 챙겨야 할 업무가 위)
     time 소요시간 순: 소요 시간이 큰 순 (기존 「소요 시간 순」과 같음, 기본값)
     eff  진행률 / 소요시간 순: 진행률(%) ÷ 소요 시간(시간) 값이 작을수록 위. 소요 시간 0(계산 불가)은 맨 아래 */
  var ord=L.slice(),idx={get:function(o){return ord.indexOf(o)}};
  var tie=function(p,q){return (q.h+q.eh)-(p.h+p.eh)||idx.get(p)-idx.get(q)};
  /* v36: 선택된 버튼을 한 번 더 누르면 역순(st.mRev). 값이 없는 항목(우선순위 미설정 · 소요 0시간)은 역순에서도 맨 아래, 같은 값의 순서는 기본과 같게 */
  var rv=st.mRev?-1:1;
  var SORTS={pri:['우선순위 순',function(p,q){if((p.pri==null)!==(q.pri==null))return p.pri==null?1:-1;return (p.pri!=null&&p.pri!==q.pri)?rv*(p.pri-q.pri):tie(p,q)}],
    prog:['진행률 순',function(p,q){return rv*(p.p-q.p)||tie(p,q)}],
    time:['소요시간 순',function(p,q){return rv*((q.h+q.eh)-(p.h+p.eh))||idx.get(p)-idx.get(q)}],
    eff:['진행률 / 소요시간 순',function(p,q){if((p.eff==null)!==(q.eff==null))return p.eff==null?1:-1;return (p.eff!=null&&p.eff!==q.eff)?rv*(p.eff-q.eff):tie(p,q)}]};
  if(!SORTS[st.mSort])st.mSort='time';L.sort(SORTS[st.mSort][1]);
  $('mProjSum').textContent=L.length?'완료 '+cnt+'건'+(act?' · 진행 중 '+act+'건':'')+' · 합계 '+fmtH(sum):'';
  var sk=monthProjects.skip;
  $('mSort').innerHTML='<div class="msort-b">'+['pri','prog','time','eff'].map(function(v){return '<button type="button" class="'+(v===st.mSort?'on':'')+'" data-ms="'+v+'" aria-pressed="'+(v===st.mSort)+'">'+SORTS[v][0]+'</button>'}).join('')+'</div>';
  [].forEach.call($('mSort').querySelectorAll('[data-ms]'),function(b){b.onclick=function(){var v=b.dataset.ms;if(st.mSort===v)st.mRev=!st.mRev;else{st.mSort=v;st.mRev=false}st.mN=10;Anim.reset('monthly');rMonth()}   /* v36: 같은 버튼 재클릭 = 역순 전환, 다른 버튼 = 그 버튼의 기본 방향 */});
  var lim=st.mN;
  $('mProj').innerHTML=L.length?L.slice(0,lim).map(function(o,k){var w=o.p,meta=esc(S.catShort(o.cat)),T=o.h+o.eh;
    if(o.done)meta+=' · 최근 완료 '+esc(mdt(o.last))+(o.n>1?' · '+o.n+'건':'');
    else{var el=o.act&&(S.startD(o.act)>S.today()||String(o.act.start)>nowDT())?'시작 전':fmtH(o.eh)+' 경과';
      meta+=(o.nd?' · 완료 '+o.nd+'건 · 진행 중 '+o.na+'건':' · 시작 '+esc(mdt(o.act.start)))+' · <span class="mpe">'+el+'</span>'+(o.nd?' · 완료 '+fmtH(o.h):'')}
    if(o.def)meta+=' · 기본 2시간 '+o.def+'건 포함';
    var effTx=o.eff==null?'—':fmtEff(o.eff);
    var stats='<div class="mps"><span class="mpsb'+(o.pri?' on':'')+'"><small>우선순위</small><b>'+(o.pri?o.pri:'—')+'</b></span>'+
      '<span class="mpsb'+(o.done?'':' run')+'"><small>진행률</small><b>'+o.p+'%'+(o.done&&o.dlg===o.n?' <i>위임</i>':'')+'</b></span>'+
      '<span class="mpsb"><small>소요시간</small><b>'+(T>0?fmtH(T):'0분')+'</b></span>'+
      '<span class="mpsb eff'+(st.mSort==='eff'?' hi':'')+'" title="진행률 ÷ 소요시간"><small>진행률/시간</small><b>'+effTx+'</b></span></div>';
    return '<div class="mp'+(o.done?'':' run')+'" data-p="'+o.p+'" data-t="'+T.toFixed(3)+'" data-pri="'+(o.pri||'')+'" data-eff="'+(o.eff==null?'':o.eff.toFixed(4))+'"><div class="mpt"><span class="mpn">'+(o.pri?'<em class="mpri" aria-label="우선순위 '+o.pri+'">'+o.pri+'</em>':'')+esc(o.title)+(o.n>1?' <em class="cnt">×'+o.n+'</em>':'')+'</span></div>'+
      stats+'<div class="mpm">'+meta+'</div>'+
      '<i class="mpb"><b data-a="w" data-k="mp'+k+'" data-v="'+w+'" data-d="'+(k*40)+'" style="width:'+w+'%;background:'+ccOf(o.cat)+'"></b></i></div>'}).join('')+
    moreBar('m',L.length,Math.min(lim,L.length),10,'개'):'<div class="empty">이 달에 완료하거나 진행한 프로젝트가 없어요</div>';
  if(sk)$('mProj').insertAdjacentHTML('beforeend','<button type="button" class="fixnote" data-go2="data">시간 보완이 필요한 예전 기록 '+sk+'건은 빠져 있어요 · 보완하기 ›</button>');
  [].forEach.call($('mProj').querySelectorAll('[data-go2]'),function(b){b.onclick=function(){if(window.WRSettings&&WRSettings.openRow){WRSettings.openRow('fix');return}show('data')}});
  bindMore('m',function(){st.mN+=10;rMonth()},function(){st.mN=10;rMonth();$('mProjCard').scrollIntoView({block:'start'})});
  var w=S.monday(a),items=[],n=1;
  while(w<=b){var s1=w<a?a:w,e1=S.addDays(w,6)>b?b:S.addDays(w,6),hasWd=false;
    for(var q=s1;q<=e1;q=S.addDays(q,1))if(!S.isWeekend(q))hasWd=true;
    var W=S.stats(s1,e1);if(hasWd){items.push({x:n+'주',total:W.c.total,done:W.c.done});n++}
    w=S.addDays(w,7)}
  bars($('mBars'),items);
  var cm=R.byCat.filter(function(c){return c.total}).sort(function(p,q){return q.total-p.total}),t=R.list.length;
  $('mStack').innerHTML=cm.map(function(c){var w=(c.total*100/t).toFixed(2);return '<i data-a="w" data-k="ms'+esc(c.cat)+'" data-v="'+w+'" style="width:'+w+'%;background:'+ccOf(c.cat)+'"></i>'}).join('');
  $('mLeg').innerHTML=cm.length?cm.map(function(c){return '<span><i style="background:'+ccOf(c.cat)+'"></i>'+esc(S.catShort(c.cat))+(S.isActiveCat(c.cat)?'':' (이전 분류)')+' '+Math.round(c.total*100/t)+'%</span>'}).join(''):'<span>기록 없음</span>';
  anim('monthly');
}
function monthDoc(){
  var r;try{r=Report.build(st.month)}catch(err){console.error(err);toast('보고서를 만들지 못했어요');return}
  if(!r){toast('이 달 기록이 없어요');return}
  download(r.name,r.blob,r.blob.type);toast('월간 보고서를 내려받았어요');
}
function profileLoad(){var p=Report.profile();$('pfName').value=p.name||'';$('pfPos').value=p.pos||'';$('pfTeam').value=p.team||''}
function profileSave(){Report.profile({name:$('pfName').value.trim(),pos:$('pfPos').value.trim(),team:$('pfTeam').value.trim()})}

/* ---------- 분류 관리 (v12) ---------- */
function rCats(){var a=S.catCfg(),u=S.usedCats(),gone=S.allCats().filter(function(c){return !S.isActiveCat(c)});
  $('catList').innerHTML=a.map(function(c,i){return '<div class="crow" data-c="'+esc(c.name)+'"><i class="cdot" style="background:'+esc(ccOf(c.name))+'"></i><span class="cn">'+esc(c.name)+'<small>기록 '+(u[c.name]||0)+'건</small></span>'+
    '<button type="button" class="cb2" data-act="up" aria-label="위로"'+(i?'':' disabled')+'>↑</button><button type="button" class="cb2" data-act="down" aria-label="아래로"'+(i<a.length-1?'':' disabled')+'>↓</button>'+
    '<button type="button" class="cb2" data-act="ren">이름</button><button type="button" class="cb2 warn" data-act="del"'+(a.length>1?'':' disabled')+'>삭제</button></div>'}).join('');
  $('catGone').innerHTML=gone.length?'<div class="small" style="margin:12px 0 6px">버튼에 없는 분류 · 예전 기록은 그대로 집계돼요</div>'+gone.map(function(c){return '<div class="crow gone" data-c="'+esc(c)+'"><i class="cdot" style="background:'+esc(ccOf(c))+'"></i><span class="cn">'+esc(c)+'<small>기록 '+(u[c]||0)+'건 · 이전 분류</small></span><button type="button" class="cb2" data-act="back">버튼 다시 만들기</button></div>'}).join(''):'';
  [].forEach.call(document.querySelectorAll('#catCard .crow [data-act]'),function(b){b.onclick=function(){var n=b.closest('.crow').dataset.c,act=b.dataset.act,r;
    if(act==='up'||act==='down'){S.catMove(n,act==='up'?-1:1);rCats();drawCats();return}
    if(act==='ren')return catDialog('ren',n);
    if(act==='del')return catDialog('del',n);
    if(act==='back'){r=S.catAdd(n);if(r.error)toast(catErr(r.error));else toast('「'+n+'」 버튼을 다시 만들었어요');rCats();drawCats()}}});
}
function catErr(e){return {empty:'이름을 적어 주세요',dup:'같은 이름의 분류가 이미 있어요',long:'20자 안으로 적어 주세요',last:'분류는 하나 이상 있어야 해요',none:'분류를 찾지 못했어요'}[e]||'바꾸지 못했어요'}
function catDialog(kind,name){var u=S.usedCats()[name]||0;st.cdlg={kind:kind,name:name};
  $('cdTitle').textContent=kind==='add'?'분류 추가':kind==='ren'?'분류 이름 바꾸기':'분류 삭제';
  $('cdIn').hidden=kind==='del';$('cdIn').value=kind==='ren'?name:'';$('cdErr').textContent='';
  $('cdMsg').innerHTML=kind==='add'?'새 업무를 기록할 때 고를 버튼이 생겨요. 이 기기에만 저장돼요.':
    kind==='ren'?'버튼 이름만 바뀌어요. 이미 저장된 기록 '+u+'건은 「'+esc(name)+'」 그대로 남고, 통계에는 「이전 분류」로 따로 보여요.':
    '「<b>'+esc(name)+'</b>」 버튼을 지울까요?<br>지금까지 기록한 <b>'+u+'건</b>은 지워지지 않고 그대로 남아요. 주간·월간·Word 통계에도 계속 나와요.';
  $('cdOk').textContent=kind==='del'?'버튼 삭제':kind==='add'?'추가':'바꾸기';$('cdOk').className=kind==='del'?'warn':'pri';
  $('catDlg').hidden=false;if(kind!=='del')setTimeout(function(){$('cdIn').focus()},30)}
function catDlgOk(){var c=st.cdlg;if(!c)return;
  if(c.kind==='unify'){var u=S.renameMany(c.ids,$('cdIn').value);if(u.error){$('cdErr').textContent='이름을 적어 주세요';return}
    $('catDlg').hidden=true;st.asel={};c.ids.forEach(function(id){var it=S.get(id);if(it)st.asel[S.tkey(it.title,'')]=1});st.cdlg=null;toast(u.done+'건 이름을 「'+u.name+'」(으)로 맞췄어요'+(u.skip?' · 같은 날 겹쳐 '+u.skip+'건 그대로':''));rAvg();return}var v=$('cdIn').value,r=c.kind==='add'?S.catAdd(v):c.kind==='ren'?S.catRename(c.name,v):S.catRemove(c.name);
  if(r.error){$('cdErr').textContent=catErr(r.error);return}
  $('catDlg').hidden=true;st.cdlg=null;toast(c.kind==='add'?'「'+r.name+'」 분류를 추가했어요':c.kind==='ren'?'버튼 이름을 「'+r.name+'」(으)로 바꿨어요':'버튼을 지웠어요 · 기록은 그대로예요');rCats();drawCats()}

/* ---------- 평균 소요 (v13) ---------- */
function nk(t){return String(t||'').replace(/\s+/g,'').toLowerCase()}
function avgGroups(){var g={},sus=S.suspectIds();S.liveItems().forEach(function(it){if(S.isJoined(it))return;var bad=!!sus[it.id];var k=S.tkey(it.title,'');var o=g[k]=g[k]||{k:k,title:it.title,items:[],done:0,h:0,last:''};
  o.items.push(it);if(bad){o.sus=(o.sus||0)+1;return}if(S.isDone(it)){o.done++;o.h+=S.durH(it);if(String(it.doneAt)>o.last){o.last=it.doneAt;o.title=it.title}}else if(!o.last&&String(it.start)>o.last)o.title=it.title});
  return Object.keys(g).map(function(k){return g[k]}).sort(function(a,b){return String(b.last||'').localeCompare(String(a.last||''))||a.title.localeCompare(b.title)})}
function similar(a,b){a=nk(a);b=nk(b);if(!a||!b||a===b)return false;if(a.indexOf(b)>=0||b.indexOf(a)>=0)return Math.min(a.length,b.length)>=2;
  var i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i>=Math.max(3,Math.ceil(Math.min(a.length,b.length)*0.6))}
function qMatch(t,q){var x=nk(t);return String(q||'').split(/\s+/).filter(Boolean).every(function(w){return x.indexOf(w.toLowerCase())>=0})}
function selItems(G){var out=[];G.forEach(function(o){if(st.asel[o.k])out=out.concat(o.items)});return out}
function rAvg(){
  var G=avgGroups(),q=st.aq,F=q?G.filter(function(o){return qMatch(o.title,q)}):G,lim=st.aN;
  Object.keys(st.asel).forEach(function(k){if(!G.some(function(o){return o.k===k}))delete st.asel[k]});
  var sus=S.suspectIds(),sel=G.filter(function(o){return st.asel[o.k]}),its=selItems(G),dn=its.filter(function(it){return S.isDone(it)&&!sus[it.id]}).sort(byDoneDesc),hs=dn.map(S.durH),nsus=its.filter(function(it){return sus[it.id]}).length;
  $('aCount').textContent=(q?'찾은 이름 '+F.length+'개':'이름 '+G.length+'개')+' · 선택 '+sel.length+'개';
  if(!sel.length)$('aHero').innerHTML='<div class="hl">평균 소요 시간</div><div class="hv dim">–</div><div class="small">아래에서 프로젝트를 찾아 골라 주세요. 이름이 조금 달라도 함께 고르면 <b>한 프로젝트</b>로 계산해요.</div>';
  else{var avg=hs.length?hs.reduce(function(s,x){return s+x},0)/hs.length:0,sum=hs.reduce(function(s,x){return s+x},0);
    $('aHero').innerHTML='<div class="hl">평균 소요 시간 <span>'+esc(sel[0].title)+(sel.length>1?' 외 '+(sel.length-1)+'개 이름':'')+'</span></div>'+
      '<div class="hv">'+(hs.length?fmtH(avg):'–')+'</div>'+
      '<div class="hk"><span>완료 <b>'+dn.length+'건</b></span><span>최소 <b>'+(hs.length?fmtH(Math.min.apply(null,hs)):'–')+'</b></span><span>최대 <b>'+(hs.length?fmtH(Math.max.apply(null,hs)):'–')+'</b></span><span>합계 <b>'+(hs.length?fmtH(sum):'–')+'</b></span></div>'+
      (its.length-dn.length-nsus>0?'<div class="small">진행 중 '+(its.length-dn.length-nsus)+'건은 아직 끝나지 않아 평균에서 빠져요</div>':'')+(nsus?'<div class="small">시간 보완이 필요한 예전 기록 '+nsus+'건도 빠져요 (보완·설정 탭)</div>':'')}
  var sug=G.filter(function(o){return !st.asel[o.k]&&sel.some(function(s){return similar(s.title,o.title)})});
  $('aSug').innerHTML=sug.length?'<div class="sug"><span>비슷한 이름</span>'+sug.slice(0,6).map(function(o){return '<b role="button" data-k="'+esc(o.k)+'">+ '+esc(o.title)+'</b>'}).join('')+(sug.length>1?'<b role="button" class="all" data-k="*">모두 함께 선택</b>':'')+'</div>':'';
  $('aList').innerHTML=F.length?F.slice(0,lim).map(function(o){var av=o.done?fmtH(o.h/o.done):'진행 중';
    return '<label class="arow'+(st.asel[o.k]?' on':'')+'"><input type="checkbox" data-k="'+esc(o.k)+'"'+(st.asel[o.k]?' checked':'')+'><span class="an">'+esc(o.title)+'<small>'+o.items.length+'건'+(o.done?' · 평균 '+av:o.sus?' · 보완 필요':' · '+av)+(o.last?' · 최근 '+esc(md(o.last)):'')+'</small></span></label>'}).join('')+
    moreBar('a',F.length,Math.min(lim,F.length),30,'개'):'<div class="empty">찾는 이름이 없어요</div>';
  $('aSelCard').hidden=!sel.length;
  $('aSel').innerHTML=its.slice().sort(function(a,b){return String(b.doneAt||b.start).localeCompare(String(a.doneAt||a.start))}).map(function(it){return '<button type="button" class="srow" data-id="'+it.id+'"><span class="sn">'+esc(it.title)+'<small>'+(sus[it.id]?'시간 보완 필요 · 계산 제외':S.isDone(it)?esc(mdt(it.doneAt))+' 완료':'진행 중 · 계산 제외')+(it.origTitle?' · 원래 이름 「'+esc(it.origTitle)+'」':'')+'</small></span><b>'+(sus[it.id]?'–':S.isDone(it)?fmtH(S.durH(it)):it.progress+'%')+'</b>'+(S.isDone(it)&&!sus[it.id]&&isDef(it)?'<em class="deft">기본</em>':'')+'</button>'}).join('');
  [].forEach.call($('aList').querySelectorAll('input[data-k]'),function(c){c.onchange=function(){if(c.checked)st.asel[c.dataset.k]=1;else delete st.asel[c.dataset.k];rAvg()}});
  [].forEach.call($('aSug').querySelectorAll('[data-k]'),function(b){b.onclick=function(){if(b.dataset.k==='*')sug.forEach(function(o){st.asel[o.k]=1});else st.asel[b.dataset.k]=1;rAvg()}});
  [].forEach.call($('aSel').querySelectorAll('.srow'),function(b){b.onclick=function(){openEd(b.dataset.id)}});
  bindMore('a',function(){st.aN+=30;rAvg()},function(){st.aN=30;rAvg();$('aQ').scrollIntoView({block:'center'})});
  anim('avg');
}
function unifyDialog(){var G=avgGroups(),its=selItems(G);if(!its.length)return;var cnt={};its.forEach(function(it){cnt[it.title]=(cnt[it.title]||0)+1});
  var best=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0];st.cdlg={kind:'unify',ids:its.map(function(it){return it.id})};
  $('cdTitle').textContent='선택 항목 이름 통일';$('cdIn').hidden=false;$('cdIn').value=best;$('cdErr').textContent='';
  $('cdMsg').innerHTML='고른 기록 <b>'+its.length+'건</b>의 프로젝트 이름을 하나로 맞춰요. 분류·시간·진행 기록은 그대로이고, 처음 이름은 백업(JSON)에 「origTitle」로 남아요.';
  $('cdOk').textContent='이름 통일';$('cdOk').className='pri';$('catDlg').hidden=false;setTimeout(function(){$('cdIn').focus()},30)}
/* ---------- 보완·설정: 과거 업무일지 보완 (v13) ---------- */
function dtv(s){return s?String(s).slice(0,16):''}
function rFix(){var F=S.fixSummary(),G=S.suspects(),lim=st.fN;
  $('fixBadge').innerHTML=G.length?'<b class="badge">남은 의심 '+G.length+'건</b>':'<b class="badge ok">모두 보완됨</b>';
  kpis($('fixKpis'),[[F.auto,'자동 2시간','건'],[G.length,'미완료 의심','건'],[F.manual+F.kept,'보완 완료','건']]);
  $('fixList').innerHTML=G.length?'<div class="fxh">미완료 의심 리스트</div>'+G.slice(0,lim).map(function(g){var f=g.items[0],l=g.items[g.items.length-1];
    var end=S.isDone(l)&&l.doneAt>f.start?l.doneAt:g.days[g.days.length-1]+'T18:00';
    return '<div class="fx" data-id="'+g.id+'"><div class="fxt">'+esc(g.title)+' <span class="chip">'+esc(S.catShort(g.cat))+'</span></div>'+
      '<div class="fxd">기록일 '+g.days.map(md).join(' · ')+' <span class="dim">('+g.days.length+'일'+(g.items.length>1?' · '+g.items.length+'건':'')+')</span></div>'+
      '<div class="dt2"><label>시작 일시<input type="datetime-local" class="fxS" value="'+dtv(f.start)+'"></label><label>종료 일시<input type="datetime-local" class="fxE" value="'+dtv(end)+'"></label></div>'+
      '<div class="fxb"><button type="button" class="mini pri" data-act="ok">보완 완료</button><button type="button" class="trash" data-act="trash" aria-label="폐기" title="폐기">'+TRASH+'</button><span class="fxdur"></span></div><div class="cderr"></div></div>'}).join('')+
    moreBar('fix',G.length,Math.min(lim,G.length),5,'건'):'<div class="empty" style="margin-top:8px">미완료 의심 기록이 없어요</div>';
  var RL=S.resolvedList();$('fixDoneTog').textContent=(st.fixDone?'보완한 항목 숨기기':'보완한 항목 보기')+' ('+RL.length+')';$('fixDone').hidden=!st.fixDone;
  $('fixDone').innerHTML=RL.length?RL.map(function(it){return '<div class="fr" data-id="'+it.id+'"><span class="sn">'+esc(it.title)+'<small>'+(it.fix13.discarded?'<em class="tag">폐기함</em> 통계에서 빠짐':it.fix13.cont?'이어서 진행 중으로 바꿈':it.fix13.kept?'따로 끝난 업무로 둠':esc(mdt(it.start))+' → '+esc(mdt(it.doneAt)))+'</small></span><b>'+(it.fix13.discarded||!S.isDone(it)?'–':fmtH(S.durH(it)))+'</b><button type="button" class="mini" data-act="re">'+(it.fix13.discarded?'되살리기':'다시 고치기')+'</button></div>'}).join(''):'<div class="empty">아직 없어요</div>';
  $('fixAuto').textContent=F.off?'자동 2시간 보완 다시 켜기':'자동 2시간 보완 되돌리기 (원래 기록으로)';
  [].forEach.call($('fixList').querySelectorAll('.fx'),function(x){var id=x.dataset.id,sI=x.querySelector('.fxS'),eI=x.querySelector('.fxE'),out=x.querySelector('.fxdur'),err=x.querySelector('.cderr');
    var up=function(){var h=sI.value&&eI.value?S.hoursBetween(sI.value,eI.value):0;out.textContent=sI.value&&eI.value&&eI.value>sI.value?'소요 '+fmtH(h):''};up();sI.oninput=eI.oninput=up;
    x.querySelector('[data-act=ok]').onclick=function(){var r=S.resolveSuspect(id,sI.value,eI.value);
      if(r.error){err.textContent={empty:'시작·종료 일시를 모두 넣어 주세요',order:'종료 일시가 시작보다 늦어야 해요',dup:'같은 날 같은 이름의 기록이 있어요'}[r.error]||'보완하지 못했어요';return}
      toast('보완했어요 · 소요 '+fmtH(S.durH(r.item)));rData()};
    x.querySelector('[data-act=trash]').onclick=function(){trashGroup(id,rData)}});
  [].forEach.call($('fixDone').querySelectorAll('[data-act=re]'),function(b){b.onclick=function(){S.unresolve(b.closest('.fr').dataset.id);toast('의심 목록으로 돌려 놨어요');rData()}});
  bindMore('fix',function(){st.fN+=5;rData()},function(){st.fN=5;rData();$('fixCard').scrollIntoView({block:'start'})});
}
/* ---------- 앱 폰트 (v14, 키 workreporter.font) ---------- */
var FKEY='workreporter.font';
function fontPref(){var k=document.documentElement.getAttribute('data-font')||'system';return (window.WRFONTS||[]).some(function(x){return x.k===k})?k:'system'}
var FFAM={system:'var(--font-sys)',pretendard:'"Pretendard Variable",Pretendard,var(--font-sys)',dodum:'"Gowun Dodum",var(--font-sys)',serif:'"Gowun Batang","Noto Serif KR","AppleMyungjo","Batang",serif',mono:'"Nanum Gothic Coding","D2Coding",ui-monospace,Menlo,Consolas,monospace',sans:'sans-serif'};   /* v35: Sans-serif */
function setAppFont(k){var L=window.WRFONTS||[],f=L.find(function(x){return x.k===k})||L[0];if(!f)return;
  try{localStorage.setItem(FKEY,f.k)}catch(e){}
  document.documentElement.setAttribute('data-font',f.k);if(window.wrLoadFont)wrLoadFont(f.k);
  rFonts();toast('앱 폰트: '+f.n)}
function rFonts(){var cur=fontPref(),L=window.WRFONTS||[];L.forEach(function(f){if(window.wrLoadFont)wrLoadFont(f.k)});
  $('fontList').innerHTML=L.map(function(f){return '<button type="button" class="fopt'+(f.k===cur?' on':'')+'" data-font="'+f.k+'" style="font-family:'+FFAM[f.k].replace(/"/g,'&quot;')+'" aria-pressed="'+(f.k===cur)+'"><b>'+esc(f.n)+'<small>'+esc(f.d)+'</small></b><span>오늘 업무 75% 완료 · 2시간 15분 경과</span></button>'}).join('');
  [].forEach.call($('fontList').querySelectorAll('.fopt'),function(b){b.onclick=function(){setAppFont(b.dataset.font)}})}
var _fontBtn=null;
function closeFontPop(){var p=$('fontPop');if(!p)return;p.hidden=true;
  if(_fontBtn){_fontBtn.classList.remove('on');_fontBtn.setAttribute('aria-expanded','false');_fontBtn=null}}
function openFontPop(btn){var p=$('fontPop');if(!p)return;
  if(!p.hidden&&_fontBtn===btn){closeFontPop();return}
  closeFontPop();_fontBtn=btn;btn.classList.add('on');btn.setAttribute('aria-expanded','true');
  var cur=fontPref(),L=window.WRFONTS||[];L.forEach(function(f){if(window.wrLoadFont)wrLoadFont(f.k)});
  p.innerHTML='<div class="fpop-h">앱 폰트 선택</div>'+L.map(function(f){var on=f.k===cur;
    return '<button type="button" class="fpop-it'+(on?' on':'')+'" role="menuitemradio" aria-checked="'+on+'" data-font="'+f.k+'" style="font-family:'+FFAM[f.k].replace(/"/g,'&quot;')+'"><span><b>'+esc(f.n)+'</b><small>'+esc(f.d)+'</small></span><span class="chk">'+(on?'✓':'')+'</span></button>'}).join('');
  [].forEach.call(p.querySelectorAll('.fpop-it'),function(it){it.onclick=function(){setAppFont(it.dataset.font);closeFontPop()}});
  var r=btn.getBoundingClientRect();
  p.style.top=Math.round(r.bottom+8)+'px';
  p.style.right=Math.max(12,Math.round(window.innerWidth-r.right))+'px';
  p.hidden=false}
function foldKey(k){return k==='cat'?'workreporter.catMgrOpen':'workreporter.fold.'+k}
function foldOpen(k,def){return flag(foldKey(k),def)}
function syncFolds(){[].forEach.call(document.querySelectorAll('#data [data-fold]'),function(c){
  var k=c.dataset.fold,def=c.dataset.def==='1',open=foldOpen(k,def),b=c.querySelector('.fbody'),t=c.querySelector('[data-ftog]');
  if(b)b.hidden=!open;c.classList.toggle('fold',!open);
  if(t){t.textContent=open?'숨기기 ▴':'펼치기 ▾';t.setAttribute('aria-expanded',String(open))}})}
function syncSampleBtn(){var has=S.data().items.some(function(e){return e.sample});
  [].forEach.call(document.querySelectorAll('[data-font-btn]'),function(b){b.onclick=function(e){e.stopPropagation();openFontPop(b)}});
  on(document,'click',function(e){var p=$('fontPop');if(p&&!p.hidden&&!p.contains(e.target)&&!e.target.closest('[data-font-btn]'))closeFontPop()});
  on(document,'keydown',function(e){if(e.key==='Escape')closeFontPop()});
  [].forEach.call(document.querySelectorAll('[data-sample-tog]'),function(b){
    b.classList.toggle('on',has);b.title=has?'예시 데이터 지우기':'예시 데이터 넣기';b.setAttribute('aria-label',b.title)})}
/* ---------- 데이터 ---------- */
function rData(){
  var db=S.data(),n=db.items.length,smp=db.items.filter(function(e){return e.sample}).length,days=S.touchDays('0000-01-01','9999-12-31').length;
  kpis($('xKpis'),[[n,'저장된 업무','건'],[days,'기록일','일'],[smp,'예시','건']]);
  var tm=themePref();seg($('thSeg'),['다크','화이트','자동'],{dark:'다크',light:'화이트',auto:'자동'}[tm],function(v){setTheme({'다크':'dark','화이트':'light','자동':'auto'}[v])});
  $('thNote').textContent=tm==='auto'?'자동: 기기 설정(밝게/어둡게)을 따라가요. 지금은 '+(P===PAL.light?'화이트':'다크')+'.':'헤더의 '+(P===PAL.light?'🌙':'☀️')+' 버튼으로도 바로 바꿀 수 있어요.';
  $('xMig').textContent=db.migratedCount?'예전 오전·오후 기록 '+(db.migratedRows||db.migratedCount)+'줄을 업무 '+db.migratedCount+'건으로 옮겼어요. 같은 업무가 끝나기 전에 여러 날 이어진 줄은 한 건으로 합쳤어요('+S.MERGE_GAP+'일 안). 원래 기록(workreporter.v1)은 손대지 않고 그대로 두었어요.':'예전 형식 기록이 없어서 옮길 것이 없었어요.';
  rFix();rCats();syncFolds();rFonts();syncSampleBtn();
  profileLoad();anim('data');
  $('xRate').textContent='달성률 = (완료 + 위임) ÷ 전체. 전체는 그 기간에 열려 있던(진행된) 업무 수, 완료는 그 기간 안에 완료·위임 처리된 업무 수예요. 일간 달성률은 보류를 빼고 계산해요(주간·월간은 보류 포함).';
}
function download(name,text,type){
  var blob=new Blob([text],{type:type}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(url);a.remove()},1500);
}
function stamp(){var x=new Date();return S.ymd(x).replace(/-/g,'')+'_'+S.pad(x.getHours())+S.pad(x.getMinutes())}

/* ---------- 이벤트 ---------- */
function bind(){
  [].forEach.call(document.querySelectorAll('[data-thm]'),function(b){b.onclick=function(){setTheme(P===PAL.light?'dark':'light')}});
  if(MQL){var oc=function(){if(themePref()==='auto'){applyTheme();VIEWS.forEach(function(v){Anim.reset(v)});render()}};if(MQL.addEventListener)MQL.addEventListener('change',oc);else if(MQL.addListener)MQL.addListener(oc)}
  [].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.onclick=function(){show(b.dataset.v)}});
  [].forEach.call(document.querySelectorAll('[data-go]'),function(b){b.onclick=function(){show('data')}});
  $('wPrev').onclick=function(){st.week=S.addDays(st.week,-7);Anim.reset('weekly');rWeek()};$('wNext').onclick=function(){st.week=S.addDays(st.week,7);Anim.reset('weekly');rWeek()};
  var mv=function(k){var x=new Date(+st.month.slice(0,4),+st.month.slice(5,7)-1+k,1);st.month=S.ymd(x).slice(0,7);Anim.reset('monthly');rMonth()};
  $('mPrev').onclick=function(){mv(-1)};$('mNext').onclick=function(){mv(1)};
  $('addForm').onsubmit=function(ev){ev.preventDefault();var t=$('addText').value;if(!t.trim()){$('addText').focus();return}
    if(!st.addCat){toast('먼저 분류를 만들어 주세요');catDialog('add','');return}
    var r=S.add({title:t,cat:st.addCat,sub:$('addSub').value,start:nowDT(),due:$('addDue').value}); // v13: 등록 시각 = 시작(0%)
    if(r.error==='dup'){toast('오늘 같은 이름의 프로젝트가 이미 있어요');return}$('addText').value='';$('addDue').value='';$('addSub').value='';toast('추가했어요 · 0%부터 시작');rProj()};
  $('catTog').onclick=function(){st.catOpen=!st.catOpen;drawCats()};
  $('addMoreTog').onclick=function(){var i=$('addMore'),open=i.hidden;i.hidden=!open;this.textContent=open?'− 마감·소분류':'+ 마감·소분류';this.classList.toggle('on',open);if(!open){$('addSub').value='';$('addDue').value=''}};
  $('aQ').oninput=function(){st.aq=this.value.trim();st.aN=30;rAvg()};
  $('aAll').onclick=function(){var G=avgGroups();(st.aq?G.filter(function(o){return qMatch(o.title,st.aq)}):G).forEach(function(o){st.asel[o.k]=1});rAvg()};
  $('aNone').onclick=function(){st.asel={};rAvg()};
  $('aUnify').onclick=unifyDialog;
  $('pDoneTog').onclick=function(){setFlag('workreporter.doneOpen',!flag('workreporter.doneOpen',true));rProj()};
  [].forEach.call(document.querySelectorAll('#data [data-fold] [data-ftog]'),function(b){b.onclick=function(){
    var c=b.closest('[data-fold]'),k=c.dataset.fold,def=c.dataset.def==='1',next=!foldOpen(k,def);
    setFlag(foldKey(k),next);syncFolds();if(k==='font'&&next)rFonts()}});
  [].forEach.call(document.querySelectorAll('[data-font-btn]'),function(b){b.onclick=function(e){e.stopPropagation();openFontPop(b)}});
  on(document,'click',function(e){var p=$('fontPop');if(p&&!p.hidden&&!p.contains(e.target)&&!e.target.closest('[data-font-btn]'))closeFontPop()});
  on(document,'keydown',function(e){if(e.key==='Escape')closeFontPop()});
  [].forEach.call(document.querySelectorAll('[data-sample-tog]'),function(b){b.onclick=function(){
    var has=S.data().items.some(function(e){return e.sample});
    if(has){if(!confirm('예시 데이터만 지울까요?'))return;toast('예시 '+S.removeSample()+'건 삭제');render()}
    else{var n=S.addSample();toast('예시 업무 '+n+'건 추가');render()}}});
  $('fixDoneTog').onclick=function(){st.fixDone=!st.fixDone;rFix()};
  $('fixAuto').onclick=function(){var off=S.fixSummary().off;
    if(!off&&!confirm('자동으로 「그날 완료 · 2시간」 처리한 예전 기록을 원래대로 되돌릴까요? 직접 보완한 기록은 그대로예요.'))return;
    var n=S.setAutoFix(off);toast(off?'자동 보완을 다시 켰어요 · '+n+'건':'원래 기록으로 되돌렸어요 · '+n+'건');rData()};
  $('edProg').oninput=function(){setProg(+this.value)};
  $('edMemo').oninput=function(){autosize(this)};
  $('edForm').onsubmit=function(ev){ev.preventDefault();var s=st.ed;
    var patch={title:$('edText').value,status:s.status,progress:s.progress,cat:s.cat,sub:$('edSub').value.trim(),start:$('edStart').value,due:$('edDue').value,memo:$('edMemo').value};
    if($('edDone').value)patch.doneAt=$('edDone').value;
    var r=S.update(s.id,patch,stampFor(st.day));if(r&&r.error==='dup'){toast('같은 업무가 이미 있어요');return}if(r&&r.error)return;closeEd();render()};
  $('edCancel').onclick=closeEd;$('sheetBg').onclick=function(ev){if(ev.target===this)closeEd()};
  $('edDel').onclick=function(){if(!confirm('이 업무를 삭제할까요?'))return;if(!confirm('삭제하면 되돌릴 수 없어요. 정말 지울까요?'))return;S.remove(st.ed.id);closeEd();render()};
  $('edDueTmr').onclick=function(){$('edDue').value=S.nextWorkday(S.today())+'T17:30';toast('마감을 '+md(S.nextWorkday(S.today()))+'로 바꿨어요 · 저장을 눌러 주세요')};
  $('edResume').onclick=function(){S.resume(st.ed.id);toast('프로젝트 목록으로 이어서 진행해요');closeEd();render()};
  // v34: 카드에 보이는 업무와 같은 목록·순서로 제목만 한 줄에 하나씩 복사 (접혀서 '외 N건'으로 숨은 항목도 포함)
  var copyBtn=function(id,label,list,emptyMsg){$(id).onclick=function(){var b=this,L=list();
    if(!L.length){toast(emptyMsg);return}
    copyText(L.map(function(it){return it.title}).join('\n')).then(function(){b.textContent='복사했어요';b.classList.add('ok');
      clearTimeout(b._t);b._t=setTimeout(function(){b.textContent=label;b.classList.remove('ok')},2000)},function(){toast('복사하지 못했어요')})}};
  var weekR=function(){var a=st.week;return {a:a,b:S.addDays(a,6),R:S.stats(a,S.addDays(a,6))}};
  copyBtn('wCopy','이번 주 완료한 업무 텍스트 복사하기',function(){var w=weekR();return weekDone(w.R,w.b)},'이번 주 완료한 업무가 없어요');
  copyBtn('wCopyOpen','진행 중인 업무 텍스트 복사하기',function(){var w=weekR();return weekOpen(w.R,w.b)},'진행 중인 업무가 없어요');
  $('mDoc').onclick=monthDoc;
  ['pfName','pfPos','pfTeam'].forEach(function(k){on($(k),'change',function(){profileSave();toast('저장했어요')})});
  $('exJson').onclick=function(){download('WorkReporter_백업_'+stamp()+'.json',S.exportJSON(),'application/json');toast('JSON 저장')};
  $('exCsv').onclick=function(){download('WorkReporter_'+stamp()+'.csv',S.exportCSV(),'text/csv;charset=utf-8');toast('CSV 저장')};
  $('imFile').onchange=function(){var f=this.files&&this.files[0],inp=this;if(!f)return;var rd=new FileReader();
    rd.onload=function(){var out=$('imResult');out.hidden=false;
      try{var r=S.importText(rd.result);out.textContent=f.name+': 새로 추가 '+r.added+'건'+(r.merged?' · 기존 업무에 이어 붙임 '+r.merged+'줄':'')+' · 중복 건너뜀 '+r.dup+'건'+(r.updated?' (완료로 갱신 '+r.updated+'건)':'')+(r.bad?' · 날짜/내용 없는 줄 '+r.bad+'건 제외':'')+(r.notes?' · 메모 '+r.notes+'건':'')}
      catch(e){out.textContent='가져오기 실패: '+e.message}inp.value='';rData()};rd.readAsText(f,'utf-8')};
  $('catAdd').onclick=function(){catDialog('add','')};
  $('catReset').onclick=function(){if(!confirm('분류 버튼을 모두 비울까요? 기록은 그대로예요.'))return;S.saveCats([]);rCats();drawCats();toast('분류 버튼을 비웠어요')};
  /* v37: 우선순위 작은 메뉴 */
  bindPriPop();
  $('cdOk').onclick=catDlgOk;$('cdCancel').onclick=function(){$('catDlg').hidden=true;st.cdlg=null};
  $('catDlg').onclick=function(ev){if(ev.target===this){this.hidden=true;st.cdlg=null}};
  $('cdIn').onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();catDlgOk()}};
  $('sampleAdd').onclick=function(){var n=S.addSample();toast('예시 업무 '+n+'건 추가');rData()};
  $('sampleDel').onclick=function(){if(!confirm('예시 데이터만 지울까요?'))return;toast('예시 '+S.removeSample()+'건 삭제');rData()};
  $('allDel').onclick=function(){var n=S.items().length;if(!n)return;if(!confirm('모든 기록('+n+'건)을 지울까요?'))return;if(!confirm('전체 기록을 지워요. 백업 먼저 하세요. 정말 지울까요?'))return;S.clearAll();rData();toast('전체 삭제')};
}
// v14: 앱으로 돌아오면(다른 앱·탭에서 복귀) 지금 화면 그래프를 다시 차오르게
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible')return;var a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(!$('sheetBg').hidden||!$('catDlg').hidden)return;Anim.reset(st.view);render()});
window.WR={renderData:function(){rData()},show:show,state:st,render:render,openEd:openEd,fmtH:fmtH,similar:similar};
S.load();applyTheme();bind();
var h=(location.hash||'').slice(1);if(h==='daily')h='projects';show(VIEWS.indexOf(h)>=0?h:'projects');
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=5').catch(function(){});
})();
