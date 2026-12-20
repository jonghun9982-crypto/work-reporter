/* Work Reporter v32 시안 — ☰ 를 누르면 왼쪽에서 나오는 설정 서랍 (로그인 전·후 동일)
   - ☰ → 설정 목록이 바로 열리고, 아래 탭 바는 덮개에 가려져요. ✕ 를 누르면 보던 탭으로 돌아가요.
   - 묶음 목록 + 단색 선 아이콘 + 설정 검색 + 맨 위 계정 카드. 하위 화면은 같은 덮개 안에서 < 설정 으로 돌아가요.
   저장 데이터는 건드리지 않아요. */
(function(){'use strict';
var D=document.getElementById('data');if(!D)return;
var S=function(p){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var IC={
 cloud:S('<path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17.1 8.6 4.2 4.2 0 0 1 17.5 18z"/><path d="M12 15.5v-4.5M10 13l2-2 2 2"/>'),
 sync:S('<path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5M4 20v-4.5h4.5"/>'),
 tool:S('<path d="M14.7 6.3a4 4 0 0 0-5.2 5.1L4 16.9 7.1 20l5.5-5.5a4 4 0 0 0 5.1-5.2l-2.6 2.6-2.1-.5-.5-2.1z"/>'),
 moon:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>'),
 type:S('<path d="M4 7V5h10v2M9 5v14M7 19h4"/><path d="M14 12h6M17 12v7M15.5 19h3"/>'),
 tag:S('<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="7.8" cy="7.8" r="1.4"/>'),
 up:S('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>'),
 down:S('<path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>'),
 doc:S('<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4M9 12h6M9 15.5h6"/>'),
 flask:S('<path d="M9.5 3.5h5M10.5 3.5v6L5 18.5a1.3 1.3 0 0 0 1.1 2h11.8a1.3 1.3 0 0 0 1.1-2l-5.5-9v-6"/><path d="M7.8 14.5h8.4"/>'),
 chart:S('<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>'),
 folder:S('<path d="M3.5 6.5a1 1 0 0 1 1-1h5l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>'),
 gauge:S('<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><path d="M4 19h16"/>'),
 person:S('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>'),
 search:S('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
 x:S('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
 back:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>'
};
var GLOGO='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
var GROUPS=[
 {label:'계정',rows:[{cloud:1,icon:'sync',label:'백업 · 동기화',kw:'클라우드 백업 로그인 동기화 계정 로그아웃'}]},
 {label:'보완',rows:[{fold:'fix',icon:'tool',label:'과거 업무일지 보완'}]},
 {label:'앱',rows:[{fold:'theme',icon:'moon',label:'화면 모드',val:themeName,kw:'다크 화이트 자동 테마'},{fold:'font',icon:'type',label:'앱 폰트',val:fontName,kw:'글꼴 폰트'},{fold:'cat',icon:'tag',label:'분류 관리'}]},
 {label:'데이터',rows:[{fold:'export',icon:'up',label:'백업 내보내기',kw:'json csv'},{fold:'import',icon:'down',label:'가져오기',kw:'json csv'},{fold:'profile',icon:'doc',label:'월간 보고서 정보',kw:'성명 직위 소속'},{fold:'sample',icon:'flask',label:'예시 데이터 · 초기화',kw:'전체 삭제 초기화'}]},
 {label:'정보',rows:[{fold:'ga',icon:'chart',label:'사용 통계',kw:'내 기기 분석 제외'},{fold:'mig',icon:'folder',label:'예전 기록 옮기기'},{fold:'rate',icon:'gauge',label:'달성률 계산'}]}
];
function themeName(){var m='dark';try{m=localStorage.getItem('workreporter.theme')||'dark'}catch(e){}return {dark:'다크',light:'화이트',auto:'자동'}[m]||'다크'}
function fontName(){var k='system';try{k=localStorage.getItem('workreporter.font')||'system'}catch(e){}var f=(window.WRFONTS||[]).filter(function(x){return x.k===k})[0];return f?f.n:'기본 고딕'}
var esc=function(x){return String(x==null?'':x).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})};
var home=null,sub=null,body=null,foot=null,bgEl=null,ban=null,footKey='',cur=null,q='',opened=false,prevView='projects',acctKey='';
function CS(){return window.CloudSync}
function auth(){var C=CS();var a=C&&C.authState?C.authState():{user:false};var p=C&&C.profile?C.profile():null;return {user:!!a.user,p:p||{}}}
function lineText(){var ln=document.getElementById('csLine');if(!ln||ln.hidden)return {t:'',c:''};return {t:ln.textContent.trim(),c:/\bwarn\b/.test(ln.className)?'warn':/\bwait\b/.test(ln.className)?'wait':''}}
function cardOf(r){return r.cloud?document.getElementById('cloudMount'):D.querySelector('[data-fold="'+r.fold+'"]')}
function findRow(fold){var f=null;GROUPS.forEach(function(g){g.rows.forEach(function(r){if((fold==='cloud'&&r.cloud)||r.fold===fold)f=r})});return f}

function build(){if(home)return;
 home=document.createElement('div');home.id='stHome';home.className='st-home';
 sub=document.createElement('div');sub.id='stSub';sub.className='st-subbar';sub.hidden=true;
 sub.innerHTML='<button type="button" class="st-back" data-st="back" aria-label="설정으로 돌아가기">'+IC.back+'<span>설정</span></button><b id="stSubT"></b><span class="st-sp"></span>';
 var hd=D.querySelector('header');
 bgEl=document.createElement('div');bgEl.id='wrSetBg';bgEl.className='wr-set-bg';bgEl.hidden=true;bgEl.onclick=close;
 document.body.appendChild(bgEl);
 ban=document.createElement('div');ban.className='st-banner';
 ban.innerHTML='<img src="icon-180.png?v=32" alt="" width="40" height="40"><b>Work Reporter</b><button type="button" class="st-bx" data-st="close" aria-label="설정 닫기">'+IC.x+'</button>';
 ban.querySelector('.st-bx').onclick=close;
 body=document.createElement('div');body.className='st-body';body.id='stBody';
 foot=document.createElement('div');foot.className='st-foot';foot.id='stFoot';
 D.insertBefore(ban,hd);D.insertBefore(body,hd);D.insertBefore(foot,hd);
 body.appendChild(sub);body.appendChild(home);
 [].forEach.call([].slice.call(D.children),function(c){if(c!==ban&&c!==body&&c!==foot)body.appendChild(c)});
 D.classList.add('st-on','st-drawer');
 home.innerHTML='<div class="st-stick"><div class="st-search">'+IC.search+'<input type="text" id="stQ" placeholder="설정 검색" autocomplete="off" enterkeyhint="search" aria-label="설정 검색"><button type="button" class="st-clear" id="stClear" aria-label="검색어 지우기" hidden>'+IC.x+'</button></div></div>'
  +'<div id="stGroups"></div>'
  +'<button type="button" class="st-danger st-del" data-st="del">전체 삭제</button>';
 sub.querySelector('[data-st=back]').onclick=back;
 home.querySelector('.st-del').onclick=function(){var b=document.getElementById('allDel');openRow(findRow('sample'));if(b)setTimeout(function(){b.scrollIntoView({block:'center'})},50)};
 var qi=home.querySelector('#stQ');
 qi.oninput=function(){q=this.value.trim().toLowerCase();home.querySelector('#stClear').hidden=!this.value;renderList()};
 home.querySelector('#stClear').onclick=function(){qi.value='';q='';this.hidden=true;renderList();qi.focus()};
 renderAcct();renderList()}

function renderAcct(){if(!foot)return;var a=auth(),li=lineText();
 var key=JSON.stringify([a.user,a.p,li]);if(key===footKey)return;footKey=key;
 if(a.user){var nm=a.p.name||(a.p.email||'').split('@')[0]||'내 계정';
  foot.innerHTML='<div class="st-facct"><button type="button" class="st-fmain" data-st="acct" aria-label="백업 · 동기화 열기"><span class="st-av">'+(a.p.photo?'<img src="'+esc(a.p.photo)+'" alt="" referrerpolicy="no-referrer">':esc([...nm][0].toUpperCase()))+'</span>'
   +'<span class="st-an"><b>'+esc(nm)+'</b><small>'+esc(a.p.email||'')+'</small>'+(li.t?'<em class="'+li.c+'">'+esc(li.t)+'</em>':'')+'</span></button>'
   +'<button type="button" class="st-fout" data-st="out">로그아웃</button></div>';
  foot.querySelector('.st-fmain').onclick=function(){openRow(findRow('cloud'))};
  foot.querySelector('.st-fout').onclick=function(){var C=CS();close();if(C&&C.logout)C.logout()}}
 else{foot.innerHTML='<button type="button" class="st-glogin" data-st="login">'+GLOGO+'<span>Google로 로그인</span></button><p class="st-fnote">로그인하면 기록을 저장할 수 있어요.</p>';
  foot.querySelector('.st-glogin').onclick=function(){var C=CS();close();if(C&&C.login)C.login()}}}

function renderList(){var dl=home.querySelector('.st-del');if(dl)dl.hidden=!!q;var box=home.querySelector('#stGroups'),h='',any=false;
 GROUPS.forEach(function(g){var rows=g.rows.filter(function(r){if(!q)return true;var t=(r.label+' '+(r.kw||'')+' '+g.label).toLowerCase();return t.indexOf(q)>=0});
  if(!rows.length)return;any=true;
  h+='<div class="st-label">'+esc(g.label)+'</div><div class="st-group">'+rows.map(function(r){var v=r.val?r.val():'';
   return '<button type="button" class="st-row" data-i="'+GROUPS.indexOf(g)+'" data-r="'+g.rows.indexOf(r)+'"><i aria-hidden="true">'+IC[r.icon]+'</i><span class="st-t">'+esc(r.label)+'</span>'+(v?'<small>'+esc(v)+'</small>':'')+'<em aria-hidden="true">›</em></button>'}).join('')+'</div>'});
 if(!any)h='<div class="st-empty">찾는 설정이 없어요</div>';
 box.innerHTML=h;
 [].forEach.call(box.querySelectorAll('.st-row'),function(b){b.onclick=function(){openRow(GROUPS[+b.dataset.i].rows[+b.dataset.r])}});
 renderAcct()}

function clearShow(){[].forEach.call(D.querySelectorAll('.st-show'),function(c){c.classList.remove('st-show')})}
function openRow(r){build();if(!r)return;var c=cardOf(r);if(!c)return;cur=r;clearShow();c.classList.add('st-show');
 if(r.cloud){var p=document.getElementById('cloudSync');if(p)p.open=true}
 else{if(window.WR&&WR.renderData)try{WR.renderData()}catch(e){}var fb=c.querySelector('.fbody');if(fb)fb.hidden=false;var tg=c.querySelector('[data-ftog]');if(tg)tg.hidden=true}
 D.classList.add('st-sub');home.hidden=true;sub.hidden=false;document.getElementById('stSubT').textContent=r.label;
 body.scrollTop=0}
function toList(){clearShow();cur=null;D.classList.remove('st-sub');sub.hidden=true;home.hidden=false;renderList();body.scrollTop=0}
function back(){toList()}

/* ---------- 덮개 열고 닫기 ---------- */
function curView(){var v=document.querySelector('.view.on:not(#data)');return v?v.id:prevView}
function open(fold){build();
 if(!opened){prevView=curView();opened=true}
 toList();
 var qi=home.querySelector('#stQ');qi.value='';q='';home.querySelector('#stClear').hidden=true;renderList();
 D.classList.add('on','wr-sheet');document.body.classList.add('wr-settings-open');
 bgEl.hidden=false;requestAnimationFrame(function(){bgEl.classList.add('on')});
 requestAnimationFrame(function(){D.classList.add('wr-in')});
 if(window.WR&&WR.renderData)try{WR.renderData()}catch(e){}   // v31: 설정 하위 화면(폰트 목록 등)을 그려 둠
 if(window.__stWantFix){window.__stWantFix=false;fold='fix'}
 if(fold)openRow(findRow(fold));
 acctKey='';renderAcct()}
function close(){if(!opened)return;opened=false;
 D.classList.remove('wr-in');document.body.classList.remove('wr-settings-open');bgEl.classList.remove('on');
 setTimeout(function(){if(opened)return;D.classList.remove('on','wr-sheet');bgEl.hidden=true;toList();
  if(window.WR&&prevView&&WR.state&&WR.state.view!==prevView)WR.show(prevView)},220)}
function isOpen(){return opened}

// ☰ → 설정 바로 열기 (서랍 대신)
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ad-ham');if(!t)return;e.preventDefault();e.stopPropagation();open()},true);
// 서랍/메뉴에서 설정을 부르는 곳이 있으면 같은 덮개로
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-go=data]');if(!t)return;e.preventDefault();e.stopPropagation();open()},true);
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!opened)return;if(document.body.classList.contains('wr-dlg-open'))return;
 if(D.classList.contains('st-sub'))back();else close()});
// 다른 곳에서 보완 화면으로 바로 온 경우(예: '보완 필요' 누르기)
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-act=gofix]')){window.__stWantFix=true;setTimeout(function(){open('fix')},0)}},true);
// 로그인 상태가 바뀌면 계정 카드 새로 그림
setInterval(function(){if(opened&&home&&!D.classList.contains('st-sub')){renderAcct()}},600);

new MutationObserver(function(){if(home&&!D.classList.contains('st-sub'))renderList()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-font']});
window.WRSettings={open:function(fold){open(typeof fold==='string'?fold:null)},close:close,isOpen:isOpen,back:back,sync:function(){if(opened)renderList()},build:build,
 openRow:function(r){open();openRow(typeof r==='string'?findRow(r):r)}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
