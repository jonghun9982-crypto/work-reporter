/* Work Reporter — 아주 작은 .docx 만들기 도구 (외부 라이브러리 없음, 오프라인 동작)
   ZIP(무압축) + Word XML. 표·문단·그림·머리글·바닥글만 지원. */
(function(g){
'use strict';
var enc=new TextEncoder();
var CRC=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){ // files: [{name, data(Uint8Array|string)}]
  var parts=[],cd=[],off=0,now=new Date();
  var dt=((now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1))&0xFFFF,dd=(((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  files.forEach(function(f){
    var data=typeof f.data==='string'?enc.encode(f.data):f.data,nm=enc.encode(f.name),crc=crc32(data);
    var h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
    h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
    h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),nm,data);
    var c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
    c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nm);
    off+=30+nm.length+data.length;
  });
  var cdl=cd.reduce(function(s,a){return s+a.length},0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
  return new Blob(parts.concat(cd,[new Uint8Array(e.buffer)]),{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function x(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')}
var FONT='맑은 고딕';
/* run: {t, sz(pt), b, color, i} */
function run(o){if(typeof o==='string')o={t:o};var sz=Math.round((o.sz||8.5)*2);
  return '<w:r><w:rPr><w:rFonts w:ascii="'+FONT+'" w:hAnsi="'+FONT+'" w:eastAsia="'+FONT+'" w:cs="'+FONT+'"/>'+(o.b?'<w:b/><w:bCs/>':'')+(o.i?'<w:i/>':'')+
  (o.color?'<w:color w:val="'+o.color+'"/>':'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+x(o.t)+'</w:t></w:r>'}
/* para: runs (array|string|run obj), opts {align:'c'|'r', before, after (pt), ind (pt hanging), keep, line} */
function para(runs,o){o=o||{};if(!Array.isArray(runs))runs=[runs];
  var pp='<w:pPr>'+(o.keep?'<w:keepNext/>':'')+'<w:spacing w:before="'+Math.round((o.before||0)*20)+'" w:after="'+Math.round((o.after||0)*20)+'"'+(o.line?' w:line="'+Math.round(o.line*240)+'" w:lineRule="auto"':'')+'/>'+
    (o.ind?'<w:ind w:left="'+Math.round(o.ind*20)+'" w:hanging="'+Math.round(o.ind*20)+'"/>':'')+
    (o.align?'<w:jc w:val="'+({c:'center',r:'right'}[o.align]||'left')+'"/>':'')+'</w:pPr>';
  return '<w:p>'+pp+runs.map(function(r){return typeof r==='string'&&r.indexOf('<w:')===0?r:run(r)}).join('')+'</w:p>'}
function brd(color,sz,inside,nil){var s='';['top','left','bottom','right'].concat(inside?['insideH','insideV']:[]).forEach(function(k){
  s+=nil?'<w:'+k+' w:val="nil"/>':'<w:'+k+' w:val="single" w:sz="'+sz+'" w:space="0" w:color="'+color+'"/>'});
  if(!nil&&!inside)s+='<w:insideH w:val="nil"/><w:insideV w:val="nil"/>';return '<w:tblBorders>'+s+'</w:tblBorders>'}
/* table: widths (inch), rows: [{cells:[{c:xml, fill, w}], h(cm), header, cant}], o:{border:{color,sz,inside}|null, mar:[t,b,l,r] dxa, align} */
function table(widths,rows,o){o=o||{};var tw=widths.map(function(w){return Math.round(w*1440)}),tot=tw.reduce(function(a,b){return a+b},0);
  var b=o.border===null?brd(0,0,true,true):brd((o.border||{}).color||'auto',(o.border||{}).sz||4,(o.border||{}).inside!==false);
  var m=o.mar||[40,40,80,80];
  var s='<w:tbl><w:tblPr><w:tblW w:w="'+tot+'" w:type="dxa"/>'+(o.align?'<w:jc w:val="'+o.align+'"/>':'')+b+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="'+m[0]+'" w:type="dxa"/><w:left w:w="'+m[2]+'" w:type="dxa"/><w:bottom w:w="'+m[1]+'" w:type="dxa"/><w:right w:w="'+m[3]+'" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000"/></w:tblPr><w:tblGrid>'+
    tw.map(function(w){return '<w:gridCol w:w="'+w+'"/>'}).join('')+'</w:tblGrid>';
  rows.forEach(function(r){s+='<w:tr><w:trPr>'+(r.cant!==false?'<w:cantSplit/>':'')+(r.header?'<w:tblHeader/>':'')+(r.h?'<w:trHeight w:val="'+Math.round(r.h*567)+'"/>':'')+'</w:trPr>';
    r.cells.forEach(function(c,i){s+='<w:tc><w:tcPr><w:tcW w:w="'+tw[i]+'" w:type="dxa"/>'+(c.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+c.fill+'"/>':'')+'<w:vAlign w:val="'+(c.v||'center')+'"/></w:tcPr>'+
      (/<\/w:p>$/.test(c.c||'')?c.c:(c.c||'')+'<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>')+'</w:tc>'});
    s+='</w:tr>'});
  return s+'</w:tbl>'}
var imgs=[];
function image(bytes,wIn,hIn){var id=imgs.length+1;imgs.push(bytes);var cx=Math.round(wIn*914400),cy=Math.round(hIn*914400);
  return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="chart'+id+'"/>'+
  '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'+
  '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
  '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+id+'" name="chart'+id+'.png"/><pic:cNvPicPr/></pic:nvPicPr>'+
  '<pic:blipFill><a:blip r:embed="rImg'+id+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
  '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'}
function field(instr,o){var r=run(Object.assign({t:'1'},o));return '<w:fldSimple w:instr=" '+instr+' ">'+r+'</w:fldSimple>'}
var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
var HD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
function b64(dataUrl){var s=atob(dataUrl.split(',')[1]),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
/* build({body, header, footer, title, page:{w,h,mar} twips}) -> Blob */
function build(o){
  var pg=o.page||{w:11906,h:16838,mar:720,hd:340};
  var doc=HD+'<w:document '+NS+'><w:body>'+o.body+'<w:sectPr><w:headerReference w:type="default" r:id="rHd"/><w:footerReference w:type="default" r:id="rFt"/>'+
    '<w:pgSz w:w="'+pg.w+'" w:h="'+pg.h+'"/><w:pgMar w:top="'+pg.mar+'" w:right="'+pg.mar+'" w:bottom="'+pg.mar+'" w:left="'+pg.mar+'" w:header="'+pg.hd+'" w:footer="'+pg.hd+'" w:gutter="0"/></w:sectPr></w:body></w:document>';
  var hdr=HD+'<w:hdr '+NS+'>'+o.header+'</w:hdr>',ftr=HD+'<w:ftr '+NS+'>'+o.footer+'</w:ftr>';
  var rels=HD+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rSt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
    '<Relationship Id="rSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>'+
    '<Relationship Id="rHd" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rFt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'+
    imgs.map(function(_,i){return '<Relationship Id="rImg'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image'+(i+1)+'.png"/>'}).join('')+'</Relationships>';
  var styles=HD+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+FONT+'" w:hAnsi="'+FONT+'" w:eastAsia="'+FONT+'" w:cs="'+FONT+'"/><w:sz w:val="17"/><w:szCs w:val="17"/><w:lang w:val="en-US" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
  var settings=HD+'<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:updateFields w:val="false"/><w:defaultTabStop w:val="800"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>';
  var ct=HD+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'+
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'+
    '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'+
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>';
  var root=HD+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>';
  var iso=new Date().toISOString().replace(/\.\d+Z$/,'Z');
  var core=HD+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>'+x(o.title||'')+'</dc:title><dc:creator>Work Reporter</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">'+iso+'</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">'+iso+'</dcterms:modified></cp:coreProperties>';
  var app=HD+'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Work Reporter</Application></Properties>';
  var files=[{name:'[Content_Types].xml',data:ct},{name:'_rels/.rels',data:root},{name:'docProps/core.xml',data:core},{name:'docProps/app.xml',data:app},
    {name:'word/document.xml',data:doc},{name:'word/styles.xml',data:styles},{name:'word/settings.xml',data:settings},{name:'word/_rels/document.xml.rels',data:rels},
    {name:'word/header1.xml',data:hdr},{name:'word/footer1.xml',data:ftr}];
  imgs.forEach(function(b,i){files.push({name:'word/media/image'+(i+1)+'.png',data:b})});
  imgs=[];return zip(files);
}
g.Docx={run:run,para:para,table:table,image:image,field:field,build:build,b64:b64,esc:x};
})(window);
