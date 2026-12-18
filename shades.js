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

function drawFlame(ctx,time,color,roundCup=false) {
  const {lean,bend,height}=flamePose(time);
  const [edge,core]=finishes[color].map(v=>v.join(','));
  const tip=349-height*.79;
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
    // The curved bowl catches two slim reflections above the brass tea light.
    light(500+drift,640,412,360,edge,.58*energy);
    light(500+drift*.7,644,108,155,core,.45*energy);
    for (const side of [-1,1]) {
      const power=(.38+side*lean*.003)*energy;
      ctx.save();
      ctx.translate(500+side*399-drift*.43,607+side*bend*.58);
      ctx.rotate(side*.32);
      light(0,0,49,120,edge,power);
      light(0,0,12,81,core,power*1.44);
      light(18*side,5,5,68,core,power);
      ctx.restore();
      light(500+side*233+drift*.6,83,61,6,core,power*.73);
      light(500+side*244-drift,817,76,19,edge,power);
    }
    light(500+drift*.45,730,168,26,core,.51*energy);
    light(500+drift,812,40,82,edge,.45*energy);
    light(500+drift,881,108,12,core,.5*energy);
    light(500+drift*1.9,964,284,111,edge,.39*energy);
    ctx.globalCompositeOperation='source-over';
    // Map the flame's bright root to the photographed wick at (500,691).
    ctx.translate(500,691);
    ctx.scale(.62,.62);
    ctx.translate(-500,-321);
  } else {
    light(500+drift,263,283,257,edge,.36*energy);
    light(500+drift,259,108,162,edge,.43*energy);
    // Opposite walls of the curved glass catch different parts of the flame.
    for(const side of [-1,1]) {
      const x=500+side*256-drift*.54;
      const brightness=(.32+side*lean*.0028)*energy;
      light(x,265+side*bend,35,148,edge,brightness);
      light(x,265+side*bend,10,116,core,brightness*1.7);
      light(x+side*18,264,4,104,core,brightness*.94);
      light(x,85+side*4,57,6,core,brightness);
      // Narrow, reversed images of the flame in the two curved glass surfaces.
      ctx.save();
      ctx.translate(x,332+side*bend*.5);
      ctx.scale(.24,-.64);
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
      light(x-drift,725,39,132,edge,brightness*.64);
    }
    light(500+drift,447,157,25,edge,.48*energy);
    light(500+drift*.5,450,38,9,core,.66*energy);
    light(500+drift*1.2,662,86,160,edge,.19*energy);
    light(500+drift,879,80,9,core,.42*energy);
    light(500+drift*2.3,970,296,105,edge,.34*energy);
    ctx.globalCompositeOperation='source-over';
    light(500-lean*.74,443,40,10,'70,29,9',.48);
    light(500+lean*.48,449,15,9,core,.93);
  }
  ctx.beginPath();
  ctx.moveTo(499,349);
  ctx.bezierCurveTo(417,329,491+bend*1.8,tip+98,500+lean,tip);
  ctx.bezierCurveTo(507+lean,tip+85,586+bend,328,499,349);
  const flame=ctx.createLinearGradient(500,tip,500,349);
  for(const [at,tone] of [[0,'#ff9c3533'],[.17,'#ffca61ed'],[.43,'#fffddd'],[.7,'#fffef3'],[.87,'#fff2a6'],[.97,'#8181f7a8'],[1,'#5c84ed0a']])
    flame.addColorStop(at,tone);
  ctx.fillStyle=flame;
  ctx.fill();
  light(500+drift,258,31,71,'255,255,245',.85);
  light(500,338,23,32,'73,40,41',.73);
  light(500,321,12,11,'255,77,0',.92);
  ctx.restore();
}

// Share the same renderer between static thumbnails and the live overlay.
const flames = {
  candle: drawFlame,
  votive: (ctx,time,color) => drawFlame(ctx,time,color,true),
  fireplace: drawFireplace
};

const hearthOpening = 'M189 776V458C303 238 693 238 800 458V776Z';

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
  spill(500+wind*51,562,377,375,heat*.54);
  // Let the flames join into a continuous bed behind the front log.
  c.save();
  c.clip(new Path2D('M190 282H802V747L715 743L701 702L510 730L272 711L258 750L194 763Z'));
  c.globalCompositeOperation='screen';
  spill(508,655,321,166,.49);
  for(let i=0;i<9;i++) {
    const x=277+i*56;
    const t=time*(3.3+i*.173)+i*4.3;
    const h=[164,246,321,193,357,268,178,281,159][i]*(1+.14*sin(t)+.07*sin(t*2.36));
    const tip=wind*37+sin(t*.85)*32+12*sin(2.07*t)+(500-x)*.12;
    const curl=39*cos(t*.94)+19*sin(t*1.56);
    c.save();
    c.translate(x,734-15*sin(i*2.4));
    spill(0,-h*.33,122,h*.8,.12);
    for (const inner of [false,true]) {
      const w=(inner?33:64)*(1+.16*sin(t+.82));
      const rise=h*(inner ? .5+.13*sin(1.37*t) : 1);
      const g=c.createLinearGradient(0,25,0,-rise);
      g.addColorStop(0,'#f93c0300');
      g.addColorStop(.32,inner?'#fffcc9dc':'rgba('+edge+',.72)');
      g.addColorStop(.66,inner?'rgba('+core+',.49)':'#ff9322ad');
      g.addColorStop(1,inner?'#fff7b600':'#fa641410');
      c.fillStyle=g;
      c.beginPath();
      c.moveTo(0,16);
      c.bezierCurveTo(-w,13,-w+curl*.42,-rise*.25,curl-w*.61,-rise*.47);
      c.bezierCurveTo(curl-w*.32,-rise*.66,tip-w*.31,-rise*.77,tip,-rise);
      c.bezierCurveTo(tip-6,-rise*.74,curl+w*.67,-rise*.65,curl+w*.65,-rise*.47);
      c.bezierCurveTo(w+curl*.94,-rise*.28,w,20,0,16);
      c.fill();
      if(!inner) c.scale(.79,1);
    }
    c.restore();
  }
  c.restore();
  for(let i=0;i<16;i++) {
    const p=(time*(.33+i*.021)+i*.618)%1;
    const x=500+sin(i*13)*209+wind*p*33+15*sin(9*p+i);
    const y=665-p*(210+sin(i*7)*76+112);
    c.globalAlpha=sin(PI*p)**2;
    spill(x,y,13,21,.7);
    c.fillStyle='#ffe89e';
    c.beginPath(); c.ellipse(x,y,2,5,wind*.32,0,PI*2); c.fill();
  }
  c.restore();
  spill(495+wind*38,785,368,53,.46*heat);
  spill(500+wind*55,968,421,118,.28*heat);
}

// Source dimensions include clear margins. Fit the measured silhouette
// inside 1000 x 920 and put the foot on the same tabletop at y=915.
// Each tuple is [left, top, right, bottom] in the original WebP.
const silhouettes = {
  opal:[39,87,1205,1214], paper:[49,138,1203,1193], linen:[169,23,1085,1235],
  mushroom:[45,57,1199,1216], stones:[72,58,1181,1210],
  edison:[366,9,886,1237], lantern:[320,10,929,1242], votive:[64,139,1187,1166],
  candle:[209,25,1045,1233], fireplace:[16,84,1238,1198],
  oldhouse:[89,34,1164,1218], cabin:[11,48,1243,1212], crystal:[95,7,1152,1246],
  moon:[61,18,1173,1239], crescent:[143,48,1085,1220],
  bunny:[280,9,939,1244], cat:[27,171,1217,1119], ghost:[117,113,1131,1169],
  toast:[99,56,1143,1211], bear:[159,32,1026,1224]
};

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
  ctx.drawImage(image,500-(left+right)*scale/2,915-bottom*scale,
    image.naturalWidth*scale,image.naturalHeight*scale);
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
