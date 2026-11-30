/* Work Reporter — 월간 종합 업무 일지 (.docx) 만들기
   그 달에 앱에 저장된 기록만 사용. 차트는 canvas로 그려 PNG로 넣음. */
(function(g){
'use strict';
var S=g.Store,D=g.Docx,P=D.para,R=D.run;
var NAVY='1f4e79',BLUE='2e5090',LAB='d6e3f0',LIGHT='f2f7fb',GRAY='555555';
var FF='"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Noto Sans KR","NanumGothic","Noto Sans CJK KR",sans-serif';
var ORDER=['중기부과제','산자부과제','공통','경영업무 지원','사무업무 지원','학습·회의·기타'];
var CATCOL={'중기부과제':'#1f4e79','산자부과제':'#2e75b6','공통':'#9dc3e6','경영업무 지원':'#548235','사무업무 지원':'#bf9000','학습·회의·기타':'#a6a6a6'};
var STCOL={'완료':'#2e75b6','위임':'#1f4e79','진행 중':'#9dc3e6','보류':'#f4b183','진행 전':'#e7e6e6'};
var BASEG=[{g:'연구지원',cats:['중기부과제','산자부과제','공통']},{g:'경영업무 지원',cats:['경영업무 지원']},{g:'사무업무 지원',cats:['사무업무 지원']},{g:'학습·회의·기타',cats:['학습·회의·기타']}];
var XCOL=['#c55a11','#7030a0','#00b0f0','#ff66cc','#92d050','#ffc000','#808000','#4472c4'];
// v12: 분류 버튼은 기기마다 다름. 기본 묶음(연구지원 등)은 그 분류가 지금 버튼에 있거나 이달 기록이 있을 때만, 나머지 분류는 각자 한 줄
function catsFor(cat){var used=function(k){return cat[k]>0};
  var ord=ORDER.filter(function(k){return used(k)||S.isActiveCat(k)});
  S.allCats().forEach(function(k){if(ord.indexOf(k)<0&&(used(k)||S.isActiveCat(k)))ord.push(k)});return ord}
function groupsFor(cat){var gs=[],inBase={};
  BASEG.forEach(function(G){var cs=G.cats.filter(function(k){return cat[k]>0||S.isActiveCat(k)});G.cats.forEach(function(k){inBase[k]=1});if(cs.length)gs.push({g:G.g,cats:G.cats})});
  catsFor(cat).forEach(function(k){if(!inBase[k])gs.push({g:k,cats:[k]})});return gs}
function colOf(k,i){return CATCOL[k]||XCOL[i%XCOL.length]}
function lab(k){return S.isActiveCat(k)?k:k+'(이전 분류)'}
var PKEY='workreporter.profile';
function profile(v){if(v){try{localStorage.setItem(PKEY,JSON.stringify(v))}catch(e){}return v}
  try{return JSON.parse(localStorage.getItem(PKEY))||{}}catch(e){return {}}}
function md(s){var p=s.split('-');return (+p[1])+'/'+(+p[2])}
function dot(s){return s.replace(/-/g,'.')}
function pct(a,b){return b?Math.round(a*100/b):0}
function norm(t){return String(t||'').replace(/\s+/g,' ').trim().toLowerCase()}
function ranges(dates){ // 기록일 기준으로 이어진 날 묶기 -> "11/3~11/5, 11/10"
  var out=[],st=null,pv=null;dates.forEach(function(d){
    if(pv&&S.nextWorkday(pv)===d){pv=d;return}
    if(st)out.push(st===pv?md(st):md(st)+'~'+md(pv));st=pv=d});
  if(st)out.push(st===pv?md(st):md(st)+'~'+md(pv));
  return out.length>3?out.slice(0,3).join(', ')+' 외':out.join(', ')}

/* ---------- 계산 ---------- */
function metrics(ym){
  // v11: 업무 한 건 = 기록 한 개. 이 달에 열려 있던(진행된) 업무만 사용
  var y=+ym.slice(0,4),m=+ym.slice(5,7),last=new Date(y,m,0).getDate(),a=ym+'-01',b=ym+'-'+S.pad(last),R=S.stats(a,b),all=R.list;
  var rd=S.touchDays(a,b),rec={};rd.forEach(function(x){rec[x]=1});
  var bd=0;for(var i=1;i<=last;i++)if(!S.isWeekend(ym+'-'+S.pad(i)))bd++;
  var c={done:R.c.done};S.STATUSES.forEach(function(k){c[k]=R.c[k]});
  var cat={};S.allCats().forEach(function(k){cat[k]=0});all.forEach(function(e){cat[e.cat]=(cat[e.cat]||0)+1});
  var GROUPS=groupsFor(cat),grp={};GROUPS.forEach(function(G){grp[G.g]=G.cats.reduce(function(s,k){return s+(cat[k]||0)},0)});
  var tl=all.map(function(it){var e=S.at(it,b),ds={};(it.hist||[]).forEach(function(h){if(h.d>=a&&h.d<=b)ds[h.d]=1});
    if(S.isDone(it)){var x=S.dOf(it.doneAt);if(x>=a&&x<=b)ds[x]=1}var dates=Object.keys(ds).sort();if(!dates.length)dates=[S.startD(it)<a?a:S.startD(it)];
    var dn=e.s==='완료'||e.s==='위임';return {text:it.title,cat:it.cat,sub:it.sub||'',dates:dates,n:dates.length,done:dn?1:0,status:e.s,progress:e.p,last:dates[dates.length-1],spent:dn?S.spentH(it):0}});
  var uq={};all.forEach(function(e){uq[norm(e.title)]=1});
  var weeks=[],w=S.monday(a),n=1;
  while(w<=b){var s1=w<a?a:w,e1=S.addDays(w,6)>b?b:S.addDays(w,6),W=S.stats(s1,e1),wd=[];
    for(var q=s1;q<=e1;q=S.addDays(q,1))if(!S.isWeekend(q))wd.push(q);
    if(W.c.total&&wd.length){var nl=S.touchDays(s1,e1).length;weeks.push({n:n,from:(wd[0]||s1),to:(wd[wd.length-1]||e1),entries:W.c.total,done:W.c.done,avg:nl?W.c.total/nl:0});n++}
    w=S.addDays(w,7)}
  var notes=[];rd.concat(Object.keys(S.data().notes||{}).filter(function(k){return k>=a&&k<=b&&!rec[k]})).sort().forEach(function(k){
    String(S.note(k)||'').split(/\n+/).forEach(function(t){t=t.replace(/^[\s\-•·*]+/,'').trim();if(t)notes.push({t:t,d:k})})});
  return {groups:GROUPS,ym:ym,y:y,m:m,a:a,b:b,all:all,rd:rd,bd:bd,c:c,cat:cat,grp:grp,tasks:tl,uniq:Object.keys(uq).length,weeks:weeks,notes:notes,rate:R.rate,tot:all.length,gain:R.gain,avgH:R.avgH,nDone:R.nDone}
}
function durTxt(h){return h<24?(Math.round(h*10)/10)+'시간':(Math.round(h/24*10)/10)+'일'}

/* ---------- 차트 (canvas -> PNG) ---------- */
var SC=3;
function cv(w,h){var c=document.createElement('canvas');c.width=w*SC;c.height=h*SC;var x=c.getContext('2d');x.scale(SC,SC);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textBaseline='middle';return {c:c,x:x,w:w,h:h}}
function font(x,sz,b){x.font=(b?'bold ':'')+sz+'px '+FF}
function txt(x,t,X,Y,o){o=o||{};font(x,o.sz||6.5,o.b);x.fillStyle=o.color||'#333';x.textAlign=o.align||'left';x.fillText(t,X,Y)}
function title(x,t,sz){txt(x,t,4,9,{sz:sz||8.5,b:1,color:'#1f4e79'})}
function nice(max,n){var raw=max/(n||5),p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),f=raw/p;var st=(f<=1?1:f<=2?2:f<=5?5:10)*p;return Math.max(1,st)}
function chartCat(M){
  var K=cv(256,176),x=K.x,cats=catsFor(M.cat).filter(function(k){return M.cat[k]>0}),vals=cats.map(function(k){return M.cat[k]}),mx=Math.max.apply(null,vals.concat([1]));
  title(x,'분류별 업무 기록 비중');font(x,6.8);var lw=0;cats.forEach(function(k){lw=Math.max(lw,x.measureText(lab(k)).width)});
  var L=lw+12,T=22,B=156,Rr=248,xm=mx*1.42,sx=function(v){return L+(Rr-L)*v/xm},rowH=(B-T)/Math.max(cats.length,1);
  var stp=nice(xm,5);x.strokeStyle='#bbb';x.lineWidth=0.6;
  for(var v=0;v<=xm;v+=stp){txt(x,String(v),sx(v),B+7,{sz:6,align:'center',color:'#444'});x.beginPath();x.moveTo(sx(v),B);x.lineTo(sx(v),B+2.5);x.stroke()}
  x.beginPath();x.moveTo(L,T-4);x.lineTo(L,B);x.lineTo(Rr,B);x.stroke();
  cats.forEach(function(k,i){var cy=T+rowH*(i+.5),bh=Math.min(rowH*.68,16);x.fillStyle=colOf(k,i);x.fillRect(L,cy-bh/2,sx(vals[i])-L,bh);
    txt(x,lab(k),L-4,cy,{sz:6.8,align:'right',color:'#222'});txt(x,vals[i]+'건 ('+pct(vals[i],M.tot)+'%)',sx(vals[i])+3,cy,{sz:6.5})});
  return K}
function chartWeek(M){
  var K=cv(256,176),x=K.x,W=M.weeks,L=22,Rr=234,T=34,B=146;
  title(x,'주차별 업무량 추이');
  // 범례
  var lx=L+2,ly=24;[['#9dc3e6','업무 건수','bar'],['#1f4e79','완료 건수','bar'],['#c55a11','일평균 건수','line']].forEach(function(z){
    if(z[2]==='bar'){x.fillStyle=z[0];x.fillRect(lx,ly-3,9,6)}else{x.strokeStyle=z[0];x.lineWidth=1.2;x.beginPath();x.moveTo(lx,ly);x.lineTo(lx+10,ly);x.stroke();x.fillStyle=z[0];x.beginPath();x.arc(lx+5,ly,1.8,0,7);x.fill()}
    txt(x,z[1],lx+13,ly,{sz:5.8});font(x,5.8);lx+=13+x.measureText(z[1]).width+9});
  var me=Math.max.apply(null,W.map(function(w){return w.entries}).concat([1]))*1.3,ma=Math.max.apply(null,W.map(function(w){return w.avg}).concat([0.5]))*1.6;
  var sy=function(v){return B-(B-T)*v/me},sy2=function(v){return B-(B-T)*v/ma},slot=(Rr-L)/Math.max(W.length,1),cx=function(i){return L+slot*(i+.5)};
  x.strokeStyle='#bbb';x.lineWidth=0.6;var st=nice(me,5);
  for(var v=0;v<=me;v+=st){txt(x,String(v),L-3,sy(v),{sz:6,align:'right',color:'#444'})}
  var st2=nice(ma,4);for(var v2=0;v2<=ma;v2+=st2)txt(x,String(Math.round(v2*10)/10),Rr+3,sy2(v2),{sz:6,color:'#444'});
  x.beginPath();x.moveTo(L,T-6);x.lineTo(L,B);x.lineTo(Rr,B);x.lineTo(Rr,T-6);x.stroke();
  W.forEach(function(w,i){var c=cx(i),bw=slot*.55,bw2=slot*.3;x.fillStyle='#9dc3e6';x.fillRect(c-bw/2,sy(w.entries),bw,B-sy(w.entries));
    x.fillStyle='#1f4e79';x.fillRect(c-bw2/2,sy(w.done),bw2,B-sy(w.done));
    txt(x,String(w.entries),c,sy(w.entries)-5,{sz:6.5,align:'center',color:'#222'});
    txt(x,w.n+'주차',c,B+8,{sz:6.2,align:'center',color:'#222'});txt(x,md(w.from)+'~'+md(w.to),c,B+16,{sz:6.2,align:'center',color:'#222'})});
  x.strokeStyle='#c55a11';x.lineWidth=1.2;x.beginPath();W.forEach(function(w,i){var p=[cx(i),sy2(w.avg)];i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.stroke();
  W.forEach(function(w,i){var X=cx(i),Y=sy2(w.avg);x.fillStyle='#c55a11';x.beginPath();x.arc(X,Y,1.8,0,7);x.fill();
    var t=w.avg.toFixed(1);font(x,6);var tw=x.measureText(t).width;x.fillStyle='rgba(255,255,255,.85)';x.fillRect(X+4,Y-10,tw+3,8);txt(x,t,X+5.5,Y-6,{sz:6,color:'#c55a11'})});
  return K}
function chartStatus(M){
  var K=cv(518,80),x=K.x,ord=['완료','위임','진행 중','보류','진행 전'],t=M.tot||1,L=6,Rr=512,left=L;
  title(x,'업무 상태 분포 (월말 기준 · 달성률 = (완료+위임) ÷ 이달 진행된 업무 전체)',7.5);
  ord.forEach(function(k){var v=M.c[k]||0;if(!v)return;var w=(Rr-L)*v/t;x.fillStyle=STCOL[k];x.fillRect(left,22,w,26);
    if(v/t>0.05)txt(x,k+' '+v+'건('+pct(v,t)+'%)',left+w/2,35,{sz:6.5,align:'center',color:(k==='완료'||k==='위임')?'#fff':'#222'});left+=w});
  var items=ord.filter(function(k){return M.c[k]}).map(function(k){return {k:k,t:k+' '+M.c[k]}});font(x,6);
  var tw=items.reduce(function(s,i){return s+12+x.measureText(i.t).width+14},0),lx=(518-tw)/2;
  items.forEach(function(i){x.fillStyle=STCOL[i.k];x.fillRect(lx,59,8,6);txt(x,i.t,lx+11,62,{sz:6,color:'#333'});font(x,6);lx+=12+x.measureText(i.t).width+14});
  return K}
function png(K){return D.b64(K.c.toDataURL('image/png'))}

/* ---------- 문서 조각 ---------- */
function section(t,before){return P({t:t,sz:10,b:1,color:BLUE},{before:before==null?6:before,after:2,keep:1})}
function cellP(t,o){o=o||{};return P({t:t,sz:o.sz||8,b:o.b,color:o.color},{align:o.align})}
function bullets(items,sz,marker){marker=marker||'•';return items.map(function(it){if(typeof it==='string')it={t:it};
  var r=[R({t:marker+' '+it.t,sz:sz})];if(it.src)r.push(R({t:' ('+it.src+')',sz:sz-1,color:'888888'}));return P(r,{ind:8,after:1})}).join('')}

function build(ym){
  var M=metrics(ym);if(!M.tot)return null;
  var pf=profile(),name=pf.name||'',pos=pf.pos||'',team=pf.team||'';
  var td=S.today(),body='';
  // 제목 + 결재란
  var appr=D.table([0.68,0.68,0.68],[{cells:['작성','검토','승인'].map(function(h){return {c:cellP(h,{sz:7.5,b:1,align:'c'}),fill:LAB}})},
    {h:1.0,cells:[{c:cellP(name,{sz:7.5,align:'c'})},{c:''},{c:''}]}],{border:{color:'7f7f7f',sz:4},align:'right'});
  var left=P({t:'월간 종합 업무 일지',sz:15,b:1,color:NAVY},{before:6})+P({t:'Monthly Work Report  │  '+M.y+'년 '+M.m+'월'+(team?'  │  '+team:''),sz:8,color:GRAY},{after:2});
  body+=D.table([5.1,2.17],[{cells:[{c:left,v:'top'},{c:appr+P('',{}),v:'top'}]}],{border:null,mar:[0,0,0,0]});
  // 1. 기본 정보
  body+=section('1. 기본 정보',4);
  var who=name?(name+(pos?' ('+pos+')':'')):'-';
  var kv=function(k,v){return [{c:cellP(k,{b:1,align:'c'}),fill:LAB},{c:cellP(v,{align:'c'})}]};
  body+=D.table([1.0,2.63,1.0,2.63],[{cells:kv('성명',who).concat(kv('소속/팀',team||'-'))},
    {cells:kv('보고 기간',dot(M.rd[0])+' ~ '+dot(M.rd[M.rd.length-1])).concat(kv('작성일',dot(td)))}],{border:{}});
  // 2. 월간 요약
  body+=section('2. 월간 요약');
  var top=catsFor(M.cat).filter(function(k){return M.cat[k]}).sort(function(p,q){return M.cat[q]-M.cat[p]}).slice(0,3);
  var doneT=M.tasks.filter(function(t){return t.done}).sort(function(p,q){return q.done-p.done||p.dates[0].localeCompare(q.dates[0])});
  var lo=M.tasks.filter(function(t){return !S.isDone({status:t.status})});
  var sum=[{t:'이달 진행된 업무 '+M.tot+'건 중 완료 '+M.c.done+'건(위임 '+M.c['위임']+'건 포함), 달성률 '+M.rate+'%. 진행 중 '+M.c['진행 중']+'건 · 보류 '+M.c['보류']+'건 · 진행 전 '+M.c['진행 전']+'건'+(M.nDone?', 완료 업무 평균 소요 '+durTxt(M.avgH):'')},
    {t:'분류별로는 '+top.map(function(k){return lab(k)+' '+M.cat[k]+'건('+pct(M.cat[k],M.tot)+'%)'}).join(', ')+' 순으로 많았음'}];
  if(doneT.length)sum.push({t:'주요 완료: '+doneT.slice(0,3).map(function(t){return t.text}).join(', '),src:doneT.slice(0,3).map(function(t){return md(t.last)}).join(', ')});
  if(lo.length)sum.push({t:'다음 달로 이어지는 업무 '+lo.length+'건: '+lo.slice(0,3).map(function(t){return t.text}).join(', ')+(lo.length>3?' 외':'')});
  body+=D.table([7.27],[{cells:[{c:bullets(sum,8.2,'▪'),fill:LIGHT}]}],{border:{color:BLUE,sz:8,inside:false},mar:[90,90,140,140]});
  body+=P({t:'',sz:4});
  var rs=M.grp['연구지원'],tk=catsFor(M.cat).filter(function(k){return M.cat[k]}).sort(function(p,q){return M.cat[q]-M.cat[p]})[0];
  var share=rs!=null?[pct(rs,M.tot)+'%','연구지원 비중','중기부·산자부·공통 '+rs+'건']:[pct(tk?M.cat[tk]:0,M.tot)+'%','최다 분류 비중',tk?lab(tk)+' '+M.cat[tk]+'건':'기록 없음'];
  var kpis=[[M.rd.length+'일','근무일수','평일 '+M.bd+'일 중 기록일'],[M.tot+'건','업무 건수','이달 진행된 업무 (한 건 = 한 업무)'],
    [M.nDone?durTxt(M.avgH):'-','평균 소요','완료 업무의 시작→완료'],[M.rate+'%','달성률','(완료+위임) '+M.c.done+' ÷ 전체 '+M.tot],share];
  body+=D.table([1.454,1.454,1.454,1.454,1.454],[{cells:kpis.map(function(k){return {c:P({t:k[0],sz:15,b:1,color:NAVY},{align:'c'})+P({t:k[1],sz:7.8,b:1,color:'333333'},{align:'c'}),fill:'ffffff'}})},
    {cells:kpis.map(function(k){return {c:cellP(k[2],{sz:6.8,color:'777777',align:'c'}),fill:'f8f8f8'}})}],{border:{color:'bfbfbf',sz:4},mar:[50,40,40,40]});
  // 3. 업무 통계
  body+=section('3. 업무 통계');
  var c1=chartCat(M),c2=chartWeek(M),c3=chartStatus(M);
  body+=D.table([3.63,3.63],[{cells:[{c:P(D.image(png(c1),3.55,3.55*176/256),{align:'c'})},{c:P(D.image(png(c2),3.55,3.55*176/256),{align:'c'})}]}],{border:null,mar:[0,0,0,0]});
  body+=P(D.image(png(c3),7.2,7.2*80/518),{align:'c'});
  body+=P({t:'대분류(주간 보고 양식 기준): '+M.groups.map(function(G){return G.g+' '+M.grp[G.g]+'건('+pct(M.grp[G.g],M.tot)+'%)'}).join('  │  '),sz:7.5,color:'444444'},{align:'c',after:2});
  // 4. 분류별 주요 수행 업무
  body+=section('4. 분류별 주요 수행 업무');
  var SH={'중기부과제':'중기부','산자부과제':'산자부','공통':'공통'};
  var rows=[{header:1,cells:['구분','기록 건수','주요 수행 내용 (근거 일자 · 상태)'].map(function(h){return {c:cellP(h,{sz:7.8,b:1,align:'c'}),fill:LAB}})}];
  M.groups.forEach(function(G){var n=M.grp[G.g];
    var cnt=P({t:n+'건 ('+pct(n,M.tot)+'%)',sz:7.8,b:1},{align:'c'});
    if(G.cats.length>1)G.cats.forEach(function(k){if(M.cat[k])cnt+=P({t:SH[k]+' '+M.cat[k],sz:6.5,color:'666666'},{align:'c'})});
    var ts=M.tasks.filter(function(t){return G.cats.indexOf(t.cat)>=0}).sort(function(p,q){return p.dates[0].localeCompare(q.dates[0])||q.n-p.n});
    var its=ts.slice(0,10).map(function(t){var pre=G.cats.length>1?'['+SH[t.cat]+'] ':(t.sub?'['+t.sub+'] ':'');
      return {t:pre+t.text,src:ranges(t.dates)+(t.status==='완료'?'':' · '+t.status)}});
    if(ts.length>10)its.push({t:'외 '+(ts.length-10)+'건'});
    rows.push({cant:false,cells:[{c:cellP(G.cats.length>1?G.g:lab(G.g),{b:1,align:'c'}),fill:LIGHT},{c:cnt},{c:its.length?bullets(its,7.6):cellP('기록 없음',{sz:7.6,color:'888888'}),v:'top'}]})});
  body+=D.table([1.05,0.85,5.37],rows,{border:{},mar:[40,40,70,70]});
  // 5. 이슈 및 다음 달 업무 계획
  body+=section('5. 이슈 및 다음 달 업무 계획');
  var iss=M.notes.map(function(n){return {t:n.t,src:md(n.d)}});
  M.tasks.filter(function(t){return t.status==='보류'}).forEach(function(t){iss.push({t:t.text+' → 보류',src:md(t.last)})});
  var plan=lo.map(function(t){return {t:'['+(SH[t.cat]||t.cat)+'] '+t.text,src:t.status+(t.status==='진행 중'&&t.progress?' '+t.progress+'%':'')+', 마지막 '+md(t.last)}});
  body+=D.table([3.63,3.63],[{header:1,cells:[{c:cellP('이슈 · 애로사항 / 조치',{b:1,align:'c'}),fill:LAB},{c:cellP('다음 달 업무 계획 (이어지는 업무)',{b:1,align:'c'}),fill:LAB}]},
    {cells:[{c:iss.length?bullets(iss,7.5):cellP('기록된 이슈 없음',{sz:7.5,color:'888888'}),v:'top'},{c:plan.length?bullets(plan,7.5):cellP('이어지는 업무 없음',{sz:7.5,color:'888888'}),v:'top'}]}],{border:{},mar:[50,50,80,80]});
  // 6. 집계 기준 및 비고
  body+=section('6. 집계 기준 및 비고',5);
  var notes=['근무일수: 평일 '+M.bd+'일 중 업무 기록이 있는 날 '+M.rd.length+'일 기준 (공휴일은 따로 구분하지 않음).',
    '업무 건수: 업무 한 건을 하나로 셈. 여러 날 이어진 업무도 1건이며, 이달에 하루라도 열려 있던(진행된) 업무를 모두 포함.',
    '달성률: (완료 + 위임) ÷ 전체. 전체 = 이달 진행된 업무, 완료 = 이달 안에 완료·위임 처리된 업무. 진행 중·보류·진행 전도 전체에 포함.',
    '분류: 앱에 저장된 업무별 분류 이름 기준(버튼에서 지운 분류도 기록이 있으면 「이전 분류」로 포함).'+(M.grp['연구지원']!=null?' 연구지원 = 중기부과제 + 산자부과제 + 공통.':''),
    'Work Reporter 앱에 저장된 '+M.y+'년 '+M.m+'월 기록만으로 '+dot(td)+'에 작성.'];
  body+=D.table([7.27],[{cells:[{c:notes.map(function(t){return P({t:'※ '+t,sz:6.8,color:'777777'},{ind:8,after:1})}).join('')}]}],{border:null,mar:[0,0,0,0]});
  body+=P({t:'작성자: ______'+(name||'______')+'______    (인)',sz:8},{align:'r',before:6});
  body+=P({t:'확인자: ________________    (인)',sz:8},{align:'r',before:2});
  var header=P({t:'월간 종합 업무 일지',sz:7.5,color:'666666'},{align:'r'});
  var g7={sz:7.5,color:'666666'};
  var footer=P([R(Object.assign({t:'Page '},g7)),D.field('PAGE',g7),R(Object.assign({t:' / '},g7)),D.field('NUMPAGES',g7)],{align:'c'});
  var blob=D.build({body:body,header:header,footer:footer,title:'월간 종합 업무 일지 '+ym});
  var fn=(team?team.replace(/[\\/:*?"<>|\s]+/g,'')+'_':'')+'월간_종합_업무일지_'+ym.replace('-','')+'.docx';
  return {blob:blob,name:fn,metrics:M};
}
g.Report={build:build,profile:profile,metrics:metrics};
})(window);
