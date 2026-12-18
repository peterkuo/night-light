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

function drawFlame(ctx,time,color) {
  const {lean,bend,height}=flamePose(time);
  const [edge,core]=finishes[color].map(v=>v.join(','));
  const tip=456-height;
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
  light(500+drift,328,305,285,edge,.36*energy);
  light(500+drift,343,114,179,edge,.43*energy);
  // Opposite walls of the curved glass catch different parts of the flame.
  for(const side of [-1,1]) {
    const x=500+side*296-drift*.54;
    const brightness=(.32+side*lean*.0028)*energy;
    light(x,344+side*bend,35,148,edge,brightness);
    light(x,345+side*bend,10,116,core,brightness*1.7);
    light(x+side*18,344,4,104,core,brightness*.94);
    light(x,138+side*4,57,6,core,brightness);
    // Narrow, reversed images of the flame in the two curved glass surfaces.
    ctx.save();
    ctx.translate(x,411+side*bend*.5);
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
  light(500+drift,502,157,25,edge,.48*energy);
  light(500+drift*.5,513,38,9,core,.66*energy);
  light(500+drift*1.2,662,86,160,edge,.19*energy);
  light(500+drift,882,80,9,core,.42*energy);
  light(500+drift*2.3,970,296,105,edge,.34*energy);
  ctx.globalCompositeOperation='source-over';
  light(500-lean*.74,488,40,10,'70,29,9',.48);
  light(500+lean*.48,491,15,9,core,.93);
  ctx.beginPath();
  ctx.moveTo(499,454);
  ctx.bezierCurveTo(408,432,491+bend*1.8,tip+98,500+lean,tip);
  ctx.bezierCurveTo(507+lean,tip+85,592+bend,427,499,454);
  const flame=ctx.createLinearGradient(500,tip,500,455);
  for(const [at,tone] of [[0,'#ff9c3533'],[.17,'#ffca61ed'],[.43,'#fffddd'],[.7,'#fffef3'],[.87,'#fff2a6'],[.97,'#8181f7a8'],[1,'#5c84ed0a']])
    flame.addColorStop(at,tone);
  ctx.fillStyle=flame;
  ctx.fill();
  light(500+drift,353,34,89,'255,255,245',.9);
  light(501,435,28,44,'73,40,41',.74);
  ctx.beginPath();
  ctx.moveTo(501,475);
  ctx.quadraticCurveTo(505,444,490,424);
  ctx.lineCap='round';
  ctx.lineWidth=8;
  ctx.strokeStyle='#381c13';
  ctx.stroke();
  light(490,423,10,10,'255,77,0',.93);
  ctx.restore();
}

const hearthOpening = 'M193 802V420C193 170 807 170 807 420V802Z';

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
  c.clip(new Path2D('M198 235H802V728Q742 758 693 751Q690 717 670 717L343 704Q310 704 309 739Q248 706 198 727Z'));
  c.globalCompositeOperation='screen';
  spill(508,655,321,166,.49);
  for(let i=0;i<9;i++) {
    const x=277+i*56;
    const t=time*(3.3+i*.173)+i*4.3;
    const h=[164,246,321,193,357,268,178,281,159][i]*(1+.14*sin(t)+.07*sin(t*2.36));
    const tip=wind*37+sin(t*.85)*32+12*sin(2.07*t)+(500-x)*.12;
    const curl=39*cos(t*.94)+19*sin(t*1.56);
    c.save();
    c.translate(x,718-23*sin(i*2.4));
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
  spill(495+wind*38,795,368,53,.46*heat);
  spill(500+wind*55,968,421,118,.28*heat);
}

// Main lamp and thumbnails share a 1000 × 920 drawing surface and contact line.
function renderLamp(canvas, model, color, includeFlame=true) {
  const c = canvas.getContext('2d');
  const size = canvas.width;
  const [edge, core] = finishes[color];
  const {sin, cos, PI} = Math;
  const rgb = (v, a=1) => 'rgba(' + v.join(',') + ',' + a + ')';
  const rim = rgb(edge), milk = rgb(core);
  const tint = (f, a=1) => rgb(edge.map(channel => Math.round(channel*f)),a);
  let seed = 47;
  const random = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
  c.clearRect(0,0,size,canvas.height);
  if (model === 'opal') {
    const image = c.createImageData(size,canvas.height);
    drawLamp(image.data,size,canvas.height,color);
    c.putImageData(image,0,0);
    return;
  }
  c.save();
  c.scale(size/1000, size/1000);
  function stops(g, colors) {
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const across = (x,w,...colors) => stops(c.createLinearGradient(x,0,x+w,0),colors);
  const down = (y,h,...colors) => stops(c.createLinearGradient(0,y,0,y+h),colors);
  const glow = (x,y,r,...colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  function shape(path, fill) {
    c.fillStyle = fill;
    c.fill(new Path2D(path));
  }
  function oval(x,y,rx,ry,fill) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,2*PI);
    c.fillStyle = fill;
    c.fill();
  }
  const bronze = (x,w) => across(x,w,'#3b2116','#b57e46','#ffe4a7','#a7703b','#61361c','#402719','#986838');
  function foot(y,r,h,metal=false) {
    const fill = metal ? bronze(500-r,2*r)
      : across(500-r,2*r,'#3e2419','#91603c','#ba8151','#935f38','#693c22','#372016');
    const end = y+h;
    const path = new Path2D('M'+(500-r)+' '+y+'h'+(2*r)+'v'+h+
      'c0 35 '+(-2*r)+' 35 '+(-2*r)+' 0Z');
    c.fillStyle = fill;
    c.fill(path);
    c.save();
    c.clip(path);
    for (let i=0;i<h+50;i++) {
      c.strokeStyle = random()>.48 ? '#27140731' : '#ffeac121';
      c.lineWidth = random()*2;
      c.beginPath();
      c.ellipse(500,y-30+i*1.5,r*1.09,33,0,0,PI);
      c.stroke();
    }
    c.fillStyle = down(y,h+25,'#241305a1','#ffda920d','#2a12046b');
    c.fillRect(0,y,1000,h+30);
    c.restore();
    oval(500,y,r,26,down(y-26,52,'#432308',tint(.85),'#6b4227'));
    oval(500,y,r*.92,22,tint(.37));
    oval(500,end-6,6,5,milk);
  }

  function moon() {
    foot(811,249,78);
    // Build a multi-scale relief map once per render. Displace the flat maria
    // and sample their edges through the relief to avoid hard painted outlines.
    const n = Math.min(800,Math.round(size*.84));
    function surface(side) {
      const tile=document.createElement('canvas');
      tile.width=tile.height=side;
      return tile.getContext('2d');
    }
    const basin=surface(n);
    basin.scale(n/840,n/840);
    basin.fill(new Path2D('M50 210 Q76 157 144 171 C176 93 305 74 362 149 Q422 190 379 262 C369 354 246 291 247 392 Q277 448 223 480 Q157 483 161 558 Q132 585 92 502 L47 399 Q12 274 50 210Z M354 399 Q324 385 294 422 Q302 467 309 504 Q417 503 399 461Z M464 162 Q516 135 564 188 Q604 218 570 259 Q642 259 636 328 Q661 336 691 323 Q746 338 725 392 Q707 413 653 405 Q658 474 604 470 L568 418 Q515 433 525 363 L497 320 Q436 305 426 238 Q394 187 464 162Z M671 207 Q690 170 736 190 Q775 219 747 249 Q696 260 675 234Z M498 527 Q536 501 551 545 Q529 601 488 562Z'));
    const mask=basin.getImageData(0,0,n,n).data;
    const relief=surface(n);
    relief.fillStyle='#808080';
    relief.fillRect(0,0,n,n);
    for(let scale=9;scale<n*1.25;scale*=2) {
      const noise=surface(scale);
      const tile=noise.createImageData(scale,scale);
      for(let i=0;i<tile.data.length;i+=4) {
        tile.data[i]=random()*255;
        tile.data[i+1]=random()*255;
        tile.data[i+2]=random()*255;
        tile.data[i+3]=255;
      }
      noise.putImageData(tile,0,0);
      relief.globalAlpha=.22;
      relief.drawImage(noise.canvas,0,0,n,n);
    }
    const map=relief.getImageData(0,0,n,n);
    const pixels=map.data;
    const clamp=v=>Math.min(n-1,Math.max(0,Math.round(v)));
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=(y*n+x)*4;
      const dx=(x+.5)*2/n-1, dy=(y+.5)*2/n-1;
      const z=Math.sqrt(Math.max(0,1-dx*dx-dy*dy));
      const px=clamp(x+(pixels[i]-128)*n*.001);
      const py=clamp(y+(pixels[i+1]-128)*n*.001);
      const sea=mask[(py*n+px)*4+3]/255;
      const detail=(pixels[i+2]-128)*.46+(pixels[i]-128)*.19;
      const falloff=.09+.99*z-.12*dx-.09*dy;
      for(let k=0;k<3;k++) {
        const luminous=edge[k]+(core[k]-edge[k])*falloff;
        pixels[i+k]=luminous*(1-sea*.176)+detail*(1.2-.33*sea);
      }
    }
    relief.putImageData(map,0,0);
    c.save();
    oval(500,425,416,416,milk);
    c.clip();
    c.drawImage(relief.canvas,84,9,832,832);
    // Crater rims, ejecta and long Tycho rays merge into the frosted surface.
    for (const [x,y,r] of [[434,696,13],[291,372,10],[547,454,7]]) {
      for(let j=0;j<100;j++){
        const a=random()*2*PI, d=(.45+random()**3*29)*r;
        const ex=x+cos(a)*d, ey=y+sin(a)*d;
        const fade=c.createLinearGradient(x,y,ex,ey);
        fade.addColorStop(0,'#ffffe561');
        fade.addColorStop(1,'#ffffe500');
        outline('M'+x+' '+y+'L'+ex+' '+ey,fade,random()*4);
      }
      oval(x,y,r,r,'#fffde480');
      oval(x,y,r*.67,r*.67,'#9a622e4a');
    }
    for(let i=0;i<2100;i++) {
      const x=81+random()*838, y=random()*850;
      const r=.45+random()**15*8;
      oval(x,y,r,r,down(y-r,2*r,'#74452034','#fff0','#fffde475'));
    }
    oval(500,425,416,416,glow(500,425,417,'#fff0','#fff0','#fff0','#fff0','#fff0',rgb(core,.47)));
    c.restore();
    oval(500,839,154,9,'#46251140');
  }

  function mushroom() {
    const body='M379 405 C401 565 336 705 300 826 Q268 915 500 915 Q732 915 700 826 C664 705 599 565 621 405Z';
    shape(body,across(291,418,tint(.38),rim,milk,tint(.86),tint(.37)));
    shape(body,down(473,440,'#4817029c','#ffdfaa0a','#5f39191c','#32170688'));
    oval(500,470,486,88,down(382,176,tint(.72),milk,milk,rim));
    shape('M14 470 C14 -102 986 -102 986 470 C986 560 14 560 14 470',
      glow(446,410,556,'#fffcea',milk,milk,rim,tint(.75)));
    oval(500,478,477,49,down(429,98,rgb(core,0),rgb(core,.36),'#fff6d396'));
    oval(500,839,8,8,milk);
  }

  function paper() {
    foot(812,218,77);
    oval(500,61,153,36,bronze(347,306));
    const shell = new Path2D('M351 58 C-130 185 19 769 356 837 Q500 865 644 837 C981 769 1130 185 649 58 Q500 35 351 58');
    c.fillStyle = glow(500,423,474,milk,milk,rim,tint(.68));
    c.fill(shell);
    c.save();
    c.clip(shell);
    for(let y=32;y<855;y+=21) {
      c.beginPath();
      c.ellipse(500,y,486,43,0,0,PI);
      c.lineWidth=4;
      c.strokeStyle=tint(.42,.34);
      c.stroke();
      c.translate(0,3);
      c.strokeStyle=rgb(core,.43);
      c.lineWidth=2;
      c.stroke();
      c.translate(0,-3);
    }
    for(let i=0;i<4800;i++) {
      c.fillStyle=random()>.5?'#fff5d02b':'#60341015';
      c.fillRect(random()*1000,random()*860,1+random()*14,1+random()*2);
    }
    c.restore();
  }

  function linen() {
    foot(848,282,41,true);
    shape('M469 449H531V748Q531 790 657 844Q667 874 500 874Q333 874 343 844Q469 790 469 748Z',bronze(413,174));
    oval(500,679,71,71,glow(471,645,105,'#fffadb','#d59a54','#532b13','#97633e'));
    oval(500,499,455,45,tint(.84));
    const cover=new Path2D('M206 52 Q500 19 794 52 L955 499 Q500 574 45 499Z');
    c.fillStyle=glow(500,370,498,milk,milk,rim,tint(.76));
    c.fill(cover);
    c.save();
    c.clip(cover);
    for(let i=-27;i<27;i++) {
      const x1=sin(i*PI/54), x2=sin((i+1)*PI/54);
      c.beginPath();
      c.moveTo(500+280*x1,0);
      c.lineTo(500+280*x2,0);
      c.lineTo(500+480*x2,570);
      c.lineTo(500+480*x1,570);
      c.fillStyle=i%2 ? '#77380e27' : '#fff6ba2b';
      c.fill();
    }
    c.strokeStyle=tint(.43,.54);
    c.lineWidth=22;
    c.stroke(cover);
    c.restore();
  }

  function candle() {
    // Tall, slightly tapered vessel. The flame sits behind the clear upper wall.
    const vessel='M134 103 C134 17 866 17 866 103 L828 834 C824 939 176 939 172 834Z';
    shape(vessel,across(134,732,'#ffdfad7a','#25130a89','#f9e7ca21','#37190533','#ffefd716','#3c231994','#ffddb09c'));
    outline(vessel,'#fff5d789',5);
    oval(500,103,366,65,down(38,130,'#4c2d21ae','#24150836','#ffda933b'));
    c.lineWidth=9;
    c.strokeStyle='#fff2c1be';
    c.stroke();
    oval(500,104,348,55,'#27160835');
    c.strokeStyle='#4c240bc4';
    c.lineWidth=4;
    c.stroke();
    shape('M186 478L204 811C210 897 790 897 796 811L814 478Z',
      across(186,628,tint(.55),rim,milk,milk,rim,tint(.5)));
    shape('M186 478L204 811C210 897 790 897 796 811L814 478Z',
      down(478,406,rgb(core,.63),rgb(edge,.24),tint(.54,.3),tint(.28,.64)));
    oval(500,478,314,55,down(423,110,rim,milk,milk,rim));
    oval(500,477,218,37,glow(500,456,216,'#fffef0',milk,rim));
    oval(500,477,90,19,glow(500,476,92,tint(.63),rim,rgb(core,.5)));
    outline('M501 477Q505 444 490 424','#432012',9);
    // Thick glass foot and curved reflections along the inside wall.
    shape('M172 805C179 897 821 897 828 805L825 842C810 941 190 941 175 842Z',
      down(805,110,'#2f150774','#ffe6b289','#391907b0','#ffefbfad'));
    outline('M181 833 C206 914 794 914 819 833','#ffedc6ab',6);
    outline('M140 104 C145 178 855 178 860 104','#fff6d87a',6);
    for(const side of [1,-1]) {
      c.save();
      if (side<0) {c.translate(1000,0); c.scale(-1,1);}
      shape('M152 111 Q154 126 181 136 L212 846 Q200 839 188 817Z',
        down(110,730,'#fffbea85','#ffffe829','#fff7da82','#fff7d431'));
      shape('M195 146L207 150L234 765L224 723Z','#fff9e957');
      shape('M250 157 L277 162 L296 386 L262 442Z',down(155,280,'#fffad147','#fffadc00'));
      outline('M163 90Q194 53 365 47','#fff6dfc9',6);
      c.restore();
    }
    if (includeFlame) drawFlame(c,0,color);
  }

  function outline(path, stroke, width) {
    c.strokeStyle=stroke;
    c.lineWidth=width;
    c.lineCap='round';
    c.lineJoin='round';
    c.stroke(new Path2D(path));
  }

  function star(x,y,r,fill) {
    const points=Array.from({length:10},(_,i)=>{
      const angle=i*PI/5-PI/2;
      const radius=r*(i%2 ? .57 : 1.12);
      return [x+radius*cos(angle),y+radius*sin(angle)];
    });
    const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    c.beginPath();
    c.moveTo(...mid(points[9],points[0]));
    points.forEach((p,i)=>c.quadraticCurveTo(...p,...mid(p,points[(i+1)%10])));
    c.closePath();
    c.fillStyle=fill;
    c.fill();
  }

  function crescent() {
    foot(807,315,82);
    const arc='M592 45 C199 8 17 470 254 719 C437 916 772 854 889 591 Q912 544 866 570 C465 806 202 268 602 82 Q646 59 592 45Z';
    shape(arc,glow(430,464,462,milk,milk,rim,tint(.57)));
    outline(arc,rgb(core,.58),8);
    outline('M591 85 C217 265 469 789 862 572',tint(.65,.52),9);
    outline('M590 71 V292',bronze(587,6),6);
    oval(590,290,13,16,bronze(577,26));
    oval(590,397,209,209,glow(590,397,209,rgb(edge,.7),rgb(edge,0)));
    star(590,404,125,tint(.54));
    star(590,398,121,glow(590,398,121,'#fffce4',milk,rim));
    oval(560,364,30,17,'#fffceb6b');
    outline('M192 360 C210 223 328 110 426 91','#fffbe4a1',13);
  }

  function edison() {
    // Tall pear-shaped glass with a short cylindrical neck and a turned walnut plinth.
    const bulb='M405 671 C405 536 269 391 255 254 C240 111 345 26 478 23 Q500 9 522 23 C655 26 760 111 745 254 C731 391 595 536 595 671 Q500 695 405 671Z';
    const brass=(x,w)=>across(x,w,'#251309','#895323','#e1ac66','#fff5c5','#bc7635','#5e351a','#311b0d','#aa6f37','#6a381a','#281508');
    foot(821,292,68);
    oval(500,820,256,23,glow(500,814,259,'#140a06','#221205','#673518'));
    shape(bulb,down(22,670,'#190d05cc','#56270ac7','#6f380f85','#1e1008df'));
    c.save();
    c.clip(new Path2D(bulb));
    shape(bulb,across(255,490,'#fff7da51','#10080739','#3c150644','#febe6633','#511d0048','#25110663','#fff5c846'));
    oval(500,342,245,330,glow(500,348,253,rgb(edge,.53),tint(.86,.31),'#d7670000'));
    // Glass stem, feedthrough wires and the two tiny support rings.
    shape('M419 679 Q468 610 469 567 L474 507 Q500 481 526 507 L531 567 Q532 610 581 679Z',
      across(453,98,'#26150898','#ffd08d9b','#4515006b','#ffb64840','#4d2a0be0','#ffdbac9c','#2a1408'));
    outline('M442 665 Q480 578 478 511 M559 665 Q525 580 522 511','#fff1c790',3);
    outline('M500 540V152','#311b0faa',13);
    outline('M497 540V148','#ffdf9699',4);
    for(const y of [151,502]) {
      oval(500,y,18,10,brass(482,36));
      oval(500,y-3,15,4,'#fff3b099');
    }
    // Fine hairpins wrap around the stem in perspective. The rear wires are dimmer.
    for (const rear of [true,false]) {
      const points=[];
      for(let i=0;i<=8;i++) {
        const phi=(i+.65+(rear ? .48 : 0))*PI/9.3;
        const depth=sin(phi)*(rear?-1:1);
        const x=500-(i%2 ? 107 : 120)*cos(phi);
        const y=(i%2 ? 172 : 481)+depth*24;
        points.push([x,y]);
        outline('M500 '+(i%2 ? 151 : 502)+' L'+x+' '+y,'#230f05a8',2.7);
        oval(x,y,3.7,4.2,'#392112');
      }
      const wire=new Path2D();
      points.forEach(([x,y],i)=>{
        if (i===0) wire.moveTo(x,y);
        else {
          const [px,py]=points[i-1];
          wire.bezierCurveTo(px+(x-px)*.2,py*.7+y*.3,px+(x-px)*.8,py*.3+y*.7,x,y);
        }
      });
      c.lineJoin='round';
      c.globalAlpha=rear ? .44 : 1;
      c.globalCompositeOperation='lighter';
      for(const [width,opacity] of [[58,.019],[28,.043],[14,.075],[8,.14],[4,.47],[1.85,1]]) {
        c.strokeStyle=width<2 ? milk : rgb(edge,opacity);
        c.lineWidth=width;
        c.stroke(wire);
      }
      c.globalCompositeOperation='source-over';
      c.globalAlpha=1;
    }
    // Warm contact points on the supports and stray reflections in the envelope.
    for (const x of [386,614]) {
      oval(x,478,21,21,glow(x,478,21,rgb(core,.53),rgb(edge,0)));
      oval(x,479,3,3,milk);
    }
    outline('M468 665Q472 566 382 483 M532 665Q528 566 618 483','#271304',4);
    outline('M466 661Q470 566 380 482 M534 661Q530 566 620 482','#f7c38585',1.5);
    // Tapered softbox reflections and narrow secondary glints, following the bulb.
    for (const side of [-1,1]) {
      c.save();
      if(side===1) { c.translate(1000,0); c.scale(-1,1); c.globalAlpha=.45; }
      shape('M274 241 C268 150 327 66 413 52 Q321 114 309 204Z',down(45,206,'#fff8e019','#fff7d984','#ffffff19'));
      shape('M282 277 Q292 352 370 484 Q323 385 310 302Z',across(284,62,'#fff4c459','#fff6d800'));
      outline('M266 244 C251 138 338 37 463 33','#fff7d9a8',3);
      outline('M304 385 Q406 564 413 651','#ffce815e',4);
      outline('M426 629Q420 582 385 501','#fff0c07a',2.5);
      c.restore();
    }
    c.restore();
    outline(bulb,'#ffeab678',3);
    // Threaded contact inside a knurled socket with two rolled lips.
    shape('M403 656H597V739H403Z',brass(403,194));
    for(let i=0;i<4;i++){
      const path='M401 '+(650+13*i)+' q96 24 198 -3';
      outline(path,'#291709',14);
      outline(path,brass(401,198),9);
    }
    oval(500,705,138,19,'#48280f');
    shape('M362 702Q500 735 638 702V807Q500 847 362 807Z',brass(362,276));
    for(let i=0;i<120;i++){
      const a=i*PI/120;
      const x=500+137*cos(a);
      outline('M'+x+' '+(728+13*sin(a))+'v49','#30160080',1.6);
    }
    for(const [y,w] of [[704,14],[720,5],[786,6],[805,19],[817,7]]) {
      const path='M362 '+y+' q138 33 276 0';
      outline(path,'#261309',w+5);
      outline(path,brass(362,276),w);
    }
  }

  function ghost() {
    for(const side of [1,-1]) {
      c.save();
      if(side<0) { c.translate(1000,0); c.scale(-1,1); }
      shape('M218 502 C-12 346 0 550 192 611Z',glow(99,494,135,milk,rim,tint(.69)));
      c.restore();
    }
    const form='M168 405 C167 -92 833 -92 832 405 C835 599 914 701 927 785 C942 873 831 858 795 833 C723 783 702 922 589 907 Q499 863 410 907 C307 931 267 780 200 835 C142 874 51 850 73 774 C100 676 162 573 168 405Z';
    shape(form,glow(467,391,548,'#fffdf1',milk,milk,rim,tint(.68)));
    outline(form,rgb(core,.56),5);
    for(const side of [1,-1]) {
      c.save();
      if(side<0) { c.translate(1000,0); c.scale(-1,1); }
      oval(348,394,29,45,glow(337,378,57,'#683f2e','#39211b','#20110d'));
      oval(339,377,8,11,'#fff9ed');
      oval(293,471,62,31,'#ed865256');
      shape('M205 849 Q253 795 263 710 Q269 814 348 896 Q275 819 205 849',down(710,182,tint(.65,0),tint(.60,.36)));
      c.restore();
    }
    outline('M457 456 Q500 513 543 456','#512d22',15);
  }

  function crystal() {
    foot(802,308,87);
    oval(500,791,289,42,bronze(211,578));
    outline('M193 838Q500 896 807 838',bronze(193,614),8);
    oval(500,418,408,408,down(10,788,'#101329','#243563','#5b7397','#edaa80','#f5d3bb'));
    c.save();
    c.clip();
    oval(480,531,410,404,glow(485,524,403,rgb(edge,.68),rgb(edge,.22),rgb(edge,0)));
    for(let i=0;i<225;i++) {
      const x=random()*840+80, y=random()*537;
      oval(x,y,1+random()*2,1+random()*2,'#fff6dfbf');
    }
    oval(294,229,109,109,glow(294,229,109,rgb(core,.68),rgb(core,0)));
    oval(294,229,36,36,milk);
    shape('M64 586L214 316L291 429L365 361L520 553L714 371L755 399L845 297L968 553V807H61Z',
      down(322,308,'#c7d8ee','#5b6a8d','#535878'));
    shape('M145 442L214 316L275 404L211 368L203 399L184 383Z M790 362L845 297L903 398L848 349L845 377L812 346Z','#eef4ffbd');
    shape('M87 565 Q361 509 526 552 Q672 464 927 545 V844H87Z',down(513,165,'#f0edff','#98a6bd'));
    function pine(x,y,h) {
      c.save();
      c.translate(x,y);
      c.scale(h/200,h/200);
      for(let j=0;j<5;j++){
        const w=26+7*j, top=-200+j*32;
        shape('M0 '+top+'l'+(-w)+' 75q'+w+' 17 '+(2*w)+' 0Z',across(-w,w*2,'#29334d','#1f3048','#56667a'));
        shape('M0 '+top+'l'+(-w*.86)+' 61q'+w*.31+' -1 '+w*.59+' -16l'+w*.29+' 13l'+w*.16+' -12l'+w*.65+' 12Z',
          across(-w,w*2,'#c0d9ec','#fffcf2','#879aba'));
      }
      c.restore();
    }
    for(let i=0;i<18;i++) pine(135+random()*736,580+random()*60,70+random()*103);
    function panes(x,y,w,h) {
      oval(x,y,w*2.2,w*2.2,glow(x,y,w*2.2,rgb(edge,.82),rgb(edge,0)));
      c.fillStyle=milk;
      c.beginPath();
      c.roundRect(x-w/2,y-h/2,w,h,[w/2,w/2,1,1]);
      c.fill();
      outline('M'+x+' '+(y-h*.28)+'v'+h*.78,'#814a2eb3',2);
    }
    function tower(x,b,w,h) {
      const top=b-h, r=w/2;
      c.fillStyle=across(x-r,w,'#414562','#e0b397','#ffe2b0','#bf8668','#4b4964');
      c.fillRect(x-r,top,w,h);
      for(let i=0;i<h-38;i+=w*.65) {
        const y=top+30+i;
        for(const sign of [-1,1]) panes(x+sign*w*.21,y,w*.15,w*.31);
      }
      c.save();c.translate(x,top);c.scale(w/100,w/100);
      shape('M-66 5Q-33 -28 0 -126Q30 -32 66 5Q3 20 -66 5Z',across(-63,126,'#1b203a','#844a54','#c36a53','#522e44','#20172b'));
      shape('M0 -126Q-24 -32 -62 4Q-39 -9 -22 -30L-35 -3L-16 -14L-24 0L-8 -8L36 -1L8 -33L21 -28Z','#f6f1e9');
      outline('M-65 5Q0 16 65 5','#e1e6ef',7);
      outline('M0 -121V-149','#c49c60',3);
      shape('M1 -151Q22 -156 40 -143L1 -135Z','#b83432');
      oval(0,-126,5,5,milk);
      c.restore();
    }
    tower(500,552,112,278);
    tower(399,580,79,200);
    tower(606,580,80,212);
    shape('M357 606V469H640V606Z',across(357,283,'#965245','#ffe0a9','#895446'));
    shape('M331 475L400 399H614L664 475Z',down(402,73,'#a95747','#452c48'));
    outline('M335 474L398 400H618L661 474M333 479H669','#edf3ff',10);
    for(const x of [416,455,545,584]) panes(x,515,16,35);
    tower(357,608,71,135);
    tower(646,608,70,135);
    tower(501,619,87,166);
    panes(501,585,47,80);
    shape('M80 606 Q277 559 499 616 Q790 547 922 600V851H80Z',down(587,209,'#fffdf2','#bbcce4','#889fb9'));
    shape('M481 615C335 654 622 669 393 803H643C738 651 433 676 522 615Z',
      down(613,190,rgb(edge,.79),'#9d827979','#fff6ed44'));
    for(const [x,y,h] of [[203,640,193],[271,698,240],[317,726,122],[809,649,192],[734,709,266],[678,737,128]]) pine(x,y,h);
    for(let i=0;i<156;i++) {
      const x=90+random()*820, y=110+random()*630, r=1+random()**3*6;
      oval(x,y,r,r,'#fffef1c5');
    }
    c.restore();
    // The sphere darkens at grazing angles just inside the bright bevel.
    oval(500,418,408,408,glow(500,418,409,'#fff0','#fff0','#fff0','#fff0','#fff0','#fff0','#17223e40','#11132a82',rgb(core,.84)));
    outline('M170 267C233 130 362 61 487 58','#fffee988',13);
    shape('M174 327 Q200 143 415 87 Q257 157 240 301Z',down(100,209,'#ffffff85','#fff0'));
    outline('M853 477Q820 643 698 697','#fffafa8c',8);
    oval(488,740,139,28,glow(488,735,140,'#fffef581','#fff0'));
  }

  function cabin() {
    // A timber cottage seen from the front corner, with two lit side windows.
    const wall='M115 441 L414 138 L717 439 V897 L115 847Z';
    const side='M717 439L916 377V798L717 897Z';
    shape(wall,across(115,602,'#70391e','#ad693b','#9e562a','#6b3219'));
    shape(side,down(381,490,'#25150f','#6c3c20','#462616'));
    for(const [panel,dy] of [[wall,50],[side,-99]]) {
      c.save();
      c.clip(new Path2D(panel));
      for(let i=0;i<18;i++) {
        const x=dy>0?115:717, width=dy>0?602:199;
        const y=847 - i*46 + (dy>0?0:50);
        for(let j=0;j<13;j++) {
          const offset=j?random()*43:0;
          const start=y-offset;
          outline('M'+x+' '+start+'q'+width/2+' '+(dy/2+random()*7-3)+' '+width+' '+dy,
            j?'#3d1a0c33':'#281309b8',j?1.6:6);
        }
        outline('M'+x+' '+(y-5)+'l'+width+' '+dy,'#f8bf7459',3);
      }
      c.restore();
    }
    shape('M645 242V85L721 94V302Z','#9c5630');
    shape('M721 94L771 78V308L721 315Z','#4c2415');
    shape('M632 94V65L682 50L781 60V90L720 106Z','#352117');
    shape('M632 65L682 50L781 60L720 77Z','#80543a');
    const roof='M414 73L594 47L972 391L763 470Z';
    shape(roof,down(47,420,'#763a23','#482016','#31180f'));
    c.save();
    c.clip(new Path2D(roof));
    for(let i=0;i<10;i++) {
      const x=414+35*i, y=73+40*i;
      outline('M'+x+' '+y+'l255 '+(-40-4*i),'#220e09',9);
      outline('M'+x+' '+(y-7)+'l255 '+(-40-4*i),'#a063418c',5);
    }
    c.restore();
    outline('M71 445L414 73L763 470L969 393','#2a160e',57);
    outline('M71 436L414 64L763 461L969 384','#81401c',23);
    outline('M71 429L414 57L763 454','#cb8140',7);
    outline('M116 465L414 151L710 480','#ffcc7661',7);
    outline('M117 844L716 891L914 794','#391908',28);
    function windowPane(x,y,w,h,angle) {
      c.save();
      c.translate(x,y);
      c.transform(1,angle,0,1,0,0);
      const r=Math.max(w,h)*1.05;
      oval(0,0,r,r,glow(0,0,r,rgb(edge,.84),rgb(edge,.24),rgb(edge,0)));
      c.fillStyle='#4a220d';
      c.fillRect(-w/2-10,-h/2-10,w+20,h+20);
      c.fillStyle=glow(0,0,h,milk,milk,rim);
      c.fillRect(-w/2,-h/2,w,h);
      c.fillStyle='#743612';
      c.fillRect(-5,-h/2,10,h);
      c.fillRect(-w/2,-5,w,10);
      c.fillRect(-w/2-19,h/2+8,w+38,13);
      c.restore();
    }
    oval(414,361,112,112,glow(414,361,112,rim,rgb(edge,0)));
    oval(414,361,70,70,'#59230e');
    oval(414,361,58,58,milk);
    outline('M414 303V419M356 361H472','#7a3817',10);
    shape('M341 858V575Q411 523 481 585V871Z',across(341,140,'#371a10','#60301c','#36190d'));
    for(let x=355;x<482;x+=21) outline('M'+x+' 594V856','#1d0d075e',4);
    oval(449,754,11,12,bronze(438,22));
    windowPane(410,643,75,88,.08);
    windowPane(227,638,116,160,.08);
    windowPane(598,669,116,160,.08);
    windowPane(782,644,55,155,-.44);
    windowPane(867,604,47,144,-.44);
  }

  function cat() {
    // A frosted bedside light, curled up with its tail over its paws.
    oval(514,676,463,239,glow(490,498,469,milk,milk,rim,tint(.72)));
    shape('M600 605C806 421 966 599 950 718Q910 563 722 687Z',
      glow(768,623,183,milk,rim,tint(.79)));
    const head='M128 496 Q92 396 135 302 Q104 63 173 70 Q241 77 338 158 Q423 134 523 157 Q638 50 691 71 Q737 92 701 302 Q746 390 711 496 C665 711 177 712 128 496Z';
    shape(head,glow(403,356,406,'#fffcdf',milk,milk,rim,tint(.68)));
    outline(head,rgb(core,.55),5);
    for(const side of [-1,1]) {
      c.save();c.translate(420,0);c.scale(side,1);
      shape('M-257 253Q-285 115 -241 116Q-216 117 -138 186Q-218 206 -257 253',
        down(113,139,'#c16846','#fcad76','#ffcc9933'));
      oval(-198,471,39,22,'#ff886343');
      outline('M-174 405 Q-135 444 -95 405','#502c25',11);
      outline('M-231 466L-307 453 M-229 483L-306 497','#95532c91',5);
      outline('M0 475 Q-19 511 -45 484','#64382c',7);
      oval(-93,684,96,62,glow(-111,659,91,milk,milk,rim));
      c.restore();
    }
    shape('M397 455Q420 442 443 455Q450 463 420 480Q390 462 397 455','#af604d');
    for(const x of [362,420,478]) oval(x,195,15,35,tint(.77,.28));
    const tail='M825 551 C1114 769 785 927 470 910 Q169 899 210 774 C242 683 367 785 610 730 Q782 706 825 551Z';
    shape(tail,down(652,274,rim,milk,milk,rim,tint(.65)));
    c.save();c.clip(new Path2D(tail));
    for(const x of [520,615,709]) outline('M'+x+' 723q65 65 44 139',tint(.63,.27),32);
    c.restore();
  }

  function lantern() {
    const enamel=across(190,620,'#171d18','#455046','#839386','#3f5149','#242e28','#151d1b','#394339');
    const handle='M228 333Q173 18 500 18Q827 18 772 333';
    outline(handle,'#171412',19);
    outline(handle,bronze(203,592),9);
    outline('M393 32Q500 8 607 32','#39241a',35);
    outline('M397 25Q500 5 603 25','#9a6b40',8);
    const brace='M278 802C218 600 128 258 304 286H696C872 258 782 600 722 802';
    outline(brace,'#211d16',58);
    outline(brace,enamel,49);
    outline(brace,'#fdd59141',8);
    const glass='M321 349 Q334 478 284 571 C225 793 775 793 716 571 Q666 478 679 349Z';
    shape(glass,glow(500,551,255,'#fffff4',milk,rim,tint(.49)));
    outline(glass,'#fff1cd9c',8);
    outline('M341 400Q342 514 302 607 M685 601Q657 539 648 427','#fff6d483',15);
    shape('M372 237V154Q500 118 628 154V237Z',enamel);
    for(let x=400;x<620;x+=33) outline('M'+x+' 179v30','#130e0a',14);
    oval(500,151,146,23,bronze(354,292));
    shape('M368 211Q500 193 632 211Q652 264 758 308Q804 371 500 381Q196 371 242 308Q348 264 368 211Z',enamel);
    outline('M245 330Q500 402 755 330',bronze(245,510),16);
    outline('M268 337L694 699 M732 337L306 699','#32271c',11);
    outline('M268 335L694 697 M732 335L306 697','#e4ae6f',3);
    shape('M304 701 Q500 731 696 701 L785 817V870Q500 955 215 870V817Z',enamel);
    outline('M301 704Q500 746 699 704M213 865Q500 946 787 865',bronze(213,574),19);
    oval(500,815,55,54,bronze(445,110));
    oval(500,815,40,40,glow(481,794,71,'#ede4ad','#af7d41','#52331a'));
    outline('M500 790V807','#45260c',7);
  }

  function block(x,y,w,h,r,fill) {
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fillStyle=fill;
    c.fill();
  }

  function bunny() {
    // Porcelain ears and sleepy face. The crescent rests between the front paws.
    for(const side of [-1,1]) {
      c.save();
      c.translate(500,0);
      c.scale(side,1);
      c.translate(121,200);
      c.rotate(side>0 ? .24 : .34);
      oval(0,0,85,191,glow(-22,-37,210,'#fffdf2',milk,rim,tint(.7)));
      oval(0,-12,47,137,glow(3,0,148,'#f6937d','#ffb894','#ffefbb'));
      c.restore();
    }
    oval(500,705,289,207,glow(482,724,291,milk,milk,rim,tint(.62)));
    const head='M158 452C158 307 289 205 500 205S842 307 842 452C842 606 706 665 500 665S158 606 158 452Z';
    shape(head,glow(470,386,372,'#fffef1',milk,milk,rim,tint(.72)));
    outline(head,rgb(core,.44),4);
    for(const side of [-1,1]) {
      c.save(); c.translate(500,0); c.scale(side,1);
      oval(221,489,61,38,glow(220,488,56,'#ff8871b5','#ff907300'));
      outline('M100 428q38 42 79 -5','#502e29',13);
      outline('M0 493q24 29 45 2','#6f3727',8);
      c.restore();
    }
    shape('M481 474Q500 463 519 474Q526 481 500 496Q474 481 481 474','#9a5744');
    oval(500,721,298,279,glow(500,712,277,'#ffad2f','#f599218c','#ee750000'));
    const arc='M468 541C315 581 304 787 466 839Q609 885 682 730Q691 702 666 713C525 778 435 667 487 566Q497 539 468 541Z';
    outline(arc,'#af550a69',12);
    shape(arc,glow(472,718,186,'#fffef1','#ffef94','#ffbd37','#ff9026'));
    outline('M468 558Q372 594 381 689','#fffbce',7);
    star(567,619,51,down(570,96,'#fffc9c','#ffa118'));
    for(const side of [-1,1]) {
      c.save(); c.translate(500,0); c.scale(side,1);
      oval(205,841,109,73,glow(176,810,126,'#fffee8',milk,rim,tint(.65)));
      c.translate(206,672); c.rotate(-.6);
      oval(0,0,99,62,glow(-35,-18,146,'#fffdea',milk,rim,tint(.63)));
      c.restore();
    }
  }

  function toast() {
    const crust='M120 421C-32 303 54 84 272 51Q493 2 717 53C939 96 1009 303 876 419L874 789Q874 912 754 912H246Q120 912 120 797Z';
    shape(crust,across(60,881,'#b46a2c','#ffb852','#e78b33','#ab4819','#672609'));
    shape(crust,down(24,891,'#fff1b483','#bf4a1400','#9a430623','#42100aaa'));
    c.save();
    c.translate(12,10);
    c.scale(.94,.978);
    shape(crust,glow(479,433,533,'#ffe398','#ffdd76','#ffb347','#d0651a','#863808'));
    outline(crust,'#ffcf7656',6);
    const crumb='M172 396C54 298 89 137 280 104Q500 57 714 107C897 142 951 303 818 396V777Q818 860 731 860H259Q172 860 172 773Z';
    shape(crumb,glow(470,458,482,'#fffef0',milk,milk,rim,'#d97816'));
    c.save();
    c.clip(new Path2D(crumb));
    for(let i=0;i<2450;i++) {
      const x=70+random()*860,y=80+random()*796;
      const r=1+random()**16*9;
      oval(x,y,r,r*.88,down(y-r,2*r,'#99440437','#b45c0016','#ffffdc80'));
    }
    c.restore();
    for(const side of [-1,1]) {
      c.save(); c.translate(500,0); c.scale(side,1);
      oval(203,612,56,32,'#ff84614f');
      oval(147,533,28,42,glow(134,510,64,'#784328','#452115','#28120f'));
      oval(139,516,8,10,'#fff8df');
      c.restore();
    }
    outline('M449 585Q500 656 551 585','#572616',14);
    c.translate(500,299);
    c.rotate(-.21);
    block(-107,-83,214,187,48,'#db7b1744');
    block(-99,-88,198,178,39,down(-87,178,'#ffc830','#ec880f'));
    block(-99,-95,198,163,37,down(-95,163,'#fff9a2','#ffe257','#ffcb31'));
    outline('M-88 -49Q-88 -82 -56 -82H10','#fffed3',9);
    c.restore();
  }

  function fireplace() {
    // Firebrick with a recessed opening, radial voussoirs and a walnut mantel.
    const wood=down(68,99,'#ffc381','#975331','#542713','#b27448','#4e2414','#27140f');
    block(85,130,830,698,5,'#613426');
    for(let row=0;row<10;row++) {
      const y=131+row*69;
      for(let x=85-(row%2)*83;x<915;x+=166) {
        const start=Math.max(85,x), width=Math.min(915,x+166)-start;
        block(start+2,y,width-4,65,5,down(y,65,'#df9765',random()>.48?'#ae5133':'#98432a','#75301d','#501e15'));
        for(let i=0;i<45;i++) {
          c.fillStyle=random()>.5?'#ffce731f':'#3d090e38';
          c.fillRect(start+random()*(width-15),y+random()*63,random()*15,random()*3);
        }
      }
    }
    for(let i=0;i<15;i++) {
      const a=PI+i*PI/15, b=a+PI/15-.012;
      const point=(angle,r,h)=>[500+r*cos(angle),420+h*sin(angle)];
      c.beginPath();
      c.moveTo(...point(a,307,185));
      c.lineTo(...point(a,406,264));
      c.lineTo(...point(b,406,264));
      c.lineTo(...point(b,307,185));
      c.closePath();
      c.fillStyle=down(160,245,'#713522','#a7512b','#d16e36');
      c.fill();
      c.strokeStyle='#502016';
      c.lineWidth=5;
      c.stroke();
    }
    block(28,68,944,62,13,wood);
    block(62,130,876,32,8,wood);
    block(90,161,820,43,0,down(161,43,'#24080094','#2a100000'));
    shape(hearthOpening,glow(500,669,428,'#d94707','#7f240a','#33120b','#110905'));
    outline(hearthOpening,'#30150f',15);
    for(let i=0;i<138;i++) {
      const x=222+random()*552,y=736+random()*55;
      oval(x,y,random()*17,5+random()*7,random()>.67?'#fa580d':'#47130a');
    }
    for(const [x,y,a] of [[421,679,.23],[605,671,-.29],[497,752,.04]]) {
      c.save(); c.translate(x,y); c.rotate(a);
      block(-188,-41,376,82,26,down(-41,82,'#ffab4d','#973a0c','#401a0f','#210d0a','#4b170b'));
      for(let i=0;i<67;i++) {
        const u=-161+random()*288,v=random()*70-36;
        outline('M'+u+' '+v+'q17 -5 29 1l23 -4',random()>.83?'#ff6f1da8':'#1d0907a3',random()*6);
      }
      for(const s of [-1,1]) {
        oval(171*s,0,22,39,across(171*s-22,44,'#35120a','#934019','#421709'));
        for(let j=1;j<4;j++) oval(171*s,0,21-j*5,37-j*8,j%2?'#30120b':'#622209');
      }
      c.restore();
    }
    block(55,798,890,42,7,down(798,42,'#e6a761','#71341c','#2b130a'));
    block(27,840,946,72,11,down(840,72,'#bf8049','#7f4121','#482213','#35190f','#71371c'));
    if(includeFlame) drawFireplace(c,0,color);
  }

  function oldhouse() {
    // Glazed green tile, coloured transom panes and a pressed begonia pattern.
    const teak=across(114,772,'#351f16','#944b23','#522916','#8b482a','#3b2014');
    block(61,55,878,783,12,'#403c2f');
    for(let j=0;j<16;j++) for(let i=0;i<9;i++) {
      const y=60+48*j;
      block(65+i*97,y,93,44,4,down(y,44,'#9aab84',random()>.5?'#3c6a61':'#4e7565','#27514c','#17332e'));
    }
    block(34,33,932,51,9,down(33,51,'#b3926f','#675447','#41332a','#22170c'));
    block(114,103,772,719,6,teak);
    block(135,124,730,680,3,'#341f11');
    for(let i=0;i<7;i++) {
      const x=149+i*102;
      const hue=['#3aa594','#e38935','#bb4732','#ffb94b','#bb4732','#e38935','#3aa594'][i];
      block(x,136,90,98,3,glow(x+45,184,69,milk,hue,'#623316'));
      outline('M'+(x+45)+' 138l44 47 -44 47 -44 -47Z','#572e19',8);
      oval(x+45,185,11,11,milk);
    }
    block(148,264,704,542,2,glow(475,523,459,'#fffce3',milk,rim,tint(.67)));
    c.save(); c.clip();
    for(let j=0;j<11;j++) for(let i=0;i<14;i++) {
      c.save();
      c.translate(151+i*56+j%2*28,268+j*56);
      c.rotate(PI/4);
      for(let k=0;k<4;k++) {
        c.rotate(PI/2);
        outline('M0 0C-29 -31 28 -31 0 0','#7c42142b',3);
        outline('M0 2C-26 -29 26 -29 0 2','#fffde680',3.2);
      }
      oval(0,0,3,3,'#fffdea9c');
      c.restore();
    }
    for(let i=0;i<3700;i++) {
      c.fillStyle=random()>.48?'#fffde24d':'#783e101b';
      c.fillRect(148+random()*704,264+random()*542,2,random()*10);
    }
    c.restore();
    block(478,262,44,538,0,across(478,44,'#593318','#a66634','#3f1c0b','#78441e','#402110'));
    block(126,239,748,23,0,down(239,23,'#a36b3b','#3a210f'));
    // Mirrored iron scrolls and a central four-petal flower on each sash.
    function iron(path,w=12) {
      outline(path,'#2d1b0d',w+3);
      outline(path,'#23413a',w);
      c.save(); c.translate(-2,-2);
      outline(path,'#aeb28b91',2.4);
      c.restore();
    }
    for(const x of [312,688]) {
      c.save(); c.translate(x,531);
      for(const s of [-1,1]) {
        c.save(); c.scale(s,1);
        iron('M114 -266V265M0 -267V-117M0 117V265');
        iron('M0 -110C0 -204 110 -240 114 -162C115 -107 55 -116 69 -151');
        iron('M0 110C0 204 110 240 114 162C115 107 55 116 69 151');
        c.restore();
      }
      for(let j=0;j<4;j++) {
        iron('M0 0C-113 -145 113 -145 0 0',10);
        c.rotate(PI/2);
      }
      oval(0,0,21,21,bronze(-21,42));
      c.restore();
    }
    // Hand-drawn 春 on red paper keeps the same brush strokes in every locale.
    shape('M500 415L601 516L500 617L399 516Z',down(415,201,'#ec4f23','#b8130c','#831008'));
    outline('M500 425L591 516L500 607L409 516Z','#ffaf50',3);
    outline('M466 480L532 477M467 497L531 494M448 515L550 511M503 458Q495 518 452 536M511 511Q530 532 549 538M478 531L479 569M478 532L522 530L520 568M480 548L518 546M480 566L519 564','#ffda77',8);
    // Speckled terrazzo ledge with a terracotta pot of red flowers.
    block(21,803,958,109,9,down(803,109,'#d6b381','#8d816b','#6a6254','#493e35'));
    for(let i=0;i<1903;i++) {
      const x=26+random()*948,y=811+random()*95;
      oval(x,y,1+random()*5,1+random()*3,random()>.5?'#f9efbe63':'#2e151577');
    }
    outline('M29 828H972','#dfc8a7a1',5);
    oval(251,809,128,13,'#31170a7d');
    for(let i=0;i<26;i++) {
      c.save(); c.translate(243,705);
      c.rotate((random()-.5)*2.8);
      const h=59+random()*110;
      outline('M0 0V-'+h,'#414321',5);
      c.translate(0,-h);
      shape('M0 45Q-62 -1 0 -55Q58 -22 0 45',across(-28,56,'#2b361e','#779032','#344b1d','#1c321b'));
      outline('M0 34V-42','#a8b45377',3);
      c.restore();
    }
    for(const [x,y] of [[153,597],[229,523],[319,563],[247,612]]) {
      for(let i=0;i<5;i++) {
        oval(x+19*cos(1.257*i),y+19*sin(1.257*i),17,16,down(y-29,60,'#ff7851','#d92a17','#9e1012'));
      }
      oval(x,y,8,8,'#ffcd44');
    }
    const clay=across(142,201,'#592411','#c35f32','#dc8350','#942f16','#4e2214');
    shape('M151 702H331L313 795Q311 821 169 805Z',clay);
    block(140,679,204,41,8,clay);
    outline('M148 685H336','#ffbe8d92',5);
    outline('M157 723H325','#4a1e1296',8);
  }

  function stones() {
    for (const [x,y,w,h,angle] of [[497,734,456,180,.015],[522,445,329,161,-.073],[471,181,223,137,.09]]) {
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      c.scale(w,h);
      oval(0,0,1,1,glow(-.18,-.29,1.42,milk,milk,rim,tint(.45)));
      if (y>200) {
        c.scale(.74,.24);
        oval(0,-3.45,1,1,glow(0,-3.45,1,tint(.26,.66),tint(.45,0)));
      }
      c.restore();
    }
  }

  const draw = {moon,mushroom,paper,linen,candle,bunny,toast,fireplace,oldhouse,stones,edison,crescent,ghost,cabin,crystal,cat,lantern};
  draw[model]();
  c.restore();
  const pixels = c.getImageData(0,0,size,canvas.height);
  const data = pixels.data;
  for (let i=0;i<data.length;i+=4) {
    if (!data[i+3]) continue;
    const n=(random()-.5)*(model==='moon'?10:8);
    for(let k=0;k<3;k++) data[i+k]+=n;
  }
  c.putImageData(pixels,0,0);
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
