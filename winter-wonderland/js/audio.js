// Everything you hear is synthesised here. The game-show theme is an original tune.
const Snd={
 ctx:null,on:true,track:null,tid:0,
 boot(){ if(!this.ctx){ try{const A=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new A();
   this.out=c.createDynamicsCompressor();this.out.connect(c.destination);
   this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.out);
   this.fxg=c.createGain();this.fxg.gain.value=.8;this.fxg.connect(this.out);
   const d=c.createDelay(1),f=c.createGain(),w=c.createGain();d.delayTime.value=.27;f.gain.value=.32;w.gain.value=.3;this.mus.connect(d);d.connect(f);f.connect(d);d.connect(w);w.connect(this.out);
   const b=this.nz=c.createBuffer(1,c.sampleRate,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }catch(e){return} }
  if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
 },
 toggle(){this.on=!this.on;if(this.out)this.out.disconnect(),this.on&&this.out.connect(this.ctx.destination);return this.on},
 note(f,t,d,{type='triangle',g=.2,a=.005,bus='mus',det=0,cut=0,slide=0}={}){const c=this.ctx;if(!c)return;const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);o.detune.value=det;
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0008,t+d);
  let n=o;if(cut){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(cut,t);q.frequency.exponentialRampToValueAtTime(cut*.35,t+d);o.connect(q);n=q}
  n.connect(v);v.connect(bus==='fx'?this.fxg:this.mus);o.start(t);o.stop(t+d+.05)},
 noise(t,d,{g=.2,hp=0,lp=0,bus='mus'}={}){const c=this.ctx;if(!c)return;const s=c.createBufferSource(),v=c.createGain(),q=c.createBiquadFilter();s.buffer=this.nz;q.type=hp?'highpass':'lowpass';q.frequency.value=hp||lp||4000;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q);q.connect(v);v.connect(bus==='fx'?this.fxg:this.mus);s.start(t,Math.random()*.4,d+.05)},
 bell(f,t,g=.16,bus='mus',d=1.3){this.note(f,t,d,{type:'sine',g,bus});this.note(f*2.76,t,d*.4,{type:'sine',g:g*.3,bus});this.note(f*2,t,d*.6,{type:'sine',g:g*.25,bus})},
 parse(s){const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};return s.split(' ').map(x=>{const L=x[0],low=L.toLowerCase();let o=L===low?60:72,i=1;if(x[1]===','){o-=12;i=2}return[440*2**((o+N[low]-69)/12),+x.slice(i)]})},
 tune(i,bus='mus',g=.2){this.boot();if(!this.ctx)return 0;const[,bpm,s]=TUNES[i];let t=this.ctx.currentTime+.08,b=60/bpm;const t0=t;for(const[f,d]of this.parse(s)){this.bell(f,t,g,bus,Math.max(.7,d*b*1.6));this.note(f/2,t,d*b,{g:g*.25,type:'sine',bus});t+=d*b}return(t-t0)*1000},
 stop(){clearTimeout(this.tid);this.track=null;if(this.mus){const o=this.mus,c=this.ctx;o.gain.cancelScheduledValues(c.currentTime);o.gain.setTargetAtTime(0,c.currentTime,.08);clearTimeout(this.bk);this.bk=setTimeout(()=>{o.gain.cancelScheduledValues(c.currentTime);o.gain.setTargetAtTime(.5,c.currentTime,.03)},420)}},
 play(name){if(this.track===name)return;this.boot();this.stop();if(!this.ctx||!name)return;this.track=name;let bar=0;const fn=this['bar_'+name];
  let t=this.ctx.currentTime+.6;const go=()=>{if(this.track!==name)return;while(t<this.ctx.currentTime+1.2){t+=fn.call(this,t,bar++)}this.tid=setTimeout(go,350)};this.tid=setTimeout(go,450)},
 // village: a music box playing old carols, one after another
 bar_village(t,n){const order=[2,5,9,12,6,3,13,14,10,15],i=order[n%order.length],[,bpm,s]=TUNES[i];const b=60/(bpm*.72);let u=t;for(const[f,d]of this.parse(s)){this.bell(f*(n%2?1:2)/1,u,.055,'mus',1.8);this.note(f/2,u,Math.max(1,d*b*1.3),{g:.018,type:'sine',a:.1});u+=d*b}return u-t+2.4},
 // game show: brass, slap bass and sleigh bells, 128 bpm
 bar_show(t,n){const b=60/128,h=b/2,R=[98,98,130.8,146.8][n%4]*(n%8===7?1.122:1),k=n%8;
  for(let i=0;i<4;i++){this.note(120,t+i*b,.16,{type:'sine',g:.42,slide:42});if(i%2)this.noise(t+i*b,.13,{g:.16,hp:1500});}
  for(let i=0;i<8;i++)this.noise(t+i*h,.05,{g:i%2?.07:.035,hp:7500});
  [0,3,4,6,7].forEach((s,i)=>this.note(R*[1,1,1.5,1.782,2][i],t+s*h,.2,{type:'sawtooth',g:.2,cut:900}));
  const ch=[1,1.26,1.498,1.782];[1.5,3.5].forEach(p=>ch.forEach((r,j)=>this.note(R*2*r,t+p*b,.16,{type:'sawtooth',g:.05,cut:2600,det:j*3})));
  const L=[[0,5,0,8],[.75,1,1,6],[0,9,0,8],[.75,1,1,5]],mel=k<4?[[0,2],[.5,2.5],[1,3],[2,2.5],[2.5,3],[3,4]]:[[0,4],[.75,3.36],[1.5,3],[2,2.5],[3,2],[3.5,2.25]];
  mel.forEach(([p,r])=>{[0,9].forEach(d=>this.note(R*2*r,t+p*b,.24,{type:'square',g:.045,cut:2400,det:d}))});return b*4},
 bar_arcade(t,n){const b=60/150,R=[130.8,110,87.3,98][n%4];for(let i=0;i<8;i++){this.note(R*[1,2,1.5,2,1,2,1.5,3][i]*2,t+i*b/2,.13,{type:'square',g:.045});if(i%2===0)this.note(R/1,t+i*b/2,.2,{g:.12});this.noise(t+i*b/2,.04,{g:.035,hp:7000})}if(n%2)[0,1,2,3].forEach(i=>this.bell(R*[8,6,5,6][i],t+i*b,.03,'mus',.4));return b*4},
 bar_think(t,n){const b=60/96,R=[110,87.3,130.8,98][n%4];this.note(R,t,b*3,{g:.12,type:'sine',a:.05});[2,3,4,3].forEach((r,i)=>this.bell(R*r*(i===2?1.5:1),t+i*b,.045,'mus',.9));[0,1,2,3].forEach(i=>this.noise(t+i*b+b/2,.03,{g:.03,hp:8000}));return b*4},
 sfx(k){this.boot();const c=this.ctx;if(!c||c.state==='suspended')return;const t=c.currentTime+.01,F='fx';({
  tap:()=>this.note(720,t,.06,{g:.09,bus:F}),
  ding:()=>{this.bell(1318,t,.3,F);this.bell(1975,t+.02,.18,F)},
  buzz:()=>[0,1].forEach(i=>this.note(92+i*4,t,.75,{type:'sawtooth',g:.24,bus:F,cut:900})),
  in:()=>this.note(520,t,.2,{type:'square',g:.12,bus:F,slide:1040}),
  good:()=>[523,659,784].forEach((f,i)=>this.bell(f,t+i*.08,.2,F,.6)),
  bad:()=>[330,262].forEach((f,i)=>this.note(f,t+i*.14,.25,{g:.2,bus:F})),
  win:()=>[523,659,784,1046,784,1046,1318].forEach((f,i)=>{this.bell(f,t+i*.11,.22,F,1);this.note(f/2,t+i*.11,.2,{type:'sawtooth',g:.07,bus:F,cut:2200})}),
  pop:()=>this.note(300,t,.09,{g:.2,bus:F,slide:900}),
  puff:()=>this.noise(t,.2,{g:.28,lp:1100,bus:F}),
  slide:()=>this.noise(t,.7,{g:.09,hp:2500,bus:F}),
  knock:()=>{this.note(240,t,.08,{g:.3,bus:F,slide:120});this.noise(t,.04,{g:.15,lp:2500,bus:F})},
  boom:()=>{this.note(130,t,.6,{type:'sine',g:.3,bus:F,slide:40});this.noise(t+.05,.7,{g:.07,hp:1800,bus:F})},
  tick:()=>this.note(1000,t,.03,{g:.08,bus:F}),
  open:()=>[392,494,587,784].forEach((f,i)=>this.bell(f,t+i*.06,.13,F,.7))
 }[k]||(()=>{}))()}
};
