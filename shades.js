'use strict';

// Keep the wick fixed while the rising flame bends at different heights.
function flamePose(time) {
  const {sin,cos} = Math;
  time *= .58;
  const draft = .47 + .21*sin(1.43*time) + .14*cos(2.91*time);
  return {
    lean: draft*(41*sin(3.1*time) + 19*sin(5.83*time+.4) + 9*cos(11.7*time)),
    bend: 10*sin(4.02*time+1.6) + 4*cos(8.1*time),
    height: 263 + 8*sin(4.9*time+1) + 4*cos(9.35*time) + 2*sin(15.4*time)
  };
}

// Measure the whole bowl, including its foot. The first few rows of the
// flame fade to transparent, so place its visible edge at two thirds.
const bowl = {top:19, bottom:915, wick:691, reflectionWidth:78};
function bowlTip(height) {
  return bowl.bottom-(bowl.bottom-bowl.top)*2/3-(height-263);
}

// Warp a copy of each flame row along the glass before compositing it.
// Reuse the buffers to avoid hundreds of Canvas draw calls per frame.
function curvedFlame(side,start,length) {
  const {width,height,data}=wickField.pixels;
  const pad=width;
  const {canvas,ctx,pixels}=wickField.reflection ??= createFlameField(width+2*pad,height);
  const source=new Uint32Array(data.buffer);
  const target=new Uint32Array(pixels.data.buffer);
  target.fill(0);
  for(let row=0;row<height;row++) {
    const y=start+length*(1-(row+.5)/height);
    const arc=side*(y-513)**2/510;
    const offset=pad+Math.round(arc*width/bowl.reflectionWidth);
    target.set(source.subarray(row*width,(row+1)*width),row*canvas.width+offset);
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function bowlReflections(ctx,light,edge,core,energy,{lean,bend},h) {
  const shift=lean*.32+bend*.27;
  for (const side of [-1,1]) {
    const power=energy*(.79+side*lean*.0027);
    const length=h*(.56+side*.014)+side*bend*.45;
    const start=430+side*shift*.48;
    const x=500+side*396-shift;
    light(x,start+78,88,180,edge,power*.53);
    light(x,start+79,43,122,'255,150,38',power*.55);
    // Flip both axes. The outer interface adds a dimmer, offset glint.
    const curved=curvedFlame(side,start,length);
    const width=bowl.reflectionWidth*3;
    ctx.save();
    ctx.translate(x,start+length);
    ctx.scale(-1,-1);
    ctx.globalAlpha=power*.76;
    ctx.drawImage(curved,-width/2,0,width,length);
    ctx.globalAlpha=power*.28;
    ctx.drawImage(curved,-width/2-side*21,0,width,length);
    ctx.restore();
    light(500+side*200+shift,86,78,7,core,power*.62);
    light(500+side*244-shift,817,86,21,edge,power*.69);
  }
}

// Feed a single flame from a fixed wick. Heat rises through a much gentler
// flow than the hearth. The base stays blue and the upper edge thins to gold.
let wickField;
function wickTexture(time,{lean,bend,height}) {
  const {canvas,ctx,pixels,noise}=wickField ??= createFlameField(120,216);
  const {width, height:rows, data}=pixels;
  const tick=time*28;
  let index=0;
  for(let row=0;row<rows;row++) {
    const rise=1-(row+.5)/rows;
    const y=row*.43+tick;
    const draft=noise(52+time*2,y);
    const axis=lean*.89*rise*rise+bend*Math.sin(rise*Math.PI)*.67+
      draft*rise*rise*13;
    const radius=83*Math.sqrt(rise)*(1-rise)**1.04*(263/height);
    const blue=Math.max(0,1-6.9*rise);
    const taper=Math.min(1,rise*13,(1-rise)*5.6);
    for(let col=0;col<width;col++) {
      const x=(col+.5-width/2)*1.4-axis;
      const curl=noise(x*.54+102,y*.74+draft*4);
      const fine=noise(x*1.5+draft*9,y*1.8+curl*7);
      const flow=curl*.19+fine*.09+draft*.09;
      const distance=Math.abs(x+rise*rise*flow*17);
      const body=radius*(1+flow*(.3+rise))-distance;
      const heat=Math.min(1,Math.max(0,body/24+.39-rise*.47+flow*.48));
      const intensity=Math.min(1,Math.max(0,body/16+.42));
      const shadow=Math.max(0,1-rise*5-distance/14);
      data[index++]=255-197*blue;
      data[index++]=127+135*Math.sqrt(heat)+flow*30-155*blue;
      data[index++]=44+204*heat*heat+blue*100;
      data[index++]=255*taper*intensity*(1-.37*blue)*(1-shadow);
    }
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function candleTip(height) {
  // A gentle variation around 80% of the inside height.
  return candleGlass.tip-(height-263)*.86;
}

// Restrict moving light to the glass, including its transparent interior.
// The WebP alpha alone would hide the flame behind the clear parts.
const glassOutline = {
  votive:'M223 60 Q500 -12 777 60 C917 234 981 400 981 515 C981 766 785 909 500 909 C215 909 19 766 19 515 C19 400 83 234 223 60Z',
  candle:'M196 52 Q500 -12 804 52 V865 Q784 910 500 910 Q216 910 196 865Z'
};
function drawFlame(ctx,time,color,roundCup,black) {
  const pose=flamePose(time);
  const {lean,bend,height}=pose;
  const [edge,core]=finishes[color].map(v=>v.join(','));
  const drift=lean*.38+bend*.53;
  const energy=.88+.043*Math.sin(time*2.23)+.024*Math.sin(time*4.11+2);
  const texture=wickTexture(time,pose);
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
  if (black) ctx.clip(new Path2D(roundCup ? glassOutline.votive : glassOutline.candle));
  ctx.globalCompositeOperation='lighter';
  const wick=roundCup ? bowl.wick : candleGlass.wick;
  const tip=roundCup ? bowlTip(height) : candleTip(height);
  // Allow for the faint first 2% of the larger, tapered flame.
  const h=(23+wick-tip)/(roundCup ? .98 : 1);
  const center=wick*.6+tip*.4;
  if (roundCup) {
    light(500+drift,center,402,389,edge,.56*energy);
    light(500+drift,center,191,308,'255,134,26',.59*energy);
    light(500+drift,center+28,109,242,core,.46*energy);
    bowlReflections(ctx,light,edge,core,energy,pose,h);
    light(500+drift*.45,730,168,26,core,.61*energy);
    light(500+drift,812,43,82,edge,.49*energy);
    light(500+drift,881,108,12,core,.56*energy);
    if (!black) {
      light(500+drift*1.9,964,284,111,edge,.39*energy);
      light(500+drift,952,69,75,core,.26*energy);
    }
    ctx.globalCompositeOperation='source-over';
    ctx.translate(500,wick);
    ctx.scale(1.58,1);
  } else {
    const {pool}=candleGlass;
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
      ctx.scale(-.34,-.88);
      ctx.globalAlpha=brightness*.71;
      ctx.drawImage(texture,-84,0,168,height*.89);
      ctx.restore();
      light(x-drift,747,39,93,edge,brightness*.64);
    }
    light(500+drift,pool,163,24,edge,.46*energy);
    light(500+drift*.5,pool+4,46,9,core,.71*energy);
    light(500+drift*1.2,721,86,125,edge,.19*energy);
    light(500+drift,879,80,9,core,.42*energy);
    if (!black) light(500+drift*2.3,970,296,105,edge,.34*energy);
    ctx.globalCompositeOperation='source-over';
    light(500-lean*.63,pool,34,6,'70,29,9',.36);
    light(500+lean*.48,pool+5,15,7,core,.93);
    ctx.translate(501,wick);
    ctx.scale(1.36,1);
  }
  ctx.drawImage(texture,-84,23-h,168,h);
  light(0,9,16,26,'73,40,41',.72);
  light(0,0,8,7,'255,94,10',.98);
  ctx.restore();
}

// Share the same renderer between static thumbnails and the live overlay.
const flames = {
  candle: (ctx,time,color,black) => drawFlame(ctx,time,color,false,black),
  votive: (ctx,time,color,black) => drawFlame(ctx,time,color,true,black),
  fireplace: drawFireplace
};

const hearthOpening = 'M189 776V458C303 238 693 238 800 458V776Z';
const rearLogOutline = 'M185 283H805V707L748 684L743 579Q741 546 708 530L527 596L520 576L303 565Q281 576 284 625L185 710Z';

const ashCount=16;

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
    size:2.4+.85*cos(phase*3),
    alpha:sin(PI*p)*(.63+.21*cos(phase+19*p)),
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

// All three fires sample the same seamless tile at different speeds.
function createTurbulence() {
  const tile=new Float32Array(256*256);
  let seed=137;
  for(let step=32;step>=1;step/=2) {
    const side=256/step;
    const knots=Float32Array.from({length:side*side},
      ()=>((seed=Math.imul(seed,16807)) / 2147483648));
    for(let y=0;y<256;y++) {
      const a=(y/step|0)*side, b=(a+side)%knots.length;
      const v=(y%step)/step, fy=v*v*(3-2*v);
      for(let x=0;x<256;x++) {
        const l=x/step|0, r=(l+1)%side;
        const u=(x%step)/step, fx=u*u*(3-2*u);
        const top=knots[a+l]*(1-fx)+knots[a+r]*fx;
        const bottom=knots[b+l]*(1-fx)+knots[b+r]*fx;
        tile[y*256+x]+=(top*(1-fy)+bottom*fy)*step/32;
      }
    }
  }
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y);
    const a=(j&255)*256, b=((j+1)&255)*256, l=i&255, r=(i+1)&255;
    x-=i; y-=j;
    return (tile[a+l]*(1-x)+tile[a+r]*x)*(1-y)+(tile[b+l]*(1-x)+tile[b+r]*x)*y;
  }
  return noise;
}

let turbulence;
function createFlameField(width,height) {
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(width,height);
  const noise=turbulence ??= createTurbulence();
  return {canvas,ctx,pixels,noise};
}

let hearthField;
function paintFire(c,time,wind,color,front) {
  const {canvas,ctx,pixels,noise}=hearthField ??= createFlameField(256,144);
  const {width,height,data}=pixels;
  const [edge,core]=finishes[color];
  const offset=front ? 117 : 0;
  const tick=time*(front ? 51 : 61);
  const pulse=.045*Math.sin(3.4*time+offset)+.025*Math.sin(6.71*time);
  let index=0;
  for(let row=0;row<height;row++) {
    const rise=1-row/height;
    const y=row*.8+tick;
    const drift=wind*rise*15;
    const twist=y*.83+time*3.1+offset;
    const cooling=rise*(front ? 1.24 : 1.48);
    for(let col=0;col<width;col++) {
      const bend=noise(col*.54+offset,twist);
      const x=col+drift+bend*(6+rise*27);
      const fuel=noise(x*1.52+offset,y*.44+time*4+10*bend);
      const wisps=noise(x*3.25+offset,y*1.21+fuel*13);
      // A broad bed behind the logs and smaller jets through the gaps.
      const radius=Math.abs((x-128)/128);
      const plume=front ? Math.abs(x-125)/160 : radius*radius;
      const heat=.72+pulse-cooling-plume*.5+
        fuel*.41+wisps*.14+bend*.10;
      const opacity=Math.min(1,Math.max(0,heat*4.35+.16),row*.15,
        (height-row)*.06,col*.045,(width-col)*.045);
      const hot=Math.min(1,Math.max(0,heat*(front ? 1.27 : 1.45)));
      data[index++]=255-(255-edge[0])*(1-hot);
      data[index++]=53+(edge[1]-53)*Math.min(1,hot*2)+
        (core[1]-edge[1])*Math.max(0,hot*2-1);
      data[index++]=10+(core[2]-10)*hot*hot*hot;
      data[index++]=opacity*(front ? 214 : 253);
    }
  }
  ctx.putImageData(pixels,0,0);
  if(front) c.drawImage(canvas,256,406,478,283);
  else c.drawImage(canvas,200,269,600,420);
}

// Short, irregular groups of glowing cinders. Slowing the ascent leaves
// time to cool from gold through red to darkness in front of the arch.
function cinderFlight(i,time) {
  const {sin,cos}=Math;
  const cycle=Math.floor(time/8);
  const start=cycle*8+.85+.72*sin(3.8*cycle)+i*.29;
  const p=(time-start)/(3.8+.32*i);
  if(p<=0 || p>=1 || (i===2 && cycle%2)) return null;
  const phase=cycle*13.1+i*3.7;
  const cool=Math.max(0,(p-.4)/.6);
  return {
    x:490+155*sin(phase+1)+p*91*cos(phase)+p*36*sin(phase+8*p),
    y:620-(508+65*cos(phase))*(1-(1-p)**1.54)+6*sin(phase+16*p),
    angle:.56*sin(phase+10*p),
    glow:Math.min(1,p*6)*(1-cool*cool*(3-2*cool))
  };
}

function drawCinders(c,time) {
  for(let i=0;i<3;i++) {
    const particle=cinderFlight(i,time);
    if(!particle) continue;
    const {x,y,angle,glow}=particle;
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.globalAlpha=glow;
    const halo=c.createRadialGradient(0,0,0,0,0,17);
    halo.addColorStop(0,'#ff9c24f0');
    halo.addColorStop(.33,'#ff4c0690');
    halo.addColorStop(1,'#ff360000');
    c.fillStyle=halo;
    c.fillRect(-17,-17,34,34);
    c.fillStyle='rgb(255,'+(47+181*glow)+','+100*glow*glow+')';
    c.beginPath();
    c.ellipse(0,0,1.6+glow,2+3*glow,0,0,Math.PI*2);
    c.fill();
    c.restore();
  }
}

function drawFireplace(c,time,color,black) {
  const {sin,cos}=Math;
  const [edge]=finishes[color];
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
  spill(237,591,71,234,heat*.23-wind*.07);
  spill(756,583,70,234,heat*.23+wind*.07);
  spill(500+wind*51,510,377,339,heat*.36);
  // Follow the upper edges of the two middle logs, leaving the front row
  // visible. The V in the centre lets light through to the coals below.
  c.save();
  c.clip(new Path2D('M190 280H802V708L770 700L766 646L751 625L534 642L522 692L467 668L400 648L253 615L232 631L215 685L190 706Z'));
  c.save();
  c.clip(new Path2D(rearLogOutline));
  paintFire(c,time,wind,color,false);
  c.restore();
  c.globalCompositeOperation='screen';
  paintFire(c,time,wind,color,true);
  c.restore();
  // Thin pools of firelight between the overlapping logs.
  spill(490+wind*12,692,126,32,heat*.56);
  spill(392,649,72,19,heat*.37);
  spill(640,697,82,15,heat*.49);
  spill(502+wind*28,755,245,34,heat*.34);
  c.restore();
  drawAsh(c,time,wind);
  drawCinders(c,time);
  spill(495+wind*38,785,368,53,.46*heat);
  if (!black) spill(500+wind*55,968,421,118,.28*heat);
}

// Source dimensions include clear margins. Fit the measured silhouette
// inside 1000 x 920 and put the foot on the same tabletop at y=915.
// Each tuple is [left, top, right, bottom] in the original WebP.
const silhouettes = {
  opal:[39,87,1205,1214], paper:[49,138,1203,1193], linen:[169,23,1085,1235],
  mushroom:[45,57,1199,1216], stones:[167,5,1053,1248],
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
