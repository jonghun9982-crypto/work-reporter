/* Work Reporter v28 시안 — 로그인 후에만 저장 · 클라우드 단일 원본
   - 로그인 전: 샘플 데이터로 둘러보기만. 샘플은 Store 메모리 모드에만 있고 실제 저장 키(workreporter.v3 등)는 읽지도 쓰지도 않음
   - 저장·수정·삭제·가져오기·내보내기 등 모든 데이터 동작은 로그인 안내 창을 띄움
   - 로그인 후: 클라우드를 먼저 내려받아 이 기기 사본을 바꿈 (cloudsync.js cloudFirst). 사본이 준비되기 전에는 편집 막음
   - 로그아웃: cloudsync가 기기 사본을 비우고 시작 화면으로
   저장 키·내보내기 형식은 바꾸지 않아요. */
(function(){'use strict';
var S=window.Store,CS=window.CloudSync;if(!S)return;
var P='work-reporter.cloud.';
var $=function(id){return document.getElementById(id)};
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function d(k){try{localStorage.removeItem(k)}catch(e){}}
var mode='boot',built=false,guestSample=false;

/* ---------- 샘플 데이터 (메모리 모드) ---------- */
function showSample(){S.memStart(true);
 try{S.addSample();var db=S.data();db.items.forEach(function(it){it.sample=false});
  var td=S.today();db.notes=db.notes||{};if(!db.notes[td])db.notes[td]='샘플: 회의 자료 3부 출력 → 내일 오전 공유';S.save()}catch(e){}
 built=true;rerender()}
function showBlank(){S.memStart(false);guestSample=false;rerender()}
function showReal(){if(S.inMem())S.memStop();rerender()}
function rerender(){try{window.WR&&window.WR.render()}catch(e){}}

/* ---------- 구동 화면 ---------- */
var t0=Date.now(),splashDone=false;
function splashHide(){if(splashDone)return;splashDone=true;var el=$('wrSplash');if(!el)return;
 var wait=Math.max(0,700-(Date.now()-t0));
 setTimeout(function(){el.classList.add('out');setTimeout(function(){el.remove()},420)},wait)}
setTimeout(splashHide,4000);

/* ---------- 안내 띠 ---------- */
function bar(id,cls,html){var b=$(id);
 if(!b){b=document.createElement('div');b.id=id;b.className='wr-sbar'+(cls?' '+cls:'');b.setAttribute('role','status');
  var app=document.querySelector('.app'),top0=app.querySelector(':scope > .ad-top');if(top0)app.insertBefore(b,top0.nextSibling);else app.insertBefore(b,app.firstChild)}
 b.innerHTML=html;return b}
function banner(){var guest=mode==='guest';
 document.body.classList.toggle('wr-guest',guest);
 document.body.classList.toggle('wr-locked',mode==='locked');
 if(guest){var b=bar('wrSampleBar','','<span class="wr-sb-t"><b>'+(guestSample?'예시 데이터로 둘러보는 중':'로그인 없이 둘러보는 중')+'</b><small>기록은 저장되지 않아요</small></span><button type="button" class="wr-sb-s" id="wrGuestSampleBtn">'+(guestSample?'예시 숨기기':'예시 데이터 보기')+'</button><button type="button" class="wr-sb-b">로그인</button>');
  b.querySelector('.wr-sb-b').onclick=function(){if(window.AccountDrawer)AccountDrawer.open();else openStart()};
  b.querySelector('#wrGuestSampleBtn').onclick=toggleSample}
 else{var x=$('wrSampleBar');if(x)x.remove()}
 if(mode==='locked')bar('wrLockBar','wr-lockbar','<span class="wr-sb-t"><b>클라우드 기록을 불러오는 중이에요</b><small>연결 후 불러올게요 · 불러온 뒤에 기록할 수 있어요</small></span>');
 else{var y=$('wrLockBar');if(y)y.remove()}
}
function toggleSample(){if(mode!=='guest')return;
 if(guestSample){S.memStart(false);guestSample=false}
 else{showSample();guestSample=true}
 rerender();banner()}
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
function askWait(){var bg=dlg({icon:'☁️',title:'클라우드 기록을<br>불러온 뒤에 할 수 있어요',body:'연결되면 자동으로 불러올게요.',buttons:'<button type="button" class="wr-pri" data-a="ok">확인</button>'});
 bg.querySelector('[data-a=ok]').onclick=closeDlg;bg.onclick=function(e){if(e.target===bg)closeDlg()}}

/* ---------- 로그인 상태 따라가기 ---------- */
function setMode(m){if(mode===m)return;mode=m;
 if(m==='guest'){guestSample=false;showBlank()}else if(m==='locked')showBlank();else showReal();
 banner()}
function tick(){if(!CS||!CS.authState)return;var a=CS.authState();
 var wasOn=g(P+'on')==='1';
 if(a.user){splashHide();
  var locked=CS.locked?CS.locked():false;
  setMode(locked?'locked':'user')}
 else if(a.known||(!wasOn&&navigator.onLine===false)||(!wasOn&&!a.known&&g(P+'skip')==='1')){splashHide();setMode('guest')}
 else if(wasOn&&Date.now()-t0>6000){splashHide();if(mode==='boot')setMode('locked')}   // 로그인 확인이 늦으면 기다림 (기기 사본은 보여 주지 않음)
 banner()}
setInterval(tick,250);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});

/* ---------- 로그인 전 · 불러오기 전 데이터 동작 막기 ---------- */
var WRITE_SEL=['#projects [data-q]','#projects [data-act=dele]','#projects [data-act=hold]','#projects [data-act=reopen]','#projects [data-act=ed]','#projects [data-act=trash]','#projects .pbtn','#priDlg button',
 '#fixList [data-act]','#fixDone [data-act]','#fixAuto','#aUnify','#catAdd','#catReset','#catCard [data-act]','#sampleAdd','#sampleDel','#allDel','[data-sample-tog]','#edDel','#edResume','#cdOk',
 '#exJson','#exCsv','#imFile','label:has(#imFile)','[data-dl]','#mDocx','#docxBtn','#rpDocx','#noteTa','#dayNote','textarea[data-note]',
 '#mDoc','#pfName','#pfPos','#pfTeam','#pfDept','#profileCard input','#profileCard textarea'].join(',');
function blocked(){return mode!=='user'}
function tell(){if(mode==='locked')askWait();else askLogin()}
document.addEventListener('click',function(e){if(!blocked()||!e.target.closest)return;
 var t=e.target.closest(WRITE_SEL);if(!t)return;
 if(t.matches('label:has(#imFile)')||t.id==='imFile'){e.preventDefault()}
 e.stopImmediatePropagation();tell()},true);
document.addEventListener('submit',function(e){if(!blocked())return;var id=e.target&&e.target.id;if(id==='addForm'||id==='edForm'){e.preventDefault();e.stopImmediatePropagation();tell()}},true);
document.addEventListener('change',function(e){if(!blocked()||!e.target)return;var id=e.target.id,el=e.target;
 if(id==='imFile'||(/^pf/.test(id))||(el.closest&&el.closest('#profileCard'))){e.stopImmediatePropagation();if(id==='imFile')el.value='';tell()}},true);
document.addEventListener('focusin',function(e){if(!blocked()||!e.target)return;var el=e.target,id=el.id;
 if(id==='addText'||(el.matches&&el.matches('textarea,[contenteditable=true]'))||/^pf/.test(id)){el.blur();tell()}},true);

/* 처음: 로그인 상태를 알기 전까지 샘플을 보여 줌 */
mode='guest';showBlank();banner();
window.WRGate={mode:function(){return mode},sampleOn:function(){return guestSample},toggleSample:toggleSample,askLogin:askLogin,refresh:tick};
})();
