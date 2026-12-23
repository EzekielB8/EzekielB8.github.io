// Who is playing, how two phones stay in step, and the frame every game sits in.
// One device ("host") owns a game's state. The other sends what it tapped. On one shared screen both players are local.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.random()*n|0,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuf=(a,r=Math.random)=>{a=[...a];for(let i=a.length;i>1;){const j=r()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(n,k)=>shuf([...Array(n).keys()]).slice(0,k);
const Store={get(k,d){try{return JSON.parse(localStorage.getItem('wl_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('wl_'+k,JSON.stringify(v))}catch(e){}}};
// deals questions without repeats until a list runs out
function deal(key,ids,k){let seen=Store.get('seen_'+key,[]);let left=ids.filter(i=>!seen.includes(i));if(left.length<k){seen=seen.filter(i=>!ids.includes(i));left=[...ids]}const out=shuf(left).slice(0,k);Store.set('seen_'+key,[...seen,...out]);return out}

const LV=[0,15,35,60,90,130],LVN=['Quiet village','Lamplight','Skating season','Northern lights','Firework nights','Legendary'];
const LVU=['','Lanterns light every path, antlers unlock, and the secret cabin opens','Penguins skate on the pond, and elf hats unlock','The northern lights come out, and the crown unlocks','Fireworks over the hills, and the star topper unlocks','A golden snowfall. You finished the village'];
const level=()=>LV.filter(x=>App.prog.f>=x).length-1;
const App={mode:null,me:Object.assign({n:'',a:[3,2,0,1,0,0,0]},Store.get('me',{})),p2:Object.assign({n:'',a:[3,5,0,3,5,1,5]},Store.get('p2',{})),prog:Object.assign({f:0,st:[],w:{},hm:[]},Store.get('prog',{})),orn:Store.get('orn',{}),db:null,canWrite:true,
 merge(p){if(!p||typeof p!=='object')return;const a=this.prog,l=level(),arr=x=>Array.isArray(x)?x.filter(v=>typeof v==='string'&&v.length<20):[];let ch=false;
  if(+p.f>a.f&&+p.f<1e6){a.f=+p.f;ch=true}for(const k of['st','hm'])for(const x of arr(p[k]).slice(0,60))if(!a[k].includes(x)){a[k].push(x);ch=true}
  for(const n in p.w||{}){const v=+p.w[n]||0;if(v>(a.w[n]||0)&&Object.keys(a.w).length<12){a.w[n]=v;ch=true}}
  if(ch){Store.set('prog',a);Hud();if(level()>l)levelUp(level())}return ch},
 save(){Store.set('prog',this.prog);Net.set({vil:this.prog});Hud();clearTimeout(this.sv);this.sv=setTimeout(()=>this.db&&this.canWrite&&this.db.doc('village/main').set(JSON.parse(JSON.stringify(this.prog))).catch(e=>{if(e?.code==='not_permitted')this.canWrite=false}),900)},
 award(f,stamp,win){const l=level();this.prog.f+=f;if(stamp&&!this.prog.st.includes(stamp))this.prog.st.push(stamp);if(win)this.prog.w[win]=(this.prog.w[win]||0)+1;this.save();if(level()>l)levelUp(level())},
 hang(id,o,share=true){if(!cleanOrn(o))return;this.orn[id]=cleanOrn(o);Store.set('orn',this.orn);if(share)Net.say({o:[id,this.orn[id]]});if(this.db&&this.canWrite)this.db.doc('ornaments/'+id).set(this.orn[id]).catch(()=>{});Tree.draw()}
};
const cleanOrn=o=>o&&typeof o==='object'?{x:clamp(+o.x||0,0,1),y:clamp(+o.y||0,0,1),i:clamp(o.i|0,0,11),n:String(o.n||'').slice(0,140),b:String(o.b||'').slice(0,14)}:null;
const cleanWho=a=>a&&typeof a==='object'&&Array.isArray(a.a)?{n:String(a.n||'Friend').slice(0,14),a:AVK.map((k,i)=>clamp(a.a[i]|0,0,AV[k].length-1))}:null;

const Net={room:null,peer:'me',peers:[],mine:{},ob:[],oi:0,seen:{},ready:false,failed:false,
 async init(){let r=null;try{r=await window.claude?.use?.('room')}catch(e){}if(!r){this.failed=true;UiNet();return}
  this.room=r;const dead=()=>{this.failed=true;this.room=null;this.peers=[];UiNet()};
  r.onPeers(c=>{this.ready=true;const me=c.peers.find(p=>p.sameTab);if(me)this.peer=me.peer;this.peers=c.peers.filter(p=>!p.sameTab&&p.kind!=='agent');this.sync();UiNet()},dead);
  if(Object.keys(this.mine).length)r.presence(this.mine).catch(()=>{})},
 set(p){Object.assign(this.mine,p);if(this.room&&App.mode==='net')this.room.presence(p).catch(e=>console.warn('presence',e?.code,e?.message))},
 say(x){this.ob=[...this.ob,{i:++this.oi,...x}].slice(-7);while(this.ob.length>1&&JSON.stringify(this.ob).length>900)this.ob.shift();this.set({ob:this.ob})},
 friends(){return App.mode==='net'?this.peers.filter(p=>cleanWho(p.presence?.who_)):[]},
 sync(){if(App.mode!=='net')return;let best=null;
  for(const p of this.peers){const q=p.presence||{};if(q.vil)App.merge(q.vil);
   const first=!(p.peer in this.seen);let top=this.seen[p.peer]||0;
   for(const it of Array.isArray(q.ob)?q.ob:[]){if(!(it?.i>top))continue;top=it.i;if(it.g){if(cur?.host&&cur.id===it.g){const pi=cur.pl.findIndex(x=>x.p===p.peer);if(pi>=0)apply(pi,it.a||{})}}else if(it.o)App.hang(String(it.o[0]).replace(/[^a-z0-9]/g,'').slice(0,16)||'x',it.o[1],false);else if(!first&&it.e)World.emote(p.peer,it)}
   this.seen[p.peer]=top;
   const g=q.ga;if(g&&G[g.k]&&g.s&&Array.isArray(g.pl)&&!left.has(g.id)&&(!best||g.t>best.g.t))best={g,p}}
  if(best){const{g,p}=best;if(!cur||(cur.id!==g.id&&g.t>cur.t)||(!cur.host&&cur.id===g.id&&g.rv!==cur.rv)){
    const d=Date.now()-g.n;off=cur&&!cur.host&&cur.hp===p.peer?Math.min(off,d):d;const same=cur?.id===g.id;
    const pl=g.pl.slice(0,2).map(x=>({...(cleanWho(x)||{n:'Friend',a:[0,1,0,0,0,0,0]}),p:String(x.p)}));
    if(cur?.host&&!same)this.set({ga:null});
    cur={id:g.id,k:g.k,t:g.t,rv:g.rv,s:JSON.parse(JSON.stringify(g.s)),o:g.o||{},cup:g.cup||null,pl,host:false,hp:p.peer,ui:same?cur.ui:{}};if(!same)opened();changed()}}
  if(cur&&!cur.host&&App.mode==='net'){const h=this.peers.find(p=>p.peer===cur.hp);if(!h||h.presence?.ga?.id!==cur.id){if(!cur.lost)cur.lost=setTimeout(()=>{if(cur&&!cur.host){const h=this.peers.find(p=>p.peer===cur.hp);if(!h||h.presence?.ga?.id!==cur.id)close_()}},h?250:3500)}else{clearTimeout(cur.lost);cur.lost=0}}
  else if(cur?.host&&cur.pl[1]&&!this.peers.some(p=>p.peer===cur.pl[1].p)){if(!cur.lost)cur.lost=setTimeout(()=>{if(cur?.host&&App.mode==='net'&&!this.peers.some(p=>p.peer===cur.pl[1].p)){toast(cur.pl[1].n+' dropped out. The game is closed.');close_()}},9000)}else if(cur){clearTimeout(cur.lost);cur.lost=0}}
};
const BOT={n:'Frosty bot',a:[0,0,0,1,6,2,0]};let cur=null,off=0;const left=new Set(),G={};
const now=()=>Date.now()-(cur&&!cur.host?off:0);
// App.tv: this screen hosts and nobody touches it. App.mode 'ctl': this phone is one player's controller.
const meIdx=()=>!cur||App.tv?-1:App.mode==='ctl'?App.seat:App.mode==='couch'?(App.solo&&G[cur.k].bot?0:2):cur.pl.findIndex(x=>x.p===Net.peer);
const can=p=>{const m=meIdx();return m===2||(m>=0&&m===p)};
// What each phone is doing right now. The TV reads this wherever a game would read a thumb or a key.
const Pad=[0,1].map(()=>({v:[0,0],pos:null,aim:null}));
const api={now,end(w,note,f=20){const s=cur.s;if(s.done)return;s.done={w,note,f};if(cur.cup){if(w===0||w===1)cur.cup.w[w]++;else{cur.cup.w[0]++;cur.cup.w[1]++}}fx(s,'win');App.award(f,cur.k,(w===0||w===1)&&!App.solo?cur.pl[w].n:null)}};
function fx(s,k){s.fx={n:(s.fx?.n||0)+1,k}}
function start(k,o={},cup=null){
 const fr=Net.friends();if(App.mode==='net'&&!fr.length){needFriend();return}
 const pl=App.mode==='net'?[{...App.me,p:Net.peer},{...cleanWho(fr[0].presence.who_),p:fr[0].peer}]:App.tv?Tv.players():[{...App.me,p:'a'},App.solo?{...BOT,p:'b'}:{...App.p2,p:'b'}];
 cur={id:'g'+Date.now().toString(36)+rnd(999),k,t:Math.max(Date.now(),(cur?.t||0)+1),rv:0,o,cup,pl,host:true,ui:{}};cur.s=G[k].init(o);opened();changed()}
function send(p,a){if(!cur)return;if(App.mode==='ctl')return Ctl.act(a);if(App.mode==='couch'||cur.host)apply(p,a);else Net.say({g:cur.id,a})}
function apply(p,a){if(!cur?.host)return;const s=cur.s;
 if(a.sh){if(a.sh==='quit'||a.sh==='stop'){if(App.mode==='net'&&p===1)toast(cur.pl[1].n+' headed back to the village.');close_();return}
  if(!s.done&&a.sh!=='skip')return;
  if(a.sh==='again')start(cur.k,cur.o,null);else if(a.sh==='wheel')start('wheel',{m:a.m||'game'},null);
  else if(a.sh==='next'&&cur.cup&&cur.cup.i<cur.cup.l.length-1){const c=cur.cup;c.i++;start(c.l[c.i],G[c.l[c.i]].cupo||{},c)}return}
 if(a.go){const k=String(a.go);if(cur.k==='wheel'&&G[k]&&!G[k].hidden)start(k,{});return}
 if(s.done)return;G[cur.k].act(s,p,a,api);changed()}
function changed(){if(!cur)return;if(cur.host){cur.rv++;if(App.mode==='net')Net.set({ga:{id:cur.id,k:cur.k,t:cur.t,rv:cur.rv,n:Date.now(),s:cur.s,o:cur.o,cup:cur.cup,pl:cur.pl}});if(App.tv)Tv.push()}
 const f=cur.s.fx;if(f&&f.n!==cur.ui.fx){if(cur.ui.fx!==undefined||f.n===1)Snd.sfx(f.k);cur.ui.fx=f.n}render()}
setInterval(()=>{if(cur?.host&&!cur.s.done&&G[cur.k].tick&&(G[cur.k].tick(cur.s,Date.now(),api)||cur.s.done))changed();if(App.solo&&cur?.host&&!cur.s.done)G[cur.k].bot?.(cur.s)},80);
let mounted='';
function opened(){mounted='';$('#pb')._h='';$('#sheet').hidden=true;$('#play').hidden=false;document.body.classList.add('ingame');$('#play').dataset.k=cur.k;setBg($('#play'),cur.k);Snd.sfx('open');Snd.play(G[cur.k].music||null);$('#pb').scrollTop=0}
function close_(){if(!cur)return;left.add(cur.id);G[cur.k].close?.();Net.set({rt:null});if(cur.host)Net.set({ga:null,ink:null});cur=null;mounted='';if(App.tv)Tv.push();$('#play').hidden=true;document.body.classList.remove('ingame');Snd.play('village');Hud()}
// ---- drawing the frame ----
const B=(label,a,p=0,cls='')=>can(p)?`<button class="b ${cls}" data-p="${p}" data-a="${esc(JSON.stringify(a))}">${label}</button>`:'';
const L=(label,key,cls='')=>`<button class="b ${cls}" data-l="${esc(key)}">${label}</button>`;
const nm=p=>esc(cur.pl[p]?.n||'');
const av=(p,s=76,pose='')=>`<canvas class="av" width="${s*2}" height="${s*2.5}" style="width:${s}px;height:${s*1.25}px" data-v="${cur.pl[p].a}" data-pose="${pose}" aria-hidden="true"></canvas>`;
const clock=(u,tot)=>`<div class="clock" data-u="${u}" data-tot="${tot}"><i></i><b></b></div>`;
// On one screen, secrets need a hand-over. Returns the cover, or '' when it is fine to show.
const cover=(p,key,what)=>meIdx()===2&&cur.ui.ok!==key?`<div class="cover">${av(p,104)}<h3>Pass it to ${nm(p)}</h3><p>${what}</p>${L(`I'm ${nm(p)}, and nobody is peeking`,key,'big')}</div>`:'';
const wait=(p,what)=>`<div class="wait">${av(p,84)}<p>${nm(p)} ${what}</p></div>`;
function render(){if(!cur)return;const g=G[cur.k],s=cur.s,c=cur.cup;
 $('#pt').textContent=g.name;$('#pc').textContent=c?`Frost Cup, event ${c.i+1} of ${c.l.length} · ${c.w[0]}–${c.w[1]}`:'';
 const sb=$('#ps');sb.hidden=!s.sc||!!s.done;if(s.sc){const h=[0,1].map(p=>`<div class="sc p${p} ${s.turn===p?'on':''}"><canvas class="av" width="${App.tv?264:88}" height="${App.tv?330:110}" data-v="${cur.pl[p].a}" data-bust="1"></canvas><span>${nm(p)}</span><b>${s.sc[p]}</b></div>`).join('');if(sb._h!==h){sb.innerHTML=h;sb._h=h}}
 const pb=$('#pb');
 if(s.done){if(mounted!=='done'+cur.id){g.close?.();mounted='done'+cur.id;pb._h='';pb.innerHTML=results();Snd.play('village');if(s.done.w!==-2)Confetti.go()}return}
 if(g.mount){if(mounted!==cur.id){mounted=cur.id;pb._h='';pb.innerHTML=g.mount(s);g.bind(pb)}g.update?.(s);return}
 mounted='';if(swap(pb,g.view(s)))g.after?.(s)}
// Replace a panel's contents only when they changed, keeping what someone is typing.
function swap(el,h){if(el._h===h&&el.firstChild)return false;el._h=h;const f=document.activeElement,keep={},fid=f&&el.contains(f)?f.id:'';el.querySelectorAll('input,textarea').forEach(e=>keep[e.id]=e.value);
 el.innerHTML=h;for(const id in keep){const e=document.getElementById(id);if(e)e.value=keep[id]}const t=(fid&&document.getElementById(fid))||el.querySelector('[autofocus]');t?.focus({preventScroll:true});return true}
function results(){const s=cur.s,d=s.done,c=cur.cup,co=d.w!==0&&d.w!==1,last=c&&c.i>=c.l.length-1,cw=last?(c.w[0]===c.w[1]?-1:c.w[0]>c.w[1]?0:1):-1;
 const head=last?(cw<0?'The Frost Cup is a tie':`${nm(cw)} wins the Frost Cup`):d.w===-1?'A perfect tie':co?(d.title||'You two did it'):`${nm(d.w)} wins`;
 const P=last?cw:d.w;
 return`<div class="res"><div class="stage">${av(0,120,d.w!==-2&&(co||P===0||P<0)?'win':'sad')}${last?`<svg viewBox="0 0 60 80" class="cupsvg"><path d="M12 6h36v18a18 18 0 01-36 0z" fill="#ffc93d"/><path d="M12 10H3q0 18 13 19M48 10h9q0 18-13 19" stroke="#ffc93d" stroke-width="4" fill="none"/><path d="M26 42h8v14h-8z" fill="#e09a1c"/><rect x="14" y="55" width="32" height="17" rx="3" fill="#7a4326"/><path d="M18 8h6v16q0 7 4 12-10-3-10-12z" fill="#fff" opacity=".45"/></svg>`:''}${av(1,120,d.w!==-2&&(co||P===1||P<0)?'win':'sad')}</div>
 <h2>${head}</h2>${s.sc&&!co||d.w===-1?`<p class="fin">${s.sc?.[0]??''} – ${s.sc?.[1]??''}</p>`:''}<p>${d.note||''}</p><p class="earn"><svg viewBox="0 0 24 24" width="22" height="22">${ORN[10]}</svg> ${d.f} snowflakes for the village</p>
 <div class="row">${c&&!last?B(`Next event: ${G[c.l[c.i+1]].name}`,{sh:'next'},pm(),'big'):B('Play again',{sh:'again'},pm(),'big')}</div>
 <div class="row">${co&&!last?'':B('Spin what the winner gets',{sh:'wheel',m:'stake'},pm(),'alt')}${B('Back to the village',{sh:'quit'},pm(),'ghost')}</div></div>`}
const pm=()=>{const m=meIdx();return m===1?1:0};
// ---- shared clicks, clocks and avatar canvases ----
// Two people tapping at once need pointerdown: browsers only fire click for one finger.
const FAST='.buzzer,.pad button,.tt,.fast';
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-a]');if(!b||!cur||!b.matches(FAST))return;send(+b.dataset.p,JSON.parse(b.dataset.a))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-l]');if(!b||!cur||(b.matches(FAST)&&e.detail))return;Snd.sfx('tap');if(b.dataset.l){cur.ui.ok=b.dataset.l;cur.ui.okt=Date.now();render();return}send(+b.dataset.p,JSON.parse(b.dataset.a))});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(!f.dataset.p||!cur)return;const i=f.querySelector('input'),v=i.value.trim();if(!v)return;i.value='';send(+f.dataset.p,{[f.dataset.k||'t']:v.slice(0,40)})});
let lt=0;function paint(t){t/=1000;if(t-lt>.033){lt=t;for(const c of $$('canvas.av')){if(!c.offsetParent)continue;const x=c.getContext('2d'),w=c.width,h=c.height,b=c.dataset.bust;x.clearRect(0,0,w,h);const v=c.dataset.v.split(',').map(Number);b?drawChar(x,v,w/2,h*1.32,w/50,{t,shadow:false}):drawChar(x,v,w/2,h*.92,w/(+c.dataset.z||106),{t,pose:c.dataset.pose,live:+c.dataset.live||1})}
  for(const c of $$('.clock[data-u]')){const l=Math.max(0,c.dataset.u-now()),q=Math.ceil(l/1000);c.firstChild.style.width=clamp(l/c.dataset.tot*100,0,100)+'%';if(c.lastChild.textContent!==''+q){c.lastChild.textContent=q;c.classList.toggle('low',q<=5);if(q<=5&&q>0&&!$('#play').hidden)Snd.sfx('tick')}}}
 requestAnimationFrame(paint)}requestAnimationFrame(paint);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),4200)}
const Confetti={go(){const c=$('#conf');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const w=c.width=innerWidth,h=c.height=innerHeight,x=c.getContext('2d'),P=[...Array(110)].map(()=>({x:w/2+(Math.random()-.5)*w*.5,y:h*.45,a:(Math.random()-.5)*14,b:-6-Math.random()*13,r:Math.random()*6,k:rnd(5),z:5+Math.random()*7}));let n=0;const C=['#d9263f','#ffd84a','#fff','#54c5b1','#7cc0ff'];const f=()=>{x.clearRect(0,0,w,h);for(const p of P){p.x+=p.a*=.985;p.y+=p.b+=.34;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);if(p.k===2)flakePath(x,0,0,p.z,'#fff',1.6);else{x.fillStyle=C[p.k];x.fillRect(-p.z/2,-p.z/3,p.z,p.z*.6)}x.restore()}if(++n<170)requestAnimationFrame(f);else x.clearRect(0,0,w,h)};f()}};

// ================= TV + phones: the room-code layer =================
// Phones only ever talk to the TV. The TV sends everyone the same full picture, so a dropped or late phone just needs the next one.
//   Link.host(code,{msg(id,m),gone(id)})  -> resolves with the code that was opened;  Link.cast(state)
//   Link.join(code,{state(m),status(s)})  -> Link.send(m) for taps (kept in order), Link.live(key,v) for sticks (latest wins)
// Two carriers: PeerJS (WebRTC, no accounts) on ordinary web hosting, and Claude's own live room when the page runs as a Claude artifact.
const loadJs=(...u)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u[0];s.onload=ok;s.onerror=()=>u.length>1?loadJs(...u.slice(1)).then(ok,no):no(Error('load'));document.head.append(s)});
const CODE='BCDFGHJKLMNPQRSTVWXZ',newCode=()=>[0,0,0,0].map(()=>CODE[rnd(CODE.length)]).join(''),cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const Link={kind:'',code:'',id:'',last:null,
 me(){if(!this.id){try{this.id=sessionStorage.wl_pid||(sessionStorage.wl_pid='p'+Math.random().toString(36).slice(2,12))}catch(e){this.id='p'+Math.random().toString(36).slice(2,12)}}return this.id},
 async room(){let r=null;try{r=await window.claude?.use?.('room')}catch(e){}return r},
 pid:c=>'wonderland26-'+c.toLowerCase(),
 peerjs(){return window.Peer?Promise.resolve():loadJs('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js')},
 async host(code,cb){this.cb=cb;if(window.claude?.use)return this.hostRoom(code,cb);
  await this.peerjs();this.kind='peer';const C=this.C=new Map();this.pr=null;
  const seen=setInterval(()=>{for(const[id,c]of C)if(Date.now()-c.at>9000){C.delete(id);try{c.k.close()}catch(e){}cb.gone(id)}else try{c.k.send({t:'ping'})}catch(e){}},2500);
  const open=(cd,tries)=>new Promise((ok,no)=>{const p=new Peer(this.pid(cd),window.PEER_OPTS||{});let up=false;
   p.on('open',()=>{if(up)return;up=true;this.code=cd;this.pr=p;ok(cd)});
   p.on('disconnected',()=>{if(up&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1200)});
   p.on('error',e=>{if(up)return;p.destroy();if(e.type==='unavailable-id')setTimeout(()=>open(tries>0?cd:newCode(),tries-1).then(ok,no),tries>0?1500:0);else no(e)});
   p.on('connection',k=>{let id='';k.on('data',m=>{if(!m||typeof m!=='object')return;if(m.t==='hi'){id=String(m.id||'').slice(0,24);const o=C.get(id);if(o&&o.k!==k)try{o.k.close()}catch(e){}C.set(id,{k,at:Date.now()})}const c=C.get(id);if(!c||c.k!==k)return;c.at=Date.now();if(m.t!=='ping')cb.msg(id,m);if(m.t==='hi'&&this.last)k.send(this.last)});
    k.on('close',()=>{if(C.get(id)?.k===k){C.delete(id);cb.gone(id)}})})});
  return open(code,3)},
 cast(m){this.last=m;if(this.kind==='room')this.nr?.presence({tv:1,st:m}).catch(e=>console.warn('tv',e?.message));else if(this.C)for(const c of this.C.values())try{c.k.send(m)}catch(e){}},
 async hostRoom(code,cb){const r=await this.room();if(!r)throw Error('room');this.kind='room';this.nr=await r.join('tv-'+code.toLowerCase());this.code=code;const S={};await this.nr.presence({tv:1});
  this.nr.onPeers(c=>{for(const p of c.peers){const q=p.presence;if(p.sameTab||!q?.pid)continue;const id=String(q.pid).slice(0,24),s=S[p.peer]||(S[p.peer]={id,i:0,l:{}});for(const it of Array.isArray(q.ob)?q.ob:[])if(it?.i>s.i){s.i=it.i;cb.msg(id,it.m||{})}for(const k in q.lv||{}){const v=JSON.stringify(q.lv[k]);if(s.l[k]!==v){s.l[k]=v;cb.msg(id,{t:k,v:q.lv[k]})}}}
   for(const k in S)if(!c.peers.some(p=>p.peer===k)){const id=S[k].id;delete S[k];if(!Object.values(S).some(s=>s.id===id))cb.gone(id)}});return code},
 async join(code,cb){this.stop?.();this.cb=cb;this.code=code;cb.status('wait');if(window.claude?.use)return this.joinRoom(code,cb);
  try{await this.peerjs()}catch(e){cb.status('fail');return}this.kind='peer';let dead=false,p=null,k=null,at=0,tm=0,tries=0;
  const again=(ms=1400)=>{if(dead)return;clearTimeout(tm);this.k=null;tm=setTimeout(go,ms)},go=()=>{if(dead)return;try{p?.destroy()}catch(e){}k=null;tries++;const q=p=new Peer(window.PEER_OPTS||{});
   q.on('error',e=>{if(q!==p)return;cb.status(e.type==='peer-unavailable'?'none':'off');again(e.type==='peer-unavailable'?2600:1600)});
   q.on('open',()=>{if(q!==p)return;k=q.connect(this.pid(code),{reliable:true,serialization:'json'});const c=k;c.on('open',()=>{if(c!==k)return;at=Date.now();this.k=c;cb.status('on')});c.on('data',m=>{if(c!==k)return;at=Date.now();if(m?.t==='s')cb.state(m)});c.on('close',()=>{if(c!==k)return;cb.status('off');again()})})};
  const hb=setInterval(()=>{if(this.k){if(Date.now()-at>9000){cb.status('off');again(0)}else this.raw({t:'ping'})}else if(p&&tries&&Date.now()-(this.tryAt||0)>9000){this.tryAt=Date.now();again(0)}},2500),vis=()=>{if(!document.hidden&&(!this.k||Date.now()-at>4000)){cb.status('off');again(0)}};
  document.addEventListener('visibilitychange',vis);this.stop=()=>{dead=true;clearInterval(hb);clearTimeout(tm);document.removeEventListener('visibilitychange',vis);try{p?.destroy()}catch(e){}this.k=null;this.stop=null};this.tryAt=Date.now();go()},
 async joinRoom(code,cb){const r=await this.room();if(!r){cb.status('fail');return}this.kind='room';let nr;try{nr=await r.join('tv-'+code.toLowerCase())}catch(e){cb.status('fail');return}this.nr=nr;this.ob=[];this.oi=0;this.lv={};let got=0,ls='';
  nr.onPeers(c=>{const h=c.peers.find(p=>!p.sameTab&&p.presence?.tv);if(!h){cb.status(got?'off':'none');return}if(!got){got=1}cb.status('on');const st=h.presence.st;if(st&&st!==ls){ls=st;cb.state(JSON.parse(JSON.stringify(st)))}});nr.presence({pid:this.me()});this.stop=()=>{nr.leave();this.stop=null};setTimeout(()=>!got&&cb.status('none'),3500)},
 raw(m){try{this.k?.send(m)}catch(e){}},
 send(m){if(this.kind==='room'){this.ob=[...this.ob,{i:++this.oi,m}].slice(-8);while(this.ob.length>1&&JSON.stringify(this.ob).length>1100)this.ob.shift();this.nr?.presence({pid:this.me(),ob:this.ob}).catch(()=>{})}else this.raw(m)},
 live(t,v){if(this.kind==='room'){this.lv={...this.lv,[t]:v};this.nr?.presence({lv:this.lv}).catch(()=>{})}else this.raw({t,v})}
};
