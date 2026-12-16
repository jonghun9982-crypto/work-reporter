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
var pending=null;
function write(M){var db=S.data(),seen={},items=[];
 db.items.forEach(function(it){if(it.sample){items.push(it);return}var k='item:'+it.id;if(M.has(k)){items.push(M.get(k));seen[k]=1}});
 var add=[];M.forEach(function(v,k){if(k.indexOf('item:')===0&&!seen[k])add.push(v)});
 add.sort(function(a,b){return String(a.createdAt||a.start||'').localeCompare(String(b.createdAt||b.start||''))});
 db.items=items.concat(add);
 var notes={};M.forEach(function(v,k){if(k.indexOf('note:')===0)notes[k.slice(5)]=v});db.notes=notes;
 db.legacySeen=M.get('legacySeen')||db.legacySeen||{};db.notesSeen=M.get('notesSeen')||db.notesSeen||{};
 S.save();
 try{if(M.has('cats'))localStorage.setItem(CKEY,JSON.stringify(M.get('cats')));else localStorage.removeItem(CKEY)}catch(e){}
 try{if(M.has('profile'))localStorage.setItem(PKEY,JSON.stringify(M.get('profile')));}catch(e){}
 S.load();refresh();return Promise.resolve()}
// 편집 중이면(입력칸·시트 열림) 끝난 뒤에 화면을 다시 그려요
function busyUI(){var a=document.activeElement,sb=document.getElementById('sheetBg'),cd=document.getElementById('catDlg');
 return (a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!(a.closest&&a.closest('.cs')))||(sb&&!sb.hidden)||(cd&&!cd.hidden)}
function refresh(){clearTimeout(pending);if(busyUI()){pending=setTimeout(refresh,1500);return}try{window.WR&&window.WR.render()}catch(e){}}
// 저장 키가 바뀌면 알려 줌 (값·형식은 손대지 않음)
var set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&WATCH.indexOf(k)>=0)CloudSync.changed()};
Storage.prototype.removeItem=function(k){del.call(this,k);if(this===localStorage&&WATCH.indexOf(k)>=0)CloudSync.changed()};
function union(a,b){try{var x=JSON.parse(a),y=JSON.parse(b);Object.keys(y).forEach(function(k){x[k]=x[k]||y[k]});return JSON.stringify(x)}catch(e){return a}}
CloudSync.init({loginToRecord:true,app:'work-reporter',title:'Work Reporter',
 what:'업무 기록·메모·분류·보고서 정보',
 note:'업무·메모·분류·보고서 정보가 맞춰져요. 화면 모드·폰트·예시 데이터는 이 기기에만 있어요.',
 theme:{bg:'var(--card)',fg:'var(--txt)',sub:'var(--sub)',line:'var(--line)',accent:'var(--acBar)',acfg:'var(--onLime)'},
 start:{title:'Work Reporter',icon:'icon-180.png?v=17',mark:'📋',
  lead:'업무를 기록하고 <b>주간·월간 보고서</b>로 정리해요.',
  feats:['폰·아이패드·PC에서 같은 업무 기록','기기를 바꿔도 클라우드에서 복구'],
  theme:{bg:'#121A33',fg:'#E8ECF4',sub:'#9AA6C0',line:'#2A3A5C',ac:'#3FC8C4',acfg:'#06121A',btn:'#2E6FA8',btnfg:'#FFFFFF',bd:'0',r:'14px',ic:'#161B26'}},
 mount:function(){return document.getElementById('cloudMount')},
 canApply:function(){return !busyUI()},
 read:read,write:write,
 resolve:function(k,l,c,first){return (k==='legacySeen'||k==='notesSeen')?union(l,c):(first&&(k==='cats'||k==='profile'))?c:l}});
})();
/* v24: 왼쪽 위 ☰ 계정 메뉴 */
if(window.AccountDrawer)AccountDrawer.init({appName:'Work Reporter',icon:'icon-180.png?v=17',headers:'.view > header',sync:window.CloudSync,panel:'#cloudSync',loginToRecord:true,
 settings:function(){if(window.WR)WR.show('data')}});
