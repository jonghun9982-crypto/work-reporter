/* Work Reporter v23 시안 — 구동 화면 + 「로그인해야 기록」
   - 로그인 전: 샘플 데이터로 둘러보기만 (샘플은 메모리에만 있고, 이 기기의 실제 기록은 읽기만 하고 절대 고치지 않음)
   - 기록·분류·보고서 정보·가져오기·삭제 등 저장하는 동작은 로그인 안내 창을 띄움
   - 로그인 후: 계정이 기준. 이 기기 저장소는 오프라인용 사본으로 그대로 씀 (기존 동기화가 인터넷이 돌아오면 올림)
   - 처음 로그인할 때 이 기기에 기록이 있으면 백업 사본을 남긴 뒤 「계정으로 옮길게요」 확인 → 기존 동기화로 합쳐서 올림
   저장 키·내보내기 형식은 바꾸지 않아요. */
(function(){'use strict';
var S=window.Store,CS=window.CloudSync;if(!S)return;
var P='work-reporter.cloud.',REAL='workreporter.v3',LEGACY=['workreporter.v1','worklog.v1'];
var $=function(id){return document.getElementById(id)};
var rawGet=Storage.prototype.getItem,rawSet=Storage.prototype.setItem,rawDel=Storage.prototype.removeItem;
function g(k){try{return rawGet.call(localStorage,k)}catch(e){return null}}
function s(k,v){try{rawSet.call(localStorage,k,v);return true}catch(e){return false}}
function d(k){try{rawDel.call(localStorage,k)}catch(e){}}
var mode='boot',sampleJSON=null,lastUid='',pending=null,wasIn=false,sampleShown=false;

/* ---------- 이 기기의 실제 기록 수 (예시 데이터 제외) ---------- */
function realInfo(){var j=null;try{j=JSON.parse(g(REAL)||'null')}catch(e){}
 var items=j&&Array.isArray(j.items)?j.items.filter(function(it){return it&&!it.sample}):[];
 var notes=j&&j.notes?Object.keys(j.notes).filter(function(k){return j.notes[k]}).length:0;
 var legacy=0;if(!items.length){LEGACY.forEach(function(k){try{var o=JSON.parse(g(k)||'null');if(o&&Array.isArray(o.entries))legacy+=o.entries.length}catch(e){}})}
 return {items:items.length+legacy,notes:notes,total:items.length+legacy}}

/* ---------- 샘플 데이터: 실제 저장소를 잠깐 비운 것처럼 메모리에서만 만들고 바로 되돌림 ---------- */
function buildSample(){if(sampleJSON)return sampleJSON;
 var keys=[REAL].concat(LEGACY),snap={},i;
 keys.forEach(function(k){snap[k]=g(k)});
 try{
  keys.forEach(function(k){rawDel.call(localStorage,k)});   // 원래 함수로 지움 → 동기화에 알리지 않음
  S.load();S.addSample();
  var db=S.data();db.items.forEach(function(it){it.sample=false});   // 둘러보기 화면에서는 보통 기록처럼 보이게
  var td=S.today();
  db.notes=db.notes||{};db.notes[td]='샘플: 회의 자료 3부 출력 → 내일 오전 공유';
  sampleJSON=JSON.stringify(db);
 }catch(e){sampleJSON=null}
 finally{keys.forEach(function(k){if(snap[k]==null)rawDel.call(localStorage,k);else rawSet.call(localStorage,k,snap[k])})}
 S.load();
 return sampleJSON}

/* ---------- 샘플 모드 동안 실제 기록 보호 ---------- */
var blockReal=false;
Storage.prototype.setItem=function(k,v){if(blockReal&&this===localStorage&&k===REAL)return;return rawSet.call(this,k,v)};
Storage.prototype.removeItem=function(k){if(blockReal&&this===localStorage&&k===REAL)return;return rawDel.call(this,k)};
Storage.prototype.getItem=function(k){
 if(blockReal&&this===localStorage){if(k===REAL)return sampleJSON;if(LEGACY.indexOf(k)>=0)return null}
 return rawGet.call(this,k)};

function showSample(){buildSample();blockReal=true;sampleShown=true;S.load();
 if(!sampleJSON){ /* 샘플을 못 만들면 빈 화면 */ }
 rerender()}
function showReal(){blockReal=false;sampleShown=false;S.load();rerender()}
function rerender(){try{window.WR&&window.WR.render()}catch(e){}}

/* ---------- 구동 화면 ---------- */
var t0=Date.now(),splashDone=false;
function splashHide(){if(splashDone)return;splashDone=true;var el=$('wrSplash');if(!el)return;
 var wait=Math.max(0,700-(Date.now()-t0));
 setTimeout(function(){el.classList.add('out');setTimeout(function(){el.remove()},420)},wait)}
setTimeout(splashHide,4000);   // 무슨 일이 있어도 4초 뒤에는 걷힘

/* ---------- 화면 요소 ---------- */
function banner(){var b=$('wrSampleBar');
 if(mode!=='guest'){if(b)b.remove();document.body.classList.remove('wr-guest');return}
 document.body.classList.add('wr-guest');
 if(!b){b=document.createElement('div');b.id='wrSampleBar';b.className='wr-sbar';b.setAttribute('role','status');
  b.innerHTML='<span class="wr-sb-t"><b>샘플 데이터로 둘러보는 중</b><small>기록은 저장되지 않아요</small></span><button type="button" class="wr-sb-b">로그인</button>';
  var app=document.querySelector('.app'),top0=app.querySelector(':scope > .ad-top');if(top0)app.insertBefore(b,top0.nextSibling);else app.insertBefore(b,app.firstChild);
  b.querySelector('button').onclick=function(){if(window.AccountDrawer)AccountDrawer.open();else openStart()}}
}
function openStart(){d(P+'skip');if(CS)CS.render()}
var G='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function dlg(o){var bg=$('wrDlg');if(!bg){bg=document.createElement('div');bg.id='wrDlg';bg.className='wr-dlg-bg';document.body.appendChild(bg)}
 bg.innerHTML='<div class="wr-dlg" role="dialog" aria-modal="true" aria-labelledby="wrDlgT"><div class="wr-dlg-ic" aria-hidden="true">'+(o.icon||'🔒')+'</div><h2 id="wrDlgT">'+o.title+'</h2>'+(o.body?'<p>'+o.body+'</p>':'')+'<div class="wr-dlg-btns">'+o.buttons+'</div></div>';
 bg.hidden=false;return bg}
function closeDlg(){var bg=$('wrDlg');if(bg)bg.hidden=true}
function askLogin(){var bg=dlg({title:'기록을 저장하려면<br>Google로 로그인해 주세요',body:'로그인하면 기록이 내 계정에 안전하게 보관되고,<br>폰·아이패드·PC에서 같이 볼 수 있어요.',
  buttons:'<button type="button" class="wr-g" data-a="in">'+G+'<span>Google로 로그인</span></button><button type="button" class="wr-later" data-a="no">계속 둘러보기</button>'});
 bg.querySelector('[data-a=in]').onclick=function(){closeDlg();if(CS)CS.login()};
 bg.querySelector('[data-a=no]').onclick=closeDlg;
 bg.onclick=function(e){if(e.target===bg)closeDlg()}}
function askMigrate(uid,n){var bg=dlg({icon:'📦',title:'이 기기에 있는 기록 '+n+'개를<br>계정으로 옮길게요',body:'옮기기 전에 이 기기 기록의 사본을 따로 보관해요.<br>계정에 있던 기록도 그대로 합쳐져요.',
  buttons:'<button type="button" class="wr-pri" data-a="ok">계정으로 옮기기</button><button type="button" class="wr-later" data-a="later">나중에</button>'});
 bg.querySelector('[data-a=ok]').onclick=function(){closeDlg();finishMigrate(uid,true)};
 bg.querySelector('[data-a=later]').onclick=function(){closeDlg();finishMigrate(uid,false)};
 bg.onclick=null}
function backupReal(uid){var key='workreporter.backup.premigrate.'+(uid||'x');if(g(key))return key;   // 처음 사본은 덮어쓰지 않음
 var o={at:new Date().toISOString(),uid:uid,data:{}};
 [REAL].concat(LEGACY,['workreporter.categories','workreporter.profile']).forEach(function(k){var v=g(k);if(v!=null)o.data[k]=v});
 return s(key,JSON.stringify(o))?key:''}
function finishMigrate(uid,ok){pending=null;
 if(ok){s('workreporter.migrate.'+uid,'done');if(CS)CS.hold(false);toast('이 기기 기록을 계정으로 옮기고 있어요')}
 else{s('workreporter.migrate.'+uid,'later');if(CS)CS.hold(true);laterBar(uid)}
 mode='user';rerender()}
function laterBar(uid){var b=$('wrLaterBar');if(!b){b=document.createElement('div');b.id='wrLaterBar';b.className='wr-sbar wr-laterbar';
  var app=document.querySelector('.app'),top0=app.querySelector(':scope > .ad-top');if(top0)app.insertBefore(b,top0.nextSibling);else app.insertBefore(b,app.firstChild)}
 b.innerHTML='<span class="wr-sb-t"><b>이 기기 기록을 아직 계정으로 옮기지 않았어요</b><small>기록은 이 기기에 그대로 있어요</small></span><button type="button" class="wr-sb-b">옮기기</button>';
 b.querySelector('button').onclick=function(){b.remove();var n=realInfo().total;backupReal(uid);askMigrate(uid,n||0)}}
function clearLaterBar(){var b=$('wrLaterBar');if(b)b.remove()}
function toast(m){var t=$('toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true},2200)}

/* ---------- 로그인 상태 따라가기 ---------- */
function startVisible(){var e=$('csStart');return !!(e&&!e.hidden)}
function tick(){if(!CS||!CS.authState)return;var a=CS.authState();
 var wasOn=g(P+'on')==='1';
 if(a.user){splashHide();
  if(mode!=='user'&&mode!=='pending'){onLogin(a.uid)}}
 else if(a.known||(!wasOn&&navigator.onLine===false)||(!wasOn&&!a.known&&g(P+'skip')==='1')){splashHide();
  if(mode!=='guest'){mode='guest';pending=null;clearLaterBar();if(CS.hold)CS.hold(false);showSample()}
  banner()}
 else if(wasOn&&Date.now()-t0>3500){splashHide();if(mode==='boot'){mode='user';showReal()}}   // 로그인했던 기기인데 확인이 늦으면 이 기기 사본을 보여 줌
 if(mode==='guest')banner();
}
function onLogin(uid){lastUid=uid;clearLaterBar();
 var mk='workreporter.migrate.'+uid,st=g(mk),info=realInfo();
 if(st==='done'||CS.synced()){s(mk,'done');mode='user';showReal();banner();if(CS.hold)CS.hold(false);return}
 if(!info.total){s(mk,'done');mode='user';showReal();banner();if(CS.hold)CS.hold(false);return}
 // 이 기기에 기록이 있음 → 사본 보관 후 확인
 backupReal(uid);
 if(CS.hold)CS.hold(true);
 mode='pending';showReal();banner();
 if(st==='later'){laterBar(uid);mode='user';return}
 pending=uid;setTimeout(function(){if(pending===uid)askMigrate(uid,info.total)},350)}
setInterval(tick,250);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});

/* ---------- 로그인 전 저장 동작 막기 ---------- */
var WRITE_SEL=['#projects [data-q]','#projects [data-act=dele]','#projects [data-act=hold]','#projects [data-act=reopen]','#projects [data-act=ed]','#projects [data-act=trash]',
 '#fixList [data-act]','#fixDone [data-act]','#fixAuto','#aUnify','#catAdd','#catReset','#catCard [data-act]','#sampleAdd','#sampleDel','#allDel','[data-sample-tog]','#edDel','#edResume','#cdOk'].join(',');
function guest(){return mode==='guest'||mode==='boot'}
document.addEventListener('click',function(e){if(!guest()||!e.target.closest)return;
 if(e.target.closest(WRITE_SEL)){e.preventDefault();e.stopImmediatePropagation();askLogin()}},true);
document.addEventListener('submit',function(e){if(!guest())return;var id=e.target&&e.target.id;if(id==='addForm'||id==='edForm'){e.preventDefault();e.stopImmediatePropagation();askLogin()}},true);
document.addEventListener('change',function(e){if(!guest()||!e.target)return;var id=e.target.id;
 if(id==='imFile'||id==='pfName'||id==='pfPos'||id==='pfTeam'){e.stopImmediatePropagation();if(id==='imFile')e.target.value='';askLogin()}},true);
document.addEventListener('focusin',function(e){if(!guest()||!e.target)return;var id=e.target.id;
 if(id==='addText'){e.target.blur();askLogin()}},true);

/* 처음: 로그인 상태를 알기 전까지는 실제 기록을 숨기고 샘플을 보여 줌 (로그인 안 한 사람에게 실제 기록이 잠깐 보이지 않게) */
if(g(P+'on')!=='1'){mode='guest';showSample()}
banner();
if(CS&&CS.hold&&realInfo().total&&!CS.synced())CS.hold(true);   // 로그인 직후 확인 전에 맞춰지지 않게 미리 멈춤
window.WRGate={mode:function(){return mode},realInfo:realInfo,askLogin:askLogin};
})();
