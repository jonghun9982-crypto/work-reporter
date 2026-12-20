/* 계정 메뉴 (왼쪽 ☰ 서랍) — 여러 앱에서 같이 쓰는 모듈, v1
   사용: AccountDrawer.init({appName, icon, headers:'header', sync:CloudSync, panel:'#cloudSync',
          settings:function(){...설정 화면 열기}, loginToRecord:true})
   - 로그인 상태는 sync.authState()/sync.profile()에서 읽어요 (CloudSync 공용 파일에 있는 함수).
   - 로그인·로그아웃은 sync.login()/sync.logout()을 불러요. 저장 데이터는 건드리지 않아요.
   - 스타일은 앱의 CSS 변수(--bg,--card,--line,--txt,--sub,--hi)를 쓰고, 없으면 기본 어두운 색을 써요. */
(function(g){'use strict';
var O=null,btn=null,bg=null,dr=null,opened=false,menuOpen=false,lastKey='';
var esc=function(x){return String(x==null?'':x).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})};
var G='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
var HAM='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
var X='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

function css(){if(document.getElementById('adStyle'))return;var s=document.createElement('style');s.id='adStyle';
 s.textContent=''
 +'.ad-top{display:flex;align-items:center;height:40px;margin:calc(6px + env(safe-area-inset-top)) 0 -6px}'
 +'.ad-ham{width:40px;height:40px;margin-left:-8px;border:0;border-radius:12px;background:transparent;color:var(--hi,var(--txt,#E8ECF4));display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'
 +'.ad-ham:active{transform:scale(.92);background:var(--card,#161B26)}'
 +'.ad-bg{position:fixed;inset:0;z-index:12000;background:rgba(4,6,12,.58);opacity:0;transition:opacity .25s ease}'
 +'.ad-bg.on{opacity:1}.ad-bg[hidden],.ad-dr[hidden]{display:none}'
 +'.ad-dr{position:fixed;top:0;bottom:0;left:0;z-index:12001;width:min(84vw,330px);display:flex;flex-direction:column;background:var(--bg,#0E121B);color:var(--txt,#E8ECF4);'
 +'box-shadow:12px 0 36px rgba(0,0,0,.45);transform:translateX(-102%);transition:transform .28s cubic-bezier(.2,.8,.2,1);font-family:inherit;padding-bottom:env(safe-area-inset-bottom)}'
 +'.ad-dr.on{transform:none}'
 +'.ad-hd{position:relative;padding:calc(22px + env(safe-area-inset-top)) 18px 22px;display:flex;align-items:center;gap:12px;color:#fff;'
 +'background:radial-gradient(120% 140% at 0% 0%,rgba(198,244,50,.28) 0%,rgba(198,244,50,0) 55%),linear-gradient(135deg,#1B2550 0%,#2B3F86 48%,#1E6F78 100%)}'
 +'html[data-theme=light] .ad-hd{background:radial-gradient(120% 140% at 0% 0%,rgba(198,244,50,.45) 0%,rgba(198,244,50,0) 55%),linear-gradient(135deg,#2A3A7A 0%,#3D57B5 50%,#2A8C93 100%)}'
 +'.ad-hd img{width:46px;height:46px;border-radius:13px;display:block;box-shadow:0 4px 14px rgba(0,0,0,.35)}'
 +'.ad-hd b{font-size:18px;font-weight:800;letter-spacing:-.01em}'
 +'.ad-x{position:absolute;top:calc(10px + env(safe-area-inset-top));right:10px;width:40px;height:40px;border:0;border-radius:12px;background:rgba(255,255,255,.10);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'
 +'.ad-hd{padding-right:56px}'
 +'.ad-list{flex:1;overflow:auto;padding:12px 10px}'
 +'.ad-it{width:100%;display:flex;align-items:center;gap:12px;min-height:48px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:var(--txt,#E8ECF4);font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer}'
 +'.ad-it:active{background:var(--card,#161B26)}.ad-it i{font-style:normal;width:22px;text-align:center;font-size:17px}'
 +'.ad-it small{margin-left:auto;color:var(--sub,#8B95A8);font-size:12px;font-weight:500}'
 +'.ad-sync{margin:6px 12px 4px;font-size:12.5px;color:var(--sub,#8B95A8)}.ad-sync.wait,.ad-sync.warn{color:#E0A030}'
 +'.ad-ft{border-top:1px solid var(--line,#222A38);padding:14px 16px 16px}'
 +'.ad-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;border-radius:12px;border:0;background:var(--grad-btn,linear-gradient(135deg,#3457B8 0%,#227F9C 55%,#1E9A98 100%));color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(30,111,120,.28)}'
 +'.ad-g svg{background:#fff;border-radius:50%;padding:2px;width:22px;height:22px}'
 +'.ad-note{margin:10px 2px 0;font-size:12px;line-height:1.5;color:var(--sub,#8B95A8);text-align:center;word-break:keep-all}'
 +'.ad-prof{position:relative;display:flex;align-items:center;gap:10px}'
 +'.ad-av{flex:none;width:40px;height:40px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:linear-gradient(135deg,#3D57B5,#2A8C93);color:#fff;font-weight:800;font-size:16px}'
 +'.ad-av img{width:100%;height:100%;object-fit:cover}'
 +'.ad-pn{flex:1;min-width:0}.ad-pn b{display:block;font-size:14.5px;color:var(--hi,var(--txt,#E8ECF4));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 +'.ad-pn small{display:block;font-size:12px;color:var(--sub,#8B95A8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 +'.ad-more{flex:none;width:38px;height:38px;border:0;border-radius:10px;background:transparent;color:var(--sub,#8B95A8);font-size:22px;line-height:1;cursor:pointer}'
 +'.ad-menu{position:absolute;right:0;bottom:calc(100% + 10px);min-width:170px;padding:6px;border-radius:14px;background:var(--card,#161B26);border:1px solid var(--line,#222A38);box-shadow:0 12px 28px rgba(0,0,0,.42)}'
 +'.ad-menu button{width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--txt,#E8ECF4);font:inherit;font-size:14.5px;text-align:left;cursor:pointer}'
 +'.ad-menu button:active{background:var(--bg,#0E121B)}'
 +'.ad-cf{position:fixed;inset:0;z-index:13000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(4,6,12,.62)}'
 +'.ad-cf[hidden]{display:none}.ad-cfb{width:100%;max-width:320px;padding:22px 20px 16px;border-radius:18px;background:var(--card,#161B26);border:1px solid var(--line,#222A38);text-align:center;color:var(--txt,#E8ECF4)}'
 +'.ad-cfb h2{margin:0;font-size:18px;color:var(--hi,var(--txt,#E8ECF4))}.ad-cfb p{margin:10px 0 0;font-size:13px;line-height:1.6;color:var(--sub,#8B95A8);word-break:keep-all}'
 +'.ad-cfb .ad-row{display:flex;gap:8px;margin-top:18px}.ad-cfb .ad-row button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line,#222A38);background:transparent;color:var(--txt,#E8ECF4);font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
 +'.ad-cfb .ad-row .pri{background:var(--grad-btn,var(--acBar,#3FC8C4));border-color:transparent;color:#fff}'
 /* 계정 칸을 서랍에서 열 때: 설정 화면 위에 창처럼 */
 +'body.ad-panel #cloudSync,body.ad-panel .cs{display:block!important}'
 +'body.ad-panel-pop .cs-pop-bg{position:fixed;inset:0;z-index:12500;background:rgba(4,6,12,.62)}'
 +'.ad-menu{left:0;right:0;min-width:0;padding:8px;border-radius:20px;background:rgba(22,30,50,.96);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}'
 +'html[data-theme=light] .ad-menu{background:rgba(255,255,255,.97)}'
 +'.ad-menu button{display:flex;align-items:center;gap:12px;min-height:48px;border-radius:12px;font-size:15px}'
 +'.ad-menu button i{font-style:normal;width:22px;text-align:center}'
 +'.ad-menu button.danger{color:#FF6B6B}'
 +'.ad-menu-prof{display:flex;align-items:center;gap:10px;padding:8px 10px 12px;margin-bottom:6px;border-bottom:1px solid var(--line,#222A38)}'
 +'.ad-menu-chk{color:var(--txt,#E8ECF4);font-weight:800;width:16px}'
 +'.ad-av.sm{width:34px;height:34px;font-size:14px}'
 +'.ad-top .ad-ham{margin-left:-6px}'
 ;
 document.head.appendChild(s)}

function sync(){return O.sync||g.CloudSync}
function auth(){var S=sync();var a=S&&S.authState?S.authState():{user:false};var p=S&&S.profile?S.profile():null;return {user:!!a.user,p:p||{}}}
function lineInfo(){var ln=document.getElementById('csLine');if(!ln||ln.hidden)return null;
 var c=ln.classList.contains('warn')?'warn':ln.classList.contains('wait')?'wait':'';return {t:ln.textContent,c:c}}

/* ---------- ☰ 버튼: 각 화면 머리 위 왼쪽 ---------- */
function placeButtons(){var app=document.querySelector(O.app||'.app');if(!app)return;
 if(app.querySelector(':scope > .ad-top'))return;
 var t=document.createElement('div');t.className='ad-top';
 t.innerHTML='<button type="button" class="ad-ham" aria-label="메뉴 열기" aria-haspopup="dialog">'+HAM+'</button>';
 app.insertBefore(t,app.firstChild);t.firstChild.onclick=open}

function build(){if(dr)return;
 bg=document.createElement('div');bg.className='ad-bg';bg.hidden=true;bg.onclick=close;
 dr=document.createElement('aside');dr.className='ad-dr';dr.hidden=true;dr.setAttribute('role','dialog');dr.setAttribute('aria-modal','true');dr.setAttribute('aria-label','메뉴');
 document.body.appendChild(bg);document.body.appendChild(dr)}

function render(){if(!dr)return;var a=auth(),li=lineInfo();
 var key=JSON.stringify([a.user,a.p,li,menuOpen]);if(key===lastKey)return;lastKey=key;
 var h='<div class="ad-hd">'+(O.icon?'<img src="'+esc(O.icon)+'" alt="">':'')+'<b>'+esc(O.appName||document.title)+'</b>'
  +'<button type="button" class="ad-x" aria-label="메뉴 닫기">'+X+'</button></div>'
  +'<nav class="ad-list">'
  +(O.settings?'<button type="button" class="ad-it ad-set" data-ad="settings"><i>⚙️</i>설정</button>':'')
  +(a.user?'<button type="button" class="ad-it" data-ad="panel"><i>☁️</i>백업 · 동기화</button>':'')
  +(a.user&&li?'<div class="ad-sync'+(li.c?' '+li.c:'')+'">'+esc(li.t)+'</div>':'')
  +'</nav><div class="ad-ft">';
 if(!a.user){h+='<button type="button" class="ad-g" data-ad="in">'+G+'<span>Google로 로그인</span></button>'
   +'<p class="ad-note">'+(O.loginToRecord?'로그인하면 기록을 저장할 수 있어요.':'로그인하면 기록을 클라우드에 백업해요.')+'</p>'}
 else{var nm=a.p.name||(a.p.email||'').split('@')[0]||'내 계정';
  h+='<div class="ad-prof"><span class="ad-av">'+(a.p.photo?'<img src="'+esc(a.p.photo)+'" alt="" referrerpolicy="no-referrer">':esc([...nm][0].toUpperCase()))+'</span>'
   +'<span class="ad-pn"><b>'+esc(nm)+'</b><small>'+esc(a.p.email||'')+'</small></span>'
   +'<button type="button" class="ad-more" data-ad="more" aria-label="계정 메뉴" aria-expanded="'+menuOpen+'">⋮</button>'
   +(menuOpen?'<div class="ad-menu" role="menu"><div class="ad-menu-prof"><span class="ad-menu-chk">✓</span><span class="ad-av sm">'+(a.p.photo?'<img src="'+esc(a.p.photo)+'" alt="" referrerpolicy="no-referrer">':esc([...nm][0].toUpperCase()))+'</span><span class="ad-pn"><b>'+esc(nm)+'</b><small>'+esc(a.p.email||'')+'</small></span></div>'
   +'<button type="button" role="menuitem" data-ad="panel"><i>👤</i>프로필 보기</button>'
   +(O.settings?'<button type="button" role="menuitem" data-ad="settings"><i>⚙️</i>설정</button>':'')
   +'<button type="button" role="menuitem" class="danger" data-ad="out"><i>↪</i>로그아웃</button></div>':'')
   +'</div>'}
 h+='</div>';
 dr.innerHTML=h;
 dr.querySelector('.ad-x').onclick=close;
 [].forEach.call(dr.querySelectorAll('[data-ad]'),function(b){b.onclick=function(e){e.stopPropagation();act(b.getAttribute('data-ad'))}});
}
function act(a){var S=sync();
 if(a==='more'){menuOpen=!menuOpen;render();return}
 if(a==='in'){close();if(S&&S.login)S.login();return}
 if(a==='settings'){close();if(O.settings)O.settings();return}
 if(a==='panel'){menuOpen=false;close();openPanel();return}
 if(a==='out'){menuOpen=false;render();confirmOut();return}}

function open(){css();build();lastKey='';menuOpen=false;render();bg.hidden=false;dr.hidden=false;
 requestAnimationFrame(function(){bg.classList.add('on');dr.classList.add('on')});opened=true;
 var x=dr.querySelector('.ad-x');if(x)x.focus({preventScroll:true})}
function close(){if(!dr||!opened)return;opened=false;menuOpen=false;bg.classList.remove('on');dr.classList.remove('on');
 setTimeout(function(){if(!opened){bg.hidden=true;dr.hidden=true}},280)}

/* ---------- 계정(백업) 칸 열기 ---------- */
var popBg=null;
var popX=null,popHome=null;
function openPanel(){var p=document.querySelector(O.panel||'#cloudSync');if(!p){if(O.settings)O.settings();return}
 if(!popBg){popBg=document.createElement('div');popBg.className='cs-pop-bg';popBg.onclick=closePanel;document.body.appendChild(popBg)}
 if(p.parentNode!==document.body){popHome={parent:p.parentNode,next:p.nextSibling};document.body.appendChild(p)}
 p.open=true;
 if(!popX){popX=document.createElement('button');popX.type='button';popX.className='ad-pop-x';popX.setAttribute('aria-label','닫기');popX.innerHTML='&times;';popX.onclick=closePanel;document.body.appendChild(popX)}
 document.body.classList.add('ad-panel','ad-panel-pop');
 placeX(p);setTimeout(function(){placeX(p)},60)}
function placeX(p){if(!popX)return;var r=p.getBoundingClientRect();
 popX.style.top=Math.max(8,r.top-48)+'px';popX.style.left=Math.max(8,r.right-40)+'px'}
function closePanel(){document.body.classList.remove('ad-panel','ad-panel-pop');if(popBg){popBg.remove();popBg=null}
 if(popX){popX.remove();popX=null}
 var p=document.querySelector(O.panel||'#cloudSync');
 if(p&&popHome&&p.parentNode===document.body){popHome.parent.insertBefore(p,popHome.next&&popHome.next.parentNode===popHome.parent?popHome.next:null)}popHome=null}

/* ---------- 로그아웃 확인 ---------- */
function confirmOut(){var c=document.getElementById('adCf');
 if(!c){c=document.createElement('div');c.id='adCf';c.className='ad-cf';document.body.appendChild(c)}
 c.innerHTML='<div class="ad-cfb" role="alertdialog" aria-modal="true"><h2>로그아웃할까요?</h2><p>'+(O.loginToRecord?'기록은 계정에 안전하게 보관돼요.<br>로그아웃하면 로그인 화면부터 다시 시작해요.':'로그아웃해도 이 기기의 기록은 지워지지 않아요.')+'</p>'
  +'<div class="ad-row"><button type="button" data-c="no">취소</button><button type="button" class="pri" data-c="yes">로그아웃</button></div></div>';
 c.hidden=false;
 c.querySelector('[data-c=no]').onclick=function(){c.hidden=true};
 c.querySelector('[data-c=yes]').onclick=function(){c.hidden=true;close();var S=sync();if(S&&S.logout)S.logout({confirm:false})};
 c.onclick=function(e){if(e.target===c)c.hidden=true}}

document.addEventListener('keydown',function(e){if(e.key==='Escape'){var c=document.getElementById('adCf');if(c&&!c.hidden){c.hidden=true;return}if(document.body.classList.contains('ad-panel-pop')){closePanel();return}close()}});
document.addEventListener('click',function(e){if(menuOpen&&dr&&!e.target.closest('.ad-menu')&&!e.target.closest('.ad-more')){menuOpen=false;render()}
 if(popBg&&e.target.closest&&e.target.closest('#tabs button'))closePanel()},true);

g.AccountDrawer={init:function(o){O=o||{};css();document.body.classList.add('ad-ready');var go=function(){placeButtons();build();setInterval(function(){placeButtons();if(opened)render()},400)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()},
 open:open,close:close,openPanel:openPanel};
})(window);
