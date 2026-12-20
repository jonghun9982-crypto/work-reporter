/* Work Reporter v25 시안 — 보완·설정 탭을 Grok 설정 화면처럼 묶음 목록 + 하위 화면으로 정리
   기존 카드(기능)는 그대로 두고, 목록에서 고른 카드만 하위 화면으로 보여 줘요. 저장 데이터는 건드리지 않아요. */
(function(){'use strict';
var D=document.getElementById('data');if(!D)return;
var GROUPS=[
 {label:'계정',rows:[{cloud:1,icon:'☁️',label:'백업 · 동기화',kw:'클라우드 백업 로그인 동기화 계정'}]},
 {label:'보완',rows:[{fold:'fix',icon:'🛠️',label:'과거 업무일지 보완'}]},
 {label:'앱',rows:[{fold:'theme',icon:'🌗',label:'화면 모드',val:themeName},{fold:'font',icon:'🔤',label:'앱 폰트',val:fontName},{fold:'cat',icon:'🏷️',label:'분류 관리'}]},
 {label:'데이터',rows:[{fold:'export',icon:'📤',label:'백업 내보내기'},{fold:'import',icon:'📥',label:'가져오기'},{fold:'profile',icon:'📝',label:'월간 보고서 정보'},{fold:'sample',icon:'🧪',label:'예시 데이터 · 초기화'}]},
 {label:'정보',rows:[{fold:'ga',icon:'📊',label:'사용 통계',kw:'내 기기 분석 제외'},{fold:'mig',icon:'🗂️',label:'예전 기록 옮기기'},{fold:'rate',icon:'📈',label:'달성률 계산'}]}
];
function themeName(){var m='dark';try{m=localStorage.getItem('workreporter.theme')||'dark'}catch(e){}return {dark:'다크',light:'화이트',auto:'자동'}[m]||'다크'}
function fontName(){var k='system';try{k=localStorage.getItem('workreporter.font')||'system'}catch(e){}var f=(window.WRFONTS||[]).filter(function(x){return x.k===k})[0];return f?f.n:'기본 고딕'}
var esc=function(x){return String(x==null?'':x).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})};
var home=null,sub=null,cur=null,q='';
function cardOf(r){return r.cloud?document.getElementById('cloudMount'):D.querySelector('[data-fold="'+r.fold+'"]')}
function build(){if(home)return;
 home=document.createElement('div');home.id='stHome';home.className='st-home';
 sub=document.createElement('div');sub.id='stSub';sub.className='st-subbar';sub.hidden=true;
 sub.innerHTML='<button type="button" class="st-round" data-st="back" aria-label="뒤로">‹</button><b id="stSubT"></b><span class="st-sp"></span>';
 var hd=D.querySelector('header');
 D.insertBefore(sub,hd);D.insertBefore(home,hd);
 D.classList.add('st-on');
 home.innerHTML='<div class="st-head"><button type="button" class="st-round" data-st="close" aria-label="닫기">✕</button><b>설정</b><span class="st-sp"></span></div>'
  +'<div id="stGroups"></div>'
  +'<button type="button" class="st-danger" data-st="del">전체 삭제</button>'
  +'<div class="st-search"><span aria-hidden="true">⌕</span><input type="search" id="stQ" placeholder="설정 검색" autocomplete="off" enterkeyhint="search"></div>';
 home.querySelector('[data-st=close]').onclick=function(){window.WR&&WR.show('projects')};
 home.querySelector('[data-st=del]').onclick=function(){var b=document.getElementById('allDel');openRow({fold:'sample',label:'예시 데이터 · 초기화'});if(b)setTimeout(function(){b.scrollIntoView({block:'center'})},50)};
 sub.querySelector('[data-st=back]').onclick=back;
 home.querySelector('#stQ').oninput=function(){q=this.value.trim().toLowerCase();renderList()};
 renderList()}
function renderList(){var box=home.querySelector('#stGroups'),h='',any=false;
 GROUPS.forEach(function(g){var rows=g.rows.filter(function(r){if(!q)return true;var t=(r.label+' '+(r.kw||'')+' '+g.label).toLowerCase();return t.indexOf(q)>=0});
  if(!rows.length)return;any=true;
  h+='<div class="st-label">'+esc(g.label)+'</div><div class="st-group">'+rows.map(function(r,i){var v=r.val?r.val():'';
   return '<button type="button" class="st-row" data-g="'+esc(g.label)+'" data-i="'+GROUPS.indexOf(g)+'" data-r="'+g.rows.indexOf(r)+'"><i aria-hidden="true">'+r.icon+'</i><span class="st-t">'+esc(r.label)+'</span>'+(v?'<small>'+esc(v)+'</small>':'')+'<em aria-hidden="true">›</em></button>'}).join('')+'</div>'});
 if(!any)h='<div class="st-empty">찾는 설정이 없어요</div>';
 box.innerHTML=h;
 [].forEach.call(box.querySelectorAll('.st-row'),function(b){b.onclick=function(){openRow(GROUPS[+b.dataset.i].rows[+b.dataset.r])}})}
function clearShow(){[].forEach.call(D.querySelectorAll('.st-show'),function(c){c.classList.remove('st-show')})}
function openRow(r){build();var c=cardOf(r);if(!c)return;cur=r;clearShow();c.classList.add('st-show');
 if(r.cloud){var p=document.getElementById('cloudSync');if(p)p.open=true}
 else{var fb=c.querySelector('.fbody');if(fb)fb.hidden=false;var tg=c.querySelector('[data-ftog]');if(tg)tg.hidden=true}
 D.classList.add('st-sub');home.hidden=true;sub.hidden=false;document.getElementById('stSubT').textContent=r.label;
 window.scrollTo(0,0)}
function back(){clearShow();cur=null;D.classList.remove('st-sub');sub.hidden=true;home.hidden=false;renderList();window.scrollTo(0,0)}
function sync(){build();
 // 다른 곳에서 보완 화면으로 바로 온 경우(예: '보완 필요' 누르기)는 보완 하위 화면을 열어 줌
 if(window.__stWantFix){window.__stWantFix=false;openRow(GROUPS[1].rows[0])}
 if(!D.classList.contains('st-sub'))renderList()}
// 탭을 다시 누르면 목록으로
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#tabs button[data-v=data],[data-go=data]');if(t&&D.classList.contains('st-sub')&&!e.target.closest('#data'))back()},true);
var goFix0=null;
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-act=gofix]')){if(D.classList.contains('st-sub'))back();window.__stWantFix=true;setTimeout(sync,80)}},true);
var obs=new MutationObserver(function(){if(D.classList.contains('on'))sync()});   // v30: 열 때마다 목록 새로 그림 (머리 버튼으로 바꾼 화면 모드 값 반영)
obs.observe(D,{attributes:true,attributeFilter:['class']});
if(D.classList.contains('on'))sync();
window.WRSettings={open:openRow,back:back,sync:sync,build:build};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
