const fs=require('fs'),zlib=require('zlib');
const p=[
"0000000000000000",
"0011111001111100",
"0110000011000000",
"1100000011000000",
"1100000011000000",
"1101111001111000",
"1100011000001100",
"0110011000001100",
"0011110001111000",
"0000000000000000",
"0001100110000000",
"0011111111000100",
"0011111111001110",
"0001111110000100",
"0000111100000000",
"0000011000000000"].map(r=>[...r].map(Number));
let pattern='',q=p;
for(let o=0;o<4;o++){for(let c=0;c<3;c++){for(let y=0;y<16;y++)pattern+=q[y].map(x=>(x?0:255).toString().padStart(3,' ')).join(' ')+'\n';}pattern+='\n';q=Array.from({length:16},(_,y)=>Array.from({length:16},(_,x)=>q[x][15-y]));}
fs.writeFileSync('gs.patt',pattern);
let paths='';for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(p[y][x])paths+='<rect x="'+(16+x)+'" y="'+(16+y)+'" width="1" height="1"/>';
fs.writeFileSync('marker.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" shape-rendering="crispEdges"><rect width="48" height="48" fill="white"/><rect x="8" y="8" width="32" height="32" fill="black"/><rect x="16" y="16" width="16" height="16" fill="white"/><g fill="black">'+paths+'</g></svg>');
const n=480,raw=Buffer.alloc((n+1)*n,255);for(let y=0;y<n;y++){raw[y*(n+1)]=0;for(let x=0;x<n;x++){const u=Math.floor(x/10),v=Math.floor(y/10);raw[y*(n+1)+1+x]=(u<8||u>=40||v<8||v>=40)?255:((u>=16&&u<32&&v>=16&&v<32)?(p[v-16][u-16]?0:255):0);}}
function crc(buf){let r=0xffffffff;for(const b of buf){r^=b;for(let k=0;k<8;k++)r=(r>>>1)^((r&1)?0xedb88320:0)}return (r^0xffffffff)>>>0;}
function chunk(k,b){let h=Buffer.alloc(8),c=Buffer.alloc(4);h.writeUInt32BE(b.length);h.write(k,4);c.writeUInt32BE(crc(Buffer.concat([h.subarray(4),b])));return Buffer.concat([h,b,c]);}
const hdr=Buffer.alloc(13);hdr.writeUInt32BE(n);hdr.writeUInt32BE(n,4);hdr[8]=8;hdr[9]=0;fs.writeFileSync('GS_AR_Marker.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
