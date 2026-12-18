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

function drawFlame(ctx, time, color) {
  const {lean,bend,height} = flamePose(time);
  const edge = finishes[color][0].join(',');
  const tip = 456-height;
  const x = 500+lean;
  ctx.save();
  const light = ctx.createRadialGradient(500+lean*.3,365,0,500+lean*.3,365,231);
  light.addColorStop(0,'rgba('+edge+',.62)');
  light.addColorStop(.5,'rgba('+edge+',.19)');
  light.addColorStop(1,'rgba('+edge+',0)');
  ctx.fillStyle=light;
  ctx.fillRect(200,115,600,481);
  const fire = ctx.createLinearGradient(500,tip,500,456);
  fire.addColorStop(0,'rgba('+edge+',.76)');
  fire.addColorStop(.22,'#ffe4a5');
  fire.addColorStop(.55,'#ffffec');
  fire.addColorStop(.83,'#fffbd0');
  fire.addColorStop(1,'#ffab4b9e');
  ctx.fillStyle=fire;
  ctx.beginPath();
  ctx.moveTo(500,456);
  ctx.bezierCurveTo(383,442,494+bend,tip+105,x,tip);
  ctx.bezierCurveTo(x+22,tip+95,609+bend,436,500,456);
  ctx.fill();
  ctx.fillStyle='#fffef1';
  ctx.beginPath();
  ctx.moveTo(499,443);
  ctx.bezierCurveTo(440,422,495+bend,339,500+lean*.43,tip+86);
  ctx.bezierCurveTo(508+bend,349,565,423,499,443);
  ctx.fill();
  const blue=ctx.createRadialGradient(500,447,1,500,447,48);
  blue.addColorStop(0,'#6464bdc9');
  blue.addColorStop(.48,'#78aff588');
  blue.addColorStop(1,'#ffa62d00');
  ctx.fillStyle=blue;
  ctx.fillRect(450,396,100,88);
  ctx.beginPath();
  ctx.moveTo(501,471);
  ctx.quadraticCurveTo(505,444,490,424);
  ctx.lineCap='round';
  ctx.lineWidth=9;
  ctx.strokeStyle='#432012';
  ctx.stroke();
  ctx.fillStyle='#ff7d24';
  ctx.beginPath();
  ctx.arc(490,424,5,0,2*Math.PI);
  ctx.fill();
  ctx.restore();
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
    foot(777,257,112);
    oval(500,416,412,412,glow(455,360,495,milk,milk,rim,tint(.72)));
    c.save();
    c.clip();
    // Layered mineral patches and fine, shallow crater rims.
    for (const [x,y,r] of [[265,310,123],[390,246,62],[603,300,91],[702,394,75],
        [730,255,40],[268,456,84],[353,530,43],[463,393,26]]) {
      for (let j=0;j<90;j++) {
        const a=random()*PI*2, d=random()*r;
        const px=x+cos(a)*d, py=y+sin(a)*d;
        const radius=r*(.12+random()*.55);
        oval(px,py,radius,radius,glow(px,py,radius,tint(.32,.035),tint(.5,0)));
      }
    }
    for(let i=0;i<5600;i++) {
      const x=80+random()*840, y=random()*830;
      const r=1+random()**8*13;
      oval(x,y,r,r,down(y-r,2*r,'#67371130','#60391109','#fffde13a'));
    }
    c.restore();
    oval(500,416,412,412,glow(500,416,416,'#fff0','#fff0','#fff0','#fff0',rgb(core,.32)));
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

  function star(x,y,r,fill,points=5) {
    c.beginPath();
    for(let i=0;i<2*points;i++) {
      const angle=i*PI/points-PI/2;
      const radius=i%2 ? r*(points===4 ? .21 : .47) : r;
      c.lineTo(x+radius*cos(angle),y+radius*sin(angle));
    }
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
    star(578,389,64,rgb(core,.64));
    outline('M192 360 C210 223 328 110 426 91','#fffbe4a1',13);
  }

  function edison() {
    foot(785,336,104);
    shape('M362 644H638L656 777Q664 814 500 814Q336 814 344 777Z',bronze(344,312));
    for(let y=662;y<=774;y+=18) {
      outline('M354 '+y+' q146 37 292 0','#371b0ede',13);
      outline('M354 '+(y-4)+' q146 37 292 0',bronze(354,292),8);
    }
    const bulb='M369 665 C365 552 172 461 172 284 C172 -73 828 -73 828 284 C828 461 635 552 631 665 Q500 696 369 665Z';
    shape(bulb,glow(506,299,367,'#59331282','#311505a3','#512807a1',rgb(edge,.45)));
    outline(bulb,tint(.52),10);
    outline(bulb,rgb(core,.71),4);
    shape('M423 669 Q479 626 461 513 Q500 482 539 513 Q521 626 577 669Z',
      across(425,150,'#31190297','#ffedb470','#2512069c','#ffe4a969','#5a331766'));
    outline('M501 644 V170','#4c2710b3',10);
    outline('M504 643 V170','#fff6cb87',3);
    for (const y of [168,504]) {
      oval(500,y,20,12,bronze(480,40));
      for(let i=0;i<5;i++) {
        const x=346+i*77;
        outline('M500 '+y+' L'+x+' '+(y===168?202:460),'#31180cc2',4);
      }
    }
    outline('M453 658L334 455M547 658L666 455','#402113',6);
    const wire='M334 455 L376 194 Q385 162 395 194 L447 455 Q457 488 467 454 L492 192 Q500 163 508 192 L533 454 Q543 488 553 455 L605 194 Q615 162 624 194 L666 455';
    for(let width=100;width>12;width-=4) outline(wire,rgb(edge,1.8/width),width);
    outline(wire,rim,14);
    outline(wire,milk,8);
    outline(wire,'#fffef1',3);
    shape('M217 301C180 151 311 56 389 65 Q244 133 250 264Z','#fff1cc9c');
    outline('M747 143 Q850 285 739 424','#fff3ce89',10);
    outline('M223 350 Q238 410 324 499','#fffbe35c',5);
    outline('M406 656Q500 672 594 656','#ffda92ab',5);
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
    foot(798,296,91,true);
    oval(500,790,268,42,bronze(232,536));
    oval(500,419,406,406,glow(460,385,476,'#261c3ce6','#2c2139ec','#392835ed',tint(.83)));
    c.save();
    c.clip();
    c.translate(500,419);
    c.rotate(-.54);
    for(let i=0;i<100;i++) {
      const x=random()*934-467, y=(random()-.5)*160+46*sin(x*.013);
      const r=50+random()*114;
      oval(x,y,r,r,glow(x,y,r,i%3?rgb(edge,.084):'#d2bcff24',rgb(edge,0)));
    }
    for(let i=0;i<1700;i++) {
      const x=random()*920-460;
      const y=i<650?random()*880-440:(random()+random()-1)*183+47*sin(x*.013);
      const r=.6+random()**5*3.2;
      oval(x,y,r,r,rgb(core,.28+random()*.72));
    }
    for(const [x,y,r] of [[-73,-12,44],[181,69,27],[-202,128,23],[108,-183,30],[-247,-141,20],[22,234,21]]) {
      oval(x,y,r*2,r*2,glow(x,y,r*2,rgb(edge,.76),rgb(edge,0)));
      c.save();c.translate(x,y);c.rotate(.54);
      star(0,0,r,'#fffdec',4);
      c.restore();
    }
    c.restore();
    oval(500,419,406,406,glow(500,419,407,'#fff0','#fff0','#fff0','#fff0','#fff0','#fff0',rgb(core,.15),rgb(core,.71)));
    outline('M189 233 C242 136 355 64 488 61','#fffee9ab',16);
    shape('M176 311 Q220 126 418 103 Q272 175 260 306Z',down(121,176,'#ffffff81','#fff0'));
    outline('M865 415 Q867 580 715 687',rgb(core,.6),7);
    oval(490,747,141,36,glow(490,743,144,rgb(core,.71),rgb(edge,0)));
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

  function arch() {
    foot(816,423,73);
    for(let i=0;i<5;i++) {
      const r=405-81*i;
      c.beginPath();
      c.moveTo(500-r,819);
      c.lineTo(500-r,475);
      c.arc(500,475,r,PI,2*PI);
      c.lineTo(500+r,819);
      c.quadraticCurveTo(500,846,500-r,819);
      c.fillStyle=across(500-r,2*r,tint(.69),rim,milk,rim,tint(.72));
      c.fill();
      c.strokeStyle=rgb(core,.48);
      c.lineWidth=6;
      c.stroke();
      c.lineWidth=14;
      c.strokeStyle=tint(.32,.19);
      c.stroke();
    }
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

  const draw = {moon,mushroom,paper,linen,candle,arch,stones,edison,crescent,ghost,cabin,crystal};
  draw[model]();
  c.restore();
  const pixels = c.getImageData(0,0,size,canvas.height);
  const data = pixels.data;
  for (let i=0;i<data.length;i+=4) {
    if (!data[i+3]) continue;
    const n=(random()-.5)*(model==='moon'?25:8);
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
