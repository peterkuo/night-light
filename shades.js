'use strict';

// Keep the wick fixed while the rising flame bends at different heights.
function flamePose(time) {
  const {sin,cos} = Math;
  const draft = .55 + .27*sin(1.43*time) + .18*cos(2.91*time);
  return {
    lean: draft*(41*sin(3.1*time) + 19*sin(5.83*time+.4) + 9*cos(11.7*time)),
    bend: 13*sin(4.02*time+1.6) + 6*cos(8.1*time),
    height: 263 + 10*sin(4.9*time+1) + 6*cos(9.35*time) + 3*sin(15.4*time)
  };
}

// The two walls compress and invert the same flame. The glass is widest
// near y=515, so the reflected tips sweep inward as they descend.
function bowlReflections(ctx,light,edge,core,energy,{lean,bend,height}) {
  const shift=lean*.52+bend*.38;
  for (const side of [-1,1]) {
    const power=energy*(.61+side*lean*.003);
    const length=height*(.59+side*.035)+side*bend;
    const tip=-side*24-lean*.51;
    ctx.save();
    ctx.translate(500+side*392-shift*.65,490+side*shift*.53);
    ctx.rotate(side*.24);
    light(0,60,93,168,edge,power*.58);
    light(0,47,32,108,'255,167,53',power*.9);
    // Feather the curved image and leave a finer glint on the outer surface.
    const reflection=ctx.createLinearGradient(0,0,0,length);
    reflection.addColorStop(0,'rgba('+edge+',0)');
    reflection.addColorStop(.24,'rgba('+core+','+power+')');
    reflection.addColorStop(.57,'rgba(255,187,74,'+power*.76+')');
    reflection.addColorStop(1,'rgba('+edge+',0)');
    ctx.fillStyle=reflection;
    ctx.globalAlpha=.12;
    for (let width=25; width>=7; width-=2) {
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-width*1.7,22,-width-bend,length*.56,tip,length);
      ctx.bezierCurveTo(width-bend,length*.56,width*1.7,22,0,0);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    light(0,44,8,57,core,power*.76);
    light(23*side+shift*.2,52,6,67,core,power*.98);
    ctx.restore();
    light(500+side*200+shift,86,78,7,core,power*.62);
    light(500+side*244-shift,817,86,21,edge,power*.69);
  }
}

// Only the tip and waist follow the draft. Keep the ember on the wick.
function drawWickFlame(ctx,light,{lean,bend,height},roundCup) {
  const tip=lean*.89;
  const h=roundCup ? height*.74 : 23+candleGlass.wick-candleTip(height);
  const waist=bend*.68+lean*.18;
  const flame=ctx.createLinearGradient(0,23-h,0,23);
  for (const [at,tone] of [
    [0,'#ff921100'],[.15,'#ffab31a8'],[.37,'#ffe88b'],[.61,'#fffdea'],
    [.78,'#ffffed'],[.89,'#ffdc80'],[.96,'#7786f3ad'],[1,'#5c84ed00']
  ]) flame.addColorStop(at,tone);
  ctx.fillStyle=flame;
  // Build a soft edge without a full-canvas blur on each frame.
  for (let width=46; width>=24; width-=2) {
    const r=width*(roundCup ? 195 : 360)/h;
    ctx.globalAlpha=(50-width)*.014;
    ctx.beginPath();
    ctx.moveTo(0,23);
    ctx.bezierCurveTo(-r*.94,21,-r*1.22+waist,-24,waist-r*.76,23-h*.52);
    ctx.bezierCurveTo(waist-r*.36,23-h*.74,tip-6-bend*.56,23-h*.82,tip,23-h);
    ctx.bezierCurveTo(tip+7-bend*.56,23-h*.81,waist+r*.36,23-h*.69,waist+r*.76,23-h*.52);
    ctx.bezierCurveTo(waist+r*1.2,-24,r*.88,21,0,23);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  light(waist*.73,roundCup ? -46 : -94,30,roundCup ? 64 : 117,'255,255,245',.98);
  light(0,9,19,28,'73,40,41',.78);
  light(0,0,9,8,'255,88,8',.97);
}

function candleTip(height) {
  // A gentle variation around 80% of the inside height.
  return candleGlass.tip-(height-263)*.86;
}

function drawFlame(ctx,time,color,roundCup=false) {
  const pose=flamePose(time);
  const {lean,bend,height}=pose;
  const [edge,core]=finishes[color].map(v=>v.join(','));
  const drift=lean*.38+bend*.53;
  const energy=.86+.09*Math.sin(time*4.9)+.05*Math.sin(time*7.14+2);
  const light=(x,y,rx,ry,rgb,power)=>{
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const glow=ctx.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,'rgba('+rgb+','+power+')');
    glow.addColorStop(.48,'rgba('+rgb+','+(power*.42)+')');
    glow.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=glow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  };
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  if (roundCup) {
    light(500+drift,603,388,352,edge,.56*energy);
    light(500+drift,608,165,211,'255,134,26',.59*energy);
    light(500+drift,639,85,143,core,.46*energy);
    bowlReflections(ctx,light,edge,core,energy,pose);
    light(500+drift*.45,730,168,26,core,.61*energy);
    light(500+drift,812,43,82,edge,.49*energy);
    light(500+drift,881,108,12,core,.56*energy);
    light(500+drift*1.9,964,284,111,edge,.39*energy);
    light(500+drift,952,69,75,core,.26*energy);
    ctx.globalCompositeOperation='source-over';
    ctx.translate(500,691);
  } else {
    const {pool,wick}=candleGlass;
    const center=wick*.6+candleTip(height)*.4;
    light(500+drift,center,322,352,edge,.46*energy);
    light(500+drift,center,157,259,edge,.69*energy);
    light(500+drift,center+18,95,209,core,.48*energy);
    // Opposite walls of the curved glass catch different parts of the flame.
    for(const side of [-1,1]) {
      const x=500+side*259-drift*.74;
      const brightness=(.44+side*lean*.0028)*energy;
      light(x,center+side*bend,35,169,edge,brightness);
      light(x,center+side*bend,10,134,core,brightness*1.7);
      light(x+side*18,center,4,121,core,brightness*.94);
      light(x,80+side*4,57,6,core,brightness);
      // Narrow, reversed images of the flame in the two curved glass surfaces.
      ctx.save();
      ctx.translate(x,center+76+side*bend*.5);
      ctx.scale(.27,-.88);
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-66,16,-14-bend,155,-lean,height*.89);
      ctx.bezierCurveTo(12-lean,161,74,31,0,0);
      const stripe=ctx.createLinearGradient(0,0,0,height);
      stripe.addColorStop(0,'rgba('+core+',0)');
      stripe.addColorStop(.34,'rgba('+core+','+brightness+')');
      stripe.addColorStop(1,'rgba('+edge+',0)');
      ctx.fillStyle=stripe;
      ctx.fill();
      ctx.restore();
      light(x-drift,747,39,93,edge,brightness*.64);
    }
    light(500+drift,pool,163,24,edge,.46*energy);
    light(500+drift*.5,pool+4,46,9,core,.71*energy);
    light(500+drift*1.2,721,86,125,edge,.19*energy);
    light(500+drift,879,80,9,core,.42*energy);
    light(500+drift*2.3,970,296,105,edge,.34*energy);
    ctx.globalCompositeOperation='source-over';
    light(500-lean*.63,pool,34,6,'70,29,9',.36);
    light(500+lean*.48,pool+5,15,7,core,.93);
    ctx.translate(501,wick);
    ctx.scale(1.36,1);
  }
  drawWickFlame(ctx,light,pose,roundCup);
  ctx.restore();
}

// Share the same renderer between static thumbnails and the live overlay.
const flames = {
  candle: drawFlame,
  votive: (ctx,time,color) => drawFlame(ctx,time,color,true),
  fireplace: drawFireplace
};

const hearthOpening = 'M189 776V458C303 238 693 238 800 458V776Z';
const rearLogOutline = 'M185 283H805V682L748 654L743 579Q741 546 708 530L527 596L520 576L303 565Q281 576 284 625L185 668Z';

const ashCount=21;

// Ash cools and tumbles more slowly than sparks. Only the lightest flakes
// rise past the arch. Fade both ends of each flight before recycling it.
function ashFlight(i,time,wind) {
  const {sin,cos,PI}=Math;
  const phase=i*2.4;
  const p=(time/(3.2+1.25*sin(phase)) + i*.618)%1;
  const sway=sin(phase+8*p)+.4*cos(phase*3+15*p);
  const lift=i%2===0 ? 515+60*cos(phase) : 325+70*cos(phase);
  return {
    x:500+187*cos(phase)+p*(93*sin(phase*2)+wind*31)+sway*(11+38*p),
    y:630-lift*p*(1.34-.34*p)+7*sin(phase+p*14),
    angle:phase+8*p+1.3*sway,
    size:5.4+1.9*cos(phase*3),
    alpha:sin(PI*p)*(.77+.21*cos(phase+19*p)),
    hot:Math.max(0,1-p*1.8)
  };
}

function drawAsh(c,time,wind) {
  for(let i=0;i<ashCount;i++) {
    const {x,y,angle,size,alpha,hot}=ashFlight(i,time,wind);
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(size*(.32+.64*Math.abs(Math.cos(angle))),size);
    c.globalAlpha=alpha;
    c.fillStyle='rgb('+(229+26*hot)+','+(213-56*hot)+','+(195-138*hot)+')';
    c.beginPath();
    c.moveTo(-.6,-.75);
    c.quadraticCurveTo(.8,-1.2,.83,-.05);
    c.lineTo(.21,1.23);
    c.lineTo(-.75,.37);
    c.fill();
    c.restore();
  }
}

// Airflow bends the tips more than the roots. Each tongue also curls at its
// own rate, with a slower shared draft that moves the light on the hearth.
function drawFireplace(c,time,color) {
  const {sin,cos,PI}=Math;
  const [edge,core]=finishes[color];
  const wind=sin(1.87*time)*.68+sin(3.37*time)*.32;
  const heat=.79+.09*sin(time*4.8)+.072*sin(time*7.13)+.05*cos(time*10.7);
  function spill(x,y,w,h,a) {
    c.save();
    c.translate(x,y);
    c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba('+edge+','+a+')');
    g.addColorStop(1,'rgba('+edge+',0)');
    c.fillStyle=g;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  c.save();
  c.clip(new Path2D(hearthOpening));
  spill(500+wind*51,510,377,339,heat*.36);
  // Follow the upper edges of the two middle logs, leaving the front row
  // visible. The V in the centre lets light through to the coals below.
  c.save();
  c.clip(new Path2D('M190 280H802V708L770 700L766 646L751 625L534 642L522 692L467 668L400 648L253 615L232 631L215 685L190 706Z'));
  c.globalCompositeOperation='screen';
  const backLogs=new Path2D(rearLogOutline);
  spill(508,587,315,132,.32);
  for(let i=0;i<9;i++) {
    const x=277+i*56;
    const t=time*(3.3+i*.173)+i*4.3;
    const h=[151,199,222,186,279,235,169,177,142][i]*(1+.14*sin(t)+.07*sin(t*2.36));
    const tip=wind*37+sin(t*.85)*32+12*sin(2.07*t)+(500-x)*.12;
    const curl=39*cos(t*.94)+19*sin(t*1.56);
    c.save();
    // Split the fire between two depths to keep the upper logs legible.
    const behind=i%2===0;
    if (behind) c.clip(backLogs);
    c.translate(x,behind ? 613-12*cos(i*.79) : 653-17*cos(i*.79));
    spill(0,-h*.33,122,h*.8,.12);
    for (const inner of [false,true]) {
      const width=(inner?34:58)*(1+.20*sin(t+.82));
      const rise=h*(inner ? .5+.13*sin(1.37*t) : 1);
      const g=c.createLinearGradient(0,25,0,-rise);
      g.addColorStop(0,'#f93c0300');
      g.addColorStop(.18,inner?'#ffdc7bc9':'#ff5903ab');
      g.addColorStop(.36,inner?'#fffcc9f5':'rgba('+edge+',.78)');
      g.addColorStop(.64,inner?'rgba('+core+',.52)':'#ff7312c4');
      g.addColorStop(1,inner?'#fff7b600':'#fa641410');
      c.fillStyle=g;
      // Soft boundaries and a thin curling tip around a shared hot core.
      const layers=inner?6:9;
      for (let j=0;j<layers;j++) {
        const depth=j/(layers-1);
        const w=width*(1.2-depth*.60);
        const strand=tip+cos(t*1.2)*(depth-.5)*11;
        c.globalAlpha=(.58+depth*2.8)/layers;
        c.beginPath();
        c.moveTo(0,16);
        c.bezierCurveTo(-w,13,-w+curl*.42,-rise*.25,curl-w*.61,-rise*.47);
        c.bezierCurveTo(curl-w*.32,-rise*.66,strand-w*.31,-rise*.77,strand,-rise);
        c.bezierCurveTo(strand-6,-rise*.74,curl+w*.67,-rise*.65,curl+w*.65,-rise*.47);
        c.bezierCurveTo(w+curl*.94,-rise*.28,w,20,0,16);
        c.fill();
      }
      if(!inner) c.scale(.79,1);
    }
    c.restore();
  }
  c.restore();
  // Thin pools of firelight between the overlapping logs.
  spill(490+wind*12,692,126,32,heat*.56);
  spill(392,649,72,19,heat*.37);
  spill(640,697,82,15,heat*.49);
  spill(502+wind*28,755,245,34,heat*.34);
  for(let i=0;i<12;i++) {
    const p=(time*(.33+i*.021)+i*.618)%1;
    const x=500+sin(i*13)*209+wind*p*33+15*sin(9*p+i);
    const y=602-p*(257+sin(i*7)*56);
    c.globalAlpha=sin(PI*p)**2;
    spill(x,y,11,17,.58);
    c.fillStyle='#ffe89e';
    c.beginPath(); c.ellipse(x,y,2,5,wind*.32,0,PI*2); c.fill();
  }
  c.restore();
  drawAsh(c,time,wind);
  spill(495+wind*38,785,368,53,.46*heat);
  spill(500+wind*55,968,421,118,.28*heat);
}

// Source dimensions include clear margins. Fit the measured silhouette
// inside 1000 x 920 and put the foot on the same tabletop at y=915.
// Each tuple is [left, top, right, bottom] in the original WebP.
const silhouettes = {
  opal:[39,87,1205,1214], paper:[49,138,1203,1193], linen:[169,23,1085,1235],
  mushroom:[45,57,1199,1216], stones:[72,58,1181,1210],
  edison:[363,6,888,1237], lantern:[320,10,929,1242], votive:[64,139,1187,1166],
  candle:[202,17,1051,1235], fireplace:[14,80,1240,1198],
  oldhouse:[89,34,1164,1218], cabin:[11,48,1243,1212], crystal:[95,7,1152,1246],
  moon:[61,18,1173,1239], crescent:[143,48,1085,1220],
  bunny:[280,9,939,1244], cat:[27,171,1217,1119], bear:[159,32,1026,1224],
  ghost:[117,113,1131,1169], toast:[99,56,1143,1211]
};

// Measure the interior at the centre of the elliptical rim and floor, excluding
// the thick foot. Source landmarks are in pixels, lamp coordinates in 1000x920.
const candleGlass = (() => {
  const [,top,,bottom]=silhouettes.candle;
  const scale=900/(bottom-top);
  const y=px=>915+(px-bottom)*scale;
  const rim=y(72), floor=y(1076);
  const level=fraction=>floor-(floor-rim)*fraction;
  const edge=level(.40), pool=level(.30);
  const wick=pool-(pool-edge)*(829-765)/(829-680);
  return {rim,floor,edge,pool,wick,tip:level(.80)};
})();

// Fit the wax shoulders and liquid pool independently. Snap shared edges to
// physical pixels so there is no hairline gap even on the tiny thumbnails.
function drawCandleGlass(ctx,image,x,y,scale) {
  const {rim,floor,edge,pool}=candleGlass;
  const rows=[[0,y],[72,rim],[680,edge],[829,pool],[1076,floor],
    [image.naturalHeight,y+image.naturalHeight*scale]];
  const unit=ctx.canvas.height/920;
  const snap=value=>Math.round(value*unit)/unit;
  const w=image.naturalWidth;
  for (let i=1;i<rows.length;i++) {
    const [from,a]=rows[i-1], [to,b]=rows[i];
    ctx.drawImage(image,0,from,w,to-from,x,snap(a),w*scale,snap(b)-snap(a));
  }
}

// Shift mostly the illuminated surfaces. Retain the grain and dark hardware.
// The original photographic warm finish needs no readback or processing.
function tintLamp(ctx,color) {
  if (color==='warm') return;
  const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
  const data=pixels.data;
  const gain=finishes[color][1].map((v,k)=>v/finishes.warm[1][k]-1);
  for(let i=0;i<data.length;i+=4) {
    if (!data[i+3]) continue;
    const light=Math.min(1,Math.max(0,(data[i+1]-65)/112));
    const mix=color==='cool' ? light*.75 : 0;
    const gray=(data[i]+data[i+1]+data[i+2])/3;
    for(let k=0;k<3;k++) {
      const value=data[i+k]*(1-mix)+gray*mix;
      data[i+k]=value*(1+gain[k]*light);
    }
  }
  ctx.putImageData(pixels,0,0);
}

function renderLamp(canvas,model,color,includeFlame=true) {
  const ctx=canvas.getContext('2d');
  const image=document.getElementById('art-'+model);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (!image.naturalWidth) {
    // During loading, the image load event will repaint the current selection.
    if (image.complete) {
      const fallback=ctx.createImageData(canvas.width,canvas.height);
      drawLamp(fallback.data,canvas.width,canvas.height,color);
      ctx.putImageData(fallback,0,0);
    }
    return;
  }
  const [left,top,right,bottom]=silhouettes[model];
  const scale=Math.min(980/(right-left),900/(bottom-top));
  ctx.save();
  ctx.scale(canvas.width/1000,canvas.height/920);
  ctx.imageSmoothingQuality='high';
  const x=500-(left+right)*scale/2, y=915-bottom*scale;
  if (model==='candle') drawCandleGlass(ctx,image,x,y,scale);
  else ctx.drawImage(image,x,y,image.naturalWidth*scale,image.naturalHeight*scale);
  tintLamp(ctx,color);
  // On the main lamp these run separately, leaving the product image still.
  if (includeFlame) flames[model]?.(ctx,0,color);
  ctx.restore();
}

// A fixed texture avoids shimmer when the window or the brightness changes.
function drawTable(canvas) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w,h);
  const {sin,cos} = Math;
  let seed=35;
  const noise=() => (seed=Math.imul(seed,16807)>>>0)/4294967296 - .5;
  for(let y=0;y<h;y++) {
    const grain = noise();
    for(let x=0;x<w;x++) {
      const a=x/w, b=y/h;
      const phase=490*Math.log(1+b)+5*sin(7*a+6*b)+2*cos(17*a+12*b)+.6*sin(40*a-15*b);
      const line=sin(phase)+.7*cos(2.1*phase+8*a)+.5*cos(3.7*phase);
      const value=line*11+noise()*33+grain*14;
      const i=(y*w+x)*4;
      image.data[i]=image.data[i+1]=image.data[i+2]=value>0 ? 255 : 0;
      image.data[i+3]=Math.abs(value);
    }
  }
  ctx.putImageData(image,0,0);
}
