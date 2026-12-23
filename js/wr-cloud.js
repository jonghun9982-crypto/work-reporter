/* Work Reporter 클라우드 백업 연결 (선택). 저장 키·내보내기 형식은 그대로예요.
   맞추는 것: 업무(workreporter.v3 items, 예시 데이터 제외)·날짜 메모(notes)·옮김 기록(legacySeen/notesSeen)·분류 버튼(workreporter.categories)·보고서 정보(workreporter.profile)
   이 기기에만: 화면 모드·폰트·접기 상태(workreporter.fold.*)·사용 통계 설정 등 */
(function(){'use strict';
var S=window.Store;if(!S||!window.CloudSync)return;
var KEY=S.KEY,CKEY=S.CKEY,PKEY='workreporter.profile',WATCH=[KEY,CKEY,PKEY];
var rd=function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function read(){var db=S.data(),m=new Map();
 db.items.forEach(function(it){if(it&&it.id&&!it.sample)m.set('item:'+it.id,it)});
 Object.keys(db.notes||{}).forEach(function(d){if(db.notes[d])m.set('note:'+d,db.notes[d])});
 if(db.legacySeen&&Object.keys(db.legacySeen).length)m.set('legacySeen',db.legacySeen);
 if(db.notesSeen&&Object.keys(db.notesSeen).length)m.set('notesSeen',db.notesSeen);
 var c=rd(CKEY);if(c)m.set('cats',c);var p=rd(PKEY);if(p&&Object.keys(p).length)m.set('profile',p);
 return Promise.resolve(m)}

/* v28: 클라우드 단일 원본 — 예전 기기 기록 보관 · 로그아웃 때 기기 사본 비우기 */
var RAW={get:Storage.prototype.getItem,set:Storage.prototype.setItem,del:Storage.prototype.removeItem};
var DATAK=[KEY,'workreporter.v1','worklog.v1',CKEY,PKEY];
function rg(k){try{return RAW.get.call(localStorage,k)}catch(e){return null}}
function stashLegacy(uid){if(S.inMem&&S.inMem())S.memStop();   // 클라우드 사본은 실제 저장소에 써야 함   // 이 기기 사본이 이 계정 것이 아닐 때, 남아 있는 예전 기록을 따로 보관 (클라우드에는 합치지 않음)
 var o={at:new Date().toISOString(),data:{}},any=false;
 DATAK.forEach(function(k){var v=rg(k);if(v!=null)o.data[k]=v});
 try{var j=JSON.parse(o.data[KEY]||'null');if(j&&Array.isArray(j.items)&&j.items.some(function(it){return it&&!it.sample}))any=true;if(j&&j.notes&&Object.keys(j.notes).length)any=true}catch(e){}
 ['workreporter.v1','worklog.v1'].forEach(function(k){try{var q=JSON.parse(o.data[k]||'null');if(q&&Array.isArray(q.entries)&&q.entries.length)any=true}catch(e){}});
 if(!any){['workreporter.v1','worklog.v1'].forEach(function(k){try{RAW.del.call(localStorage,k)}catch(e){}});return ''}
 var d=new Date(),day=d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2),key='workreporter.legacy.local.'+day,n=2;
 while(rg(key)!=null){key='workreporter.legacy.local.'+day+'-'+(n++)}
 try{RAW.set.call(localStorage,key,JSON.stringify(o))}catch(e){return ''}
 return key}
function wipeLocal(){DATAK.forEach(function(k){try{RAW.del.call(localStorage,k)}catch(e){}});try{RAW.del.call(localStorage,'workreporter.lastCat')}catch(e){}}
function legacyKeys(){var out=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('workreporter.legacy.local.')===0)out.push(k)}}catch(e){}
 return out.sort()}
function legacyInfo(k){try{var o=JSON.parse(rg(k)||'null'),j=JSON.parse(o.data[KEY]||'null');var n=j&&Array.isArray(j.items)?j.items.filter(function(it){return it&&!it.sample}).length:0;
  if(!n)['workreporter.v1','worklog.v1'].forEach(function(kk){try{var q=JSON.parse(o.data[kk]||'null');if(q&&Array.isArray(q.entries))n+=q.entries.length}catch(e){}});
  return {at:o.at,n:n,o:o}}catch(e){return {at:'',n:0,o:null}}}
function legacyExport(k){var inf=legacyInfo(k);if(!inf.o)return;var d=inf.o.data,txt=d[KEY]||null,name='WorkReporter_이전기기기록_'+k.split('.').pop()+'.json';
 if(txt){try{var j=JSON.parse(txt);txt=JSON.stringify({app:'work-reporter',version:3,exportedAt:new Date().toISOString(),items:j.items||[],notes:j.notes||{},categories:d[CKEY]?JSON.parse(d[CKEY]):undefined},null,1)}catch(e){}}
 else txt=JSON.stringify({app:'work-reporter',legacy:d},null,1);
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function legacyHTML(){var ks=legacyKeys();if(!ks.length)return '';
 return '<div class="cs-legacy"><b>📦 이 기기에 남아 있던 예전 기록</b><p>로그인하기 전에 이 기기에 있던 기록을 따로 보관했어요. 계정 기록에는 합치지 않았어요. 필요하면 파일로 내려받아 「가져오기」로 넣을 수 있어요.</p>'
  +ks.map(function(k){var inf=legacyInfo(k),dt=inf.at?new Date(inf.at):null;return '<div class="cs-lg-row"><span>'+(dt?(dt.getMonth()+1)+'월 '+dt.getDate()+'일 보관':'보관본')+' · 기록 '+inf.n+'개</span></div>'
   +'<div class="cs-row"><button type="button" class="cs-btn" data-lg="ex" data-k="'+k+'">파일로 내보내기</button><button type="button" class="cs-btn" data-lg="del" data-k="'+k+'">보관본 지우기</button></div>'}).join('')+'</div>'}
function legacyBind(e){[].forEach.call(e.querySelectorAll('[data-lg]'),function(b){b.onclick=function(){var k=b.getAttribute('data-k');
  if(b.getAttribute('data-lg')==='ex')legacyExport(k);
  else if(confirm('이 보관본을 지울까요? 지운 보관본은 되돌릴 수 없어요.')){try{RAW.del.call(localStorage,k)}catch(_){}CloudSync.render()}}})}

var pending=null;
function write(M,opt){opt=opt||{};if(S.inMem&&S.inMem())S.memStop();var db=S.data(),seen={},items=[];
 db.items.forEach(function(it){if(it.sample){if(!opt.replace)items.push(it);return}var k='item:'+it.id;if(M.has(k)){items.push(M.get(k));seen[k]=1}});
 var add=[];M.forEach(function(v,k){if(k.indexOf('item:')===0&&!seen[k])add.push(v)});
 add.sort(function(a,b){return String(a.createdAt||a.start||'').localeCompare(String(b.createdAt||b.start||''))});
 db.items=items.concat(add);
 var notes={};M.forEach(function(v,k){if(k.indexOf('note:')===0)notes[k.slice(5)]=v});db.notes=notes;
 db.legacySeen=M.get('legacySeen')||(opt.replace?{}:db.legacySeen)||{};db.notesSeen=M.get('notesSeen')||(opt.replace?{}:db.notesSeen)||{};
 S.save();
 try{if(M.has('cats'))localStorage.setItem(CKEY,JSON.stringify(M.get('cats')));else localStorage.removeItem(CKEY)}catch(e){}
 try{if(M.has('profile'))localStorage.setItem(PKEY,JSON.stringify(M.get('profile')));else if(opt.replace)localStorage.removeItem(PKEY)}catch(e){}
 if(opt.replace){['workreporter.v1','worklog.v1'].forEach(function(k){try{RAW.del.call(localStorage,k)}catch(e){}})}   // 예전 키가 다시 기록으로 옮겨지지 않게 (보관본에는 남아 있음)
 if(opt.replace){db.items=db.items.filter(function(it){return !it.sample});S.save()}   // v28: 클라우드 사본으로 바꿀 때 예시 항목은 남기지 않음
 S.load();refresh();return Promise.resolve()}
// 편집 중이면(입력칸·시트 열림) 끝난 뒤에 화면을 다시 그려요
function busyUI(){var a=document.activeElement,sb=document.getElementById('sheetBg'),cd=document.getElementById('catDlg'),pd=document.getElementById('priPop');
 return (a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!(a.closest&&a.closest('.cs')))||(sb&&!sb.hidden)||(cd&&!cd.hidden)||(pd&&!pd.hidden)}   /* v35: 우선순위 창이 열려 있으면 다시 그리지 않음 · v37: 작은 메뉴 #priPop */
function refresh(){clearTimeout(pending);if(busyUI()){pending=setTimeout(refresh,1500);return}try{window.WR&&window.WR.render()}catch(e){}}
// 저장 키가 바뀌면 알려 줌 (값·형식은 손대지 않음)
var set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&WATCH.indexOf(k)>=0&&!(S.inMem&&S.inMem()))CloudSync.changed()};
Storage.prototype.removeItem=function(k){del.call(this,k);if(this===localStorage&&WATCH.indexOf(k)>=0)CloudSync.changed()};
function union(a,b){try{var x=JSON.parse(a),y=JSON.parse(b);Object.keys(y).forEach(function(k){x[k]=x[k]||y[k]});return JSON.stringify(x)}catch(e){return a}}
CloudSync.init({loginToRecord:true,cloudFirst:true,stashLegacy:stashLegacy,wipeLocal:wipeLocal,after:legacyHTML,bind:legacyBind,onReady:function(){try{window.WRGate&&WRGate.refresh()}catch(e){}},app:'work-reporter',title:'Work Reporter',
 what:'업무 기록·메모·분류·보고서 정보',
 note:'업무·메모·분류·보고서 정보가 계정에 맞춰져요. 화면 모드·폰트는 이 기기에만 있어요.',
 theme:{bg:'var(--card)',fg:'var(--txt)',sub:'var(--sub)',line:'var(--line)',accent:'var(--acBar)',acfg:'var(--onLime)'},
 start:{title:'Work Reporter',icon:'icon-180.png?v=27',mark:'📋',
  lead:'업무를 기록하고 <b>주간·월간 보고서</b>로 정리해요.',
  feats:['폰·아이패드·PC에서 같은 업무 기록','기기를 바꿔도 클라우드에서 복구'],
  theme:{bg:'#121A33',fg:'#E8ECF4',sub:'#9AA6C0',line:'#2A3A5C',ac:'#3FC8C4',acfg:'#06121A',btn:'#2E6FA8',btnfg:'#FFFFFF',bd:'0',r:'14px',ic:'#161B26'}},
 mount:function(){return document.getElementById('cloudMount')},
 canApply:function(){return !busyUI()},
 read:read,write:write,
 resolve:function(k,l,c,first){return (k==='legacySeen'||k==='notesSeen')?union(l,c):(first&&(k==='cats'||k==='profile'))?c:l}});
})();
/* v24: 왼쪽 위 ☰ 계정 메뉴 */
if(window.AccountDrawer)AccountDrawer.init({appName:'Work Reporter',icon:'icon-180.png?v=27',headers:'.view > header',sync:window.CloudSync,panel:'#cloudSync',loginToRecord:true,
 settings:function(){if(window.WRSettings)WRSettings.open();else if(window.WR)WR.show('data');var D=document.getElementById('data');if(D&&D.classList.contains('st-sub')&&window.WRSettings)WRSettings.back()}   // v30: ☰ → 설정은 항상 설정 목록부터
});

;(function(){var st=document.createElement('style');st.textContent='.cs-legacy{margin-top:14px;padding:12px;border-radius:12px;border:1px solid rgba(224,160,48,.45);background:rgba(224,160,48,.08)}.cs-legacy>b{font-size:14px}.cs-legacy p{margin-top:6px!important}.cs-lg-row{margin-top:10px;font-size:13px}.cs .cs-st.warn,.cs .cs-st.wait{color:#E0A030}';document.head.appendChild(st)})();
