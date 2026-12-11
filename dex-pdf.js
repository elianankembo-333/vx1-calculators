/*!
 * VX-One DEX PDF design (Quick Check and Self Assessment).
 * Draws the branded result PDF from a plain data model prepared by each calculator.
 * Layout follows the Figma designs "DEX Quick Check.pdf" / "DEX Self Assessment.pdf" (Dec 2026), A4 in points.
 * Assets (cover, back page, footer, logo, icons, font) are loaded from ./pdf/ next to this file, only when a PDF is made.
 * Font: DejaVu Sans Condensed (free licence), the closest free match to Tahoma.
 */
(function(){
"use strict";
const C={
  black:[0,0,0], grey:[74,83,99], muted:[138,147,163], line:[221,225,230], card:[241,242,246], panel:[232,248,242],
  teal:[30,140,118], tealDk:[31,107,107], mint:[57,214,173], chipBg:[215,245,234], bar:[233,237,241], dot:[227,232,236],
  orange:[255,140,0], orangeTx:[179,95,0], orangeDk:[166,84,0], orangeBg:[255,243,227], orangeBd:[242,201,148], orangeChip:[255,226,191], orangePale:[255,248,238],
  white:[255,255,255], ladderSub:[207,227,226], num:[201,211,216]
};
const ICONS=["area-visibility","area-experience","area-remediation","area-lifecycle","area-security","area-cost","area-governance","card-star","card-flag","card-arrow","step-doc","step-clock","step-flag2"];
const AREA_ICON=["area-visibility","area-experience","area-remediation","area-lifecycle","area-security","area-cost","area-governance"];

/* ---------- asset loading ---------- */
const cache={};
function b64(buf){ let s=""; const b=new Uint8Array(buf); for(let i=0;i<b.length;i+=0x8000) s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000)); return btoa(s); }
async function get(base,path){
  if(cache[base+path]) return cache[base+path];
  const r=await fetch(base+path); if(!r.ok) throw new Error("Could not load "+path);
  return (cache[base+path]=b64(await r.arrayBuffer()));
}
async function loadAssets(base){
  const files=["cover.jpg","back.jpg","footer.jpg","logo-header.png","card-level.png","card-cta.png","card-step.png","fonts/DejaVuSansCondensed.ttf","fonts/DejaVuSansCondensed-Bold.ttf"];
  ICONS.forEach(n=>["w","t","o"].forEach(c=>files.push("icons/"+n+"-"+c+".png")));
  const out={}; await Promise.all(files.map(async f=>{ out[f]=await get(base,"pdf/"+f); })); return out;
}

/* ---------- drawing kit ---------- */
function kit(doc,A){
  doc.addFileToVFS("dvc.ttf",A["fonts/DejaVuSansCondensed.ttf"]); doc.addFont("dvc.ttf","dvc","normal");
  doc.addFileToVFS("dvc-b.ttf",A["fonts/DejaVuSansCondensed-Bold.ttf"]); doc.addFont("dvc-b.ttf","dvc","bold");
  const K={doc,A};
  K.font=(size,bold)=>{ doc.setFont("dvc",bold?"bold":"normal"); doc.setFontSize(size); };
  K.col=c=>doc.setTextColor(c[0],c[1],c[2]);
  K.fill=c=>doc.setFillColor(c[0],c[1],c[2]);
  K.stroke=c=>doc.setDrawColor(c[0],c[1],c[2]);
  K.w=(t,size,bold)=>{ K.font(size,bold); return doc.getTextWidth(String(t)); };
  /* text with its top at y (as in the design), returns bottom */
  K.text=(t,x,y,o)=>{ o=o||{}; const size=o.size||9; K.font(size,o.bold); K.col(o.color||C.black);
    const opt={baseline:"top"}; if(o.cs) opt.charSpace=o.cs; if(o.align) opt.align=o.align;
    doc.text(String(t),x,y,opt); return y+size*1.2; };
  K.caps=(t,x,y,size,color)=>K.text(String(t).toUpperCase(),x,y,{size,bold:true,color,cs:size*0.06});
  K.wrap=(t,width,size,bold)=>{ K.font(size,bold); return doc.splitTextToSize(String(t),width); };
  K.para=(t,x,y,width,o)=>{ o=o||{}; const size=o.size||9, lh=o.lh||size*1.38; const lines=K.wrap(t,width,size,o.bold);
    lines.forEach((ln,i)=>K.text(ln,x,y+i*lh,{size,bold:o.bold,color:o.color})); return y+lines.length*lh; };
  /* rich paragraph: runs = [[text,bold],...] */
  K.rich=(runs,x,y,width,size,lh,color)=>{
    const words=[]; runs.forEach(([t,b])=>String(t).split(/(\s+)/).forEach(w=>{ if(w!=="") words.push([w,!!b]); }));
    const lines=[[]]; let lw=0;
    words.forEach(([w,b])=>{ const ww=K.w(w,size,b); if(/^\s+$/.test(w)){ if(lines[lines.length-1].length){ lines[lines.length-1].push([" ",b]); lw+=K.w(" ",size,b); } return; }
      if(lw+ww>width&&lines[lines.length-1].length){ const L=lines[lines.length-1]; while(L.length&&L[L.length-1][0]===" ") L.pop(); lines.push([]); lw=0; }
      lines[lines.length-1].push([w,b]); lw+=ww; });
    lines.forEach((L,i)=>{ let xx=x; L.forEach(([w,b])=>{ K.text(w,xx,y+i*lh,{size,bold:b,color}); xx+=K.w(w,size,b); }); });
    return y+lines.length*lh;
  };
  K.rect=(x,y,w,h,c,r)=>{ K.fill(c); if(r) doc.roundedRect(x,y,w,h,r,r,"F"); else doc.rect(x,y,w,h,"F"); };
  K.box=(x,y,w,h,bg,bd,r,lw)=>{ K.fill(bg); K.stroke(bd); doc.setLineWidth(lw||0.6); doc.roundedRect(x,y,w,h,r||8,r||8,"FD"); };
  K.img=(key,x,y,w,h,fmt)=>doc.addImage("data:image/"+(fmt||"png")+";base64,"+A[key],(fmt||"png").toUpperCase(),x,y,w,h,key,"FAST");
  K.icon=(name,colour,x,y,s)=>K.img("icons/"+name+"-"+colour+".png",x,y,s,s);
  K.tile=(name,x,y,s,bg,round)=>{ K.fill(bg); if(round) doc.circle(x+s/2,y+s/2,s/2,"F"); else doc.roundedRect(x,y,s,s,s*0.22,s*0.22,"F"); const p=s*0.1; K.icon(name,"w",x+p,y+p,s-2*p); };
  K.chip=(t,x,y,orange,o)=>{ o=o||{}; const size=o.size||7.2, h=o.h||14, w=o.w||K.w(t,size,true)+14;
    K.rect(x,y,w,h,orange?C.orangeChip:C.chipBg,h/2); K.text(t,x+w/2,y+(h-size*1.15)/2,{size,bold:true,color:orange?C.orangeDk:C.tealDk,align:"center"}); return x+w; };
  K.upArrow=(x,y,c)=>{ K.stroke(c); doc.setLineWidth(0.9); doc.line(x+2.5,y+7,x+2.5,y+0.8); doc.line(x+0.4,y+2.9,x+2.5,y+0.8); doc.line(x+4.6,y+2.9,x+2.5,y+0.8); };
  K.arrow=(x,y,c,len)=>{ len=len||8; K.stroke(c); doc.setLineWidth(0.9); doc.line(x,y,x+len,y); doc.line(x+len-2.6,y-2.4,x+len,y); doc.line(x+len-2.6,y+2.4,x+len,y); };
  return K;
}

/* ---------- page chrome ---------- */
function cover(K,m){
  const d=K.doc; K.img("cover.jpg",0,0,595,842,"jpeg");
  const lines=K.wrap(m.title,470,45.3,false); let y=667-(lines.length-1)*52;
  lines.forEach(l=>{ K.text(l,69,y,{size:45.3,color:C.black}); y+=52; });
  y=Math.max(y+14,735); K.text(m.cover1,69,y,{size:16,color:C.black});
  if(m.cover2) K.text(m.cover2,69,y+32,{size:16,color:C.black});
}
function back(K){ K.doc.addPage(); K.img("back.jpg",0,0,595,842,"jpeg"); }
function chrome(K,m,page){
  const d=K.doc; d.addPage();
  K.text(m.title,48,50,{size:13.5,bold:true});
  K.img("logo-header.png",455,34,94,28);
  K.rect(48,76,499,0.8,C.line);
  K.rect(0,809,595,3,C.orange); K.img("footer.jpg",0,812,595,30,"jpeg");
  K.text(m.footer,525,824,{size:6.8,color:C.white,align:"right"});
  K.fill(C.white); d.rect(532.7,823,0.6,11,"F");
  K.text(String(page),542.2,822.5,{size:7.5,bold:true,color:C.white});
}
const PAGE_TOP=96, PAGE_BOTTOM=790;

/* ---------- shared blocks ---------- */
function heading(K,eyebrow,title,y,sub,size){
  K.caps(eyebrow,48,y,7.5,C.teal); K.text(title,48,y+14,{size:size||18}); let yy=y+41;
  if(sub){ yy=K.para(sub,48,y+41.4,492,{size:8.8,color:C.grey,lh:12.6}); yy+=4; }
  return yy;
}
function levelCard(K,m,y){
  const R=m.result; K.img("card-level.png",48,y,499,150);
  K.caps("Overall level",68,y+19,7,C.mint);
  const big=R.value, bigSize=String(big).length>1?44:62;
  K.text(big,68,y+(bigSize>50?30:28),{size:bigSize,bold:true,color:C.white});
  const nx=68+K.w(big,bigSize,true)+(bigSize>50?10:8);
  K.text(R.levelName,nx,y+40,{size:bigSize>50?22:19,bold:true,color:C.mint});
  K.para(R.levelDesc,nx,y+69.6,Math.max(80,245-nx),{size:9.4,color:C.white,lh:14});
  K.para(R.note,68,y+109.6,175,{size:7.4,color:[214,226,230],lh:10});
  /* ladder */
  K.rect(263,y+14,270,122,C.white,6);
  const X=[276.5,325,375,425,474], W=[46,47,46,45,45], T=[89.5,73,59,43,28];
  for(let i=0;i<5;i++){ const lv=i+1, x=X[i], top=y+T[i], h=y+122.5-top, on=lv===R.ladder, done=lv<=R.ladder;
    if(done){ K.rect(x,top,W[i],h,on?[23,90,96]:[31,107,107],4); if(on){ K.stroke(C.mint); K.doc.setLineWidth(1.4); K.doc.roundedRect(x,top,W[i],h,4,4,"S"); } }
    else K.box(x,top,W[i],h,C.white,C.line,4,0.8);
    K.text(String(lv),x+5.5,top+3.5,{size:11,bold:true,color:done?C.white:C.muted});
    K.text(m.levels[i],x+5.5,top+19.4,{size:5.8,color:done?C.ladderSub:C.muted});
    if(on){ K.text("YOU",x+W[i]/2,top-21,{size:6.5,bold:true,color:C.orange,align:"center"}); K.fill(C.orange); K.doc.triangle(x+W[i]/2-5,top-13.5,x+W[i]/2+5,top-13.5,x+W[i]/2,top-6.5,"F"); }
  }
}
function infoCards(K,cards,y){
  const X=[48,217.7,387.3];
  cards.forEach((c,i)=>{ const x=X[i]; K.rect(x,y,159.7,112,C.card,8);
    K.tile(c.icon,x+14,y+7,22,c.orange?C.orange:C.teal,c.round);
    K.caps(c.label,x+44,y+15.4,6.8,c.orange?C.orangeTx:C.teal);
    let yy=K.para(c.title,x+14,y+37,131,{size:10,bold:true,lh:13});
    K.para(c.sub,x+14,yy+4,131,{size:8,color:C.grey,lh:11});
  });
}
function summary(K,runs,y){
  K.rect(48,y,499,96,C.panel,8); K.caps("Executive summary",68,y+15,7,C.teal);
  K.rich(runs,68,y+30.2,459,9.4,14,C.black);
  return y+96;
}
function bars(K,x0,y,level,orange,o){ const step=o.step, w=o.w, h=o.h, labels=o.labels;
  for(let k=0;k<5;k++){ const x=x0+k*step, on=k<level; K.rect(x,y,w,h,on?(orange?C.orange:C.teal):C.bar,h/2);
    if(labels) K.text(String(k+1),x+w/2,y+h+2.6,{size:6.2,color:C.muted,align:"center"}); } }
function glance(K,m,y){
  const R=m.result; K.caps(R.areasTitle,48,y,7.5,C.teal);
  if(R.slider){ ["1","2","3","4","5"].forEach((n,k)=>K.text(n,341+k*51.5,y+2,{size:6.5,color:C.muted,align:"center"})); }
  let yy=y+20; K.rect(48,yy,499,0.6,C.line);
  R.areas.forEach((a,i)=>{ const top=yy, orange=a.orange;
    K.tile(AREA_ICON[a.i],48,top+6,16,orange?C.orange:C.teal);
    K.text(a.name,72,top+8.5,{size:9,bold:true});
    if(R.slider){
      K.text(a.valueText,236.1,top+7.5,{size:10,bold:true,color:orange?C.orangeTx:C.black});
      K.text(a.levelName,260,top+8.7,{size:8.4,bold:true,color:orange?C.orangeTx:C.teal});
      if(a.held) K.chip("held back",260+K.w(a.levelName,8.4,true)+5,top+7.6,true,{size:6.4,h:11,w:K.w("held back",6.4,true)+9});
      K.rect(341,top+8,206,8,C.bar,4);
      const cx=341+(Math.max(1,Math.min(5,a.value))-1)*51.5; K.rect(341,top+8,Math.max(8,cx-341),8,orange?C.orange:C.teal,4);
      K.fill(C.white); K.stroke(orange?C.orange:C.tealDk); K.doc.setLineWidth(2); K.doc.circle(cx,top+12,5,"FD");
    } else {
      K.text(a.levelText,268,top+8.5,{size:8.5,bold:true,color:orange?C.orangeTx:C.teal});
      bars(K,347,top+8,a.level,orange,{step:40.6,w:37.6,h:8,labels:true});
    }
    yy+=26.5; K.rect(48,yy,499,0.6,C.line);
  });
  if(R.areasFoot) K.para(R.areasFoot,48,yy+4.3,499,{size:7.6,color:C.grey,lh:10});
}
function darkCard(K,img,y,h,eyebrow,title,text,button){
  h=Math.max(h,51.2+K.wrap(text,button?300:455,9.4).length*13.6+12);
  K.img(img,48,y,499,h);
  K.caps(eyebrow,70,y+14,7,C.mint);
  K.text(title,70,y+24,{size:16,bold:true,color:C.white});
  K.para(text,70,y+51.2,button?300:455,{size:9.4,color:[226,236,238],lh:13.6});
  if(button){ const bx=381,by=y+31,bw=147.8,bh=30; K.rect(bx,by,bw,bh,C.orange,15);
    K.stroke(C.white); K.doc.setLineWidth(0.8); K.doc.rect(bx+13,by+11,10,7.5,"S"); K.doc.line(bx+13,by+11,bx+18,by+15.2); K.doc.line(bx+23,by+11,bx+18,by+15.2);
    K.text(button,bx+28,by+9.9,{size:8.5,bold:true,color:C.white}); }
}

/* ---------- Quick Check ---------- */
function qcAreaCard(K,a,y,dry){
  const orange=a.orange, lw=268, rw=166;
  const L1=K.wrap(a.where,lw,8.8), L2=K.wrap(a.reachText,lw,8.8), R1=K.wrap(a.youSaid,rw,8.2), R2=a.stepUp?K.wrap(a.stepUp,rw,8.2):[];
  const leftH=16+L1.length*12+18+(a.reachText?10+L2.length*12:0);
  const rightH=10+15+R1.length*11+(a.stepUp?20+11+R2.length*11:0)+10;
  const body=Math.max(leftH,rightH);
  const h=36+8+body+14;
  if(dry) return h;
  K.box(48,y,499,h,C.white,orange?C.orangeBd:C.line,8,0.8);
  K.fill(orange?C.orangeBg:C.card); K.doc.roundedRect(48.4,y+0.4,498.2,36,8,8,"F"); K.doc.rect(48.4,y+20,498.2,16.4,"F");
  K.tile(AREA_ICON[a.i],60,y+7,22,orange?C.orange:C.teal);
  K.text(a.name,90,y+11.5,{size:11,bold:true});
  K.chip(a.levelText,90+K.w(a.name,11,true)+6,y+11.5,orange,{size:7.2,h:14});
  bars(K,377,y+10,a.level,orange,{step:31.8,w:28.8,h:7,labels:true});
  /* left */
  let yy=y+50; K.caps("Where you are",64,yy,6.6,C.teal); yy=K.para(a.where,64,yy+10.6,lw,{size:8.8,lh:12})+10;
  if(a.reachText){ K.upArrow(64,yy-1,orange?C.orange:C.teal); K.caps(a.reachLabel,76,yy,6.6,orange?C.orangeTx:C.teal); K.para(a.reachText,64,yy+10.6,lw,{size:8.8,lh:12}); }
  /* right panel */
  const py=y+44, ph=h-44-12; K.rect(344,py,189,ph,C.panel,6);
  let ry=py+10; K.caps("You said",355,ry,6.6,C.teal); ry=K.para(a.youSaid,355,ry+10.8,rw,{size:8.2,color:C.grey,lh:11})+6;
  if(a.stepUp){ K.stroke(C.mint); K.doc.setLineWidth(0.8); K.doc.setLineDashPattern([1.5,1.5],0); K.doc.line(355,ry,522,ry); K.doc.setLineDashPattern([],0);
    ry+=9; K.caps("A step up looks like",355,ry,6.6,orange?C.orangeTx:C.teal); K.para(a.stepUp,355,ry+10.8,rw,{size:8.2,lh:11}); }
  return h;
}
function qcFocus(K,m,y){
  const F=m.focus; y=heading(K,"Where to focus first","Your quickest route up the model",y+2,null,15);
  y+=4; const X=[48,221.7,395], W=151.7, H=Math.max(150,75+Math.max(...F.cols.map(c=>c.areas.length))*15+12);
  F.cols.forEach((c,i)=>{ const x=X[i], orange=c.orange; K.rect(x,y,W,H,C.card,8);
    K.rect(x+6,y+15,26,26,orange?C.orange:(i===F.cols.length-1&&i>0?[20,61,76]:C.teal),6);
    K.text(String(i+1),x+19,y+21.5,{size:12,bold:true,color:C.white,align:"center"});
    K.caps(c.tag,x+40,y+18,7,orange?C.orangeTx:C.teal);
    K.para(c.title,x+40,y+28.1,W-46,{size:8.5,bold:true,lh:11});
    K.chip(c.range,x+6,y+52,orange,{size:7.2,h:14});
    let yy=y+75.2; c.areas.forEach(a=>{ K.icon(AREA_ICON[a.i],orange?"o":"t",x+9,yy-1.5,11); K.text(a.name,x+24,yy,{size:8.4}); yy+=15; });
    if(i<F.cols.length-1) K.arrow(x+W+7,y+40,C.teal,8);
  });
  y+=H+10; if(F.note) y=K.para(F.note,48,y,499,{size:7.8,color:C.grey,lh:10.5});
  return y+24;
}
function quickCheck(K,m){
  cover(K,m); let page=1;
  /* result page */
  chrome(K,m,page);
  let y=heading(K,"Your result",m.result.heading,PAGE_TOP);
  let cx=48; m.result.chips.forEach(t=>{ cx=K.chip(t,cx,146,false,{size:7.2,h:14})+6; });
  levelCard(K,m,172); infoCards(K,m.result.cards,338); summary(K,m.result.summary,462); glance(K,m,568);
  /* area cards */
  page++; chrome(K,m,page);
  y=heading(K,"Your seven areas","Where you are, and what comes next",PAGE_TOP,m.areasIntro)+18;
  m.areaCards.forEach(a=>{ const h=qcAreaCard(K,a,0,true); if(y+h>PAGE_BOTTOM){ page++; chrome(K,m,page); y=PAGE_TOP-12; } qcAreaCard(K,a,y); y+=h+8; });
  /* focus + call to action */
  page++; chrome(K,m,page);
  y=qcFocus(K,m,PAGE_TOP);
  darkCard(K,"card-cta.png",y,86,m.cta.eyebrow,m.cta.title,m.cta.text,m.cta.button);
  back(K);
}

/* ---------- Self Assessment ---------- */
function saWeakest(K,m,y){
  const W=m.weak; y=heading(K,"Your weakest area",W.title,y)+5;
  const textLines=K.wrap(W.text.map(r=>r[0]).join(""),420,9.2).length;
  const qTop=y+20+Math.max(30,textLines*13.6)+20;
  const qLines=Math.max(...W.qs.map(q=>K.wrap(q.question,123,7.8).length+K.wrap(q.answer,108,8,true).length));
  const qh=Math.max(96,40+qLines*10.4+12);
  const boxH=(qTop-y)+qh+(W.stepUp?50:18);
  K.box(48,y,499,boxH,C.orangePale,C.orangeBd,8,0.8);
  K.tile(AREA_ICON[W.i],66,y+18,30,C.orange);
  K.rich(W.text,110,y+20.6,420,9.2,13.6,C.black);
  const X=[66,223.7,381.3];
  W.qs.forEach((q,i)=>{ const x=X[i]; K.box(x,qTop,147.7,qh,C.white,q.holds?C.orange:C.line,6,q.holds?1.1:0.6);
    K.text(q.label,x+12,qTop+9,{size:9,bold:true,color:q.holds?C.orange:C.teal});
    if(q.holds) K.chip("holds it back",x+77.6,qTop+8,true,{size:6.6,h:14,w:56});
    K.para(q.question,x+12,qTop+26.4,123,{size:7.8,lh:10.4});
    const al=K.wrap(q.answer,108,8,true), ay=qTop+qh-14-al.length*10;
    K.rect(x+12,ay-1.6,16,16,q.holds?C.orange:C.tealDk,3); K.text(q.letter,x+20,ay+1,{size:8.5,bold:true,color:C.white,align:"center"});
    al.forEach((ln,j)=>K.text(ln,x+34,ay+1.8+j*10,{size:8,bold:true}));
  });
  if(W.stepUp){ const sy=qTop+qh+9; K.upArrow(76,sy-1,C.orange); K.caps("A step up looks like",88,sy,7,C.orangeTx);
    const a="“"+W.stepUp[0]+"”", b="“"+W.stepUp[1]+"”"; K.text(a,88,sy+14,{size:11});
    const ax=88+K.w(a,11,false)+6; K.arrow(ax,sy+20.5,C.black,10); K.text(b,ax+16,sy+14,{size:11,bold:true,color:C.teal}); }
  return y+boxH;
}
function saSteps(K,m,y){
  y=heading(K,"What happens next","From indicative result to confirmed level",y)+4;
  const X=[48,222.3,396.7], icons=["step-doc","step-clock","step-flag2"];
  m.steps.forEach((s,i)=>{ const x=X[i]; K.rect(x,y,150.3,132,C.card,8);
    K.tile(icons[i],x+14,y+14,26,C.teal,true);
    K.text("0"+(i+1),x+136,y+15,{size:18,bold:true,color:C.num,align:"right"});
    let yy=K.para(s[0],x+14,y+50.8,122,{size:9.6,bold:true,lh:12.6});
    K.para(s[1],x+14,yy+4,122,{size:8.2,color:C.grey,lh:11});
    if(i<2) K.arrow(x+153.2,y+58,C.teal,6);
  });
  return y+132;
}
function saAnswerHeader(K,a,y){
  K.rect(48,y,499,28,a.orange?C.orangeBg:C.card,6);
  K.tile(AREA_ICON[a.i],54,y+5,18,a.orange?C.orange:C.teal);
  K.text(a.title,82,y+8.5,{size:10.5,bold:true});
  const t=a.scoreText; const w=K.w(t,7.2,true)+16; K.chip(t,537-w,y+7,a.orange,{size:7.2,h:14,w});
  return y+36;
}
function saAnswerRow(K,q,y,dry){
  const ql=K.wrap(q.question,395,8.8,true), al=K.wrap(q.answer,370,8.6);
  const h=ql.length*11.6+3+al.length*11+10;
  if(dry) return h;
  const oc=q.limit?C.orange:C.teal;
  K.fill(q.limit?C.orange:C.white); K.stroke(oc); K.doc.setLineWidth(1); K.doc.circle(60,y+10,10,"FD");
  K.text(String(q.n),60,y+5.6,{size:8.5,bold:true,color:q.limit?C.white:C.teal,align:"center"});
  ql.forEach((ln,j)=>K.text(ln,80,y+0.8+j*11.6,{size:8.8,bold:true}));
  const ay=y+ql.length*11.6+2;
  K.rect(80,ay,14,14,q.limit?C.orange:C.tealDk,3); K.text(q.letter,87,ay+2.6,{size:8,bold:true,color:C.white,align:"center"});
  al.forEach((ln,j)=>K.text(ln,100,ay+1.4+j*11,{size:8.6,color:C.grey}));
  for(let k=0;k<4;k++){ K.fill(k<q.score?(q.limit?C.orange:C.teal):C.dot); K.doc.circle(491+k*13,y+5,4,"F"); }
  K.text(q.scoreText,530,y+14,{size:5.6,color:C.muted,align:"right",bold:false});
  return h;
}
function selfAssessment(K,m){
  cover(K,m); let page=1;
  chrome(K,m,page);
  heading(K,"Your result",m.result.heading,PAGE_TOP);
  let cx=48; m.result.chips.forEach(t=>{ cx=K.chip(t,cx,146,false,{size:7.2,h:14})+6; });
  levelCard(K,m,172); infoCards(K,m.result.cards,338); summary(K,m.result.summary,462); glance(K,m,568);
  page++; chrome(K,m,page);
  let y=saWeakest(K,m,PAGE_TOP)+18;
  darkCard(K,"card-step.png",y,98,m.next.eyebrow,m.next.title,m.next.text,null); y+=98+16;
  if(y+175>PAGE_BOTTOM){ page++; chrome(K,m,page); y=PAGE_TOP; }
  saSteps(K,m,y);
  /* answers */
  page++; chrome(K,m,page);
  y=heading(K,"Your answers","Your "+m.answers.count+" answers, by area",PAGE_TOP,m.answers.intro)+14;
  m.answers.areas.forEach((a,ai)=>{
    const total=36+a.items.reduce((n,q)=>n+saAnswerRow(K,q,0,true)+4,0)+(a.notes?K.wrap("Notes: "+a.notes,440,7.8,true).length*10.5+8:0);
    if(y+total>PAGE_BOTTOM&&total<PAGE_BOTTOM-PAGE_TOP){ page++; chrome(K,m,page); y=PAGE_TOP-8; }
    y=saAnswerHeader(K,a,y);
    a.items.forEach((q,k)=>{ const h=saAnswerRow(K,q,0,true); if(y+h>PAGE_BOTTOM){ page++; chrome(K,m,page); y=PAGE_TOP-8; }
      saAnswerRow(K,q,y); y+=h; if(k<a.items.length-1){ K.rect(80,y-4,467,0.6,C.line); y+=4; } });
    if(a.notes){ const nl=K.wrap("Notes: "+a.notes,440,7.8,true); if(y+nl.length*10.5+10>PAGE_BOTTOM){ page++; chrome(K,m,page); y=PAGE_TOP-8; }
      K.rect(80,y,467,nl.length*10.5+8,C.panel,4); nl.forEach((ln,j)=>K.text(ln,90,y+4.5+j*10.5,{size:7.8,bold:true,color:C.teal})); y+=nl.length*10.5+8; }
    y+=16;
  });
  back(K);
}

/* ---------- entry point ---------- */
async function build(jsPDF,model,base){
  const A=await loadAssets(base);
  const doc=new jsPDF({unit:"pt",format:"a4",compress:true});
  const K=kit(doc,A);
  if(model.kind==="sa") selfAssessment(K,model); else quickCheck(K,model);
  return doc;
}
window.VXDexPdf={build,version:"2026-12-11"};
})();
