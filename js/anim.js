/* Work Reporter — 그래프 차오르기 애니메이션 (requestAnimationFrame, 약 800ms ease-out)
   화면을 열면 0에서 채우고, 진행률이 바뀌면 이전 값에서 새 값으로 이어서 움직임.
   v14: 화면 밖(아래쪽)에 있는 막대는 스크롤해서 보일 때 차오름 (IntersectionObserver)
        → 탭을 다시 열거나 주·달을 바꿀 때도 매번 보이는 순간에 움직임.
   '동작 줄이기'가 켜진 기기에서는 바로 최종 상태로 보여 줌. */
(function(g){
'use strict';
var MQ=g.matchMedia?g.matchMedia('(prefers-reduced-motion: reduce)'):null;
function reduced(){return !!(MQ&&MQ.matches)}
var DUR=800,prev={},act=[],loop=0,pend=[],io=null;
function ease(t){return 1-Math.pow(1-t,3)}
function rgb(h){h=String(h).replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){var A=rgb(a),B=rgb(b);return 'rgb('+A.map(function(v,i){return Math.round(v+(B[i]-v)*t)}).join(',')+')'}
var AP={
  ring:function(el,v){var c=+el.dataset.c;el.setAttribute('stroke-dasharray',(c*Math.max(0,v)/100).toFixed(2)+' '+c.toFixed(2));el.style.opacity=v>0.3?1:0},
  num:function(el,v){var d=+(el.dataset.dec||0);el.textContent=(d?v.toFixed(d):String(Math.round(v)))+(el.dataset.suf||'')},
  bar:function(el,v){var b=+el.dataset.b;v=Math.max(0,v);el.setAttribute('y',(b-v).toFixed(1));el.setAttribute('height',v.toFixed(1))},
  ty:function(el,v){el.setAttribute('y',v.toFixed(1))},
  w:function(el,v){el.style.width=Math.max(0,v).toFixed(2)+'%'},
  h:function(el,v){el.style.height=Math.max(0,v).toFixed(2)+'%'},
  heat:function(el,t,j){el.style.backgroundColor=t>=1?j.to:mix(j.f,j.to,t);if(el.dataset.tx)el.style.color=t>0.6?el.dataset.tx:(el.dataset.txf||'#C9D2E2')}
};
function frame(j,p){var e=ease(p);if(j.heat)AP.heat(j.el,p>=1?1:e,j);else AP[j.ty](j.el,p>=1?j.to:j.from+(j.to-j.from)*e)}
function tick(now){var live=false;
  act=act.filter(function(j){if(!j.el.isConnected)return false;if(j.t0==null)j.t0=now;var p=Math.min(1,Math.max(0,(now-j.t0-j.d)/DUR));frame(j,p);if(p<1){live=true;return true}return false});
  loop=live?requestAnimationFrame(tick):0}
function start(j){j.t0=null;act.push(j);if(!loop)loop=requestAnimationFrame(tick)}
function offscreen(el){var r=el.getBoundingClientRect(),H=g.innerHeight||document.documentElement.clientHeight;return r.top>H-8||r.bottom<0}
function watch(j){if(!io){if(!g.IntersectionObserver)return false;
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
      pend=pend.filter(function(j){if(j.el!==e.target)return true;start(j);return false})})},{threshold:0.2})}
  pend.push(j);io.observe(j.el);return true}
function stop(view){act=act.filter(function(j){return j.view!==view});
  pend=pend.filter(function(j){if(j.view!==view)return true;if(io)io.unobserve(j.el);return false})}
function run(root,view){
  var list=root.querySelectorAll('[data-a]'),rm=reduced();stop(view);
  for(var i=0;i<list.length;i++){var el=list[i],ty=el.dataset.a,k=view+':'+(el.dataset.k||ty+i),j;
    if(ty==='heat'){var to=el.dataset.to,f=prev[k]||el.dataset.from||'#131925';prev[k]=to;
      if(rm||f===to){el.style.backgroundColor=to;if(el.dataset.tx)el.style.color=el.dataset.tx;continue}
      el.style.backgroundColor=f;j={el:el,ty:ty,f:f,to:to,d:+(el.dataset.d||0),heat:1,view:view}}
    else{var v=+el.dataset.v,fr=prev[k];prev[k]=v;
      if(fr===undefined)fr=el.dataset.f!=null?+el.dataset.f:0;
      if(rm||fr===v){AP[ty](el,v);continue}
      AP[ty](el,fr);j={el:el,ty:ty,from:fr,to:v,d:+(el.dataset.d||0),view:view}}
    // 처음 보이는 막대는 바로, 아래쪽(화면 밖) 막대는 스크롤해서 보일 때 시작 (보이는 순간 지연은 짧게)
    if(offscreen(el)&&watch((j.d=Math.min(j.d,200),j)))continue;
    start(j);
  }
}
function reset(view){stop(view);Object.keys(prev).forEach(function(k){if(k.indexOf(view+':')===0)delete prev[k]})}
g.Anim={run:run,reset:reset,reduced:reduced,DUR:DUR,_pending:function(){return pend.length},_active:function(){return act.length}};
})(window);
