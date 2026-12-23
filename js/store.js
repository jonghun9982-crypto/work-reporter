/* Work Reporter v13 — 데이터·계산 (v13: 과거 기록 보완 fix13, 이름 통일 origTitle — 모두 선택 항목)
   이전: v11 (업무 한 건 = 기록 한 개)
   새 저장 키: workreporter.v3  (예전 키 workreporter.v1은 읽기만 하고 절대 고치지 않음 → 되돌림용 원본) */
(function(g){
'use strict';

/* ===== 설정 ===== */
// 달성률 = (완료 + 위임) ÷ 전체   · 전체 = 그 기간에 열려 있던(진행된) 업무 수
var RATE_MODE='all';
var KEY='workreporter.v3', KEY1='workreporter.v1', OLD_KEY='worklog.v1';
var CATS=['사무업무 지원','경영업무 지원','중기부과제','산자부과제','공통','학습·회의·기타'];
var SHORT={'사무업무 지원':'사무','경영업무 지원':'경영업무','중기부과제':'중기부','산자부과제':'산자부','공통':'공통','학습·회의·기타':'학습·회의·기타'};
var COLOR={'사무업무 지원':'#A3ABBA','경영업무 지원':'#7C93FF','중기부과제':'#3FBFB0','산자부과제':'#A08BFF','공통':'#FF8FB1','학습·회의·기타':'#86C46A'};
var TINT={'사무업무 지원':'#252B36','경영업무 지원':'#1E2648','중기부과제':'#123230','산자부과제':'#2A2347','공통':'#3A1E2B','학습·회의·기타':'#1C3220'};
/* v12: 분류 버튼은 기기마다 자유롭게 (키 workreporter.categories). 기록에 저장된 분류 이름은 절대 바꾸지 않음 */
var CKEY='workreporter.categories';
var PALX=['#F59E6B','#5FB7F0','#E57BD6','#9BD35A','#F2C14E','#B79CFF','#FF8A8A','#4FC3A1','#6FA8FF','#C9A66B','#E0A3FF','#7FD1E8'];
function hashC(n){var h=0;n=String(n);for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))|0;return PALX[Math.abs(h)%PALX.length]}
function catCfg(){var j=read(CKEY),out=[],seen={};
  if(j&&Array.isArray(j.cats))j.cats.forEach(function(c){var n=norm(c&&c.name);if(n&&!seen[n.toLowerCase()]){seen[n.toLowerCase()]=1;out.push({name:n,color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:(COLOR[n]||hashC(n))})}});
  if(j&&Array.isArray(j.cats))return out;   // v28: 저장된 분류가 있으면 그대로 (빈 목록도 그대로)
  if(MEM!==null&&MEMSAMPLE)return SCATS.map(function(n){return {name:n,color:COLOR[n]||hashC(n)}});   // 둘러보기에서 '예시 데이터 보기'를 눌렀을 때만 예시 분류
  if(MEM!==null)return [];   // v29: 둘러보기 기본은 빈 분류
  // v28: 처음 로그인한 빈 계정은 분류 없이 시작. 예전부터 쓰던 기록만 있고 분류 설정이 없으면 기록에 쓰인 분류를 보여 줌
  var u=usedCats();return Object.keys(u).sort(function(a,b){var ia=CATS.indexOf(a),ib=CATS.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b)}).map(function(n){return {name:n,color:COLOR[n]||hashC(n)}})}
function catList(){return catCfg().map(function(c){return c.name})}
function saveCats(a){try{lsSet(CKEY,JSON.stringify({version:1,cats:a,updatedAt:new Date().toISOString()}));return true}catch(e){return false}}
function catIdx(a,n){n=norm(n).toLowerCase();for(var i=0;i<a.length;i++)if(a[i].name.toLowerCase()===n)return i;return -1}
function catCheck(a,n,skip){n=norm(n);if(!n)return 'empty';if(n.length>20)return 'long';var i=catIdx(a,n);if(i>=0&&i!==skip)return 'dup';return ''}
function catAdd(n){var a=catCfg(),e=catCheck(a,n);if(e)return {error:e};n=norm(n);
  var used={};a.forEach(function(c){used[c.color]=1});var col=COLOR[n]||PALX.filter(function(x){return !used[x]})[0]||hashC(n);
  a.push({name:n,color:col});saveCats(a);return {ok:true,name:n}}
function catRename(o,n){var a=catCfg(),i=catIdx(a,o);if(i<0)return {error:'none'};var e=catCheck(a,n,i);if(e)return {error:e};a[i].name=norm(n);saveCats(a);return {ok:true,name:a[i].name}}
function catRemove(n){var a=catCfg(),i=catIdx(a,n);if(i<0)return {error:'none'};if(a.length<=1)return {error:'last'};a.splice(i,1);saveCats(a);return {ok:true}}
function catMove(n,d){var a=catCfg(),i=catIdx(a,n),j=i+d;if(i<0||j<0||j>=a.length)return {error:'edge'};var t=a[i];a[i]=a[j];a[j]=t;saveCats(a);return {ok:true}}
function catReset(){try{lsDel(CKEY)}catch(e){}return {ok:true}}
function isActiveCat(n){return catIdx(catCfg(),n)>=0}
// 버튼에 없는 분류(지웠거나 이름을 바꾸기 전 이름)도 기록이 있으면 그대로 보여 줌
function usedCats(){var m={};db.items.forEach(function(it){if(it.cat)m[it.cat]=(m[it.cat]||0)+1});return m}
function allCats(){var l=catList(),u=usedCats(),x=Object.keys(u).filter(function(k){return catIdx(catCfg(),k)<0}).sort(function(a,b){var ia=CATS.indexOf(a),ib=CATS.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b)});return l.concat(x)}
function catColor(n){var a=catCfg(),i=catIdx(a,n);return i>=0?a[i].color:(COLOR[n]||hashC(n))}
function catShort(n){return SHORT[n]||n}
var STATUSES=['진행 전','진행 중','보류','위임','완료'];
var GROUPS=['진행 중','진행 전','보류','위임','완료'];
function isDone(e){var t=e.status!=null?e.status:e.s;return t==='완료'||t==='위임'}
var SLOTS=['오전','오후'],SLOT_TIME={'오전':'09:00','오후':'14:00'};
var SUBMAP={'연구지원·중기부(TIPS)':'중기부과제','연구지원·산자부':'산자부과제','연구지원·공통(RCMS 등)':'공통',
 '회계·세무(기장)':'경영업무 지원','재무·자금':'경영업무 지원','인사·급여':'경영업무 지원',
 '행사·대외지원':'사무업무 지원','사무·총무':'사무업무 지원','학습·회의·기타':'학습·회의·기타'};

/* ===== 날짜 ===== */
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var p=String(s).slice(0,10).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(s,n){var d=parse(s);d.setDate(d.getDate()+n);return ymd(d)}
function monday(s){var d=parse(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)}
function today(){return ymd(new Date())}
function nowHM(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
function isWeekend(s){var w=parse(s).getDay();return w===0||w===6}
function nextWorkday(s){var d=addDays(s,1);while(isWeekend(d))d=addDays(d,1);return d}
function prevWorkday(s,n){var d=s;for(var i=0;i<(n||1);i++){d=addDays(d,-1);while(isWeekend(d))d=addDays(d,-1)}return d}
function normDate(v){v=String(v||'').trim();var m=v.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/)||v.match(/^(\d{4})(\d{2})(\d{2})/);
  if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1?ymd(d):null}
// 'YYYY-MM-DDTHH:MM' 로 맞춤 (날짜만 있으면 defTime)
function normDT(v,defTime){v=String(v||'').trim();if(!v)return '';var dd=normDate(v);if(!dd)return '';
  var t=v.slice(8).match(/(\d{1,2}):(\d{2})/);return dd+'T'+(t?pad(+t[1])+':'+t[2]:(defTime||'09:00'))}
function dOf(dt){return dt?String(dt).slice(0,10):''}
function hoursBetween(a,b){if(!a||!b)return 0;var A=new Date(a.replace('T',' ').replace(/-/g,'/')),B=new Date(b.replace('T',' ').replace(/-/g,'/'));return Math.max(0,(B-A)/36e5)}

/* ===== 저장 ===== */
var db=fresh();
function fresh(){return {version:3,items:[],notes:{},legacySeen:{},notesSeen:{},migratedAt:'',migratedCount:0,migratedRows:0}}
/* v28: 로그인 전 둘러보기 — 샘플은 메모리에만 (실제 저장 키는 읽지도 쓰지도 않음) */
var MEMSAMPLE=false, MEM=null, MEMK=['workreporter.v3','workreporter.v1','worklog.v1','workreporter.categories'];
function inMem(k){return MEM!==null&&MEMK.indexOf(k)>=0}
function lsGet(k){if(inMem(k))return k in MEM?MEM[k]:null;return localStorage.getItem(k)}
function lsSet(k,v){if(inMem(k)){MEM[k]=String(v);return}localStorage.setItem(k,v)}
function lsDel(k){if(inMem(k)){delete MEM[k];return}localStorage.removeItem(k)}
function memStart(sample){MEM={};MEMSAMPLE=!!sample;load()}   // v29: 둘러보기는 기본 빈 화면, sample=true일 때만 예시
function memStop(){MEM=null;load()}
function read(k){try{return JSON.parse(lsGet(k)||'null')}catch(e){return null}}
function load(){
  var j=read(KEY);
  if(j&&Array.isArray(j.items)){db=j;['notes','legacySeen','notesSeen'].forEach(function(k){db[k]=db[k]||{}});db.items.forEach(fixItem)}
  else db=fresh();
  migrate();
  autoFix();
}
/* 예전 기록(workreporter.v1) → 새 기록. 원본은 그대로 두고, 이미 옮긴 줄(id)은 다시 옮기지 않음 (여러 번 열어도 중복 없음) */
function migrate(){
  var old=read(KEY1);
  if(!(old&&Array.isArray(old.entries))){var o2=read(OLD_KEY);old=o2&&Array.isArray(o2.entries)?{entries:o2.entries,notes:{}}:null}
  if(!old)return 0;
  // 시각은 그날 모든 줄을 기준으로 매김(이미 옮긴 줄 포함) → 몇 번을 돌려도 같은 시각
  var rows=prepRows(old.entries.map(function(e,i){if(!e)return null;return {date:e.date,text:e.text,cat:e.cat,sub:e.sub,status:e.status,done:e.done===true?'1':'',progress:e.progress,slot:e.slot,
    order:e.order,createdAt:e.createdAt,sample:e.sample,lid:String(e.id||(e.date+'|'+e.text+'|'+e.cat)),idx:i}}).filter(Boolean),false);
  var r={added:0,merged:0,dup:0,updated:0},n0=0;
  rows.forEach(function(x){if(db.legacySeen[x.lid])return;db.legacySeen[x.lid]=1;n0++;absorb(x,r)});
  var nn=0;Object.keys(old.notes||{}).forEach(function(dd){if(db.notesSeen[dd])return;db.notesSeen[dd]=1;if(!db.notes[dd]&&norm(old.notes[dd])){db.notes[dd]=old.notes[dd];nn++}});
  if(n0||nn||!db.migratedAt){if(!db.migratedAt)db.migratedAt=new Date().toISOString();db.migratedCount=(db.migratedCount||0)+r.added;db.migratedRows=(db.migratedRows||0)+n0;save()}
  return r.added;
}
/* ===== 예전 줄 → 업무 (같은 업무는 한 건으로 합치기) =====
   같은 업무 = 업무명(공백 정리·영문 대소문자 무시) + 대분류가 같고,
   앞 건이 아직 안 끝났고(완료·위임 전), 마지막 기록일로부터 MERGE_GAP일 안에 다시 나온 줄.
   이미 끝난 뒤 같은 이름이 또 나오면 새 건(반복 업무: 주간회의 등). */
var MERGE_GAP=14;
// 같은 날 같은 시간대 안에서 원래 순서대로 1시간씩: 오전 09·10·11·12시, 오후 14·15…23시. 넘치면 그 시간대 안에서 고르게 나눔
var SLOT_WIN={'오전':[540,240],'오후':[840,600]};
function hm(m){return pad(Math.floor(m/60))+':'+pad(m%60)}
function prepRows(list,isImport){
  var out=[];list.forEach(function(r,i){var date=normDate(r.date),txt=norm(r.text);if(!date||!txt)return;
    var c=mapCat(r.cat,r.sub),st=mapStatus(r.status,r.done,r.progress),slot=/오후|pm/i.test(r.slot)?'오후':'오전';
    out.push({date:date,title:txt,cat:c.cat,sub:c.sub,s:st.status,p:isDone(st)?100:(st.progress||0),slot:slot,order:+r.order||0,idx:r.idx!=null?r.idx:i,
      createdAt:r.createdAt,sample:r.sample===true||r.sample==='1',lid:r.lid,note:r.note})});
  out.sort(function(a,b){return a.date.localeCompare(b.date)||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||a.order-b.order||a.idx-b.idx});
  var g={};out.forEach(function(x){var k=x.date+x.slot;(g[k]=g[k]||[]).push(x)});
  Object.keys(g).forEach(function(k){var L=g[k],w=SLOT_WIN[L[0].slot],step=Math.min(60,Math.floor(w[1]/L.length));
    L.forEach(function(x,i){x.dt=x.date+'T'+hm(w[0]+i*step)})});
  return out;
}
function tkey(title,cat){return norm(title).toLowerCase()+'|'+cat}
function lastD(it){var h=it.hist||[];return h.length?h[h.length-1].d:startD(it)}
function gapDays(a,b){return Math.round((parse(b)-parse(a))/864e5)}
function absorb(x,r){
  var k=tkey(x.title,x.cat),cs=db.items.filter(function(it){return tkey(it.title,it.cat)===k});
  // 1) 이미 그날 기록이 있는 같은 업무 → 중복 (다시 가져와도 늘지 않음)
  for(var i=0;i<cs.length;i++){var c=cs[i];if(startD(c)===x.date||(c.hist||[]).some(function(h){return h.d===x.date})){
    if(isDone(x)&&!isDone(c)&&x.date>=lastD(c)){c.preDone={p:c.progress,s:c.status};c.status=x.s;c.progress=100;c.doneAt=x.dt<c.start?c.start:x.dt;delete c.until;touch(c,x.date);r.updated++}
    else r.dup++;return c}}
  // 2) 아직 안 끝난 같은 업무가 MERGE_GAP일 안에 있으면 이어 붙임
  var open=cs.filter(function(c){return !isDone(c)&&lastD(c)<x.date&&gapDays(lastD(c),x.date)<=MERGE_GAP}).sort(function(a,b){return lastD(b).localeCompare(lastD(a))})[0];
  if(open){var pp=open.progress,ps=open.status,dn=isDone(x),p=dn?100:Math.max(pp,x.p),s=x.s;
    if(s==='진행 전'&&p>0)s='진행 중';
    open.status=s;open.progress=p;open.hist.push({d:x.date,p:p,s:s});
    if(dn){open.preDone={p:pp,s:ps};open.doneAt=x.dt;delete open.until}else if('until' in open)open.until=x.date;
    if(x.lid){open.legacyIds=open.legacyIds||(open.legacyId?[open.legacyId]:[]);open.legacyIds.push(x.lid)}
    r.merged++;return open}
  // 3) 새 건
  var it={id:uid(),title:x.title,cat:x.cat,status:x.s,progress:x.p,start:x.dt,due:'',doneAt:isDone(x)?x.dt:'',memo:'',
    hist:[{d:x.date,p:x.p,s:x.s}],createdAt:x.createdAt||new Date().toISOString(),slot:x.slot};
  if(x.sub)it.sub=x.sub;if(!isDone(it))it.until=x.date;if(x.sample)it.sample=true;if(x.lid)it.legacyId=x.lid;if(x.order)it.order=x.order;
  db.items.push(it);r.added++;return it;
}
function save(){try{lsSet(KEY,JSON.stringify(db));return true}catch(e){return false}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function ikey(it){return dOf(it.start)+'|'+norm(it.title).toLowerCase()+'|'+it.cat}
function keyMap(skip){var m={};db.items.forEach(function(x){if(x.id!==skip)m[ikey(x)]=x});return m}
function fixItem(it){
  if(STATUSES.indexOf(it.status)<0)it.status=mapStatus(it.status).status;
  if(!norm(it.cat))it.cat=mapCat(it.cat,it.sub).cat; // v12: 사용자가 만든 분류 이름도 그대로 둠
  it.progress=Math.max(0,Math.min(100,Math.round(+it.progress||0)));
  if(!Array.isArray(it.hist)||!it.hist.length)it.hist=[{d:dOf(it.start),p:it.progress,s:it.status}];
  if(isDone(it)&&!it.doneAt)it.doneAt=it.start;if(!isDone(it))it.doneAt='';
}
/* ===== 조회 ===== */
function items(){return db.items}
function get(id){for(var i=0;i<db.items.length;i++)if(db.items[i].id===id)return db.items[i]}
function startD(it){return dOf(it.start)}
// 끝난 날: 완료·위임 = 완료일, 예전 미완료 줄 = 그날, 진행 중인 건 = 오늘(아직 안 끝남)
function endD(it){if(isDone(it))return dOf(it.doneAt)||startD(it);if(it.until)return it.until;var t=today(),s=startD(it);return s>t?s:t}
function inRange(it,a,b){return startD(it)<=b&&endD(it)>=a}
function sortFn(a,b){return String(a.start).localeCompare(String(b.start))||(a.order||0)-(b.order||0)||String(a.createdAt).localeCompare(String(b.createdAt))}
function active(a,b){b=b||a;return db.items.filter(function(it){return !isDiscarded(it)&&inRange(it,a,b)}).sort(sortFn)}
// v14: 폐기한 예전 기록은 화면·통계에서만 빠짐 (저장·백업에는 그대로 남음)
function isDiscarded(it){return !!(it&&it.fix13&&it.fix13.discarded)}
function liveItems(){return db.items.filter(function(it){return !isDiscarded(it)})}
// d날 기준 상태·진행률 (기록 이력에서)
function at(it,dd){var h=it.hist||[],r=null;for(var i=0;i<h.length;i++)if(h[i].d<=dd)r=h[i];
  if(isDone(it)&&dOf(it.doneAt)<=dd)return {s:it.status,p:it.progress};
  if(!r)return {s:'진행 전',p:0};if(r===h[h.length-1]&&!isDone(it))return {s:it.status,p:it.progress};return {s:r.s,p:r.p}}
function touched(it,dd){return (it.hist||[]).some(function(h){return h.d===dd})||startD(it)===dd||(isDone(it)&&dOf(it.doneAt)===dd)}
function spentH(it){return hoursBetween(it.start,isDone(it)?it.doneAt:(today()+'T'+nowHM()))}
/* 기간 집계: 전체 = 기간에 열려 있던 업무, 완료 = 기간 끝에 완료·위임 상태(=기간 안에 완료) */
function stats(a,b){
  var list=active(a,b),c={total:list.length,done:0};STATUSES.forEach(function(s){c[s]=0});
  var prev=addDays(a,-1),gain=0,moved=0,doneH=[],cat=allCats().map(function(k){return {cat:k,total:0,done:0}}),ci={};cat.forEach(function(k,i){ci[k.cat]=i});
  list.forEach(function(it){var e=at(it,b),f=startD(it)>prev?{p:0}:at(it,prev);c[e.s]++;var dn=e.s==='완료'||e.s==='위임';if(dn)c.done++;
    var gp=Math.max(0,e.p-f.p);gain+=gp;if(gp>0)moved++;if(dn&&isDone(it))doneH.push(spentH(it));
    var k=cat[ci[it.cat]];if(!k){k={cat:it.cat,total:0,done:0};ci[it.cat]=cat.length;cat.push(k)}k.total++;if(dn)k.done++});
  var avgH=doneH.length?doneH.reduce(function(s,x){return s+x},0)/doneH.length:0;
  return {list:list,c:c,rate:list.length?Math.round(c.done*100/list.length):0,gain:gain,moved:moved,avgH:avgH,nDone:doneH.length,byCat:cat};
}
function rate(list){var t=list.length,d=list.filter(isDone).length;return t?Math.round(d*100/t):0}
function byCat(list){var m=allCats().map(function(c){return {cat:c,total:0,done:0}}),ci={};m.forEach(function(k,i){ci[k.cat]=i});list.forEach(function(e){var k=m[ci[e.cat]];if(!k){k={cat:e.cat,total:0,done:0};ci[e.cat]=m.length;m.push(k)}k.total++;if(isDone(e))k.done++});return m}
function touchDays(a,b){var r={};db.items.forEach(function(it){if(isDiscarded(it))return;(it.hist||[]).forEach(function(h){if(h.d>=a&&h.d<=b)r[h.d]=1});if(isDone(it)){var x=dOf(it.doneAt);if(x>=a&&x<=b)r[x]=1}});return Object.keys(r).sort()}

/* ===== 기록 바꾸기 ===== */
function touch(it,dd){var h=it.hist=it.hist||[],i;for(i=0;i<h.length;i++)if(h[i].d===dd){h[i].p=it.progress;h[i].s=it.status;return}
  h.push({d:dd,p:it.progress,s:it.status});h.sort(function(x,y){return x.d.localeCompare(y.d)})}
function add(o){
  var st=STATUSES.indexOf(o.status)>=0?o.status:'진행 전',p=Math.max(0,Math.min(100,+o.progress||0));
  var start=normDT(o.start)||(today()+'T'+nowHM());
  var it={id:uid(),title:norm(o.title),cat:norm(o.cat)||catList()[0],status:st,progress:p,start:start,due:normDT(o.due,'17:30'),doneAt:'',memo:o.memo||'',hist:[],createdAt:new Date().toISOString()};
  if(o.sub&&norm(o.sub))it.sub=norm(o.sub);
  if(!it.title)return {error:'empty'};if(keyMap()[ikey(it)])return {error:'dup'};
  if(p>=100&&st!=='위임'){it.status='완료';it.progress=100}else if(p>0&&st==='진행 전')it.status='진행 중';
  if(isDone(it))it.doneAt=normDT(o.doneAt)||start;
  touch(it,startD(it));db.items.push(it);save();return {item:it};
}
/* patch: title, cat, sub, status, progress, start, due, doneAt, memo · when = 기록 시각(기본 지금) */
function update(id,patch,when){
  var it=get(id);if(!it)return null;var c=JSON.parse(JSON.stringify(it)),pS=c.status,pP=c.progress,wasDone=isDone(c);
  when=normDT(when)||(today()+'T'+nowHM());
  ['title','cat','sub','memo'].forEach(function(k){if(k in patch)c[k]=k==='memo'?String(patch[k]||''):norm(patch[k])});
  if('start' in patch)c.start=normDT(patch.start)||c.start;if('due' in patch)c.due=normDT(patch.due,'17:30');
  if('status' in patch&&STATUSES.indexOf(patch.status)>=0)c.status=patch.status;
  if('progress' in patch)c.progress=Math.max(0,Math.min(100,Math.round(+patch.progress||0)));
  var sC=c.status!==pS,pC=c.progress!==pP;
  var pre=wasDone&&!isDone(c)?preOf(it):null;
  if(sC){if(c.status==='완료')c.progress=100;else if(c.status==='진행 전')c.progress=0;else if(pre&&!('progress' in patch&&pC))c.progress=pre.p;else if(!isDone(c)&&c.progress>=100)c.progress=pre?pre.p:0}
  else if(pC){if(c.progress>=100){c.progress=100;if(c.status!=='위임')c.status='완료'}
    else if(isDone(c)){c.status=c.progress>0?'진행 중':'진행 전'}
    else if(c.progress>0&&c.status==='진행 전')c.status='진행 중';
    else if(c.progress===0&&c.status==='진행 중')c.status='진행 전'}
  if(isDone(c)){if(!wasDone){c.doneAt=when;c.preDone={p:pP,s:pS}}if(patch.doneAt&&normDT(patch.doneAt))c.doneAt=normDT(patch.doneAt);if(c.doneAt<c.start)c.doneAt=c.start}else c.doneAt='';
  if(!c.sub)delete c.sub;
  if(!c.title)return {error:'empty'};if(keyMap(id)[ikey(c)])return {error:'dup'};
  if(!isDone(c))delete c.preDone;
  if(sC||pC){delete c.until;if(isDone(c)&&!wasDone)delete c.prevStatus;touch(c,isDone(c)?dOf(c.doneAt):dOf(when))}
  Object.keys(it).forEach(function(k){delete it[k]});Object.keys(c).forEach(function(k){it[k]=c[k]});save();return {item:it};
}
function bump(id,delta,when){var it=get(id);if(!it)return null;return update(id,{progress:it.progress+delta},when)}
/* 다시 열 때 돌아갈 값: 완료 직전 진행률·상태 (없으면 진행 기록에서 완료 전 마지막 값, 그것도 없으면 0% 진행 전) */
function preOf(it){var d=it.preDone;if(d&&!isDone(d)&&d.p<100)return {p:Math.max(0,+d.p||0),s:STATUSES.indexOf(d.s)>=0?d.s:(d.p>0?'진행 중':'진행 전')};
  var h=(it.hist||[]).filter(function(x){return !isDone(x)&&x.p<100});if(h.length){var l=h[h.length-1];return {p:l.p,s:l.s}}return {p:0,s:'진행 전'}}
function toggle(id,when){var it=get(id);if(!it)return null;
  if(isDone(it)){var pr=preOf(it),back=pr.s;if(back==='진행 전'&&pr.p>0)back='진행 중';return update(id,{status:back},when)}
  var ps=it.status;var r=update(id,{status:'완료'},when);if(r&&r.item)r.item.prevStatus=ps,save();return r}
function resume(id){var it=get(id);if(!it)return null;delete it.until;touch(it,today());save();return it} // 예전 줄 이어서 진행
function remove(id){db.items=db.items.filter(function(e){return e.id!==id});save()}
/* v35: 우선순위 (선택 항목 priority = 1 이상의 정수, 작을수록 높은 순위). 진행률·상태·진행 기록은 건드리지 않음. 해제하면 항목을 지움 */
var PRI_MAX=999;
function normPri(v){if(v===''||v==null||typeof v==='boolean')return null;var n=typeof v==='number'?v:+String(v).trim();return isFinite(n)&&Math.floor(n)===n&&n>=1&&n<=PRI_MAX?n:null}
function priorityOf(it){return it?normPri(it.priority):null}
function setPriority(id,v){var it=get(id);if(!it)return {error:'none'};
  if(v===null||v===''||v===undefined){delete it.priority;save();return {item:it,priority:null}}
  var n=normPri(v);if(!n)return {error:'bad'};it.priority=n;save();return {item:it,priority:n}}
function note(date,v){if(v===undefined)return db.notes[date]||'';if(norm(v))db.notes[date]=v;else delete db.notes[date];save()}


/* ===== v13: 과거 업무일지 보완 =====
   예전 기록(v1에서 옮긴 줄·예전 형식으로 가져온 줄 = legacyId/legacyIds/slot 있음) 중
   - 완료 문구가 없던 건(그날 이후 이어서 진행하지 않은 건)은 그날 완료 · 소요 2시간으로 봄
   - 완료였지만 시각이 없던 건(완료 시각 = 시작 시각)도 소요 2시간
   - 같은 업무가 여러 날(14일 안)에 걸쳐 합쳐졌거나, 끝난 뒤 14일 안에 다시 나오면 「미완료 의심」 → 사용자가 시작·종료 일시를 직접 입력
   바꾼 건은 원래 값을 it.fix13.orig에 남김(되돌리기 가능). workreporter.v1은 계속 읽기만. */
var DEF_H=2;
function isLegacy(it){return !!(it&&(it.legacyId||(it.legacyIds&&it.legacyIds.length)||it.slot))}
function histDays(it){var m={};(it.hist||[]).forEach(function(h){if(h&&h.d)m[h.d]=1});var s=startD(it);if(s)m[s]=1;if(isDone(it)&&it.doneAt)m[dOf(it.doneAt)]=1;return Object.keys(m).sort()}
function plusH(dt,h){var x=new Date(String(dt).replace('T',' ').replace(/-/g,'/'));if(isNaN(x))return dt;var e=new Date(x.getTime()+h*36e5),dd=dOf(dt);
  var r=ymd(e)+'T'+pad(e.getHours())+':'+pad(e.getMinutes());return dOf(r)>dd?dd+'T23:59':r}
// 같은 업무(이름+분류)의 예전 기록을 날짜순으로 이어 봄: 앞 기록 마지막 날로부터 14일 안에 다시 나오면 한 묶음(이어진 것으로 의심)
function suspectGroups(){var by={},out=[];
  db.items.forEach(function(it){if(!isLegacy(it)||(it.fix13&&it.fix13.resolved))return;var k=tkey(it.title,it.cat);(by[k]=by[k]||[]).push(it)});
  Object.keys(by).forEach(function(k){var L=by[k].sort(sortFn),cur=null,last='';
    L.forEach(function(it){var ds=histDays(it);if(cur&&gapDays(last,ds[0])<=MERGE_GAP){cur.items.push(it)}else{cur={items:[it]};out.push(cur)}last=ds[ds.length-1]>last?ds[ds.length-1]:last;if(cur.items.length===1)last=ds[ds.length-1]})});
  return out.filter(function(g){return g.items.length>1||histDays(g.items[0]).length>1}).map(function(g){var m={};g.items.forEach(function(it){histDays(it).forEach(function(d){m[d]=1})});
    g.days=Object.keys(m).sort();g.id=g.items[0].id;g.title=g.items[0].title;g.cat=g.items[0].cat;return g}).sort(function(a,b){return sortFn(a.items[0],b.items[0])})}
function suspectInfo(it){var gs=suspectGroups();for(var i=0;i<gs.length;i++)if(gs[i].items.indexOf(it)>=0)return gs[i];return null}
function suspects(){return suspectGroups()}
function suspectIds(){var m={};suspectGroups().forEach(function(g){g.items.forEach(function(it){m[it.id]=1})});return m}
function isJoined(it){return !!(it&&it.fix13&&it.fix13.joined)}
function keepOrig(it){if(!it.fix13)it.fix13={v:1};if(!it.fix13.orig)it.fix13.orig={status:it.status,progress:it.progress,start:it.start,doneAt:it.doneAt||'',until:it.until||'',hist:JSON.parse(JSON.stringify(it.hist||[]))};return it.fix13}
function applyDef(it){var f=keepOrig(it);if(!isDone(it)){it.status='완료';it.progress=100}it.doneAt=plusH(it.start,DEF_H);delete it.until;touch(it,dOf(it.doneAt));f.auto=true;f.h=DEF_H;f.at=new Date().toISOString()}
function needDef(it){if(isDone(it))return !it.doneAt||it.doneAt<=it.start;return !!it.until&&it.until<today()}
function autoFix(){if(db.fix13off)return 0;var n=0,sus={};suspectGroups().forEach(function(g){g.items.forEach(function(it){sus[it.id]=1})});
  db.items.forEach(function(it){if(!isLegacy(it)||it.fix13||sus[it.id]||!needDef(it))return;applyDef(it);n++});
  if(n)save();return n}
// 묶음 보완: 첫 기록에 사용자가 넣은 시작·종료 일시를 쓰고, 같은 묶음의 나머지 기록은 「이어진 기록」(joined)으로 표시
// (나머지 기록도 지우지 않음 · 소요 시간 계산에서만 빠짐)
function groupOf(id){var gs=suspectGroups();for(var i=0;i<gs.length;i++)if(gs[i].items.some(function(it){return it.id===id}))return gs[i];var it=get(id);return it?{id:id,items:[it]}:null}
function resolveSuspect(id,start,end){var g=groupOf(id);if(!g)return {error:'none'};var it=g.items[0];start=normDT(start);end=normDT(end);
  if(!start||!end)return {error:'empty'};if(end<=start)return {error:'order'};
  var c=JSON.parse(JSON.stringify(it));c.start=start;if(keyMap(it.id)[ikey(c)])return {error:'dup'};
  var f=keepOrig(it),now=new Date().toISOString();it.start=start;it.doneAt=end;if(!isDone(it)){it.status='완료';it.progress=100}delete it.until;touch(it,dOf(end));
  f.resolved=true;f.manual=true;f.auto=false;delete f.kept;f.at=now;
  g.items.slice(1).forEach(function(o){if(needDef(o)||(isDone(o)&&o.doneAt<=o.start))applyDef(o);else keepOrig(o);o.fix13.resolved=true;o.fix13.joined=it.id;o.fix13.auto=false;o.fix13.at=now});
  save();return {item:it,joined:g.items.length-1}}

/* v14: 미완료 의심 묶음 폐기 (휴지통) — 지우지 않고 fix13.discarded로 표시 → 다시 열어도 의심 목록에 안 뜸, 「되살리기」 가능 */
function discardSuspect(id){var g=groupOf(id);if(!g)return {error:'none'};var now=new Date().toISOString();
  g.items.forEach(function(it){var f=keepOrig(it);f.resolved=true;f.discarded=true;f.auto=false;f.at=now;if(it!==g.items[0])f.joined=g.items[0].id});
  save();return {n:g.items.length}}
/* v14: 프로젝트 탭에서 25·50·75를 누르면 → 묶음을 「이어진 한 프로젝트」로 보고 진행 중으로 이어감 */
function continueSuspect(id,p,when){var g=groupOf(id);if(!g)return {error:'none'};var it=g.items[0],now=new Date().toISOString();when=normDT(when)||(today()+'T'+nowHM());
  var f=keepOrig(it);it.status=p>0?'진행 중':'진행 전';it.progress=Math.max(0,Math.min(99,+p||0));it.doneAt='';delete it.until;delete it.preDone;touch(it,dOf(when));
  f.resolved=true;f.manual=true;f.cont=true;f.auto=false;f.at=now;
  g.items.slice(1).forEach(function(o){if(needDef(o)||(isDone(o)&&o.doneAt<=o.start))applyDef(o);else keepOrig(o);o.fix13.resolved=true;o.fix13.joined=it.id;o.fix13.auto=false;o.fix13.at=now});
  save();return {item:it}}
// (v13, 화면에서는 v14부터 안 씀) 반복 업무 등: 묶음 기록을 각각 따로 끝난 업무로 두기 (시각 없으면 기본 2시간)
function keepSuspect(id){var g=groupOf(id);if(!g)return {error:'none'};var now=new Date().toISOString();
  g.items.forEach(function(it){if(needDef(it)||(isDone(it)&&it.doneAt<=it.start))applyDef(it);else keepOrig(it);it.fix13.resolved=true;it.fix13.kept=true;it.fix13.auto=false;it.fix13.at=now});
  save();return {item:g.items[0],n:g.items.length}}
// 보완 다시 하기: 원래 값으로 돌려 놓고 의심 목록으로 (묶음 전체)
function unresolve(id){var it=get(id);if(!it||!it.fix13)return null;var ids=[id];db.items.forEach(function(o){if(o.fix13&&o.fix13.joined===id)ids.push(o.id)});
  ids.forEach(function(x){var o=get(x),f=o.fix13,r=f&&f.orig;if(r){o.status=r.status;o.progress=r.progress;o.start=r.start;o.doneAt=r.doneAt||'';if(r.until)o.until=r.until;else delete o.until;if(Array.isArray(r.hist)&&r.hist.length)o.hist=r.hist}delete o.fix13});
  save();return it}
function fixSummary(){var a=0,m=0,k=0,x=0;db.items.forEach(function(it){var f=it.fix13;if(!f)return;if(f.resolved){if(f.joined)return;if(f.discarded)x++;else if(f.kept)k++;else m++}else if(f.auto)a++});
  return {auto:a,manual:m,kept:k,discarded:x,suspect:suspects().length,off:!!db.fix13off}}
function resolvedList(){return db.items.filter(function(it){return it.fix13&&it.fix13.resolved&&!it.fix13.joined}).sort(function(a,b){return String(b.fix13.at).localeCompare(String(a.fix13.at))})}
// 자동 2시간 보완 끄기(원래 값으로 되돌림) / 다시 켜기
function setAutoFix(on){var n=0;
  if(!on){db.items.forEach(function(it){var f=it.fix13;if(!f||!f.auto||f.resolved||!f.orig)return;var o=f.orig;
      it.status=o.status;it.progress=o.progress;it.start=o.start;it.doneAt=o.doneAt||'';if(o.until)it.until=o.until;
      if(Array.isArray(o.hist)&&o.hist.length)it.hist=o.hist;
      delete it.fix13;n++});db.fix13off=true;save();return n}
  delete db.fix13off;save();return autoFix()}
/* v13: 이름 통일 (평균 소요 탭) — 처음 이름은 origTitle에 남김 */
function renameMany(ids,name){name=norm(name);if(!name)return {error:'empty'};var done=0,skip=0;
  ids.forEach(function(id){var it=get(id);if(!it)return;if(norm(it.title)===name)return;var c={start:it.start,title:name,cat:it.cat};
    if(keyMap(id)[ikey(c)]){skip++;return}if(!it.origTitle)it.origTitle=it.title;it.title=name;done++});
  save();return {done:done,skip:skip,name:name}}
function durH(it){return isDone(it)?hoursBetween(it.start,it.doneAt):spentH(it)}

/* ===== 가져오기·내보내기 ===== */
function mapCat(raw,sub){
  raw=norm(raw);sub=norm(sub);
  if(CATS.indexOf(raw)>=0||(raw&&(isActiveCat(raw)||usedCats()[raw])))return {cat:raw,sub:sub};
  if(SUBMAP[raw])return {cat:SUBMAP[raw],sub:sub||(SUBMAP[raw]===raw?'':raw)};
  var k=raw.replace(/\s/g,'');for(var i=0;i<CATS.length;i++)if(CATS[i].replace(/\s/g,'')===k)return {cat:CATS[i],sub:sub};
  if(/중기부|TIPS/i.test(raw))return {cat:'중기부과제',sub:sub||raw};
  if(/산자부|산업부/.test(raw))return {cat:'산자부과제',sub:sub||raw};
  if(/학습|회의|교육/.test(raw))return {cat:'학습·회의·기타',sub:sub||raw};
  if(/경영|회계|재무|인사|급여|세무/.test(raw))return {cat:'경영업무 지원',sub:sub||raw};
  if(/사무|총무|행사/.test(raw))return {cat:'사무업무 지원',sub:sub||raw};
  return {cat:'공통',sub:sub||raw};
}
// 새 상태 5개로: 미완료·빈 값 → 진행 전
function mapStatus(s,done,prog){
  s=norm(s);var d=norm(done).toLowerCase(),p=parseInt(prog,10);
  if(s==='위임')return {status:'위임'};
  if(d&&/^(1|true|y|yes|o|완료|done)$/.test(d))return {status:'완료'};
  var m=s.match(/(\d{1,3})\s*%/);
  if(s==='완료'||/^100\s*%$/.test(s))return {status:'완료'};
  if(/보류|미완·보류/.test(s))return {status:'보류',progress:m?Math.min(99,+m[1]):(p>0&&p<100?p:undefined)};
  if(/진행\s*전|시작\s*전|예정/.test(s))return {status:'진행 전'};
  if(/진행/.test(s)||m)return {status:'진행 중',progress:m?Math.min(99,+m[1]):(p>0&&p<100?p:undefined)};
  return {status:'진행 전'}; // 빈 값·미기재·미완료 등
}
function csvCell(v){v=v==null?'':String(v);return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function parseCSV(t){
  t=t.replace(/^\uFEFF/,'');var rows=[],row=[],f='',q=false;
  for(var i=0;i<t.length;i++){var c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.filter(function(r){return r.some(function(x){return x.trim()!==''})});
}
var HEAD={date:['date','날짜','일자'],cat:['category','cat','대분류','분류','구분'],sub:['subcategory','sub','소분류'],text:['task','text','업무','업무내용','내용','업무명','title'],
  done:['done','완료'],status:['status','상태','진행상태'],progress:['progress','진행률'],slot:['slot','시간대','오전오후'],note:['note','메모(일자)','이슈'],
  start:['start','시작','시작일시'],due:['due','마감','마감일시'],doneAt:['done_at','doneat','완료일시'],memo:['memo','메모'],history:['history','진행기록'],until:['until'],before_done:['before_done','완료전진행률'],priority:['priority','우선순위']};
function rowsFromCSV(t){
  var rows=parseCSV(t);if(rows.length<2)throw new Error('빈 파일이에요');
  var hd=rows[0].map(function(h){return norm(h).toLowerCase().replace(/\s/g,'')}),ix={};
  Object.keys(HEAD).forEach(function(k){ix[k]=-1;HEAD[k].forEach(function(n){var p=hd.indexOf(n);if(p>=0&&ix[k]<0)ix[k]=p})});
  if((ix.date<0&&ix.start<0)||ix.text<0)throw new Error('date, task 열이 필요해요');
  return rows.slice(1).map(function(r){var o={};Object.keys(ix).forEach(function(k){o[k]=ix[k]>=0?(r[ix[k]]||''):''});return o});
}
function parseHist(s){return String(s||'').split(';').map(function(x){var m=x.trim().match(/^(\d{4}-\d{2}-\d{2}):(\d{1,3})(?::(.+))?$/);return m?{d:m[1],p:+m[2],s:STATUSES.indexOf(m[3])>=0?m[3]:''}:null}).filter(Boolean)}
// 새 형식(항목) 한 개 → 업무
function fromItem(x){
  var title=norm(x.title!=null?x.title:(x.text!=null?x.text:x.task));var start=normDT(x.start)||normDT(x.date,SLOT_TIME[/오후|pm/i.test(x.slot)?'오후':'오전']);
  if(!title||!start)return null;var rc=norm(x.cat!=null?x.cat:x.category),c=rc&&!SUBMAP[rc]?{cat:rc,sub:norm(x.sub||x.subcategory)}:mapCat(rc,x.sub||x.subcategory),s=STATUSES.indexOf(x.status)>=0?{status:x.status}:mapStatus(x.status,x.done,x.progress);
  var p=x.progress!==''&&x.progress!=null&&!isNaN(+x.progress)?+x.progress:(s.progress||(isDone(s)?100:0));
  var it={id:uid(),title:title,cat:c.cat,status:s.status,progress:Math.max(0,Math.min(100,Math.round(p))),start:start,due:normDT(x.due,'17:30'),doneAt:normDT(x.doneAt||x.done_at),memo:String(x.memo||''),
    hist:Array.isArray(x.hist)?x.hist.filter(function(h){return h&&normDate(h.d)}).map(function(h){return {d:normDate(h.d),p:+h.p||0,s:STATUSES.indexOf(h.s)>=0?h.s:s.status}}):parseHist(x.history),createdAt:x.createdAt||new Date().toISOString()};
  it.hist.forEach(function(h){if(!h.s)h.s=it.status});
  if(c.sub)it.sub=c.sub;var u=normDate(x.until);if(u&&!isDone(it))it.until=u;if(x.sample===true||x.sample==='1')it.sample=true;if(x.slot)it.slot=/오후|pm/i.test(x.slot)?'오후':'오전';if(x.carried)it.carried=x.carried;if(x.legacyId)it.legacyId=x.legacyId;if(Array.isArray(x.legacyIds))it.legacyIds=x.legacyIds.slice();if(x.fix13&&typeof x.fix13==='object')it.fix13=JSON.parse(JSON.stringify(x.fix13));if(x.origTitle)it.origTitle=norm(x.origTitle);var pr=normPri(x.priority);if(pr)it.priority=pr;   /* v35: 우선순위 (없거나 잘못된 값이면 미설정) */
  var pd=x.preDone||(x.before_done?{p:+String(x.before_done).split(':')[0]||0,s:String(x.before_done).split(':')[1]||''}:null);if(pd&&isDone(it))it.preDone={p:+pd.p||0,s:STATUSES.indexOf(pd.s)>=0?pd.s:(pd.p>0?'진행 중':'진행 전')};
  fixItem(it);return it;
}
function importText(text){
  text=String(text).replace(/^\uFEFF/,'');var list=[],rows=[],notes={},r={added:0,merged:0,dup:0,updated:0,bad:0,notes:0};
  if(/^\s*[\[{]/.test(text)){var j=JSON.parse(text),arr;if(j&&j.notes)notes=j.notes;
    if(j&&Array.isArray(j.items)){arr=j.items;arr.forEach(function(x){var it=fromItem(x);it?list.push(it):r.bad++})}
    else{arr=Array.isArray(j)?j:(j.entries||[]);arr.forEach(function(e){var x={date:e.date,text:e.text!=null?e.text:e.task,cat:e.cat!=null?e.cat:e.category,sub:e.sub||e.subcategory||'',
      done:e.done===true?'1':'',status:e.status||'',progress:e.progress||'',slot:e.slot||'',createdAt:e.createdAt,sample:e.sample,carried:e.carried};
      if(e.title!=null||e.start){var it=fromItem(e);it?list.push(it):r.bad++}else{x.idx=rows.length;rows.push(x)}})}}
  else rowsFromCSV(text).forEach(function(x){var it=x.start||x.history?fromItem({title:x.text,cat:x.cat,sub:x.sub,status:x.status,progress:x.progress,start:x.start||'',date:x.date,slot:x.start?'':x.slot,due:x.due,doneAt:x.doneAt,memo:x.memo,history:x.history,until:x.until,done:x.done,before_done:x.before_done,priority:x.priority})
:null;
    if(!it){if(x.start||x.history){r.bad++;return}rows.push({date:x.date,text:x.text,cat:x.cat,sub:x.sub,status:x.status,done:x.done,progress:x.progress,slot:x.slot,note:x.note,idx:rows.length});return}
    list.push(it);var dd=dOf(it.start);if(x.note&&dd&&!db.notes[dd]){db.notes[dd]=x.note;r.notes++}});
  // 예전 형식 줄: 날짜순으로 같은 업무를 한 건으로 합쳐 넣음
  var pr=prepRows(rows,true);r.bad+=rows.length-pr.length;
  pr.forEach(function(x){absorb(x,r);if(x.note&&!db.notes[x.date]){db.notes[x.date]=x.note;r.notes++}});
  var keys=keyMap();
  list.forEach(function(it){var k=ikey(it),old=keys[k];
    if(old){r.dup++;if(isDone(it)&&!isDone(old)){old.status=it.status;old.progress=it.progress;old.doneAt=it.doneAt;delete old.until;touch(old,dOf(it.doneAt));r.updated++}return}
    keys[k]=it;db.items.push(it);r.added++});
  Object.keys(notes).forEach(function(dd){if(!db.notes[dd]&&normDate(dd)){db.notes[dd]=notes[dd];r.notes++}});
  save();r.fixed=autoFix();return r;
}
function clean(it){var o={id:it.id,title:it.title,cat:it.cat,status:it.status,done:isDone(it),progress:it.progress,start:it.start,due:it.due||'',doneAt:it.doneAt||'',memo:it.memo||'',hist:it.hist,createdAt:it.createdAt};
  ['sub','until','slot','carried','legacyId','legacyIds','preDone','fix13','origTitle'].forEach(function(k){if(it[k])o[k]=it[k]});var pr=priorityOf(it);if(pr)o.priority=pr;   /* v35: 우선순위가 있을 때만 */if(it.sample)o.sample=true;return o}
function legacyRow(it){var h=+String(it.start).slice(11,13);return {id:it.id,date:startD(it),text:it.title,cat:it.cat,sub:it.sub,status:it.status==='진행 전'?'미완료':it.status,done:isDone(it),
  progress:it.status==='진행 중'&&it.progress>0&&it.progress<100?it.progress:undefined,slot:it.slot||(h>=13?'오후':'오전'),createdAt:it.createdAt}}
function exportJSON(){var l=db.items.slice().sort(sortFn);
  return JSON.stringify({app:'work-reporter',version:3,exportedAt:new Date().toISOString(),rateMode:RATE_MODE,items:l.map(clean),notes:db.notes,entries:l.map(legacyRow),categories:{version:1,cats:catCfg()}},null,1)}
var CSV_HEAD='date,category,task,status,progress,slot,subcategory,done,start,due,done_at,memo,history,until,before_done,priority';   /* v35: 우선순위 열 추가 (예전 파일은 이 열이 없어도 그대로 읽힘) */
function exportCSV(){
  var L=[CSV_HEAD];
  db.items.slice().sort(sortFn).forEach(function(it){var lr=legacyRow(it);
    L.push([lr.date,it.cat,it.title,it.status,it.progress,lr.slot,it.sub||'',isDone(it)?1:0,it.start,it.due||'',it.doneAt||'',it.memo||'',(it.hist||[]).map(function(h){return h.d+':'+h.p+':'+h.s}).join(';'),it.until||'',it.preDone&&isDone(it)?it.preDone.p+':'+it.preDone.s:'',priorityOf(it)||''].map(csvCell).join(','))});
  return '\uFEFF'+L.join('\r\n')+'\r\n';
}

/* ===== 예시 데이터 (전부 가상 · v29: 누구나 쓰는 일반 업무 예시) ===== */
var SCATS=['기획','운영','협업','보고','기타'];
var SAMPLE={
 '기획':['분기 일정표 초안 정리','신규 프로젝트 기획안 작성','다음 달 업무 계획 수립','서비스 개선 아이디어 정리','행사 진행 계획 세우기'],
 '운영':['고객 문의 FAQ 업데이트','비품 구매 요청 정리','회의실 예약 정리','공용 폴더 정리','업무 매뉴얼 초안 수정'],
 '협업':['주간 팀 회의 안건 공유','거래처 정산 내역 확인','거래처 견적서 취합','팀 일정 공유','협업 요청 사항 정리'],
 '보고':['월간 실적 보고서 작성','주간 업무 보고 정리','분기 성과 요약 작성','회의 결과 보고서 작성'],
 '기타':['업무 교육 자료 읽기','자료 보관함 정리','사내 공지 확인','명함·연락처 정리']
};
var W=[['기획',.24],['운영',.26],['협업',.22],['보고',.18],['기타',.10]];
function pickCat(x){for(var i=0;i<W.length;i++){if(x<W[i][1])return W[i][0];x-=W[i][1]}return W[0][0]}
function addSample(){
  var seed=11,rnd=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  var td=today(),from=addDays(monday(td),-35),n=0,keys=keyMap();
  var push=function(it){it.id=uid();it.createdAt=new Date().toISOString();it.sample=true;if(keys[ikey(it)])return;keys[ikey(it)]=it;db.items.push(it);n++};
  var T=function(dd,h){return dd+'T'+h};
  for(var s=from;s<td;s=addDays(s,1)){if(isWeekend(s))continue;
    var cnt=3+Math.floor(rnd()*3);
    for(var i=0;i<cnt;i++){var c=pickCat(rnd()),arr=SAMPLE[c],title=arr[Math.floor(rnd()*arr.length)],x=rnd();
      var hh=pad(9+Math.floor(rnd()*7))+':'+(rnd()<.5?'00':'30'),len=x<.55?0:x<.85?1+Math.floor(rnd()*3):3+Math.floor(rnd()*4);
      var days=[s];while(days.length<=len)days.push(nextWorkday(days[days.length-1]));
      var it={title:title,cat:c,start:T(s,hh),due:len?T(days[days.length-1],'17:30'):'',memo:'',hist:[],status:'진행 중',progress:0,doneAt:''};
      var y=rnd(),fate=y<.82?'done':y<.88?'위임':y<.95?'보류':'open',stopAt=fate==='보류'?Math.max(1,Math.floor(days.length/2)):days.length;
      for(var k=0;k<days.length;k++){var dd=days[k];if(dd>td)break;
        if(fate==='보류'&&k>=stopAt){it.status='보류';it.hist.push({d:dd,p:it.progress,s:'보류'});break}
        var p=Math.round((k+1)*100/days.length/5)*5;if(fate==='open'&&p>=100)p=80;
        if(k===days.length-1&&fate==='위임'){it.status='위임';it.doneAt=T(dd,'16:00');it.hist.push({d:dd,p:it.progress,s:'위임'});break}
        it.progress=Math.min(100,p);if(it.progress>=100){it.status='완료';it.progress=100;var eh=+hh.slice(0,2)+(len?0:1+Math.floor(rnd()*3));it.doneAt=T(dd,pad(Math.min(17,len?16:eh))+':'+hh.slice(3))}
        it.hist.push({d:dd,p:it.progress,s:it.status})}
      if(!it.hist.length)it.hist.push({d:s,p:0,s:'진행 전'});
      push(it)}}
  var p1=prevWorkday(td,1),p2=prevWorkday(td,2),p3=prevWorkday(td,3),p4=prevWorkday(td,4),nx=nextWorkday(td);
  [{title:'분기 일정표 초안 정리',cat:'기획',start:T(p3,'10:00'),due:T(nextWorkday(nx),'17:00'),status:'진행 중',progress:70,hist:[{d:p3,p:20,s:'진행 중'},{d:p2,p:45,s:'진행 중'},{d:p1,p:60,s:'진행 중'},{d:td,p:70,s:'진행 중'}],memo:'일정 초안 작성, 담당자 확인 중'},
   {title:'거래처 정산 내역 확인',cat:'협업',start:T(p1,'14:00'),due:T(nx,'17:30'),status:'진행 중',progress:50,hist:[{d:p1,p:30,s:'진행 중'},{d:td,p:50,s:'진행 중'}],memo:'영수증 1건 미제출'},
   {title:'거래처 견적서 취합',cat:'협업',start:T(td,'09:10'),status:'완료',progress:100,doneAt:T(td,'11:20'),hist:[{d:td,p:100,s:'완료'}]},
   {title:'월간 실적 보고서 작성',cat:'보고',start:T(p2,'09:30'),status:'완료',progress:100,doneAt:T(td,'10:40'),hist:[{d:p2,p:40,s:'진행 중'},{d:p1,p:70,s:'진행 중'},{d:td,p:100,s:'완료'}]},
   {title:'주간 업무 보고 정리',cat:'보고',start:T(td,'13:30'),status:'완료',progress:100,doneAt:T(td,'16:10'),hist:[{d:td,p:100,s:'완료'}]},
   {title:'업무 매뉴얼 초안 수정',cat:'운영',start:T(p4,'15:00'),status:'보류',progress:40,hist:[{d:p4,p:20,s:'진행 중'},{d:p3,p:40,s:'진행 중'},{d:td,p:40,s:'보류'}],memo:'팀장님 검토 후 재개'},
   {title:'고객 문의 FAQ 업데이트',cat:'운영',start:T(td,'15:00'),due:T(nx,'12:00'),status:'진행 전',progress:0,hist:[{d:td,p:0,s:'진행 전'}]},
   {title:'주간 팀 회의 안건 공유',cat:'협업',start:T(td,'16:30'),status:'진행 전',progress:0,hist:[{d:td,p:0,s:'진행 전'}]},
   {title:'비품 구매 요청 정리',cat:'운영',start:T(td,'09:00'),status:'위임',progress:100,doneAt:T(td,'09:40'),hist:[{d:td,p:100,s:'위임'}],memo:'총무팀으로 위임'}
  ].forEach(function(o){o.due=o.due||'';o.doneAt=o.doneAt||'';o.memo=o.memo||'';push(o)});
  if(!db.notes[td])db.notes[td]='정산 영수증 1건 미제출 → 내일 오전 확인\n월간 실적 보고서 모레 마감';
  save();return n;
}
function removeSample(){var n=db.items.length;db.items=db.items.filter(function(e){return !e.sample});save();return n-db.items.length}
function clearAll(){db.items=[];db.notes={};save()} // 예전 키(v1)의 줄은 legacySeen에 남아 다시 살아나지 않음

g.Store={RATE_MODE:RATE_MODE,KEY:KEY,KEY1:KEY1,CATS:CATS,SHORT:SHORT,COLOR:COLOR,TINT:TINT,STATUSES:STATUSES,GROUPS:GROUPS,isDone:isDone,SLOTS:SLOTS,
  pad:pad,ymd:ymd,parse:parse,addDays:addDays,monday:monday,today:today,nowHM:nowHM,isWeekend:isWeekend,nextWorkday:nextWorkday,normDT:normDT,dOf:dOf,hoursBetween:hoursBetween,
  load:load,save:save,migrate:migrate,data:function(){return db},items:items,get:get,active:active,at:at,touched:touched,startD:startD,endD:endD,spentH:spentH,stats:stats,touchDays:touchDays,
  add:add,update:update,bump:bump,toggle:toggle,resume:resume,remove:remove,note:note,
  rate:rate,byCat:byCat,importText:importText,exportJSON:exportJSON,exportCSV:exportCSV,addSample:addSample,memStart:memStart,memStop:memStop,inMem:function(){return MEM!==null},removeSample:removeSample,clearAll:clearAll,
  mapCat:mapCat,mapStatus:mapStatus,DEF_H:DEF_H,isLegacy:isLegacy,suspectInfo:suspectInfo,suspects:suspects,discardSuspect:discardSuspect,continueSuspect:continueSuspect,isDiscarded:isDiscarded,liveItems:liveItems,groupOf:groupOf,suspectIds:suspectIds,isJoined:isJoined,autoFix:autoFix,resolveSuspect:resolveSuspect,keepSuspect:keepSuspect,unresolve:unresolve,fixSummary:fixSummary,resolvedList:resolvedList,setAutoFix:setAutoFix,renameMany:renameMany,durH:durH,setPriority:setPriority,priorityOf:priorityOf,normPri:normPri,PRI_MAX:PRI_MAX,tkey:tkey,histDays:histDays,CKEY:CKEY,catCfg:catCfg,catList:catList,catAdd:catAdd,catRename:catRename,catRemove:catRemove,catMove:catMove,catReset:catReset,saveCats:saveCats,isActiveCat:isActiveCat,usedCats:usedCats,allCats:allCats,catColor:catColor,catShort:catShort,preOf:preOf,MERGE_GAP:MERGE_GAP};
})(window);
