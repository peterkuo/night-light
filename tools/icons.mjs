import lamp from '../lamp.js';
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  const side = Math.round(n * .74);
  const rgba = new Uint8ClampedArray(side * side * 4);
  lamp.drawLamp(rgba, side, side, 'warm');
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const dx = x - Math.floor((n-side)/2);
    const dy = y - Math.floor((n-side*.92)/2);
    const index = 4 * (dy * side + dx);
    const alpha = dx >= 0 && dx < side && dy >= 0 && dy < side ? rgba[index+3]/255 : 0;
    const glow = Math.exp(-6 * ((x/n-.5)**2 + (y/n-.43)**2));
    const button = Math.hypot(dx/side-.5, dy/side-.812);
    for(let k=0;k<3;k++) {
      const bg = [25,20,17][k] + glow * [142,84,36][k];
      const pixel = button < .05 ? [255,227,170][k] : rgba[index+k];
      data[y*(n*3+1)+1+x*3+k] = alpha ? alpha*pixel + (1-alpha)*bg : bg;
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}
