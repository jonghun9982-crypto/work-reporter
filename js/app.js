(function(){
'use strict';
var S=window.Store,$=function(id){return document.getElementById(id)};
var WD=['일','월','화','수','목','금','토'];
// 화면 색 (다크 = v9, 화이트 = v10). 저장 데이터와 무관
var PAL={
 dark:{AC:'#C6F432',TRACK:'#232B3B',RTX:'#ffffff',TEAL:'#5AD1C8',SUB:'#8B95A8',EMPTY:'#4A5366',AMB:'#F2B53A',
  STC:{'완료':'#C6F432','위임':'#8DB52A','진행 중':'#5AD1C8','보류':'#F2B53A','진행 전':'#47506A'},
  CC:{'경영업무 지원':'#C6F432','중기부과제':'#5AD1C8','산자부과제':'#7A8CFF','공통':'#FF8FB1','사무업무 지원':'#B9C2D3','학습·회의·기타':'#5B6478'},
  HEAT:['#232B3B','#4A5A2A','#8DB52A','#C6F432'],HTX:['#E8ECF4','#E8ECF4','#E8ECF4','#0E121B'],HTXF:'#E8ECF4',META:'#0E121B'},
 light:{AC:'#739F00',TRACK:'#E3E7EE',RTX:'#141A24',TEAL:'#0B7A70',SUB:'#5B6578',EMPTY:'#A9B0BC',AMB:'#9A5B00',
  STC:{'완료':'#739F00','위임':'#B5E03A','진행 중':'#22B3A5','보류':'#F0A92A','진행 전':'#9AA3B2'},
  CC:{'경영업무 지원':'#739F00','중기부과제':'#1FA595','산자부과제':'#5B6CF0','공통':'#EE6A96','사무업무 지원':'#9AA3B2','학습·회의·기타':'#4A5468'},
  HEAT:['#E6EAF0','#E3F2B5','#C2E55A','#8FBE0A'],HTX:['#5B6578','#141A24','#141A24','#141A24'],HTXF:'#5B6578',META:'#F3F5F8'}};
var P=PAL.dark,AC,TRACK,STC,CC,HEAT;
function usePal(){P=PAL[document.documentElement.getAttribute('data-theme')==='light'?'light':'dark'];AC=P.AC;TRACK=P.TRACK;STC=P.STC;CC=P.CC;HEAT=P.HEAT}
usePal();
/* 화면 모드: 'dark'(기본) | 'light' | 'auto' — 키 workreporter.theme */
var TKEY='workreporter.theme',MQL=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
function themePref(){try{var m=localStorage.getItem(TKEY);return m==='light'||m==='auto'?m:'dark'}catch(e){return 'dark'}}
function applyTheme(){var m=themePref(),l=m==='light'||(m==='auto'&&MQL&&MQL.matches);
  document.documentElement.setAttribute('data-theme',l?'light':'dark');usePal();
  var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',P.META);
  [].forEach.call(document.querySelectorAll('[data-thm]'),function(b){b.textContent=l?'다크':'화이트'})}
function setTheme(m){try{localStorage.setItem(TKEY,m)}catch(e){}applyTheme();['daily','weekly','monthly','data'].forEach(function(v){Anim.reset(v)});render()}
function N(v,o){o=o||{};return '<span data-a="num" data-v="'+v+'"'+(o.dec?' data-dec="'+o.dec+'"':'')+(o.suf?' data-suf="'+o.suf+'"':'')+'>'+v+(o.suf||'')+'</span>'}
function anim(id){Anim.run($(id),id)}
var st={view:'daily',prev:'daily',day:S.today(),week:S.monday(S.today()),month:S.today().slice(0,7),addCat:S.catList()[0],ed:null};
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
function dur(h){if(h<1)return Math.max(1,Math.round(h*60))+'분';if(h<24)return (Math.round(h*10)/10)+'시간';return (Math.round(h/24*10)/10)+'일'}
function nowDT(){return S.today()+'T'+S.nowHM()}
function stampFor(day){return day===S.today()?nowDT():day+'T'+S.nowHM()}

/* ---------- 탭 ---------- */
function show(v){
  if(v!=='data')st.prev=v;st.view=v;Anim.reset(v);
  ['daily','weekly','monthly','data'].forEach(function(k){$(k).classList.toggle('on',k===v)});
  [].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.classList.toggle('on',b.dataset.v===v)});
  render();window.scrollTo(0,0);
}
function render(){({daily:rDay,weekly:rWeek,monthly:rMonth,data:rData})[st.view]()}

/* ---------- 일간 (업무 한 건씩, 상태별 묶음) ---------- */
function ringSVG(p){var r=15.5,c=2*Math.PI*r,l=c*p/100;
  return '<svg width="92" height="92" viewBox="0 0 36 36"><circle cx="18" cy="18" r="'+r+'" fill="none" stroke="'+TRACK+'" stroke-width="4"/>'+
  '<circle data-a="ring" data-v="'+p+'" data-c="'+c.toFixed(2)+'" cx="18" cy="18" r="'+r+'" fill="none" stroke="'+AC+'" stroke-width="4" stroke-dasharray="'+l.toFixed(1)+' '+c.toFixed(1)+'" stroke-linecap="round" transform="rotate(-90 18 18)"'+(p>0?'':' style="opacity:0"')+'/>'+
  '<text x="18" y="20.5" text-anchor="middle" font-size="8" font-weight="700" fill="'+P.RTX+'"><tspan data-a="num" data-v="'+p+'" data-suf="%">'+p+'%</tspan></text></svg>'}
function prevRecordDay(s){var x=s;for(var i=0;i<14;i++){x=S.addDays(x,-1);if(S.touchDays(x,x).length)return x}return null}
function pbar(p,k){return '<div class="pg"><i><b data-a="w" data-k="'+k+'" data-v="'+p+'" style="width:'+p+'%"></b></i><span>'+N(p,{suf:'%'})+'</span></div>'}
function itemRow(it,day,isT){
  var a=S.at(it,day),dn=a.s==='완료'||a.s==='위임',due=it.due&&!dn&&S.dOf(it.due)<S.today()?' over':'';
  var tm=mdt(it.start)+(it.due?' → 마감 '+mdt(it.due):'')+(dn&&it.doneAt?' · 완료 '+mdt(it.doneAt):'');
  var sp=S.spentH(it),spent=dn?'소요 '+dur(sp):(S.startD(it)<=S.today()?'경과 '+dur(sp):'');
  var bumps=isT&&!dn?'<div class="bumps"><button type="button" data-b="10">+10</button><button type="button" data-b="25">+25</button></div>':'';
  return '<div class="it'+(dn?' done':'')+'" data-id="'+it.id+'"><button class="cbw" aria-label="완료 체크"><div class="cb">'+(dn?'✓':'')+'</div></button>'+
    '<button class="tb"><div class="tt">'+esc(it.title)+'</div><div class="meta"><span class="chip'+(S.isActiveCat(it.cat)?'':' gone')+'"'+(S.isActiveCat(it.cat)?'':' title="버튼에서 지운 분류 · 기록은 그대로"')+'>'+esc(it.cat)+'</span>'+(it.sub?'<span>'+esc(it.sub)+'</span>':'')+
    (a.s==='위임'?'<span>위임</span>':'')+(it.until&&!dn?'<span class="old">예전 기록</span>':'')+'</div>'+
    '<div class="when'+due+'">'+esc(tm)+(spent?' · '+spent:'')+'</div>'+pbar(a.p,'p'+it.id)+(it.memo?'<div class="memo">'+esc(it.memo)+'</div>':'')+'</button>'+bumps+'</div>';
}
function rDay(){
  var x=d(st.day),isT=st.day===S.today();
  $('dTitle').textContent=isT?'오늘 업무':(x.getMonth()+1)+'월 '+x.getDate()+'일 업무';
  $('dSub').textContent=x.getFullYear()+'년 '+(x.getMonth()+1)+'월 '+x.getDate()+'일 ('+WD[x.getDay()]+') · 이날 진행한 업무';
  // v11c: 일간 달성률·건수는 보류 제외 (주간·월간은 보류 포함 그대로)
  var R=S.stats(st.day,st.day),c=R.c,hold=c['보류'],tot=c.total-hold,p=tot?Math.round(c.done*100/tot):0;
  $('dRing').innerHTML=ringSVG(p);
  $('dBig').innerHTML=N(c.done)+'<small> / '+tot+'건 완료</small>';
  var kv='진행 중 '+c['진행 중']+' · 진행 전 '+c['진행 전']+(c['위임']?' · 위임 '+c['위임']:'')+(hold?' · <span class="hx">보류 '+hold+'건 제외</span>':'');
  kv+='<br>진척 '+R.moved+'건 · 합계 +'+R.gain+'%p';
  $('dKv').innerHTML=kv;
  var order=['완료','위임','진행 중','진행 전'];
  $('dStack').innerHTML=tot?order.map(function(s){var w=c[s]?(c[s]*100/tot).toFixed(2):0;return '<i data-a="w" data-k="st'+s+'" data-v="'+w+'" style="width:'+w+'%;background:'+STC[s]+'"></i>'}).join(''):'';
  $('dLeg').innerHTML=order.filter(function(s){return c[s]||s!=='위임'}).map(function(s){return '<span><i style="background:'+STC[s]+'"></i>'+s+' '+c[s]+'</span>'}).join('');
  drawCats();
  if(!$('addStart').value||$('addStart').dataset.day!==st.day){$('addStart').value=stampFor(st.day);$('addStart').dataset.day=st.day}
  var holdOpen=false;try{holdOpen=localStorage.getItem('workreporter.holdOpen')==='1'}catch(e){}
  var groups={};S.GROUPS.forEach(function(g){groups[g]=[]});R.list.forEach(function(it){groups[S.at(it,st.day).s].push(it)});
  $('dGroups').innerHTML=S.GROUPS.map(function(g){var l=groups[g];if(!l.length&&g!=='진행 중')return '';
    var sub=g==='진행 중'?'진행률 순':g==='완료'?'이날 끝낸 업무':g==='위임'?'완료로 계산':g==='진행 전'?'시작 일시 순':'';
    if(g==='진행 중')l.sort(function(a,b){return S.at(b,st.day).p-S.at(a,st.day).p});
    if(g==='보류')return '<div class="card grp hold'+(holdOpen?' open':'')+'"><button type="button" class="ct holdTog" id="holdTog" aria-expanded="'+holdOpen+'"><span class="gt"><i style="background:'+STC[g]+'"></i>보류 <em>'+l.length+'건</em> <b class="car">'+(holdOpen?'▾':'▸')+'</b></span><span>일간 달성률에서 제외</span></button>'+
      (holdOpen?l.map(function(it){return itemRow(it,st.day,isT)}).join(''):'')+'</div>';
    return '<div class="card grp"><div class="ct"><span class="gt"><i style="background:'+STC[g]+'"></i>'+g+' <em>'+l.length+'</em></span><span>'+sub+'</span></div>'+
      (l.length?l.map(function(it){return itemRow(it,st.day,isT)}).join(''):'<div class="empty">진행 중인 업무 없음</div>')+'</div>'}).join('');
  if($('holdTog'))$('holdTog').onclick=function(){try{localStorage.setItem('workreporter.holdOpen',holdOpen?'0':'1')}catch(e){}rDay()};
  [].forEach.call($('dGroups').querySelectorAll('.it'),function(t){var id=t.dataset.id;
    t.querySelector('.cbw').onclick=function(){S.toggle(id,stampFor(st.day));rDay()};
    t.querySelector('.tb').onclick=function(){openEd(id)};
    [].forEach.call(t.querySelectorAll('[data-b]'),function(b){b.onclick=function(){var r=S.bump(id,+b.dataset.b,nowDT());if(r&&r.item&&r.item.status==='완료')toast('완료! '+mdt(r.item.doneAt)+' 기록');rDay()}})});
  var nx=S.nextWorkday(st.day),due=S.items().filter(function(it){return !S.isDone(it)&&it.due&&S.dOf(it.due)===nx});
  $('dCarry').innerHTML=due.map(function(it){return '· '+esc(it.title)+' → 내일 마감 <span class="prog">'+it.progress+'%</span>'}).join('<br>');
  if(document.activeElement!==$('dNote'))$('dNote').value=S.note(st.day);
  autosize($('dNote'));
  anim('daily');
}
function drawCats(){var l=S.catList();if(l.indexOf(st.addCat)<0)st.addCat=l[0];
  seg($('addCats'),l,st.addCat,function(v){st.addCat=v;try{localStorage.setItem('workreporter.lastCat',v)}catch(e){}drawCats()});
  $('addCats').insertAdjacentHTML('beforeend','<b role="button" class="catEdit" id="catEditGo" aria-label="분류 편집">✎ 편집</b>');
  $('catEditGo').onclick=function(){show('data');setTimeout(function(){var c=$('catCard');if(c)c.scrollIntoView({block:'start'})},30)}}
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
function doneList(R,b,lim){var l=R.list.filter(function(it){var s=S.at(it,b).s;return (s==='완료'||s==='위임')&&S.isDone(it)}).sort(function(x,y){return String(x.doneAt).localeCompare(String(y.doneAt))});
  return l.length?'<ul class="note">'+l.slice(0,lim).map(function(it){return '<li>'+esc(it.title)+' <span class="dim">'+md(it.doneAt)+' · '+dur(S.spentH(it))+(it.status==='위임'?' · 위임':'')+'</span></li>'}).join('')+'</ul>'+(l.length>lim?'<div class="small" style="margin-top:4px">외 '+(l.length-lim)+'건</div>':''):'<div class="empty">완료한 업무가 없어요</div>'}
function openList(R,a,b,lim){var prev=S.addDays(a,-1),l=R.list.filter(function(it){var s=S.at(it,b).s;return !(s==='완료'||s==='위임')});
  l=l.map(function(it){var e=S.at(it,b),f=S.startD(it)>prev?{p:0}:S.at(it,prev);return {it:it,e:e,g:e.p-f.p}}).sort(function(x,y){return y.e.p-x.e.p});
  return l.length?l.slice(0,lim).map(function(o){return '<div class="orow"><span class="ot">'+esc(o.it.title)+(o.it.until?' <span class="dim">(예전 기록)</span>':'')+'</span><span class="'+(o.e.s==='보류'?'prog':'dim')+'">'+o.e.s+'</span>'+pbar(o.e.p,'o'+o.it.id)+'<span class="gn">'+(o.g>0?'+'+o.g+'%p':'–')+'</span></div>'}).join('')+(l.length>lim?'<div class="small" style="margin-top:4px">외 '+(l.length-lim)+'건</div>':''):'<span class="empty">없어요</span>'}
function weekOf(mon){var th=S.addDays(mon,3),t=d(th);return {m:t.getMonth()+1,n:Math.ceil(t.getDate()/7)}}

/* ---------- 주간 ---------- */
function rWeek(){
  var a=st.week,days=[];for(var i=0;i<7;i++){var s=S.addDays(a,i);if(i<5||S.touchDays(s,s).length)days.push(s)}
  var b=days[days.length-1],wk=weekOf(a),cur=a===S.monday(S.today()),R=S.stats(a,S.addDays(a,6));
  $('wTitle').textContent=cur?'이번 주':(a===S.addDays(S.monday(S.today()),-7)?'지난주':wk.m+'월 '+wk.n+'주차');
  $('wSub').textContent=wk.m+'월 '+wk.n+'주차 · '+md(a)+' ~ '+md(b);
  var av=avgTxt(R);
  kpis($('wKpis'),[[R.c.total,'업무','건'],[R.rate,'달성률','%'],[R.c.done,'완료·위임','건']]);
  kpis($('wKpis2'),[[R.c['진행 중'],'진행 중','건'],[R.moved,'진척 있었던 업무','건'],[av[0],'평균 소요',av[1]]]);
  bars($('wBars'),days.map(function(s){var l=S.items().filter(function(it){return S.touched(it,s)});
    return {x:WD[d(s).getDay()],total:l.length,done:l.filter(function(it){return S.isDone(it)&&S.dOf(it.doneAt)===s}).length}}));
  catRows($('wCats'),R);
  $('wDone').innerHTML=doneList(R,S.addDays(a,6),6);
  $('wOpen').innerHTML=openList(R,a,S.addDays(a,6),8);
  anim('weekly');
}
function weeklyMinutes(){
  var a=st.week,b=S.addDays(a,6),R=S.stats(a,b),fri=S.addDays(a,4),f=d(fri);
  var dn=R.list.filter(function(it){var s=S.at(it,b).s;return s==='완료'||s==='위임'}),op=R.list.filter(function(it){var s=S.at(it,b).s;return !(s==='완료'||s==='위임')});
  var g=function(cat){var seen={},u=dn.filter(function(it){if(it.cat!==cat||seen[it.title])return false;seen[it.title]=1;return true});return u.length?u.map(function(x){return '\t\to '+x.title}).join('\n'):'\t\to -'};
  // v12: 지금 버튼에 있거나 이번 주 기록이 있는 분류만. 기본 6분류는 예전 양식(경영지원·연구지원) 순서 유지
  var has={};R.list.forEach(function(it){has[it.cat]=1});var want=function(c){return S.isActiveCat(c)||has[c]};
  var L=[f.getFullYear()+'/'+S.pad(f.getMonth()+1)+'/'+S.pad(f.getDate())+' 주간 회의록','-금주 업무성과'];
  [['경영지원',['사무업무 지원','경영업무 지원']],['연구지원',['중기부과제','산자부과제','공통']]].forEach(function(G){var cs=G[1].filter(want);if(!cs.length)return;L.push('\t● '+G[0]);cs.forEach(function(c){L.push('\t– '+c,g(c))})});
  S.allCats().filter(function(c){return want(c)&&['사무업무 지원','경영업무 지원','중기부과제','산자부과제','공통'].indexOf(c)<0}).forEach(function(c){L.push('\t● '+c,g(c))});
  L=L.concat([
    '-계획대비 차질 내역']).concat(op.filter(function(it){var s=S.at(it,b).s;return s==='보류'||(it.due&&S.dOf(it.due)<=b)}).map(function(it){return '\t● '+it.title+' ('+S.at(it,b).s+(it.due?', 마감 '+md(it.due):'')+')'}))
    .concat(['-차주업무계획']).concat(op.filter(function(it){return !it.until}).map(function(it){return '\t● '+it.title+' ('+S.at(it,b).p+'%)'}));
  return L.join('\n');
}
function copyText(t){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise(function(res,rej){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy')?res():rej()}catch(e){rej(e)}ta.remove()});
}

/* ---------- 월간 ---------- */
// 그날 손댄(진척·완료한) 업무 중 그날 기준 완료·위임 비율
function dayRate(s){var l=S.items().filter(function(it){return S.touched(it,s)}),n=l.filter(function(it){return S.isDone({status:S.at(it,s).s})}).length;return l.length?Math.round(n*100/l.length):0}
function heat(p){return p<=40?0:p<=70?1:p<=90?2:3}
function rMonth(){
  var ym=st.month,y=+ym.slice(0,4),m=+ym.slice(5,7),last=new Date(y,m,0).getDate(),a=ym+'-01',b=ym+'-'+S.pad(last),R=S.stats(a,b),rd=S.touchDays(a,b),rec={};rd.forEach(function(x){rec[x]=1});
  $('mTitle').textContent=(y!==new Date().getFullYear()?y+'년 ':'')+m+'월';
  $('mSub').textContent=rd.length?y+'.'+S.pad(m)+'.'+rd[0].slice(8)+' ~ '+S.pad(m)+'.'+rd[rd.length-1].slice(8)+' · 근무 '+rd.length+'일':y+'.'+S.pad(m)+' · 기록 없음';
  var av=avgTxt(R);
  kpis($('mKpis'),[[R.c.total,'업무','건'],[R.rate,'달성률','%'],[R.c.done,'완료·위임','건']]);
  kpis($('mKpis2'),[[R.c['진행 중'],'진행 중','건'],[R.moved,'진척 있었던 업무','건'],[av[0],'평균 소요',av[1]]]);
  var h=WD.slice(1).concat(['일']).map(function(w){return '<span>'+w+'</span>'}).join(''),start=1;
  while(start<=last&&S.isWeekend(ym+'-'+S.pad(start))&&!rec[ym+'-'+S.pad(start)])start++;
  var off=(d(ym+'-'+S.pad(start)).getDay()+6)%7;for(var k=0;k<off;k++)h+='<s></s>';
  for(var i=start;i<=last;i++){var s=ym+'-'+S.pad(i);
    if(rec[s]){var p=dayRate(s),lv=heat(p),tx=P.HTX[lv];h+='<s data-a="heat" data-k="c'+i+'" data-from="'+HEAT[0]+'" data-to="'+HEAT[lv]+'" data-d="'+(i*14)+'" data-tx="'+tx+'" data-txf="'+P.HTXF+'" style="background:'+HEAT[lv]+';color:'+tx+'" title="'+p+'%">'+i+'</s>'}
    else h+='<s style="color:'+P.EMPTY+'">'+i+'</s>'}
  $('mCal').innerHTML=h;
  $('mHeatLeg').innerHTML=['0~40%','41~70%','71~90%','91% 이상'].map(function(t,k){return '<span><i style="background:'+HEAT[k]+'"></i>'+t+'</span>'}).join('');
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
function catDlgOk(){var c=st.cdlg;if(!c)return;var v=$('cdIn').value,r=c.kind==='add'?S.catAdd(v):c.kind==='ren'?S.catRename(c.name,v):S.catRemove(c.name);
  if(r.error){$('cdErr').textContent=catErr(r.error);return}
  $('catDlg').hidden=true;st.cdlg=null;toast(c.kind==='add'?'「'+r.name+'」 분류를 추가했어요':c.kind==='ren'?'버튼 이름을 「'+r.name+'」(으)로 바꿨어요':'버튼을 지웠어요 · 기록은 그대로예요');rCats();drawCats()}

/* ---------- 데이터 ---------- */
function rData(){
  var db=S.data(),n=db.items.length,smp=db.items.filter(function(e){return e.sample}).length,days=S.touchDays('0000-01-01','9999-12-31').length;
  kpis($('xKpis'),[[n,'저장된 업무','건'],[days,'기록일','일'],[smp,'예시','건']]);
  var tm=themePref();seg($('thSeg'),['다크','화이트','자동'],{dark:'다크',light:'화이트',auto:'자동'}[tm],function(v){setTheme({'다크':'dark','화이트':'light','자동':'auto'}[v])});
  $('thNote').textContent=tm==='auto'?'자동: 기기 설정(밝게/어둡게)을 따라가요. 지금은 '+(P===PAL.light?'화이트':'다크')+'.':'헤더의 「'+(P===PAL.light?'다크':'화이트')+'」 버튼으로도 바로 바꿀 수 있어요.';
  $('xMig').textContent=db.migratedCount?'예전 오전·오후 기록 '+(db.migratedRows||db.migratedCount)+'줄을 업무 '+db.migratedCount+'건으로 옮겼어요. 같은 업무가 끝나기 전에 여러 날 이어진 줄은 한 건으로 합쳤어요('+S.MERGE_GAP+'일 안). 원래 기록(workreporter.v1)은 손대지 않고 그대로 두었어요.':'예전 형식 기록이 없어서 옮길 것이 없었어요.';
  rCats();profileLoad();anim('data');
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
  if(MQL){var oc=function(){if(themePref()==='auto'){applyTheme();['daily','weekly','monthly','data'].forEach(function(v){Anim.reset(v)});render()}};if(MQL.addEventListener)MQL.addEventListener('change',oc);else if(MQL.addListener)MQL.addListener(oc)}
  [].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.onclick=function(){show(b.dataset.v)}});
  [].forEach.call(document.querySelectorAll('[data-go]'),function(b){b.onclick=function(){show(b.dataset.go==='back'?st.prev:'data')}});
  $('dPrev').onclick=function(){st.day=S.addDays(st.day,-1);Anim.reset('daily');rDay()};$('dNext').onclick=function(){st.day=S.addDays(st.day,1);Anim.reset('daily');rDay()};
  $('wPrev').onclick=function(){st.week=S.addDays(st.week,-7);Anim.reset('weekly');rWeek()};$('wNext').onclick=function(){st.week=S.addDays(st.week,7);Anim.reset('weekly');rWeek()};
  var mv=function(k){var x=new Date(+st.month.slice(0,4),+st.month.slice(5,7)-1+k,1);st.month=S.ymd(x).slice(0,7);Anim.reset('monthly');rMonth()};
  $('mPrev').onclick=function(){mv(-1)};$('mNext').onclick=function(){mv(1)};
  $('addForm').onsubmit=function(ev){ev.preventDefault();var t=$('addText').value;if(!t.trim()){$('addText').focus();return}
    var r=S.add({title:t,cat:st.addCat,sub:$('addSub').value,start:$('addStart').value||stampFor(st.day),due:$('addDue').value});
    if(r.error==='dup'){toast('같은 업무가 이미 있어요');return}$('addText').value='';$('addDue').value='';$('addStart').value='';toast('추가했어요 · 진행 전');rDay()};
  $('addMoreTog').onclick=function(){var i=$('addMore'),open=i.hidden;i.hidden=!open;this.textContent=open?'− 시작·마감·소분류':'+ 시작·마감·소분류';this.classList.toggle('on',open);if(!open){$('addSub').value='';$('addDue').value=''}};
  var nt;$('dNote').oninput=function(){var v=this.value,day=st.day;autosize(this);clearTimeout(nt);nt=setTimeout(function(){S.note(day,v)},300)};
  $('dNote').onblur=function(){S.note(st.day,this.value)};
  $('edProg').oninput=function(){setProg(+this.value)};
  $('edMemo').oninput=function(){autosize(this)};
  $('edForm').onsubmit=function(ev){ev.preventDefault();var s=st.ed;
    var patch={title:$('edText').value,status:s.status,progress:s.progress,cat:s.cat,sub:$('edSub').value.trim(),start:$('edStart').value,due:$('edDue').value,memo:$('edMemo').value};
    if($('edDone').value)patch.doneAt=$('edDone').value;
    var r=S.update(s.id,patch,stampFor(st.day));if(r&&r.error==='dup'){toast('같은 업무가 이미 있어요');return}if(r&&r.error)return;closeEd();render()};
  $('edCancel').onclick=closeEd;$('sheetBg').onclick=function(ev){if(ev.target===this)closeEd()};
  $('edDel').onclick=function(){if(!confirm('이 업무를 삭제할까요?'))return;if(!confirm('삭제하면 되돌릴 수 없어요. 정말 지울까요?'))return;S.remove(st.ed.id);closeEd();render()};
  $('edDueTmr').onclick=function(){$('edDue').value=S.nextWorkday(S.today())+'T17:30';toast('마감을 '+md(S.nextWorkday(S.today()))+'로 바꿨어요 · 저장을 눌러 주세요')};
  $('edResume').onclick=function(){S.resume(st.ed.id);toast('오늘 목록으로 이어서 진행해요');closeEd();st.day=S.today();render()};
  $('wCopy').onclick=function(){var b=this;copyText(weeklyMinutes()).then(function(){b.textContent='복사했어요';b.classList.add('ok');
    setTimeout(function(){b.textContent='주간 회의록 형식으로 복사하기';b.classList.remove('ok')},2000)},function(){toast('복사하지 못했어요')})};
  $('mDoc').onclick=monthDoc;
  ['pfName','pfPos','pfTeam'].forEach(function(k){on($(k),'change',function(){profileSave();toast('저장했어요')})});
  $('exJson').onclick=function(){download('WorkReporter_백업_'+stamp()+'.json',S.exportJSON(),'application/json');toast('JSON 저장')};
  $('exCsv').onclick=function(){download('WorkReporter_'+stamp()+'.csv',S.exportCSV(),'text/csv;charset=utf-8');toast('CSV 저장')};
  $('imFile').onchange=function(){var f=this.files&&this.files[0],inp=this;if(!f)return;var rd=new FileReader();
    rd.onload=function(){var out=$('imResult');out.hidden=false;
      try{var r=S.importText(rd.result);out.textContent=f.name+': 새로 추가 '+r.added+'건'+(r.merged?' · 기존 업무에 이어 붙임 '+r.merged+'줄':'')+' · 중복 건너뜀 '+r.dup+'건'+(r.updated?' (완료로 갱신 '+r.updated+'건)':'')+(r.bad?' · 날짜/내용 없는 줄 '+r.bad+'건 제외':'')+(r.notes?' · 메모 '+r.notes+'건':'')}
      catch(e){out.textContent='가져오기 실패: '+e.message}inp.value='';rData()};rd.readAsText(f,'utf-8')};
  $('catAdd').onclick=function(){catDialog('add','')};
  $('catReset').onclick=function(){if(!confirm('분류 버튼을 처음 6개로 되돌릴까요? 기록은 그대로예요.'))return;S.catReset();rCats();drawCats();toast('기본 분류로 되돌렸어요')};
  $('cdOk').onclick=catDlgOk;$('cdCancel').onclick=function(){$('catDlg').hidden=true;st.cdlg=null};
  $('catDlg').onclick=function(ev){if(ev.target===this){this.hidden=true;st.cdlg=null}};
  $('cdIn').onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();catDlgOk()}};
  $('sampleAdd').onclick=function(){var n=S.addSample();toast('예시 업무 '+n+'건 추가');rData()};
  $('sampleDel').onclick=function(){if(!confirm('예시 데이터만 지울까요?'))return;toast('예시 '+S.removeSample()+'건 삭제');rData()};
  $('allDel').onclick=function(){var n=S.items().length;if(!n)return;if(!confirm('모든 기록('+n+'건)을 지울까요?'))return;if(!confirm('전체 기록을 지워요. 백업 먼저 하세요. 정말 지울까요?'))return;S.clearAll();rData();toast('전체 삭제')};
}
window.WR={show:show,state:st,render:render,weeklyMinutes:weeklyMinutes,openEd:openEd};
S.load();applyTheme();bind();
var h=(location.hash||'').slice(1);show(['daily','weekly','monthly','data'].indexOf(h)>=0?h:'daily');
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=5').catch(function(){});
})();
