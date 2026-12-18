'use strict';

// Main lamp and thumbnails share a 1000 × 920 drawing surface and contact line.
function renderLamp(canvas, model, color, lit=true) {
  const c = canvas.getContext('2d');
  const size = canvas.width;
  const [edge, core] = finishes[color];
  const {sin, cos, sqrt, PI} = Math;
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
        oval(px,py,radius,radius,glow(px,py,radius,tint(.32,.052),tint(.5,0)));
      }
    }
    for(let i=0;i<2700;i++) {
      const x=80+random()*840, y=random()*830;
      const r=1+random()**8*20;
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
    foot(816,303,73,true);
    shape('M178 412L205 828Q500 906 795 828L822 412Z',
      across(178,644,tint(.53),rim,milk,milk,rim,tint(.52)));
    oval(500,412,322,65,down(347,130,tint(.71),milk,rim));
    oval(500,412,286,53,glow(500,392,270,'#fffdf3',milk,rim));
    for(let i=-22;i<=22;i++) {
      const a=i*PI/46;
      c.beginPath();
      c.moveTo(500+318*sin(a),413+65*cos(a));
      c.lineTo(500+292*sin(a),827+38*cos(a));
      c.lineWidth=4*cos(a)+1;
      c.strokeStyle='#57240534';
      c.stroke();
    }
    if (lit) {
      oval(500,295,290,290,glow(500,295,290,rgb(core,.75),rgb(edge,0)));
      shape('M488 395 Q335 326 535 52 C471 195 706 312 516 395Z',
        down(52,343,rim,milk,'#fffde9','#fffce4',tint(.93)));
    }
    shape('M493 425 Q504 383 487 348 Q515 361 510 426Z','#5e351f');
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

  const draw = {moon,mushroom,paper,linen,candle,arch,stones};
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
