// The games drawn on a canvas: curling, snowball fight, gift catch, sled race and draw-and-guess.
// mount(state) gives the HTML once, bind() wires it, update(state) runs after every change.
function stage(cv,W,H,draw){const c=cv.getContext('2d'),id=cur.id;let last=0;
 const f=t=>{if(!cur||cur.id!==id||!cv.isConnected)return;const k=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2));if(k&&(cv.width!==k||cv.height!==Math.round(k*H/W))){cv.width=k;cv.height=Math.round(k*H/W)}
  c.setTransform(cv.width/W,0,0,cv.width/W,0,0);draw(c,Math.min(.05,(t-last)/1000||0),t/1000);last=t;requestAnimationFrame(f)};requestAnimationFrame(f)}
const at=(e,cv,W)=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.width*W]};
const PC=['#e02a46','#2f6fe0'];
function burst(P,x,y,col='#fff',n=12,v=90){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random());P.push({x,y,a:Math.cos(a)*q,b:Math.sin(a)*q-30,l:.6,col,r:2+Math.random()*3})}}
function sparks(c,P,dt){for(let i=P.length;i--;){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.x+=p.a*dt;p.y+=p.b*dt;p.b+=160*dt;c.globalAlpha=Math.min(1,p.l*2.4);ell(c,p.x,p.y,p.r,p.r,p.col)}c.globalAlpha=1}
function big(c,t,x,y,s,f='#fff',o='#1a2350'){c.font=`${s}px "Lilita One",system-ui`;c.textAlign='center';c.lineJoin='round';c.lineWidth=s*.2;c.strokeStyle=o;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y)}
// two side-by-side lanes on one screen, one full lane on your own phone
const panes=()=>App.tv?(App.solo?[0]:[0,1]):meIdx()===2?[0,1]:[Math.max(0,meIdx())];

// ---------- curling ----------
const CU={W:300,H:560,x:150,y:112,R:80,r:15,sy:505};
function slide(st,sh){const S=st.map(a=>({x:a[0],y:a[1],p:a[2],a:0,b:0})),v=150+230*sh.v;S.push({x:CU.x,y:CU.sy,p:sh.p,a:Math.sin(sh.g)*v,b:-Math.cos(sh.g)*v,sp:sh.sp});const F=[],hits=[];
 for(let n=0;n<720;n++){let mv=false;for(const s of S){if(s.out)continue;const q=Math.hypot(s.a,s.b);if(q>1.6){mv=true;if(s.sp)s.a+=s.sp*15/60;const k=Math.max(0,q-90/60)/q;s.a*=k;s.b*=k;s.x+=s.a/60;s.y+=s.b/60}else s.a=s.b=0;if(s.x<8||s.x>292||s.y<-4)s.out=1}
  for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const A=S[i],B=S[j];if(A.out||B.out)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy);if(d<CU.r*2&&d>0){const nx=dx/d,ny=dy/d,o=(CU.r*2-d)/2;A.x-=nx*o;A.y-=ny*o;B.x+=nx*o;B.y+=ny*o;const u=(A.a-B.a)*nx+(A.b-B.b)*ny;if(u>0){const m=u*.94;A.a-=m*nx;A.b-=m*ny;B.a+=m*nx;B.b+=m*ny;A.sp=B.sp=0;if(u>14)hits.push(n)}}}
  F.push(S.map(s=>s.out?null:[s.x,s.y,s.p]));if(!mv)break}
 return{F,hits,end:S.filter(s=>!s.out).map(s=>[+s.x.toFixed(1),+s.y.toFixed(1),s.p])}}
G.curl={name:'Pond Curling',music:'arcade',cupo:{n:'2'},blurb:'Slide your stones, knock theirs away, own the target.',how:'Drag back like a slingshot, then let go. Add a curl to bend around a guard. When all eight stones are thrown, every stone closer to the middle than your rival\'s best one scores a point.',
 opts:[['n','Rounds',[['2','2'],['4','4']]]],
 init(o){const t=rnd(2);return{n:+(o.n||2),e:0,st:[],th:0,ft:t,turn:t,sc:[0,0],ph:'aim',sh:null,k:0,m:''}},
 act(s,p,a,x){if(s.ph==='aim'&&p===s.turn&&a.v!==undefined){s.sh={v:clamp(+a.v||0,0,1),g:clamp(+a.g||0,-.7,.7),sp:clamp(a.sp|0,-1,1),p};s.k++;s.ph='go';s.z=Date.now()+slide(s.st,s.sh).F.length*1000/60+350;fx(s,'slide')}
  else if(s.ph==='sc'&&a.next){if(++s.e>=s.n){const w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,'The ice has spoken.',25);return}s.ft=1-s.ft;Object.assign(s,{st:[],th:0,turn:s.ft,ph:'aim',sh:null,m:''})}},
 tick(s,t){if(s.ph!=='go'||t<s.z)return;s.st=slide(s.st,s.sh).end;s.sh=null;s.th++;if(s.th<8){s.ph='aim';s.turn=1-s.turn;return true}
  s.ph='sc';const D=s.st.map(q=>[Math.hypot(q[0]-CU.x,q[1]-CU.y),q[2]]).filter(q=>q[0]<CU.R+CU.r).sort((a,b)=>a[0]-b[0]);if(!D.length)s.m='Nobody is on the target. No points.';else{const w=D[0][1],o=D.findIndex(q=>q[1]!==w),n=o<0?D.length:o;s.sc[w]+=n;s.m=`${nm(w)} scores ${n}!`;fx(s,'good')}s.turn=-1;return true},
 mount:()=>`<div class="game"><p class="who" id="cum"></p><canvas id="cv" class="play" style="--w:300;--h:560" aria-label="Curling rink"></canvas><div id="cuc" class="row"></div></div>`,
 bind(){const cv=$('#cv'),u=cur.ui;u.sp=0;let d=null;const P=[];
  cv.onpointerdown=e=>{const s=cur.s;if(s.ph!=='aim'||!can(s.turn))return;cv.setPointerCapture(e.pointerId);d={o:at(e,cv,300),v:0,g:0}};
  cv.onpointermove=e=>{if(!d)return;const[x,y]=at(e,cv,300),a=d.o[0]-x,b=y-d.o[1];d.v=clamp(Math.hypot(a,b)/150,0,1);d.g=b>4?clamp(Math.atan2(a,b),-.7,.7):0;if(b<=4)d.v=0};
  cv.onpointerup=()=>{if(d&&d.v>.06)send(cur.s.turn,{v:+d.v.toFixed(3),g:+d.g.toFixed(4),sp:u.sp});d=null};cv.onpointercancel=()=>d=null;
  stage(cv,300,560,(c,dt,t)=>{const s=cur.s;if(App.tv&&s.ph==='aim'){d=Pad[s.turn].aim;u.sp=d?.sp||0}const g=c.createLinearGradient(0,0,300,560);g.addColorStop(0,'#dff2ff');g.addColorStop(1,'#a9d3f7');c.fillStyle=g;c.fillRect(0,0,300,560);
   c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-20+i*46,560);c.quadraticCurveTo(20+i*40,300,-60+i*52,0);c.stroke()}
   for(const[r,f]of[[80,'#2f6fe0'],[56,'#fff'],[32,'#e02a46'],[11,'#fff']])ell(c,CU.x,CU.y,r,r,f);c.strokeStyle='rgba(26,35,80,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(150,0);c.lineTo(150,560);c.moveTo(0,CU.y);c.lineTo(300,CU.y);c.moveTo(0,420);c.lineTo(300,420);c.stroke();
   const stone=(x,y,p)=>{ell(c,x+3,y+5,15,14,'rgba(26,35,80,.25)');ell(c,x,y,15,15,'#7e88a8');ell(c,x-1,y-1.5,13,12.6,'#a9b2cc');ell(c,x,y,9,9,PC[p]);c.fillStyle='#fff';rr(c,x-7,y-2.4,14,4.8,2.4);c.fill()};
   let S=s.st;if(s.sh){if(u.k!==s.k){u.k=s.k;u.f=slide(s.st,s.sh);u.i=0;u.h=0}u.i+=dt*60;const i=Math.min(u.i|0,u.f.F.length-1);while(u.f.hits[u.h]<=i){u.h++;Snd.sfx('knock');const q=u.f.F[i].at(-1);if(q)burst(P,q[0],q[1],'#fff',8,60)}S=u.f.F[i].filter(Boolean)}
   for(const q of S)stone(...q);
   if(s.ph==='aim'){stone(CU.x,CU.sy,s.turn);if(d&&d.v>.03){const v=150+230*d.v,L=v*v/180;c.fillStyle='#1a2350';for(let k=24;k<L;k+=17){const q=k/L,ax=u.sp*15*.5*(v*(1-Math.sqrt(1-q))/90)**2;ell(c,CU.x+Math.sin(d.g)*k+ax,CU.sy-Math.cos(d.g)*k,3.4*(1-q*.4),3.4*(1-q*.4),'#1a2350')}c.fillStyle='#fff';rr(c,60,540,180,10,5);c.fill();c.fillStyle='#e02a46';rr(c,60,540,Math.max(10,180*d.v),10,5);c.fill()}
    else if(can(s.turn)&&s.th<2)big(c,'Drag down and let go',150,458,19)}
   for(let i=0;i<8-s.th-(s.ph==='go'?1:0);i++){const p=(s.th+(s.ph==='go'?1:0)+i)%2?1-s.ft:s.ft;ell(c,15,548-i*15,5.5,5.5,PC[p])}
   sparks(c,P,dt)})},
 update(s){$('#cum').textContent=s.ph==='sc'?s.m.replace(/&#39;/g,"'").replace(/&amp;/g,'&'):s.ph==='go'?'Sweep, sweep!':`${cur.pl[s.turn].n}, slide a stone`;const u=cur.ui;
  swap($('#cuc'),s.ph==='sc'?B(s.e+1<s.n?'Next round':'Final score',{next:1},pm(),'big'):s.ph==='aim'&&can(s.turn)?`<div class="seg">${[[-1,'Curl left'],[0,'Straight'],[1,'Curl right']].map(([k,n])=>`<button data-sp="${k}" aria-pressed="${(u.sp||0)===k}">${n}</button>`).join('')}</div>`:'');
  $$('[data-sp]').forEach(b=>b.onclick=()=>{u.sp=+b.dataset.sp;$$('[data-sp]').forEach(x=>x.setAttribute('aria-pressed',x===b));Snd.sfx('tap')})}};

// ---------- snowball fight ----------
const FL=780;
G.snow={name:'Snowball Showdown',music:'arcade',blurb:'Four snow forts each. Dodge, throw, repeat. First to eight hits.',how:'Tap a spot to run there. Throw sends a snowball straight down your lane, so catch them standing still. Hit the floating gift and your next throw covers three lanes. On a keyboard: A, D and W, or the arrow keys.',
 init(){return{ln:[1,2],am:[3,3],rl:[0,0],hu:[0,0],pw:[0,0],ba:[],gf:-1,gt:Date.now()+7000,sc:[0,0],i:0,go:Date.now()+3200}},
 act(s,p,a,x){const t=Date.now();if(t<s.go||t<s.hu[p])return;if(a.l>=0&&a.l<4){s.ln[p]=a.l|0;return}
  if(a.d){s.ln[p]=clamp(s.ln[p]+(a.d>0?1:-1),0,3);return}
  if(a.w&&s.am[p]>0){s.am[p]--;if(!s.rl[p])s.rl[p]=t+850;const L=s.pw[p]?[-1,0,1]:[0];s.pw[p]=0;for(const k of L){const l=s.ln[p]+k;if(l<0||l>3)continue;s.ba.push([p,l,t,++s.i]);if(s.gf===l){s.gf=-1;s.gt=t+9000;s.pw[p]=1;fx(s,'ding')}}if(s.fx?.k!=='ding'||s.gf>=0)fx(s,'puff')}},
 tick(s,t,x){let c=false;for(const p of[0,1])if(s.rl[p]&&t>s.rl[p]){s.am[p]=Math.min(3,s.am[p]+1);s.rl[p]=s.am[p]<3?t+850:0;c=true}
  if(s.gf<0&&t>s.gt){s.gf=rnd(4);c=true}
  for(const b of[...s.ba])if(t>b[2]+FL){s.ba.splice(s.ba.indexOf(b),1);c=true;const O=1-b[0];if(s.ln[O]===b[1]&&t>s.hu[O]){s.hu[O]=t+650;s.sc[b[0]]++;fx(s,'boom');if(s.sc[b[0]]>=8){x.end(b[0],'Somebody get a towel.',25);return c}}}return c},
 key(k){const s=cur.s,m=meIdx(),A={a:-1,d:1},R={ArrowLeft:-1,ArrowRight:1},p0=m===2?0:m,p1=m===2?1:m,f=m===2?-1:1;if(k in A)send(p0,{d:m===1?-A[k]:A[k]});else if(k in R)send(p1,{d:p1===1?-R[k]:R[k]});else if(k==='w'||k===' ')send(p0,{w:1});else if(k==='ArrowUp')send(p1,{w:1})},
 mount(){const pad=p=>{const o=p?[3,2,1,0]:[0,1,2,3];return`<div class="spad p${p}"><div>${o.map(l=>`<button class="fast" data-p="${p}" data-a='{"l":${l}}' aria-label="Run to spot ${l+1}" data-ln="${l}"></button>`).join('')}</div><button class="fast thr" data-p="${p}" data-a='{"w":1}'>Throw <i></i></button></div>`};const m=meIdx();
  return`<div class="game snowg">${m===2?`<div class="flip">${pad(1)}</div>`:''}<canvas id="cv" class="play" style="--w:360;--h:${m===2?300:430}" aria-label="Snowball field"></canvas>${m===2?pad(0):pad(Math.max(0,m))}</div>`},
 bind(){const cv=$('#cv'),H=meIdx()===2?300:430,flip=meIdx()===1,P=[],u=cur.ui;u.x=[...cur.s.ln];u.h=[0,0];
  stage(cv,360,H,(c,dt,t)=>{const s=cur.s,n=now(),X=l=>45+90*(flip?3-l:l),Y=p=>(p===1)!==flip?H*.3:H-26;c.fillStyle='#cdd9fb';c.fillRect(0,0,360,H);c.fillStyle='#8296df';c.fillRect(0,0,360,H*.12);
   for(let i=0;i<7;i++)ell(c,i*62,H*.13,46,14+(i%3)*5,'#e6edff');for(let i=0;i<4;i++){c.fillStyle=i%2?'#d9e3ff':'#e4ebff';c.fillRect(i*90,H*.13,90,H)}
   const man=p=>{u.x[p]+=(s.ln[p]-u.x[p])*Math.min(1,dt*16);const h=n<s.hu[p];if(s.hu[p]!==u.h[p]){if(u.h[p]||s.hu[p])burst(P,X(s.ln[p]),Y(p)-36,'#fff',20,130);u.h[p]=s.hu[p]}const k=(p===1)!==flip?.72:1;drawChar(c,cur.pl[p].a,X(u.x[p])+(h?Math.sin(t*50)*4:0),Y(p),k,{t,walk:Math.abs(s.ln[p]-u.x[p])>.1,pose:h?'sad':''});if(s.pw[p])star(c,X(u.x[p]),Y(p)-118*k,10,'#ffd84a')};
   const fort=(y,k)=>{for(let i=0;i<4;i++){const x=45+i*90;ell(c,x,y+4,34*k,7*k,'rgba(60,72,150,.25)');for(let j=-2;j<3;j++)ell(c,x+j*12*k,y-3,9*k,8*k,j%2?'#fff':'#f1f5ff')}};
   const far=flip?0:1;man(far);fort(H*.3+6,.7);
   if(s.gf>=0){const y=H*.55+Math.sin(t*3)*5;c.drawImage(ornImg[5],X(s.gf)-19,y-19,38,38)}
   for(const b of s.ba){const q=clamp((n-b[2])/FL,0,1),a=Y(b[0])-50,e=Y(1-b[0])-36,y=a+(e-a)*q-Math.sin(q*Math.PI)*34,r=(b[0]===far?7+q*5:12-q*4);ell(c,X(b[1]),a+(e-a)*q+30,r,r*.4,'rgba(60,72,150,.25)');ell(c,X(b[1]),y,r,r,'#fff');ell(c,X(b[1])-r*.3,y+r*.3,r*.6,r*.5,'#dbe4ff')}
   man(1-far);sparks(c,P,dt);if(n<s.go){const q=Math.ceil((s.go-n)/1000);big(c,q>3?'Ready?':''+q,180,H*.62,64)}})},
 update(s){for(const e of $$('.spad')){const p=e.classList.contains('p1')?1:0;e.querySelectorAll('[data-ln]').forEach(b=>b.classList.toggle('on',+b.dataset.ln===s.ln[p]));e.querySelector('.thr i').textContent='●'.repeat(s.am[p])+'○'.repeat(3-s.am[p]);e.querySelector('.thr').classList.toggle('pw',!!s.pw[p])}}};

// ---------- gift catch ----------
const GT=45000;
const gifts=sd=>{const r=seeded(sd),L=[];let t=0;while(t<GT-1500){const q=t/GT,k=r();L.push({t,x:.1+r()*.8,k:k<.13+q*.12?2:k>.92?1:0,o:r(),v:2500-q*1000});t+=620-q*300}return L};
G.gift={name:'Gift Drop',music:'arcade',blurb:'Presents are falling off the sleigh. Catch them, dodge the coal.',how:'Slide your finger to move. Gifts are 1, gold stars are 3, coal costs you 2. You both get the exact same drops for 45 seconds.',
 init(){return{sd:rnd(1e7),t0:Date.now()+3400,sc:[0,0]}},
 act(s,p,a){if(Number.isFinite(a.n))s.sc[p]=clamp(a.n|0,0,250)},
 tick(s,t,x){if(t>s.t0+GT+900){const w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,'Santa says thanks for the save.',20)}},
 key(k){const m=meIdx(),A={a:-1,d:1},R={ArrowLeft:-1,ArrowRight:1},u=cur.ui;if(k in A)u.to[m===2?0:m]=clamp(u.to[m===2?0:m]+A[k]*.14,.05,.95);if(k in R)u.to[m===2?1:m]=clamp(u.to[m===2?1:m]+R[k]*.14,.05,.95)},
 mount:()=>`<div class="game"><div class="clock" data-u="${cur.s.t0+GT}" data-tot="${GT}"><i></i><b></b></div><canvas id="cv" class="play" style="--w:360;--h:500" aria-label="Catch the gifts"></canvas></div>`,
 bind(){const cv=$('#cv'),s0=cur.s,L=gifts(s0.sd),PN=panes(),w=360/PN.length,u=cur.ui,P=[],T=[];u.to=[.5,.5];const X=[.5,.5],N=[0,0],done=[new Set(),new Set()],sent=[0,0];let ls=0;const own={};
  const mv=e=>{const[x]=at(e,cv,360),i=own[e.pointerId];if(i===undefined)return;u.to[PN[i]]=clamp((x-i*w)/w,.05,.95)};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);own[e.pointerId]=clamp(at(e,cv,360)[0]/w|0,0,PN.length-1);mv(e)};cv.onpointermove=mv;cv.onpointerup=cv.onpointercancel=e=>delete own[e.pointerId];
  stage(cv,360,500,(c,dt,t)=>{const s=cur.s,n=now()-s.t0,hw=PN.length>1?.17:.105;
   PN.forEach((p,i)=>{c.save();c.beginPath();c.rect(i*w,0,w,500);c.clip();c.translate(i*w,0);const g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,p?'#1c2a68':'#3a1b55');g.addColorStop(1,p?'#6d86dd':'#a8619f');c.fillStyle=g;c.fillRect(0,0,w,500);for(let k=0;k<16;k++)ell(c,(k*53.7)%w,(k*97.3+t*26*(1+k%3))%470,1.7,1.7,'rgba(255,255,255,.6)');
    for(let k=0;k<5;k++)ell(c,k*w/4,488,w/5,26+(k%2)*8,'#eef3ff');X[p]+=(u.to[p]-X[p])*Math.min(1,dt*14);
    for(let k=0;k<L.length;k++){const o=L[k],q=(n-o.t)/o.v;if(q<0||q>1.12||done[p].has(k))continue;const x=o.x*w,y=-20+q*450;if(q>.9&&q<1.03&&Math.abs(o.x-X[p])<hw){done[p].add(k);const v=[1,3,-2][o.k];N[p]=Math.max(0,N[p]+v);T.push({x:i*w+x,y:y-20,l:.8,s:v>0?'+'+v:v,g:v>0});burst(P,i*w+x,y,o.k===2?'#30303f':'#ffd84a',9,80);Snd.sfx(['pop','ding','bad'][o.k]);continue}
     c.save();c.translate(x,y);c.rotate(Math.sin(t*3+o.o*9)*.3);if(o.k===2){c.fillStyle='#23232f';c.beginPath();c.moveTo(-14,4);c.lineTo(-8,-11);c.lineTo(6,-13);c.lineTo(15,-1);c.lineTo(8,12);c.lineTo(-8,12);c.fill();c.fillStyle='#4b4b61';c.beginPath();c.moveTo(-8,-11);c.lineTo(6,-13);c.lineTo(1,-2);c.fill()}else if(o.k===1)star(c,0,0,18,'#ffd84a');else c.drawImage(ornImg[5],-18,-18,36,36);c.restore()}
    drawChar(c,cur.pl[p].a,X[p]*w,474,.86,{t,walk:Math.abs(u.to[p]-X[p])>.02,dir:u.to[p]<X[p]-.01?-1:1});c.fillStyle='#8a5a34';c.beginPath();const bx=X[p]*w;c.moveTo(bx-24,384);c.lineTo(bx+24,384);c.lineTo(bx+18,402);c.lineTo(bx-18,402);c.fill();c.fillStyle='#b67d4c';c.fillRect(bx-26,381,52,6);
    if(PN.length>1)big(c,N[p],w/2,52,38);c.restore();if(i){c.fillStyle='#fff';c.fillRect(w-1.5,0,3,500)}});
   sparks(c,P,dt);for(let i=T.length;i--;){const q=T[i];q.l-=dt;q.y-=40*dt;if(q.l<=0){T.splice(i,1);continue}big(c,q.s,q.x,q.y,22,q.g?'#fff':'#ff9aa8')}
   if(n<0){const q=Math.ceil(-n/1000);big(c,q>3?'Ready?':''+q,180,250,64)}
   if(t-ls>.3){ls=t;for(const p of PN)if(N[p]!==sent[p]){sent[p]=N[p];send(p,{n:N[p]})}}})},
 update(){}};

// ---------- sled race ----------
const SL=9200;
const course=sd=>{const r=seeded(sd),L=[];for(let d=620;d<SL-250;d+=150-Math.min(35,d/220)){const a=r()*3|0,k=r();if(k<.34){for(let l=0;l<3;l++)if(l!==a)L.push({d,l,k:l%2?'rock':'tree'});if(r()<.5)L.push({d,l:a,k:'cane'})}else if(k<.8)L.push({d,l:a,k:r()<.5?'tree':'rock'});else L.push({d,l:a,k:'cane'})}return L};
G.sled={name:'Sled Hill',music:'arcade',blurb:'Race to the lodge. Trees slow you, candy canes send you flying.',how:'Tap the left or right side of your hill to change lanes. Same course for both of you. On a keyboard: A and D, or the arrow keys.',
 init(){return{sd:rnd(1e7),t0:Date.now()+3400,d:[0,0],fn:[0,0]}},
 act(s,p,a){if(a.d>=0&&!s.fn[p])s.d[p]=clamp(a.d|0,0,SL);if(a.f>0&&!s.fn[p]){s.fn[p]=clamp(a.f|0,15000,300000);s.d[p]=SL;if(!s.ff)s.ff=Date.now();fx(s,'ding')}},
 tick(s,t,x){const F=s.fn;if((F[0]&&F[1])||(s.ff&&t>s.ff+12000)){const v=F.map(q=>q||1e9),w=v[0]===v[1]?-1:v[0]<v[1]?0:1,T=q=>q<1e9?(q/1000).toFixed(2)+'s':'still up the hill';x.end(w,`${nm(0)}: ${T(v[0])}. ${nm(1)}: ${T(v[1])}.`,20)}},
 key(k){const m=meIdx(),A={a:-1,d:1},R={ArrowLeft:-1,ArrowRight:1},go=cur.ui.go;if(k in A)go(m===2?0:m,A[k]);if(k in R)go(m===2?1:m,R[k])},
 mount:()=>`<div class="game"><div class="prog"><i class="p0" id="pr0"></i><i class="p1" id="pr1"></i></div><canvas id="cv" class="play" style="--w:360;--h:510" aria-label="Sled hill"></canvas></div>`,
 bind(){const cv=$('#cv'),C=course(cur.s.sd),PN=panes(),w=360/PN.length,P=[],R=[0,1].map(()=>({d:0,v:0,l:1,x:1,hit:0,bo:0,got:new Set(),fin:0,o:0}));let ls=0;
  const go=cur.ui.go=(p,k)=>{if(now()<cur.s.t0)return;R[p].l=clamp(R[p].l+k,0,2);Snd.sfx('tap')};
  cv.onpointerdown=e=>{const[x]=at(e,cv,360),i=clamp(x/w|0,0,PN.length-1);go(PN[i],x-i*w<w/2?-1:1)};
  stage(cv,360,510,(c,dt,t)=>{const s=cur.s,n=now()-s.t0;
   PN.forEach((p,i)=>{const r=R[p];if(n>0&&!r.fin){const max=300+(r.bo>0?170:0);r.bo-=dt;r.v+=(max-r.v)*Math.min(1,dt*(r.v<150?1.1:2.2));r.d+=r.v*dt;r.hit-=dt;if(r.d>=SL){r.fin=n;send(p,{f:n})}}
    r.x+=(r.l-r.x)*Math.min(1,dt*13);c.save();c.beginPath();c.rect(i*w,0,w,510);c.clip();c.translate(i*w,0);c.fillStyle='#dfe8ff';c.fillRect(0,0,w,510);
    const LX=l=>w*(.2+.3*l),Y=d=>395-(d-r.d)*.85;c.fillStyle='#cbd8fb';for(let k=0;k<9;k++){const y=((k*70+r.d*.85)%630)-60;ell(c,(k*83)%w,y,30,7,'#cbd8fb')}c.strokeStyle='rgba(120,140,215,.5)';c.lineWidth=3;for(const q of[-7,7]){c.beginPath();c.moveTo(LX(r.x)+q,410);c.lineTo(LX(r.x)+q+(r.l-r.x)*-20,510);c.stroke()}
    const fy=Y(SL);if(fy>-60)for(let a=0;a<w/15;a++)for(let b=0;b<2;b++){c.fillStyle=(a+b)%2?'#fff':'#1a2350';c.fillRect(a*15,fy+b*15,15,15)}
    for(let k=0;k<C.length;k++){const o=C[k],y=Y(o.d);if(y<-60||y>560||r.got.has(k))continue;const x=LX(o.l);if(Math.abs(o.d-r.d)<24&&Math.abs(o.l-r.x)<.45){if(o.k==='cane'){r.got.add(k);r.bo=1.5;r.v+=80;burst(P,i*w+x,y,'#ff8fab',10);Snd.sfx('ding');continue}else if(r.hit<=0){r.got.add(k);r.v=50;r.bo=0;r.hit=.8;burst(P,i*w+x,y-10,'#fff',22,150);Snd.sfx('boom');continue}}
     if(o.k==='tree'){ell(c,x+4,y+6,17,6,'rgba(60,72,150,.3)');c.drawImage(World.pine.e,x-27,y-66,54,75)}else if(o.k==='rock'){ell(c,x+3,y+7,18,6,'rgba(60,72,150,.3)');ell(c,x,y-3,17,13,'#7c86ab');ell(c,x-2,y-9,13,7,'#fff')}else c.drawImage(ornImg[2],x-17,y-30,34,34)}
    const sx=LX(r.x),wb=r.hit>0?Math.sin(t*40)*.25:(r.l-r.x)*.25;c.save();c.translate(sx,395);c.rotate(wb);ell(c,2,8,21,7,'rgba(60,72,150,.35)');drawChar(c,cur.pl[p].a,0,4,.62,{t,shadow:false,pose:r.hit>0?'sad':r.fin?'win':''});c.fillStyle='#b2243a';rr(c,-20,-10,40,13,5);c.fill();c.strokeStyle='#ffc93d';c.lineWidth=3.4;c.beginPath();c.moveTo(-23,8);c.lineTo(20,8);c.quadraticCurveTo(29,6,25,-4);c.stroke();c.restore();
    if(r.bo>0)for(let k=0;k<4;k++){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;const q=(t*900+k*140)%510;c.beginPath();c.moveTo(w*(.08+k*.28),q);c.lineTo(w*(.08+k*.28),q+46);c.stroke()}
    if(r.fin)big(c,(r.fin/1000).toFixed(2)+'s',w/2,200,PN.length>1?32:46);c.restore();if(i){c.fillStyle='#1a2350';c.fillRect(w-2,0,4,510)}});
   sparks(c,P,dt);if(n<0){const q=Math.ceil(-n/1000);big(c,q>3?'Ready?':''+q,180,250,64)}
   for(const p of[0,1])$('#pr'+p).style.left=clamp((PN.includes(p)?R[p].d:s.d[p])/SL*100,0,100)+'%';
   if(t-ls>.35&&n>0){ls=t;for(const p of PN)if(!R[p].fin)send(p,{d:R[p].d|0})}})},
 update(){}};

// ---------- draw and guess ----------
const INKC=['#1a2350','#d9263f','#1f8a5b','#2f6fe0','#f2a01e','#8a5638'],INKMAX=1900;
G.sketch={name:'Frosty Window',music:'think',cupo:{n:'4'},blurb:'Draw on the frosted glass while your partner guesses.',how:'Pick one of three words and draw it before time runs out. No letters, no numbers. The faster it is guessed, the more you both score. Your ink is limited, so draw smart.',
 opts:[['n','Drawings',[['4','4'],['6','6'],['10','10']]]],
 init(o){const n=+(o.n||4);return{n,i:0,ph:'pick',turn:rnd(2),wo:deal('words',[...WORDS.keys()],3),w:-1,gs:[],sc:[0,0],u:0,got:0}},
 rev(s,ok){s.ph='rev';s.got=ok?1:0;if(ok){const q=clamp((s.u-Date.now())/80000,0,1);s.sc[1-s.turn]+=50+Math.round(q*50);s.sc[s.turn]+=50+Math.round(q*25)}s.u=0;fx(s,ok?'win':'bad')},
 act(s,p,a,x){if(s.ph==='pick'&&p===s.turn&&s.wo.includes(a.c)){s.w=a.c;s.ph='draw';s.u=Date.now()+80000;fx(s,'in')}
  else if(s.ph==='draw'&&a.t&&p!==s.turn){const g=norm(a.t),w=norm(WORDS[s.w]),ok=g===w||(w.length>4&&lev(g,w)<=1)||(' '+g+' ').includes(' '+w+' ');if(ok)this.rev(s,1);else{s.gs=[...s.gs,a.t.slice(0,22)].slice(-6);fx(s,'tap')}}
  else if(s.ph==='draw'&&a.got)this.rev(s,1);
  else if(s.ph==='rev'&&a.next){if(++s.i>=s.n){const w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,'Hang these in a museum. Or on the fridge.',25);return}Object.assign(s,{ph:'pick',turn:1-s.turn,wo:deal('words',[...WORDS.keys()],3),w:-1,gs:[],got:0})}},
 tick(s,t){if(s.ph==='draw'&&s.u&&t>s.u){this.rev(s,0);return true}},
 mount:()=>`<div class="game"><div id="skt"></div><canvas id="cv" class="play glass" style="--w:360;--h:360" aria-label="Drawing window"></canvas><div id="skb"></div></div>`,
 bind(){const cv=$('#cv'),u=cur.ui;u.ink='';u.c=0;u.ik='';let on=false,lx=0,ly=0,ls=0,dirty=false;const ch=v=>String.fromCharCode(35+clamp(Math.round(v),0,89));
  const mine=()=>cur.s.ph==='draw'&&can(cur.s.turn),add=(x,y)=>{if(u.ink.length>INKMAX)return;u.ink+=ch(x/4)+ch(y/4);lx=x;ly=y;dirty=true};
  cv.onpointerdown=e=>{if(!mine()||on)return;cv.setPointerCapture(e.pointerId);on=e.pointerId+1;if(u.ink.length<INKMAX)u.ink+='!'+u.c;const[x,y]=at(e,cv,360);add(x,y)};
  cv.onpointermove=e=>{if(on!==e.pointerId+1)return;const[x,y]=at(e,cv,360);if(Math.hypot(x-lx,y-ly)>7)add(x,y)};cv.onpointerup=cv.onpointercancel=e=>{if(on===e.pointerId+1)on=false};
  u.un=()=>{const i=u.ink.lastIndexOf('!');u.ink=i<0?'':u.ink.slice(0,i);dirty=true};u.cl=()=>{u.ink='';dirty=true};
  stage(cv,360,360,(c,dt,t)=>{const s=cur.s,k=cur.id+'_'+s.i;if(u.ik!==k){u.ik=k;u.ink='';dirty=(App.mode==='net'||App.mode==='ctl')&&can(s.turn)}
   if(dirty&&t-ls>.1&&(App.mode==='net'||App.mode==='ctl')&&can(s.turn)){ls=t;dirty=false;App.mode==='ctl'?Link.live('ink',{k,s:u.ink}):Net.set({ink:{k,s:u.ink}})}
   let ink=App.tv?(u.rk===k?u.rink:''):u.ink;if(App.mode==='net'&&!can(s.turn)){const q=Net.peers.find(p=>p.presence?.ink?.k===k)?.presence.ink.s;ink=typeof q==='string'?q.slice(0,2200):''}
   const g=c.createLinearGradient(0,0,360,360);g.addColorStop(0,'#fff');g.addColorStop(1,'#dcebff');c.fillStyle=g;c.fillRect(0,0,360,360);for(const[x,y,r]of[[0,0,60],[360,0,46],[0,360,50],[360,360,64]])for(let i=0;i<3;i++)flakePath(c,x,y,r-i*14,'rgba(150,185,240,.55)',2);
   c.lineWidth=5;c.lineCap=c.lineJoin='round';for(const q of ink.split('!').slice(1)){c.strokeStyle=c.fillStyle=INKC[+q[0]]||INKC[0];const L=[];for(let i=1;i+1<q.length;i+=2)L.push([(q.charCodeAt(i)-35)*4,(q.charCodeAt(i+1)-35)*4]);if(!L.length)continue;if(L.length<2){ell(c,...L[0],3,3,c.fillStyle);continue}c.beginPath();c.moveTo(...L[0]);for(let i=1;i<L.length-1;i++)c.quadraticCurveTo(...L[i],(L[i][0]+L[i+1][0])/2,(L[i][1]+L[i+1][1])/2);c.lineTo(...L.at(-1));c.stroke()}
   const m=$('#inkm');if(m)m.style.width=clamp(100-u.ink.length/INKMAX*100,0,100)+'%'})},
 update(s){const T=$('#skt'),B_=$('#skb'),cv=$('#cv'),W=esc(WORDS[s.w]||'');cv.hidden=s.ph==='pick';
  if(s.ph==='pick'){swap(B_,'');swap(T,can(s.turn)?cover(s.turn,'pk'+s.i,'You are drawing. The word is secret.')||`<div class="card mid"><small>Drawing ${s.i+1} of ${s.n}</small><h2>Pick a word to draw</h2><div class="opts">${s.wo.map(k=>`<button class="opt" data-p="${s.turn}" data-a='{"c":${k}}'><span>${esc(WORDS[k])}</span></button>`).join('')}</div></div>`:wait(s.turn,'is picking something to draw'));return}
  const me=can(s.turn),both=meIdx()===2;swap(T,(s.u?clock(s.u,80000):'')+`<p class="who">${s.ph==='rev'?(s.got?`Yes! It was “${W}”`:`Time. It was “${W}”`):both?`${nm(s.turn)} draws, ${nm(1-s.turn)} guesses out loud`:me?`Draw: ${W}`:`What is ${nm(s.turn)} drawing?`}</p>`);
  const tools=`<div class="tools">${INKC.map((c,i)=>`<button data-ink="${i}" style="background:${c}" aria-label="Color ${i+1}" aria-pressed="${(cur.ui.c||0)===i}"></button>`).join('')}<button class="b ghost" data-un>Undo</button><button class="b ghost" data-cl>Clear</button></div><div class="ink"><i id="inkm"></i></div>`;
  const gs=`<div class="gs">${s.gs.map(g=>`<span>${esc(g)}</span>`).join('')}</div>`;
  if(swap(B_,s.ph==='rev'?B(s.i+1<s.n?'Next drawing':'See the score',{next:1},pm(),'big'):me?tools+gs+(both?`<button class="b ghost" id="peek">Hold to see the word again</button>${B('They got it!',{got:1},s.turn,'big')}`:''):App.tv?gs:gs+form(1-s.turn,'Your guess','Guess'))){
   $$('[data-ink]').forEach(b=>b.onclick=()=>{cur.ui.c=+b.dataset.ink;$$('[data-ink]').forEach(x=>x.setAttribute('aria-pressed',x===b))});const q=$('[data-un]');if(q){q.onclick=()=>cur.ui.un();$('[data-cl]').onclick=()=>cur.ui.cl()}
   const k=$('#peek');if(k){k.onpointerdown=()=>k.textContent=WORDS[cur.s.w];k.onpointerup=k.onpointerleave=()=>k.textContent='Hold to see the word again'}}},
 close(){Net.set({ink:null})}};
document.addEventListener('keydown',e=>{if(!cur||cur.s.done||!G[cur.k].key||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k.startsWith('Arrow')||(k===' '&&e.target.tagName!=='BUTTON'))e.preventDefault();if(!e.repeat||cur.k==='gift')G[cur.k].key(k)});
