/* Work Reporter — 데이터·계산 (화면과 분리) */
(function(g){
'use strict';

/* ===== 설정 ===== */
// 달성률 계산 방식 (확정: 'all')
//  'all'         : 완료 ÷ 전체 (진행 중·보류·미완료·빈 상태 모두 분모에 포함)  ← 현재
//  'excludeHold' : 완료 ÷ (전체 − 보류)
//  'weighted'    : (완료 + 진행 중의 진행률 합) ÷ 전체
var RATE_MODE='all';

var KEY='workreporter.v1', OLD_KEY='worklog.v1';
var CATS=['사무업무 지원','경영업무 지원','중기부과제','산자부과제','공통','학습·회의·기타'];
var SHORT={'사무업무 지원':'사무','경영업무 지원':'경영업무','중기부과제':'중기부','산자부과제':'산자부','공통':'공통','학습·회의·기타':'학습·회의·기타'};
var COLOR={'사무업무 지원':'#A3ABBA','경영업무 지원':'#7C93FF','중기부과제':'#3FBFB0','산자부과제':'#A08BFF','공통':'#FF8FB1','학습·회의·기타':'#86C46A'}; // 진한색(줄·점)
var TINT={'사무업무 지원':'#252B36','경영업무 지원':'#1E2648','중기부과제':'#123230','산자부과제':'#2A2347','공통':'#3A1E2B','학습·회의·기타':'#1C3220'}; // 다크용 틴트 배경
var STATUSES=['완료','위임','진행 중','보류','미완료']; // 위임 = 완료로 계산
function isDone(e){return e.status==='완료'||e.status==='위임'}
var SLOTS=['오전','오후'];
// Work Writer 9분류 -> 대분류 6개
var SUBMAP={'연구지원·중기부(TIPS)':'중기부과제','연구지원·산자부':'산자부과제','연구지원·공통(RCMS 등)':'공통',
 '회계·세무(기장)':'경영업무 지원','재무·자금':'경영업무 지원','인사·급여':'경영업무 지원',
 '행사·대외지원':'사무업무 지원','사무·총무':'사무업무 지원','학습·회의·기타':'학습·회의·기타'};

/* ===== 날짜 ===== */
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(s,n){var d=parse(s);d.setDate(d.getDate()+n);return ymd(d)}
function monday(s){var d=parse(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)}
function today(){return ymd(new Date())}
function isWeekend(s){var w=parse(s).getDay();return w===0||w===6}
function nextWorkday(s){var d=addDays(s,1);while(isWeekend(d))d=addDays(d,1);return d}
function normDate(v){v=String(v||'').trim();var m=v.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/)||v.match(/^(\d{4})(\d{2})(\d{2})$/);
  if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1?ymd(d):null}

/* ===== 저장 ===== */
var db={version:2,entries:[],notes:{}};
function load(){
  try{var j=JSON.parse(localStorage.getItem(KEY)||'null');
    if(j&&Array.isArray(j.entries)){db=j;db.notes=db.notes||{};db.entries.forEach(fix);return}
    var o=JSON.parse(localStorage.getItem(OLD_KEY)||'null'); // 1차 시안 데이터 옮기기
    if(o&&Array.isArray(o.entries)){db={version:2,entries:o.entries,notes:{}};db.entries.forEach(fix);save()}
  }catch(e){}
}
function fix(e){
  if(!e.status)e.status=e.done?'완료':'미완료';
  if(STATUSES.indexOf(e.status)<0)e.status=mapStatus(e.status).status;
  e.done=isDone(e);
  if(SLOTS.indexOf(e.slot)<0)e.slot='오전';
  if(CATS.indexOf(e.cat)<0)e.cat=mapCat(e.cat,e.sub).cat;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){return false}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function dkey(e){return e.date+'|'+norm(e.text).toLowerCase()+'|'+e.cat}
function sortFn(a,b){return a.date.localeCompare(b.date)||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||(a.order||0)-(b.order||0)||String(a.createdAt).localeCompare(String(b.createdAt))}
function byDate(s){return db.entries.filter(function(e){return e.date===s}).sort(sortFn)}
function range(a,b){return db.entries.filter(function(e){return e.date>=a&&e.date<=b}).sort(sortFn)}
function get(id){for(var i=0;i<db.entries.length;i++)if(db.entries[i].id===id)return db.entries[i]}
function exists(e,skipId){return db.entries.some(function(x){return x.id!==skipId&&dkey(x)===dkey(e)})}

function add(o){
  var e={id:uid(),date:o.date,text:norm(o.text),cat:CATS.indexOf(o.cat)>=0?o.cat:'공통',status:o.status||'미완료',slot:o.slot||'오전',createdAt:new Date().toISOString()};
  if(o.sub)e.sub=norm(o.sub);if(o.progress)e.progress=o.progress;
  if(!e.text)return {error:'empty'};if(exists(e))return {error:'dup'};
  e.done=isDone(e);e.order=byDate(e.date).length+1;db.entries.push(e);save();return {entry:e};
}
function update(id,patch){
  var e=get(id);if(!e)return null;var copy=JSON.parse(JSON.stringify(e));
  Object.keys(patch).forEach(function(k){copy[k]=patch[k]});copy.text=norm(copy.text);
  if(!copy.text)return {error:'empty'};if(exists(copy,id))return {error:'dup'};
  if(copy.status!=='진행 중')delete copy.progress;if(!copy.sub)delete copy.sub;
  copy.done=isDone(copy);Object.keys(e).forEach(function(k){delete e[k]});Object.keys(copy).forEach(function(k){e[k]=copy[k]});save();return {entry:e};
}
function remove(id){db.entries=db.entries.filter(function(e){return e.id!==id});save()}
function toggle(id){var e=get(id);if(!e)return;if(isDone(e)){e.status=e.prevStatus||'미완료';delete e.prevStatus}else{e.prevStatus=e.status;e.status='완료'}
  if(e.status!=='진행 중')delete e.progress;e.done=isDone(e);save();return e}
function carry(id){ // 내일(다음 근무일)로 넘기기
  var e=get(id);if(!e)return null;var to=nextWorkday(e.date);
  var r=add({date:to,text:e.text,cat:e.cat,sub:e.sub,slot:'오전',status:isDone(e)?'미완료':e.status,progress:e.progress});
  e.carried=to;save();return {to:to,dup:r.error==='dup'};
}
function note(date,v){if(v===undefined)return db.notes[date]||'';if(norm(v))db.notes[date]=v;else delete db.notes[date];save()}

/* ===== 계산 ===== */
function rate(list){
  var t=list.length,d=0,hold=0,w=0;
  list.forEach(function(e){if(isDone(e)){d++;w+=1}else if(e.status==='보류')hold++;else if(e.status==='진행 중')w+=(e.progress||0)/100});
  if(RATE_MODE==='excludeHold')return t-hold?Math.round(d*100/(t-hold)):0;
  if(RATE_MODE==='weighted')return t?Math.round(w*100/t):0;
  return t?Math.round(d*100/t):0;
}
function counts(list){var c={total:list.length,done:0};STATUSES.forEach(function(s){c[s]=0});list.forEach(function(e){c[e.status]++;if(isDone(e))c.done++});return c}
function byCat(list){var m=CATS.map(function(c){return {cat:c,total:0,done:0}});list.forEach(function(e){var k=m[CATS.indexOf(e.cat)];k.total++;if(isDone(e))k.done++});return m}

/* ===== 가져오기·내보내기 ===== */
function mapCat(raw,sub){
  raw=norm(raw);sub=norm(sub);
  if(CATS.indexOf(raw)>=0)return {cat:raw,sub:sub};
  if(SUBMAP[raw])return {cat:SUBMAP[raw],sub:sub||(SUBMAP[raw]===raw?'':raw)};
  var k=raw.replace(/\s/g,'');for(var i=0;i<CATS.length;i++)if(CATS[i].replace(/\s/g,'')===k)return {cat:CATS[i],sub:sub};
  if(/중기부|TIPS/i.test(raw))return {cat:'중기부과제',sub:sub||raw};
  if(/산자부|산업부/.test(raw))return {cat:'산자부과제',sub:sub||raw};
  if(/학습|회의|교육/.test(raw))return {cat:'학습·회의·기타',sub:sub||raw};
  if(/경영|회계|재무|인사|급여|세무/.test(raw))return {cat:'경영업무 지원',sub:sub||raw};
  if(/사무|총무|행사/.test(raw))return {cat:'사무업무 지원',sub:sub||raw};
  return {cat:'공통',sub:sub||raw};
}
function mapStatus(s,done,prog){
  s=norm(s);var d=norm(done).toLowerCase(),p=parseInt(prog,10);
  if(s==='위임')return {status:'위임'}; // done=1 이 함께 와도 위임 유지
  if(d&&/^(1|true|y|yes|o|완료|done)$/.test(d))return {status:'완료'};
  var m=s.match(/(\d{1,3})\s*%/);
  if(s==='위임')return {status:'위임'}; // 위임은 따로 저장, 계산은 완료
  if(s==='완료'||/^100\s*%$/.test(s))return {status:'완료'};
  if(/보류|미완·보류/.test(s))return {status:'보류'};
  if(/진행/.test(s)||m)return {status:'진행 중',progress:m?Math.min(99,+m[1]):(p>0&&p<100?p:undefined)};
  return {status:'미완료'}; // 빈 값·미기재·미완 등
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
var HEAD={date:['date','날짜','일자'],cat:['category','cat','대분류','분류','구분'],sub:['subcategory','sub','소분류'],text:['task','text','업무','업무내용','내용'],
  done:['done','완료'],status:['status','상태','진행상태'],progress:['progress','진행률'],slot:['slot','시간대','오전오후'],note:['note','메모']};
function rowsFromCSV(t){
  var rows=parseCSV(t);if(rows.length<2)throw new Error('빈 파일이에요');
  var hd=rows[0].map(function(h){return norm(h).toLowerCase().replace(/\s/g,'')}),ix={};
  Object.keys(HEAD).forEach(function(k){ix[k]=-1;HEAD[k].forEach(function(n){var p=hd.indexOf(n);if(p>=0&&ix[k]<0)ix[k]=p})});
  if(ix.date<0||ix.text<0)throw new Error('date, task 열이 필요해요');
  return rows.slice(1).map(function(r){var o={};Object.keys(ix).forEach(function(k){o[k]=ix[k]>=0?(r[ix[k]]||''):''});return o});
}
function importText(text){
  text=String(text).replace(/^\uFEFF/,'');var raw,notes={};
  if(/^\s*[\[{]/.test(text)){var j=JSON.parse(text),arr=Array.isArray(j)?j:(j.entries||[]);if(j.notes)notes=j.notes;
    raw=arr.map(function(e){return {date:e.date,text:e.text!=null?e.text:e.task,cat:e.cat!=null?e.cat:e.category,sub:e.sub||e.subcategory||'',
      done:e.done===true?'1':'',status:e.status||'',progress:e.progress||'',slot:e.slot||'',createdAt:e.createdAt,sample:e.sample}})}
  else raw=rowsFromCSV(text);
  var keys={};db.entries.forEach(function(e){keys[dkey(e)]=e});
  var r={added:0,dup:0,updated:0,bad:0,notes:0};
  raw.forEach(function(x){
    var date=normDate(x.date),txt=norm(x.text);if(!date||!txt){r.bad++;return}
    var c=mapCat(x.cat,x.sub),s=mapStatus(x.status,x.done,x.progress);
    var e={id:uid(),date:date,text:txt,cat:c.cat,status:s.status,slot:/오후|pm/i.test(x.slot)?'오후':'오전',createdAt:x.createdAt||new Date().toISOString()};
    if(s.progress)e.progress=s.progress;if(c.sub)e.sub=c.sub;if(x.sample)e.sample=true;e.done=isDone(e);
    if(x.note&&!db.notes[date]){db.notes[date]=x.note;r.notes++}
    var k=dkey(e),old=keys[k];
    if(old){r.dup++;if(isDone(e)&&!isDone(old)){old.status=e.status;old.done=true;delete old.progress;r.updated++}return}
    e.order=(byDate(date).length)+1;keys[k]=e;db.entries.push(e);r.added++;
  });
  Object.keys(notes).forEach(function(d){if(!db.notes[d]&&normDate(d)){db.notes[d]=notes[d];r.notes++}});
  save();return r;
}
function clean(e){var o={id:e.id,date:e.date,text:e.text,cat:e.cat,status:e.status,done:isDone(e),slot:e.slot,createdAt:e.createdAt};
  if(e.sub)o.sub=e.sub;if(e.progress)o.progress=e.progress;if(e.carried)o.carried=e.carried;if(e.sample)o.sample=true;return o}
function exportJSON(){return JSON.stringify({app:'work-reporter',version:2,exportedAt:new Date().toISOString(),rateMode:RATE_MODE,entries:db.entries.slice().sort(sortFn).map(clean),notes:db.notes},null,1)}
function exportCSV(){
  var L=['date,category,task,status,progress,slot,subcategory,done'];
  db.entries.slice().sort(sortFn).forEach(function(e){L.push([e.date,e.cat,e.text,e.status,e.progress||'',e.slot,e.sub||'',isDone(e)?1:0].map(csvCell).join(','))});
  return '\uFEFF'+L.join('\r\n')+'\r\n';
}

/* ===== 예시 데이터 (전부 가상) ===== */
var SAMPLE={
 '사무업무 지원':['비품 구매 요청 정리','회의실 예약 정리','택배 발송 처리','공용 폴더 정리','사무실 배치 변경 견적 문의'],
 '경영업무 지원':['거래처 견적서 취합','월말 전표 입력','법인카드 영수증 취합','예산 집행표 갱신','급여 자료 검토'],
 '중기부과제':['연구비 사용 내역 증빙 등록','과제 중간보고 자료 준비','협약 서류 확인','사업비 집행 내역 입력'],
 '산자부과제':['출장비 정산 서류 검토','과제 일정표 갱신','증빙 서류 스캔','연구비 사용 계획 점검'],
 '공통':['업무 매뉴얼 초안 수정','팀 일정 공유','자료 보관함 정리'],
 '학습·회의·기타':['주간 팀 회의 메모 정리','업무 교육 자료 읽기','월간 회의 준비']
};
var TODAY_SAMPLE=[['거래처 견적서 취합','경영업무 지원','오전','완료'],['연구비 사용 내역 증빙 등록','중기부과제','오전','완료'],['비품 구매 요청 정리','사무업무 지원','오전','완료'],
 ['출장비 정산 서류 검토','산자부과제','오전','진행 중',50],['월말 전표 입력','경영업무 지원','오후','완료'],['업무 매뉴얼 초안 수정','공통','오후','완료'],
 ['과제 중간보고 자료 준비','중기부과제','오후','진행 중'],['사무실 배치 변경 견적 문의','사무업무 지원','오후','보류'],['주간 팀 회의 메모 정리','학습·회의·기타','오후','미완료']];
var W=[['경영업무 지원',.3],['중기부과제',.26],['산자부과제',.18],['공통',.12],['사무업무 지원',.09],['학습·회의·기타',.05]];
function pickCat(x){for(var i=0;i<W.length;i++){if(x<W[i][1])return W[i][0];x-=W[i][1]}return W[0][0]}
function addSample(){
  var seed=11,rnd=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  var end=today(),start=addDays(monday(end),-35),n=0,keys={};db.entries.forEach(function(e){keys[dkey(e)]=1});
  var push=function(e){if(keys[dkey(e)])return;keys[dkey(e)]=1;e.id=uid();e.createdAt=new Date().toISOString();e.sample=true;e.done=isDone(e);db.entries.push(e);n++};
  for(var s=start;s<=end;s=addDays(s,1)){
    if(isWeekend(s))continue;
    if(s===end){TODAY_SAMPLE.forEach(function(t,i){var e={date:s,text:t[0],cat:t[1],slot:t[2],status:t[3],order:i+1};if(t[4])e.progress=t[4];push(e)});
      if(!db.notes[s])db.notes[s]='출장비 영수증 1건 미제출 → 내일 오전 확인\n중간보고 자료 내일 마감';continue}
    var cnt=4+Math.floor(rnd()*5);
    for(var i=0;i<cnt;i++){var c=pickCat(rnd()),arr=SAMPLE[c],t=arr[Math.floor(rnd()*arr.length)],x=rnd();
      var st=x<0.68?'완료':x<0.72?'위임':x<0.85?'진행 중':x<0.93?'보류':'미완료',e={date:s,text:t,cat:c,slot:i<cnt/2?'오전':'오후',status:st,order:i+1};
      if(st==='진행 중'&&rnd()<0.5)e.progress=[25,50,75][Math.floor(rnd()*3)];push(e)}
  }
  save();return n;
}
function removeSample(){var n=db.entries.length;db.entries=db.entries.filter(function(e){return !e.sample});save();return n-db.entries.length}
function clearAll(){db.entries=[];db.notes={};save()}

g.Store={RATE_MODE:RATE_MODE,CATS:CATS,SHORT:SHORT,COLOR:COLOR,TINT:TINT,STATUSES:STATUSES,isDone:isDone,SLOTS:SLOTS,
  pad:pad,ymd:ymd,parse:parse,addDays:addDays,monday:monday,today:today,isWeekend:isWeekend,nextWorkday:nextWorkday,
  load:load,save:save,data:function(){return db},byDate:byDate,range:range,get:get,add:add,update:update,remove:remove,toggle:toggle,carry:carry,note:note,
  rate:rate,counts:counts,byCat:byCat,importText:importText,exportJSON:exportJSON,exportCSV:exportCSV,addSample:addSample,removeSample:removeSample,clearAll:clearAll,
  mapCat:mapCat,mapStatus:mapStatus};
})(window);
