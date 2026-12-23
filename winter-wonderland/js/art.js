// Drawing: avatars, ornaments, village sprites. All shapes, no image files.
const TAU=Math.PI*2;
const AV={
 skin:['#f7d7bf','#e8b48c','#c98a5c','#a4683f','#7c4a2b','#52301d'],
 hair:['none','short','fade','afro','locs','braids','long','bun','puffs','waves'],
 hcol:['#1c1516','#3d2418','#7a4424','#c98a3a','#e9d9b4','#b3263a','#3f6fd1','#d873b4'],
 hat:['none','beanie','santa','earmuffs','antlers','elf','crown','star'],
 coat:['#d02742','#1f6f5c','#2f5fd0','#f2b632','#8a4fc7','#f07fa9','#f4f6ff','#28304f'],
 scarf:['#ffd166','#ffffff','#e63950','#54c5b1','#7fb2ff','#ff9ec4','#28304f','#9be07b'],
 face:['smile','grin','glasses','shades','beard','lashes']};
const AVK=['skin','hair','hcol','hat','coat','scarf','face'];
const AVN={skin:'Skin',hair:'Hair',hcol:'Hair color',hat:'Hat',coat:'Coat',scarf:'Scarf',face:'Face'};
const HATLV={antlers:1,elf:2,crown:3,star:4}; // village level that unlocks a hat
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function ell(c,x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=f;c.fill()}
function shade(h,k){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
// av = seven small numbers. (x,y) is the point between the feet; s=1 is about 92 units tall.
function drawChar(c,av,x,y,s=1,{t=0,walk=0,dir=1,pose='',shadow=true}={}){
 const g=(k,i)=>AV[k][(av?.[i]|0)%AV[k].length],skin=g('skin',0),hair=g('hair',1),hc=g('hcol',2),hat=g('hat',3),coat=g('coat',4),sc=g('scarf',5),face=g('face',6);
 const dance=pose==='win',sad=pose==='sad',sw=walk?Math.sin(t*11):dance?Math.sin(t*9):0,bob=walk?Math.abs(sw)*3:dance?Math.abs(Math.sin(t*9))*9:Math.sin(t*2.2)*.9;
 c.save();c.translate(x,y);c.scale(s,s);if(shadow)ell(c,0,1,23,6.5,'rgba(38,48,110,.3)');c.translate(0,-bob);c.scale(dir<0?-1:1,1);if(dance)c.rotate(sw*.07);
 const sk2=shade(skin,-.16),co2=shade(coat,-.2);
 // legs and boots
 for(const k of[-1,1]){c.save();c.translate(k*7.5,-19);c.rotate(sw*.4*k);c.fillStyle='#2b3358';rr(c,-5,-2,10,15,4);c.fill();c.fillStyle='#5b3626';rr(c,-6,9,14,10,4);c.fill();c.fillStyle='#fff';rr(c,-6.5,7,13,4,2);c.fill();c.restore()}
 // back hair
 c.fillStyle=hc;if(hair==='long'){rr(c,-25,-76,50,50,20);c.fill()}
 if(hair==='braids')for(const k of[-1,1])for(let i=0;i<4;i++)ell(c,k*(23+i*.6),-50+i*8.5,5,5.4,i%2?hc:shade(hc,.14));
 if(hair==='locs')for(let i=0;i<7;i++){c.fillStyle=i%2?hc:shade(hc,.13);rr(c,-26+i*7.4,-70,7,i===0||i===6?38:33,3.5);c.fill()}
 // back arm, body
 const arm=(k,a)=>{c.save();c.translate(k*15,-39);c.rotate(a);c.fillStyle=k<0?co2:coat;rr(c,-5,-3,10,22,5);c.fill();ell(c,0,20,5.4,5.4,sc);c.restore()};
 const up=dance?2.5+sw*.35:pose==='wave'?0:0;
 arm(-1,dance?up:(.28+sw*.5));
 c.fillStyle=coat;c.beginPath();c.moveTo(-14,-44);c.quadraticCurveTo(0,-49,14,-44);c.quadraticCurveTo(21,-28,19,-15);c.quadraticCurveTo(0,-9,-19,-15);c.quadraticCurveTo(-21,-28,-14,-44);c.fill();
 c.save();c.clip();c.fillStyle=co2;c.fillRect(-24,-48,12,40);c.restore();
 c.fillStyle='#fff';rr(c,-19.5,-18,39,6,3);c.fill();ell(c,1,-34,1.9,1.9,'#fff');ell(c,1,-26,1.9,1.9,'#fff');
 arm(1,dance?-up:pose==='wave'?-2.5+Math.sin(t*10)*.3:(-.28-sw*.5));
 // scarf
 c.fillStyle=shade(sc,-.14);rr(c,6,-43,8,19,3);c.fill();c.fillStyle=sc;rr(c,-15,-48,30,9,4.5);c.fill();
 // head
 ell(c,-21,-62,4.6,5.6,sk2);ell(c,21,-62,4.6,5.6,skin);ell(c,0,-65,22,20.5,skin);
 c.save();c.beginPath();c.ellipse(0,-65,22,20.5,0,0,TAU);c.clip();c.fillStyle='rgba(60,30,60,.1)';c.beginPath();c.ellipse(-15,-58,18,26,0,0,TAU);c.fill();
 if(face==='beard'){c.fillStyle=hc;c.beginPath();c.moveTo(-23,-62);c.quadraticCurveTo(-12,-54,0,-57);c.quadraticCurveTo(12,-54,23,-62);c.lineTo(23,-40);c.lineTo(-23,-40);c.fill()}c.restore();
 // face
 const bl=(t*.31+x*.001)%1>.965;c.fillStyle='#241a2b';c.strokeStyle='#241a2b';c.lineCap='round';c.lineWidth=2;
 for(const k of[-1,1]){const ex=k*8.4+2;if(bl||dance){c.beginPath();dance?c.arc(ex,-61,3.4,Math.PI*1.1,Math.PI*1.9):(c.moveTo(ex-3,-62),c.lineTo(ex+3,-62));c.stroke()}else{ell(c,ex,-63,2.9,3.9,'#241a2b');ell(c,ex+1,-64.4,1,1.2,'#fff')}
  if(face==='lashes'){c.lineWidth=1.6;c.beginPath();c.moveTo(ex+k*2,-66);c.lineTo(ex+k*5.2,-68.6);c.moveTo(ex+k*2.8,-64);c.lineTo(ex+k*5.8,-65.4);c.stroke();c.lineWidth=2}
  ell(c,k*13.5+2,-56,3.6,2.2,'rgba(235,80,95,.32)')}
 c.beginPath();if(sad)c.arc(2,-49,4,Math.PI*1.2,Math.PI*1.8);else if(face==='grin'||dance){c.arc(2,-56,5.4,.1,Math.PI-.1);c.closePath();c.fillStyle='#7c1f33';c.fill();c.fillStyle='#fff';c.fillRect(-2,-56,8,2)}else c.arc(2,-57,4.6,.3,Math.PI-.3);if(!(face==='grin'||dance)||sad)c.stroke();
 if(face==='glasses'){c.lineWidth=1.7;for(const k of[-1,1]){c.beginPath();c.arc(k*8.4+2,-63,6.4,0,TAU);c.stroke()}c.beginPath();c.moveTo(0,-63);c.lineTo(4,-63);c.stroke()}
 if(face==='shades'){c.fillStyle='#14131f';rr(c,-13,-68,14,9,4);c.fill();rr(c,3,-68,14,9,4);c.fill();c.fillRect(0,-67,4,2);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-10,-66,4,2);c.fillRect(6,-66,4,2)}
 // hair front
 c.fillStyle=hc;const cap=(d,h)=>{c.beginPath();c.moveTo(-22.5,-65);c.quadraticCurveTo(-24,-65-h,0,-65-h);c.quadraticCurveTo(24,-65-h,22.5,-65);c.quadraticCurveTo(17,-65-d,4,-65-d);c.quadraticCurveTo(-14,-65-d,-22.5,-65);c.fill()};
 if(hair==='short')cap(11,25);if(hair==='fade'){c.globalAlpha=.4;cap(8,23);c.globalAlpha=1;c.beginPath();c.roundRect(-18,-89,36,14,8);c.fill()}
 if(hair==='afro'){for(let i=0;i<11;i++){const a=Math.PI*(1.02+i*.096);ell(c,Math.cos(a)*22,-68+Math.sin(a)*19,10.5,10.5,hc)}cap(11,29)}
 if(hair==='waves'){cap(10,24);c.strokeStyle=shade(hc,.25);c.lineWidth=1.5;for(let i=0;i<3;i++){c.beginPath();c.arc(1,-70,9+i*4.5,Math.PI*1.2,Math.PI*1.8);c.stroke()}}
 if(['locs','braids','long'].includes(hair)){cap(11,25);if(hair!=='long'){c.strokeStyle=shade(hc,.22);c.lineWidth=1.3;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*4,-89);c.lineTo(i*8,-77);c.stroke()}}}
 if(hair==='bun'){ell(c,0,-92,10,9.5,shade(hc,.08));c.fillStyle=hc;cap(11,25)}
 if(hair==='puffs'){for(const k of[-1,1])for(let i=0;i<6;i++){const a=i/6*TAU;ell(c,k*20+Math.cos(a)*6,-85+Math.sin(a)*6,7,7,hc)}c.fillStyle=hc;cap(11,24)}
 // hats
 const band=(f)=>{c.fillStyle=f;rr(c,-23.5,-81,47,9.5,4.7);c.fill()};
 if(hat==='beanie'){c.fillStyle=sc;c.beginPath();c.moveTo(-22,-75);c.quadraticCurveTo(-21,-100,0,-100);c.quadraticCurveTo(21,-100,22,-75);c.fill();band(shade(sc,-.16));ell(c,0,-102,6.5,6.5,'#fff')}
 if(hat==='santa'||hat==='elf'){c.fillStyle=hat==='elf'?'#1f8a5b':'#d02742';c.beginPath();c.moveTo(-22,-75);c.quadraticCurveTo(-18,-104,8,-106);c.quadraticCurveTo(26,-104,31,-85+Math.sin(t*3)*2);c.quadraticCurveTo(20,-92,22,-75);c.fill();band(hat==='elf'?'#ffd166':'#fff');ell(c,31,-83+Math.sin(t*3)*2,6,6,hat==='elf'?'#ffd166':'#fff')}
 if(hat==='earmuffs'){c.strokeStyle='#28304f';c.lineWidth=3.6;c.beginPath();c.arc(0,-66,24,Math.PI*1.02,Math.PI*1.98);c.stroke();for(const k of[-1,1]){ell(c,k*23,-63,8,9.5,shade(sc,-.15));ell(c,k*23.6,-63.6,6.4,8,sc)}}
 if(hat==='antlers'){c.strokeStyle='#8a5a34';c.lineWidth=4;for(const k of[-1,1]){c.beginPath();c.moveTo(k*9,-83);c.quadraticCurveTo(k*13,-97,k*22,-106);c.moveTo(k*13,-94);c.lineTo(k*25,-95);c.moveTo(k*16,-100);c.lineTo(k*11,-109);c.stroke()}band('#5b3626');ell(c,2,-57,4,3.6,'#e3203b')}
 if(hat==='crown'){c.fillStyle='#ffc83d';c.beginPath();c.moveTo(-18,-79);c.lineTo(-20,-98);c.lineTo(-9,-88);c.lineTo(0,-102);c.lineTo(9,-88);c.lineTo(20,-98);c.lineTo(18,-79);c.fill();c.fillStyle='#e09a1c';c.fillRect(-18,-83,36,4);ell(c,0,-88,2.6,3.2,'#d02742')}
 if(hat==='star'){c.save();c.translate(0,-101);c.rotate(Math.sin(t*2)*.1);star(c,0,0,13,'#ffd84a');c.restore();c.fillStyle='#28304f';c.fillRect(-1,-90,2,6)}
 c.restore()}
function star(c,x,y,r,f,n=5,k=.46){c.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=f;c.fill()}
const flakePath=(c,x,y,r,col,w=2)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+Math.PI/6,X=Math.cos(a),Y=Math.sin(a);c.moveTo(x,y);c.lineTo(x+X*r,y+Y*r);for(const s of[-1,1]){const b=a+s*.8;c.moveTo(x+X*r*.55,y+Y*r*.55);c.lineTo(x+X*r*.55+Math.cos(b)*r*.36,y+Y*r*.55+Math.sin(b)*r*.36)}}c.stroke()};
// Twelve ornaments, 24-unit box. Used for the memory cards, the tree and the cabin puzzles.
const ORN=[
 '<circle cx="12" cy="13.5" r="8" fill="#d9263f"/><path d="M5 11q7 4 14 0" stroke="#fff" stroke-width="2" fill="none"/><rect x="10" y="3.5" width="4" height="3" rx="1" fill="#e0a52a"/>',
 '<path d="M12 2l2.9 6.3 6.8.7-5 4.7 1.4 6.8L12 17l-6.1 3.5 1.4-6.8-5-4.7 6.8-.7z" fill="#f7b92e"/><path d="M12 2v15l-6.1 3.5 1.4-6.8-5-4.7 6.8-.7z" fill="#fff" opacity=".28"/>',
 '<path d="M8 22V9a5 5 0 0110 0v2" stroke="#fff" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M8 22V9a5 5 0 0110 0v2" stroke="#d9263f" stroke-width="4.6" fill="none" stroke-dasharray="3 3.4"/>',
 '<path d="M4 18q3-2 3-8a5 5 0 0110 0q0 6 3 8z" fill="#f2ae27"/><circle cx="12" cy="19.6" r="2.3" fill="#a96b12"/><path d="M12 5q-4 0-4 6l-1 5h5z" fill="#fff" opacity=".3"/>',
 '<circle cx="12" cy="16" r="6" fill="#fff"/><circle cx="12" cy="8" r="4.3" fill="#fff"/><rect x="8" y="2" width="8" height="3.4" fill="#28304f"/><rect x="6.6" y="4.8" width="10.8" height="1.5" rx=".7" fill="#28304f"/><circle cx="10.6" cy="8" r=".8" fill="#28304f"/><circle cx="13.6" cy="8" r=".8" fill="#28304f"/><path d="M12 9.2l4 .9-4 .7z" fill="#f08a24"/><path d="M8.4 11.6h7.2v1.8H8.4z" fill="#d9263f"/>',
 '<rect x="3.5" y="9" width="17" height="12" rx="1.5" fill="#2f8f6b"/><rect x="2.5" y="7" width="19" height="4.4" rx="1.2" fill="#37a87d"/><rect x="10.3" y="7" width="3.4" height="14" fill="#ffd166"/><path d="M12 7Q6 7 7 3.6T12 7Q18 7 17 3.6T12 7z" fill="#ffd166"/>',
 '<path d="M7 3h7v9l5.5 3.2a3 3 0 01-1.5 5.8H11a4 4 0 01-4-4z" fill="#d9263f"/><rect x="5.6" y="2" width="9.8" height="4" rx="1.6" fill="#fff"/><path d="M7 15l4 6H9a3.5 3.5 0 01-2-3z" fill="#fff" opacity=".45"/>',
 '<path d="M4 8h13v8a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#3a6fdc"/><path d="M17 10h1.5a2.7 2.7 0 010 5.6H17" stroke="#3a6fdc" stroke-width="2" fill="none"/><path d="M4 8q1-3 3-2 1-3 4-1.6Q14 3 14.6 6 17 5.6 17 8z" fill="#fff"/><path d="M8 13l2.5 2.6L13 13a1.7 1.7 0 00-2.5-2A1.7 1.7 0 008 13z" fill="#ff8fab"/>',
 '<path d="M12 1.6l5 6.4h-2.4l4 5h-2.8l4.2 5.4H4l4.2-5.4H5.4l4-5H7z" fill="#1f7a5c"/><rect x="10.4" y="18.4" width="3.2" height="4" fill="#7a4a2a"/><circle cx="10" cy="11" r="1.2" fill="#ffd166"/><circle cx="14" cy="15.4" r="1.2" fill="#ff6b81"/>',
 '<circle cx="12" cy="6.4" r="4.4" fill="#b9733a"/><path d="M5 12.6a2 2 0 012-2h10a2 2 0 010 4h-2.4l1.8 5.2a2 2 0 01-3.8 1.2L12 18l-.6 3a2 2 0 01-3.8-1.2l1.8-5.2H7a2 2 0 01-2-2z" fill="#b9733a"/><circle cx="10.4" cy="6" r=".8" fill="#fff"/><circle cx="13.6" cy="6" r=".8" fill="#fff"/><path d="M10.3 8q1.7 1.4 3.4 0" stroke="#fff" fill="none"/><circle cx="12" cy="13" r=".9" fill="#ff6b81"/>',
 '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" stroke="#63b9ff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="2.4" fill="#fff"/>',
 '<ellipse cx="12" cy="13" rx="7.6" ry="9" fill="#252c4c"/><ellipse cx="12" cy="15" rx="5" ry="6.6" fill="#fff"/><circle cx="9.6" cy="8.6" r="1.2" fill="#fff"/><circle cx="14.4" cy="8.6" r="1.2" fill="#fff"/><circle cx="9.8" cy="8.7" r=".6" fill="#111"/><circle cx="14.2" cy="8.7" r=".6" fill="#111"/><path d="M10 10.6h4L12 13z" fill="#f59a23"/><path d="M8 22h3M13 22h3" stroke="#f59a23" stroke-width="2" stroke-linecap="round"/>'];
const ORNN=['bauble','star','candy cane','bell','snowman','gift','stocking','cocoa','tree','gingerbread','snowflake','penguin'];
const orn=(i,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" role="img" aria-label="${ORNN[i]}">${ORN[i]}</svg>`;
const ornImg=ORN.map(o=>{const i=new Image();i.src='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72">${o}</svg>`);return i});
// ---------- village sprites: each is drawn once into its own small canvas ----------
function sprite(w,h,k,f){const e=document.createElement('canvas');e.width=w*k;e.height=h*k;const c=e.getContext('2d');c.scale(k,k);f(c);return{e,w,h}}
const SNOW='#eef3ff',SNOW2='#c3cff5';
function snowcap(c,pts,th){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[x,y]=pts[i];c.quadraticCurveTo((a+x)/2,(b+y)/2+th*(i%2?1:.35),x,y)}}
function winLit(c,x,y,w,h){c.fillStyle='#5a3324';rr(c,x-3,y-3,w+6,h+6,3);c.fill();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffe9a6');g.addColorStop(1,'#ffb648');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='#5a3324';c.fillRect(x+w/2-1.2,y,2.4,h);c.fillRect(x,y+h/2-1.2,w,2.4);c.fillStyle=SNOW;rr(c,x-5,y+h+1,w+10,5,2.5);c.fill()}
function bulbs(c,x1,y1,x2,y2,sag,n){c.strokeStyle='#23305a';c.lineWidth=1.4;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag*2,x2,y2);c.stroke();const C=['#ff5d6c','#ffd84a','#6fe0b0','#7cc0ff'];for(let i=1;i<n;i++){const t=i/n,u=1-t,X=u*u*x1+2*u*t*(x1+x2)/2+t*t*x2,Y=u*u*y1+2*u*t*((y1+y2)/2+sag*2)+t*t*y2;ell(c,X,Y+3,2.6,3.4,C[i%4])}}
// a gabled house, base centre at (w/2, h-14)
function house(o){const{w,h,wall,roof,trim='#fff',tall=.5,sign,deco}=o;return sprite(w,h,2,c=>{const b=h-16,x0=22,x1=w-22,ey=b-h*tall*.72,W=x1-x0,px=w/2,py=ey-h*.3;
 ell(c,w/2+10,b+3,W/2+16,13,'rgba(60,72,150,.35)');
 c.fillStyle=wall;c.beginPath();c.moveTo(x0,b);c.lineTo(x0,ey);c.lineTo(px,py);c.lineTo(x1,ey);c.lineTo(x1,b);c.fill();
 c.save();c.clip();c.fillStyle='rgba(30,20,60,.17)';c.fillRect(x0,0,W*.2,h);c.strokeStyle='rgba(30,20,60,.13)';c.lineWidth=2;for(let y=ey-60;y<b;y+=13){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}c.restore();
 // chimney
 c.fillStyle='#8c4a43';c.fillRect(px+W*.22,py+8,20,42);c.fillStyle=SNOW;rr(c,px+W*.22-4,py+1,28,10,5);c.fill();
 // roof slabs + snow
 c.lineCap='round';c.lineJoin='round';c.strokeStyle=roof;c.lineWidth=17;c.beginPath();c.moveTo(x0-10,ey+7);c.lineTo(px,py);c.lineTo(x1+10,ey+7);c.stroke();
 c.strokeStyle=SNOW;c.lineWidth=13;c.beginPath();c.moveTo(x0-9,ey-1);c.lineTo(px,py-9);c.lineTo(x1+9,ey-1);c.stroke();
 for(let i=0;i<7;i++){const t=(i+.5)/7,k=t<.5?t*2:(1-t)*2,X=x0-9+(W+18)*t,Y=ey+(py-ey)*k;ell(c,X,Y+1,9,6+(i%3)*2.4,SNOW)}
 c.strokeStyle=SNOW2;c.lineWidth=3;c.beginPath();c.moveTo(x0-12,ey+4);c.lineTo(px-6,py-3);c.stroke();
 bulbs(c,x0+4,ey+16,px,ey+16,8,8);bulbs(c,px,ey+16,x1-4,ey+16,8,8);
 // door
 const dw=34,dh=52;c.fillStyle='#5a3324';rr(c,px-dw/2-4,b-dh-4,dw+8,dh+4,[12,12,0,0]);c.fill();c.fillStyle=o.door||'#b2243a';rr(c,px-dw/2,b-dh,dw,dh,[10,10,0,0]);c.fill();
 c.strokeStyle='#1f7a5c';c.lineWidth=5;c.beginPath();c.arc(px,b-dh+19,8,0,TAU);c.stroke();ell(c,px,b-dh+28,3,2.6,'#ff4d63');
 const ww=(W-dw)/2-30;if(ww>16)for(const k of[-1,1])winLit(c,px+k*(dw/2+16+ww/2)-ww/2,b-50,ww,30);
 // sign
 if(sign){c.font='17px "Lilita One",system-ui';const tw=Math.min(W-6,c.measureText(sign).width+26);c.fillStyle=trim;rr(c,px-tw/2,ey-13,tw,27,7);c.fill();c.fillStyle='#1a2350';c.textAlign='center';c.fillText(sign,px,ey+6.5,tw-14)}
 c.fillStyle=SNOW;for(const[X,r]of[[x0-2,16],[x0+20,11],[x1-14,12],[x1+4,17]])ell(c,X,b+2,r,r*.52,SNOW);ell(c,px,b+4,24,5,'#dfe7ff');
 deco&&deco(c,{px,py,ey,b,x0,x1})})}
function pine(h,tone=0){const w=h*.72;return sprite(w,h,2,c=>{const m=w/2,G=['#1d5c57','#22665a','#194f55'][tone],D=shade(G,-.25);ell(c,m+5,h-7,w*.36,6,'rgba(60,72,150,.35)');c.fillStyle='#6b4430';c.fillRect(m-4,h-20,8,14);
 for(let i=0;i<4;i++){const y=h-16-i*h*.2,r=w*(.46-i*.09),t=y-h*.3;c.fillStyle=G;c.beginPath();c.moveTo(m,t);c.quadraticCurveTo(m+r*.4,y-h*.09,m+r,y);c.quadraticCurveTo(m,y+8,m-r,y);c.quadraticCurveTo(m-r*.4,y-h*.09,m,t);c.fill();c.save();c.clip();c.fillStyle=D;c.fillRect(0,t,m-r*.12,h);c.restore();
  c.fillStyle=SNOW;c.beginPath();c.moveTo(m,t-1);c.quadraticCurveTo(m+r*.4,y-h*.1,m+r*.95,y-1);c.quadraticCurveTo(m+r*.66,y-h*.06,m+r*.42,y-3);c.quadraticCurveTo(m+r*.2,y-h*.1,m-2,y-h*.09);c.quadraticCurveTo(m-r*.35,y-h*.05,m-r*.55,y-h*.055);c.quadraticCurveTo(m-r*.25,y-h*.15,m,t-1);c.fill()}})}
