(function(){
'use strict';
var S=window.Store,$=function(id){return document.getElementById(id)};
var WD=['일','월','화','수','목','금','토'],TIMES={'오전':'08:30 ~ 12:00','오후':'13:00 ~ 17:30'};
// 화면 색 (다크 = v9 그대로, 화이트 = v10). 저장 데이터와 무관
var PAL={
 dark:{AC:'#C6F432',TRACK:'#232B3B',RTX:'#ffffff',TEAL:'#5AD1C8',SUB:'#8B95A8',EMPTY:'#4A5366',
  STC:{'완료':'#C6F432','위임':'#8DB52A','진행 중':'#5AD1C8','보류':'#F2B53A','미완료':'#47506A'},
  CC:{'경영업무 지원':'#C6F432','중기부과제':'#5AD1C8','산자부과제':'#7A8CFF','공통':'#FF8FB1','사무업무 지원':'#B9C2D3','학습·회의·기타':'#5B6478'},
  HEAT:['#232B3B','#4A5A2A','#8DB52A','#C6F432'],HTX:['#E8ECF4','#E8ECF4','#E8ECF4','#0E121B'],HTXF:'#E8ECF4',META:'#0E121B'},
 light:{AC:'#739F00',TRACK:'#E3E7EE',RTX:'#141A24',TEAL:'#0B7A70',SUB:'#5B6578',EMPTY:'#A9B0BC',
  STC:{'완료':'#739F00','위임':'#B5E03A','진행 중':'#22B3A5','보류':'#F0A92A','미완료':'#9AA3B2'},
  CC:{'경영업무 지원':'#739F00','중기부과제':'#1FA595','산자부과제':'#5B6CF0','공통':'#EE6A96','사무업무 지원':'#9AA3B2','학습·회의·기타':'#4A5468'},
  HEAT:['#E6EAF0','#E3F2B5','#C2E55A','#8FBE0A'],HTX:['#5B6578','#141A24','#141A24','#141A24'],HTXF:'#5B6578',META:'#F3F5F8'}};
var P=PAL.dark,AC,TRACK,STC,CC,HEAT;
function usePal(){P=PAL[document.documentElement.getAttribute('data-theme')==='light'?'light':'dark'];AC=P.AC;TRACK=P.TRACK;STC=P.STC;CC=P.CC;HEAT=P.HEAT}
usePal();
/* 화면 모드: 'dark'(기본) | 'light' | 'auto' — 새 키 workreporter.theme, 기존 키는 건드리지 않음 */
var TKEY='workreporter.theme',MQL=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
function themePref(){try{var m=localStorage.getItem(TKEY);return m==='light'||m==='auto'?m:'dark'}catch(e){return 'dark'}}
function applyTheme(){var m=themePref(),l=m==='light'||(m==='auto'&&MQL&&MQL.matches);
  document.documentElement.setAttribute('data-theme',l?'light':'dark');usePal();
  var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',P.META);
  [].forEach.call(document.querySelectorAll('[data-thm]'),function(b){b.textContent=l?'다크':'화이트'})}
function setTheme(m){try{localStorage.setItem(TKEY,m)}catch(e){}applyTheme();['daily','weekly','monthly','data'].forEach(function(v){Anim.reset(v)});render()}
function N(v,o){o=o||{};return '<span data-a="num" data-v="'+v+'"'+(o.dec?' data-dec="'+o.dec+'"':'')+(o.suf?' data-suf="'+o.suf+'"':'')+'>'+v+(o.suf||'')+'</span>'}
function anim(id){Anim.run($(id),id)}
var st={view:'daily',prev:'daily',day:S.today(),week:S.monday(S.today()),month:S.today().slice(0,7),addCat:S.CATS[0],addSlot:new Date().getHours()>=13?'오후':'오전',ed:null};
try{var lc=localStorage.getItem('workreporter.lastCat');if(S.CATS.indexOf(lc)>=0)st.addCat=lc}catch(e){}

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){var t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true},2000)}
function d(s){return S.parse(s)}
function md(s){var x=d(s);return (x.getMonth()+1)+'/'+x.getDate()}
function on(el,ev,fn){el.addEventListener(ev,fn)}
function seg(el,list,sel,pick){
  el.innerHTML=list.map(function(v){return '<b role="button" class="'+(v===sel?'on':'')+'" data-v="'+esc(v)+'">'+esc(v)+'</b>'}).join('');
  [].forEach.call(el.children,function(b){b.onclick=function(){pick(b.dataset.v)}});
}

/* ---------- 탭 ---------- */
function show(v){
  if(v!=='data')st.prev=v;st.view=v;Anim.reset(v);
  ['daily','weekly','monthly','data'].forEach(function(k){$(k).classList.toggle('on',k===v)});
  [].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.classList.toggle('on',b.dataset.v===v)});
  render();window.scrollTo(0,0);
}
function render(){({daily:rDay,weekly:rWeek,monthly:rMonth,data:rData})[st.view]()}

/* ---------- 일간 ---------- */
function ringSVG(p){var r=15.5,c=2*Math.PI*r,l=c*p/100;
  return '<svg width="92" height="92" viewBox="0 0 36 36"><circle cx="18" cy="18" r="'+r+'" fill="none" stroke="'+TRACK+'" stroke-width="4"/>'+
  '<circle data-a="ring" data-v="'+p+'" data-c="'+c.toFixed(2)+'" cx="18" cy="18" r="'+r+'" fill="none" stroke="'+AC+'" stroke-width="4" stroke-dasharray="'+l.toFixed(1)+' '+c.toFixed(1)+'" stroke-linecap="round" transform="rotate(-90 18 18)"'+(p>0?'':' style="opacity:0"')+'/>'+
  '<text x="18" y="20.5" text-anchor="middle" font-size="8" font-weight="700" fill="'+P.RTX+'"><tspan data-a="num" data-v="'+p+'" data-suf="%">'+p+'%</tspan></text></svg>'}
function prevRecordDay(s){var x=s;for(var i=0;i<14;i++){x=S.addDays(x,-1);if(S.byDate(x).length)return x}return null}
var CHK='<svg viewBox="0 0 16 16"><path d="M3.2 8.4l3.1 3L12.8 4.8"/></svg>';
function statusMeta(e){
  if(e.status==='진행 중')return '<span class="prog">진행 중'+(e.progress?' '+e.progress+'%':'')+'</span>';
  if(e.status==='보류')return '<span class="prog">보류</span>';
  return e.status;
}
function rDay(){
  var x=d(st.day),isT=st.day===S.today();
  $('dTitle').textContent=isT?'오늘 업무':(x.getMonth()+1)+'월 '+x.getDate()+'일 업무';
  $('dSub').textContent=x.getFullYear()+'년 '+(x.getMonth()+1)+'월 '+x.getDate()+'일 ('+WD[x.getDay()]+') · 08:30 ~ 17:30';
  var list=S.byDate(st.day),c=S.counts(list),p=S.rate(list);
  $('dRing').innerHTML=ringSVG(p);
  $('dBig').innerHTML=N(c.done)+'<small> / '+c.total+'건 완료</small>';
  var kv='진행 중 '+c['진행 중']+' · 보류 '+c['보류']+' · 미완료 '+c['미완료']+(c['위임']?' · 위임 '+c['위임']:''),pv=prevRecordDay(st.day);
  if(pv){var diff=c.done-S.counts(S.byDate(pv)).done;kv+='<br>'+(pv===S.addDays(st.day,-1)?'어제':'지난 근무일')+'보다 완료 '+(diff>0?'+':'')+diff+'건'}
  $('dKv').innerHTML=kv;
  var sts=S.STATUSES.filter(function(s){return s!=='위임'||c['위임']});
  $('dStack').innerHTML=c.total?S.STATUSES.map(function(s){var w=c[s]?(c[s]*100/c.total).toFixed(2):0;return '<i data-a="w" data-k="st'+s+'" data-v="'+w+'" style="width:'+w+'%;background:'+STC[s]+'"></i>'}).join(''):'';
  $('dLeg').innerHTML=sts.map(function(s){return '<span><i style="background:'+STC[s]+'"></i>'+s+' '+c[s]+'</span>'}).join('');
  seg($('addCats'),S.CATS,st.addCat,function(v){st.addCat=v;try{localStorage.setItem('workreporter.lastCat',v)}catch(e){}rDay()});
  seg($('addSlots'),S.SLOTS,st.addSlot,function(v){st.addSlot=v;rDay()});
  $('dSlots').innerHTML=S.SLOTS.map(function(sl){
    var l=list.filter(function(e){return e.slot===sl});
    return '<div class="card"><div class="ct">'+sl+' <span>'+TIMES[sl]+'</span></div>'+(l.length?l.map(function(e){var dn=S.isDone(e);
      return '<div class="task'+(dn?' done':'')+'" data-id="'+e.id+'"><button class="cbw" aria-label="완료 체크"><div class="cb">'+(dn?'✓':'')+'</div></button>'+
      '<button class="tb"><div class="tt">'+esc(e.text)+'</div><div class="meta"><span class="chip">'+esc(e.cat)+'</span>'+(e.sub?'<span>'+esc(e.sub)+' ·</span>':'')+statusMeta(e)+(e.carried?'<span style="color:'+P.TEAL+'">→ '+md(e.carried)+'</span>':'')+'</div></button></div>'}).join(''):'<div class="empty">업무 없음</div>')+'</div>';
  }).join('');
  [].forEach.call($('dSlots').querySelectorAll('.task'),function(t){var id=t.dataset.id;
    t.querySelector('.cbw').onclick=function(){S.toggle(id);rDay()};
    t.querySelector('.tb').onclick=function(){openEd(id)}});
  var car=list.filter(function(e){return e.carried});
  $('dCarry').innerHTML=car.map(function(e){return '· '+esc(e.text)+' → '+(e.carried===S.nextWorkday(st.day)?'내일':md(e.carried))+(!S.isDone(e)?' <span class="prog">'+e.status+'</span>':'')}).join('<br>');
  if(document.activeElement!==$('dNote'))$('dNote').value=S.note(st.day);
  autosize($('dNote'));
  anim('daily');
}
function autosize(t){t.style.height='auto';t.style.height=Math.max(42,t.scrollHeight+2)+'px'}

/* 수정 시트 */
function openEd(id){var e=S.get(id);if(!e)return;st.ed={id:id,status:e.status,cat:e.cat,slot:e.slot};
  st.ed.progress=e.progress||0;$('edText').value=e.text;$('edSub').value=e.sub||'';drawEd();$('sheetBg').hidden=false}
function drawEd(){var s=st.ed;
  seg($('edStatus'),S.STATUSES,s.status,function(v){s.status=v;drawEd()});
  seg($('edCats'),S.CATS,s.cat,function(v){s.cat=v;drawEd()});
  seg($('edSlots'),S.SLOTS,s.slot,function(v){s.slot=v;drawEd()});
  $('edProgRow').style.display=s.status==='진행 중'?'block':'none';
  seg($('edProg'),['0','25','50','75','100'],String(s.progress||0),function(v){v=+v;if(v===100){s.status='완료';s.progress=0}else s.progress=v;drawEd()});
  [].forEach.call($('edProg').children,function(b){b.textContent=b.dataset.v+'%'});
  var e=S.get(s.id);$('edCarry').textContent=e&&e.carried?'내일로 넘김 ('+md(e.carried)+') · 다시 넘기기':'내일로 넘기기';
}
function closeEd(){$('sheetBg').hidden=true;st.ed=null}

/* ---------- 집계 공통 ---------- */
function kpis(el,items){el.innerHTML=items.map(function(i){var v=i[0],dec=String(v).indexOf('.')>=0?1:0;return '<div class="kpi"><div class="n">'+N(v,{dec:dec,suf:i[2]})+'</div><div class="l">'+i[1]+'</div></div>'}).join('')}
// items: {x,total,done} — 첫 최종 시안 막대 + 차오르기
function bars(el,items){
  var max=Math.max.apply(null,items.map(function(i){return i.total}).concat([1]));
  el.innerHTML=items.map(function(i,k){var h=i.total?Math.max(6,i.total*100/max):0,hd=i.total?i.done*100/i.total:0,dl=k*60;
    return '<div class="bar'+(i.total?'':' zero')+'"><span class="v">'+(i.total?N(i.total):'')+'</span><i data-a="h" data-v="'+h.toFixed(2)+'" data-d="'+dl+'" style="height:'+h.toFixed(2)+'%">'+(i.total?'<em data-a="h" data-v="'+hd.toFixed(2)+'" data-d="'+(dl+120)+'" style="height:'+hd.toFixed(2)+'%"></em>':'')+'</i><span class="x">'+i.x+'</span></div>'}).join('');
}
function catRows(el,list){
  var m=S.byCat(list),t=list.length;m.sort(function(a,b){return b.total-a.total});
  el.innerHTML=t?m.map(function(c,k){var w=(c.total*100/t).toFixed(2);return '<div class="hb"><span>'+esc(c.cat)+'</span><span class="t"><i data-a="w" data-k="hb'+esc(c.cat)+'" data-v="'+w+'" data-d="'+(k*50)+'" style="width:'+w+'%;background:'+CC[c.cat]+'"></i></span><span class="r">'+N(c.total)+'건</span></div>'}).join(''):'<div class="empty">기록 없음</div>';
}
function uniqDone(list){var seen={},out=[];list.forEach(function(e){if(!S.isDone(e))return;var k=e.text.toLowerCase();if(seen[k]){seen[k].n++;return}seen[k]={t:e.text,n:1,cat:e.cat};out.push(seen[k])});return out}
function leftovers(list){var last={};list.forEach(function(e){last[e.text.toLowerCase()]=e});
  return Object.keys(last).map(function(k){return last[k]}).filter(function(e){return !S.isDone(e)})}
function weekOf(mon){var th=S.addDays(mon,3),t=d(th);return {m:t.getMonth()+1,n:Math.ceil(t.getDate()/7)}}

/* ---------- 주간 ---------- */
function rWeek(){
  var a=st.week,days=[];for(var i=0;i<7;i++){var s=S.addDays(a,i),l=S.byDate(s);if(i<5||l.length)days.push({s:s,l:l})}
  var b=days[days.length-1].s,all=S.range(a,S.addDays(a,6)),wk=weekOf(a),cur=a===S.monday(S.today());
  $('wTitle').textContent=cur?'이번 주':(a===S.addDays(S.monday(S.today()),-7)?'지난주':wk.m+'월 '+wk.n+'주차');
  $('wSub').textContent=wk.m+'월 '+wk.n+'주차 · '+md(a)+' ~ '+md(b);
  var worked=days.filter(function(x){return x.l.length}).length;
  kpis($('wKpis'),[[all.length,'업무 기록','건'],[all.length?S.rate(all):0,'평균 달성률','%'],[worked,'근무일','일']]);
  bars($('wBars'),days.map(function(x){return {x:WD[d(x.s).getDay()],total:x.l.length,done:x.l.filter(function(e){return S.isDone(e)}).length}}));
  catRows($('wCats'),all);
  var ud=uniqDone(all);
  $('wDone').innerHTML=ud.length?'<ul class="note">'+ud.slice(0,6).map(function(u){return '<li>'+esc(u.t)+(u.n>1?' '+u.n+'건':'')+'</li>'}).join('')+'</ul>'+(ud.length>6?'<div class="small" style="margin-top:4px">외 '+(ud.length-6)+'건</div>':''):'<div class="empty">완료한 업무가 없어요</div>';
  var lo=leftovers(all);
  $('wCarry').innerHTML=lo.length?lo.slice(0,8).map(function(e){return '· '+esc(e.text)+' <span class="'+(e.status==='미완료'?'':'prog')+'"'+(e.status==='미완료'?' style="color:'+P.SUB+'"':'')+'>'+e.status+(e.progress?' '+e.progress+'%':'')+'</span>'}).join('<br>'):'<span class="empty">없어요</span>';
  anim('weekly');
}
function weeklyMinutes(){
  var a=st.week,all=S.range(a,S.addDays(a,6)),fri=S.addDays(a,4),f=d(fri);
  var g=function(cat){var u=uniqDone(all.filter(function(e){return e.cat===cat}));return u.length?u.map(function(x){return '\t\to '+x.t}).join('\n'):'\t\to -'};
  var lo=leftovers(all);
  var L=[f.getFullYear()+'/'+S.pad(f.getMonth()+1)+'/'+S.pad(f.getDate())+' 주간 회의록','-금주 업무성과','\t● 경영지원','\t– 사무업무 지원',g('사무업무 지원'),'\t– 경영업무 지원',g('경영업무 지원'),
    '\t● 연구지원','\t– 중기부과제',g('중기부과제'),'\t– 산자부과제',g('산자부과제'),'\t– 공통',g('공통'),'\t● 학습·회의·기타',g('학습·회의·기타'),
    '-계획대비 차질 내역'].concat(lo.filter(function(e){return e.status==='보류'||e.status==='미완료'}).map(function(e){return '\t● '+e.text+' ('+e.status+')'}))
    .concat(['-차주업무계획']).concat(lo.map(function(e){return '\t● '+e.text}));
  return L.join('\n');
}
function copyText(t){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise(function(res,rej){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy')?res():rej()}catch(e){rej(e)}ta.remove()});
}

/* ---------- 월간 ---------- */
function heat(p){return p<=40?0:p<=70?1:p<=90?2:3}
function rMonth(){
  var ym=st.month,y=+ym.slice(0,4),m=+ym.slice(5,7),last=new Date(y,m,0).getDate(),a=ym+'-01',b=ym+'-'+S.pad(last),all=S.range(a,b);
  var rec={};all.forEach(function(e){rec[e.date]=1});var rd=Object.keys(rec).sort();
  $('mTitle').textContent=(y!==new Date().getFullYear()?y+'년 ':'')+m+'월';
  $('mSub').textContent=rd.length?y+'.'+S.pad(m)+'.'+rd[0].slice(8)+' ~ '+S.pad(m)+'.'+rd[rd.length-1].slice(8)+' · 근무 '+rd.length+'일':y+'.'+S.pad(m)+' · 기록 없음';
  kpis($('mKpis'),[[all.length,'업무 기록','건'],[all.length?S.rate(all):0,'평균 달성률','%'],[rd.length?(all.length/rd.length).toFixed(1):'0','하루 평균','건']]);
  var h=WD.slice(1).concat(['일']).map(function(w){return '<span>'+w+'</span>'}).join(''),start=1;
  while(start<=last&&S.isWeekend(ym+'-'+S.pad(start))&&!rec[ym+'-'+S.pad(start)])start++;
  var off=(d(ym+'-'+S.pad(start)).getDay()+6)%7;for(var k=0;k<off;k++)h+='<s></s>';
  for(var i=start;i<=last;i++){var s=ym+'-'+S.pad(i),l=S.byDate(s);
    if(l.length){var p=S.rate(l),lv=heat(p),tx=P.HTX[lv];h+='<s data-a="heat" data-k="c'+i+'" data-from="'+HEAT[0]+'" data-to="'+HEAT[lv]+'" data-d="'+(i*14)+'" data-tx="'+tx+'" data-txf="'+P.HTXF+'" style="background:'+HEAT[lv]+';color:'+tx+'" title="'+p+'%">'+i+'</s>'}
    else h+='<s style="color:'+P.EMPTY+'">'+i+'</s>'}
  $('mCal').innerHTML=h;
  $('mHeatLeg').innerHTML=['0~40%','41~70%','71~90%','91% 이상'].map(function(t,k){return '<span><i style="background:'+HEAT[k]+'"></i>'+t+'</span>'}).join('');
  var w=S.monday(a),items=[],n=1;
  while(w<=b){var s1=w<a?a:w,e1=S.addDays(w,6)>b?b:S.addDays(w,6),l2=S.range(s1,e1),hasWd=false;
    for(var q=s1;q<=e1;q=S.addDays(q,1))if(!S.isWeekend(q))hasWd=true;
    if(hasWd||l2.length){items.push({x:n+'주',total:l2.length,done:l2.filter(function(e){return S.isDone(e)}).length});n++}
    w=S.addDays(w,7)}
  bars($('mBars'),items);
  var cm=S.byCat(all).filter(function(c){return c.total}).sort(function(p,q){return q.total-p.total});
  $('mStack').innerHTML=cm.map(function(c){var w=(c.total*100/all.length).toFixed(2);return '<i data-a="w" data-k="ms'+esc(c.cat)+'" data-v="'+w+'" style="width:'+w+'%;background:'+CC[c.cat]+'"></i>'}).join('');
  $('mLeg').innerHTML=cm.length?cm.map(function(c){return '<span><i style="background:'+CC[c.cat]+'"></i>'+S.SHORT[c.cat]+' '+Math.round(c.total*100/all.length)+'%</span>'}).join(''):'<span>기록 없음</span>';
  anim('monthly');
}
function monthDoc(){
  var r;try{r=Report.build(st.month)}catch(err){console.error(err);toast('보고서를 만들지 못했어요');return}
  if(!r){toast('이 달 기록이 없어요');return}
  download(r.name,r.blob,r.blob.type);toast('월간 보고서를 내려받았어요');
}
function profileLoad(){var p=Report.profile();$('pfName').value=p.name||'';$('pfPos').value=p.pos||'';$('pfTeam').value=p.team||''}
function profileSave(){Report.profile({name:$('pfName').value.trim(),pos:$('pfPos').value.trim(),team:$('pfTeam').value.trim()})}

/* ---------- 데이터 ---------- */
function rData(){
  var db=S.data(),n=db.entries.length,days={},smp=0;db.entries.forEach(function(e){days[e.date]=1;if(e.sample)smp++});
  kpis($('xKpis'),[[n,'저장된 업무','건'],[Object.keys(days).length,'기록일','일'],[smp,'예시','건']]);
  var tm=themePref();seg($('thSeg'),['다크','화이트','자동'],{dark:'다크',light:'화이트',auto:'자동'}[tm],function(v){setTheme({'다크':'dark','화이트':'light','자동':'auto'}[v])});
  $('thNote').textContent=tm==='auto'?'자동: 기기 설정(밝게/어둡게)을 따라가요. 지금은 '+(P===PAL.light?'화이트':'다크')+'.':'헤더의 「'+(P===PAL.light?'다크':'화이트')+'」 버튼으로도 바로 바꿀 수 있어요.';
  profileLoad();anim('data');
  $('xRate').textContent='달성률 = 완료 ÷ 전체 (진행 중·보류·미완료 포함, 위임은 완료로 계산)';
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
    var r=S.add({date:st.day,text:t,cat:st.addCat,slot:st.addSlot,sub:$('addSub').value});
    if(r.error==='dup'){toast('같은 업무가 이미 있어요');return}$('addText').value='';rDay()};
  $('addSubTog').onclick=function(){var i=$('addSub'),open=i.hidden;i.hidden=!open;this.textContent=open?'− 소분류':'+ 소분류';this.classList.toggle('on',open);if(open)i.focus();else i.value=''};
  var nt;$('dNote').oninput=function(){var v=this.value,day=st.day;autosize(this);clearTimeout(nt);nt=setTimeout(function(){S.note(day,v)},300)};
  $('dNote').onblur=function(){S.note(st.day,this.value)};
  $('edForm').onsubmit=function(ev){ev.preventDefault();var s=st.ed,p=s.progress||0;
    var patch={text:$('edText').value,status:s.status,cat:s.cat,slot:s.slot,sub:$('edSub').value.trim()};if(s.status==='진행 중'&&p>0&&p<100)patch.progress=p;else patch.progress=undefined;
    var r=S.update(s.id,patch);if(r&&r.error==='dup'){toast('같은 업무가 이미 있어요');return}if(r&&r.error)return;closeEd();render()};
  $('edCancel').onclick=closeEd;$('sheetBg').onclick=function(ev){if(ev.target===this)closeEd()};
  $('edDel').onclick=function(){if(!confirm('이 업무를 삭제할까요?'))return;if(!confirm('삭제하면 되돌릴 수 없어요. 정말 지울까요?'))return;S.remove(st.ed.id);closeEd();render()};
  $('edCarry').onclick=function(){var r=S.carry(st.ed.id);if(!r)return;toast(r.dup?md(r.to)+'에 이미 있어요':md(r.to)+'로 넘겼어요');closeEd();render()};
  $('wCopy').onclick=function(){var b=this;copyText(weeklyMinutes()).then(function(){b.textContent='복사했어요';b.classList.add('ok');
    setTimeout(function(){b.textContent='주간 회의록 형식으로 복사하기';b.classList.remove('ok')},2000)},function(){toast('복사하지 못했어요')})};
  $('mDoc').onclick=monthDoc;
  ['pfName','pfPos','pfTeam'].forEach(function(k){on($(k),'change',function(){profileSave();toast('저장했어요')})});
  $('exJson').onclick=function(){download('WorkReporter_백업_'+stamp()+'.json',S.exportJSON(),'application/json');toast('JSON 저장')};
  $('exCsv').onclick=function(){download('WorkReporter_'+stamp()+'.csv',S.exportCSV(),'text/csv;charset=utf-8');toast('CSV 저장')};
  $('imFile').onchange=function(){var f=this.files&&this.files[0],inp=this;if(!f)return;var rd=new FileReader();
    rd.onload=function(){var out=$('imResult');out.hidden=false;
      try{var r=S.importText(rd.result);out.textContent=f.name+': 새로 추가 '+r.added+'건 · 중복 건너뜀 '+r.dup+'건'+(r.updated?' (완료로 갱신 '+r.updated+'건)':'')+(r.bad?' · 날짜/내용 없는 줄 '+r.bad+'건 제외':'')+(r.notes?' · 메모 '+r.notes+'건':'')}
      catch(e){out.textContent='가져오기 실패: '+e.message}inp.value='';rData()};rd.readAsText(f,'utf-8')};
  $('sampleAdd').onclick=function(){var n=S.addSample();toast('예시 업무 '+n+'건 추가');rData()};
  $('sampleDel').onclick=function(){if(!confirm('예시 데이터만 지울까요?'))return;toast('예시 '+S.removeSample()+'건 삭제');rData()};
  $('allDel').onclick=function(){if(!S.data().entries.length)return;if(!confirm('모든 기록('+S.data().entries.length+'건)을 지울까요?'))return;if(!confirm('전체 기록을 지워요. 백업 먼저 하세요. 정말 지울까요?'))return;S.clearAll();rData();toast('전체 삭제')};
}
window.WR={show:show,state:st,render:render,weeklyMinutes:weeklyMinutes};
S.load();applyTheme();bind();
var h=(location.hash||'').slice(1);show(['daily','weekly','monthly','data'].indexOf(h)>=0?h:'daily');
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=5').catch(function(){});
})();
