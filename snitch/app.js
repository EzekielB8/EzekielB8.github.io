const $=i=>document.getElementById(i),app=$('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const COL=['#36b5ff','#ff8a1f','#b98cff','#ff8fc4','#20c6b0','#f2c200','#8fa2b8','#c98d5e'];
const HAT=[
 '<path d="M20 34Q22 4 50 4T80 34Z" fill="#1c0a10"/><rect x="16" y="28" width="68" height="11" rx="5" fill="#46303a"/>',
 '<path d="M28 28 33 6Q50 0 67 6L72 28Z" fill="#5b3a2a"/><rect x="29" y="20" width="42" height="8" fill="#1c0a10"/><ellipse cx="50" cy="30" rx="42" ry="7" fill="#5b3a2a"/>',
 '<path d="M22 32Q24 8 50 8T78 32Z" fill="#17616b"/><path d="M50 26H92Q96 35 84 35H50Z" fill="#0f4048"/>',
 '<path d="M50 24Q40 2 26 8 34 14 40 26ZM50 24Q50-2 66 3 58 12 58 26Z" fill="#1c0a10"/>'];
let uid=0;
const inner=(i,look=0)=>{const k='c'+(uid++),b='M14 122V62Q14 20 50 20T86 62V122Z';
 return `<clipPath id="${k}"><path d="${b}"/></clipPath><path d="${b}" fill="${COL[i%8]}"/><path clip-path="url(#${k})" d="M66 10H100V122H58Q78 70 66 10Z" fill="#1c0a10" opacity=".18"/><path clip-path="url(#${k})" d="M10 46Q50 38 90 46V68Q68 74 50 64 32 74 10 68Z" fill="#1c0a10"/><ellipse cx="34" cy="56" rx="9" ry="7.5" fill="#fff"/><ellipse cx="66" cy="56" rx="9" ry="7.5" fill="#fff"/><circle cx="${34+look}" cy="57" r="4" fill="#1c0a10"/><circle cx="${66+look}" cy="57" r="4" fill="#1c0a10"/><path d="M${42+look/2} 84Q50 ${look?80:91} ${60+look/2} 83" fill="none" stroke="#1c0a10" stroke-width="4" stroke-linecap="round"/>${HAT[i%4]}`};
const av=(i,l,c='')=>`<svg class="av ${c}" viewBox="0 0 100 120" aria-hidden="true">${inner(i,l)}</svg>`;
const hero=()=>{const a=(i,x,y,s,l)=>`<g transform="translate(${x} ${y}) scale(${s})">${inner(i,l)}</g>`;
 const bolts=[...Array(12)].map((_,n)=>{const t=n*Math.PI/6;return `<circle cx="${280+118*Math.cos(t)}" cy="${128+118*Math.sin(t)}" r="7" fill="#7d8794"/>`}).join('');
 return `<div class="hero"><svg viewBox="0 0 560 270" role="img" aria-label="Four masked robbers in front of a bank vault. One is looking sideways at a glowing phone."><defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9eef3"/><stop offset="1" stop-color="#9aa6b4"/></linearGradient></defs><path d="M0 0H560V270H0Z" fill="#9c0f28"/><path d="M0 0H92V270H0ZM468 0H560V270H468Z" fill="#7f0a1f"/><circle cx="280" cy="128" r="142" fill="#5f0616"/><circle cx="280" cy="128" r="134" fill="url(#st)"/>${bolts}<circle cx="280" cy="128" r="96" fill="#b7c1cc"/><path d="M280 32A96 96 0 0 1 280 224Q330 128 280 32Z" fill="#8c98a6"/><g stroke="#1c0a10" stroke-width="11" stroke-linecap="round"><path d="M280 34V150M222 66 338 184M338 66 222 184"/></g><circle cx="280" cy="112" r="24" fill="#d11a38" stroke="#1c0a10" stroke-width="8"/>${a(2,8,134,1.25,0)}${a(0,140,152,1.15,0)}${a(3,296,150,1.15,0)}${a(1,414,122,1.35,-5)}<g transform="rotate(-10 420 230)"><rect x="398" y="204" width="38" height="60" rx="7" fill="#1c0a10"/><rect x="403" y="210" width="28" height="46" rx="3" fill="#ffe14a"/></g></svg></div>`};

const JOBS=[
 {n:'Get inside',t:'Slip past the lobby cameras.',good:'Loop the cameras',cash:'Raid the cash drawer',tip:'Text the cops the address'},
 {n:'Crack the vault',t:'Everyone holds a piece of the code.',good:'Enter your digits right',cash:'Stuff your own pockets',tip:'Enter the wrong digits'},
 {n:'Get away',t:'The van is running. Nobody look suspicious.',good:'Stick to the route',cash:'Grab one more bag',tip:'Turn your location on'}];

const store={get:k=>{try{return localStorage.getItem('snitch_'+k)}catch(e){return null}},set:(k,v)=>{try{v===null?localStorage.removeItem('snitch_'+k):localStorage.setItem('snitch_'+k,v)}catch(e){}}};
let token=store.get('token'),G=null,off=[],end=0,sel=[],peek=false,sure=false,busy=false,fails=0,asked=0,applied=0;
const wanted=()=>(new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,4);

async function rpc(fn,args){
 let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
 try{r=await fetch(API+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args),signal:c.signal})}
 catch(e){throw Error('offline')}finally{clearTimeout(t)}
 const d=await r.json().catch(()=>null);
 if(!r.ok)throw Error(d&&d.code==='P0001'?d.message:'offline');
 return d}
let tt;const toast=(m,ms=4500)=>{$('toast').textContent=m;clearTimeout(tt);if(ms)tt=setTimeout(()=>$('toast').textContent='',ms)};
const NET='Can\'t reach the game. Trying again.';

// Replies can land out of order, so an older one never replaces a newer one.
function take(d,n){
 if(n<applied)return;applied=n;
 if(d.gone){if(token){token=null;store.set('token',null);G=null;draw(true);if(!sure)toast('You\'re no longer in that game.')}return}
 end=Date.now()+d.left*1000;
 const o=JSON.stringify(d.off)!==JSON.stringify(off);off=d.off;
 if(d.phase){const was=G&&G.phase+G.round;G=d;const ch=was!==G.phase+G.round;
  if(ch){sel=[];peek=false;sure=false;if(G.phase==='vote'||G.phase==='move')try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}
  draw(ch);chat()}
 else if(o&&G)draw()}
async function poll(){
 if(token&&!busy&&!document.hidden){const n=++asked;
  try{const d=await rpc('snitch_state',{p_token:token,p_v:G?G.v:0});if(fails>1)toast('');fails=0;if(token)take(d,n)}
  catch(e){if(++fails>1)toast(NET,0)}}
 setTimeout(poll,fails?Math.min(5000,1000*fails):1100)}
async function act(d,val=null){
 if(busy)return;busy=true;const n=++asked;
 try{take(await rpc('snitch_act',{p_token:token,p_do:d,p_phase:G.phase,p_val:val}),n)}
 catch(e){toast(e.message==='offline'?'That didn\'t go through. Try again.':e.message);draw()}
 finally{busy=false}}
async function enter(fn,args){
 if(busy)return;busy=true;const n=++asked;
 try{const d=await rpc(fn,args);token=d.token;store.set('token',token);store.set('name',args.p_name.trim());history.replaceState(null,'',location.pathname+'?room='+d.code);
  G=null;take(await rpc('snitch_state',{p_token:token,p_v:0}),n)}
 catch(e){toast(e.message==='offline'?'Can\'t reach the game right now. Check your connection and try again.':e.message)}
 finally{busy=false}}

const seat=i=>G.players.find(p=>p.seat===i)||{name:'Someone',seat:0};
const crew=()=>G.players.filter(p=>p.seated&&!p.gone),alive=()=>crew().filter(p=>!p.jail);
const btn=(a,t,c='',x='')=>`<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
const heat=nw=>{const h=Math.min(G.heat,G.max);return `<div><div class="heat" role="img" aria-label="Police heat ${h} of ${G.max}">${[...Array(G.max)].map((_,i)=>`<i class="${i<h?'on':''} ${nw&&pop&&i<h&&i>=G.heat-G.trip?'new':''}" style="animation-delay:${(i-G.heat+G.trip)*.45+.3}s"></i>`).join('')}</div><p style="margin-top:6px">Police heat. If it fills up, the snitch wins.</p></div>`};
const clock=l=>`<div class="bar"><span>${l}</span><b data-t role="timer"></b></div>`;
const who=()=>`<div class="crew">${crew().map(p=>`<div>${av(p.seat,0,off.includes(p.seat)?'away':'')}${esc(p.name)}<br><span class="${p.done?'ok':''}">${p.jail?'in jail':off.includes(p.seat)?'away':p.done?'ready':'...'}</span></div>`).join('')}</div>`;
const texts=()=>{const m=G.me;return `<div class="phone"><div class="scr"><span class="who">Unknown number</span><p class="msg k">${m.jail?'You\'re in jail. You can\'t vote, but you can still talk.':m.snitch?`You're the snitch. Don't get caught.${m.pals.length?` Your partner is ${esc(m.pals.join(', '))}.`:''}`:'You\'re crew. Find the snitch.'}</p><p class="msg">Dare for $50: ${esc(m.dare||'')}</p></div></div>`};
const rules=`<details><summary>How to play</summary><ol><li>Everyone gets secret texts and picks a move in private.</li><li>Crew can do their job, or pocket $100. Pocketing cash trips an alarm, and so does the snitch.</li><li>You all see how many alarms went off, but not who did it. Argue.</li><li>Vote in secret. Most votes goes to jail. A tie means nobody goes.</li><li>Everyone also gets a secret dare, so everybody acts weird. If half the group saw you do it, you get $50.</li><li>Catch the snitch within three jobs and the crew wins. With 7 or 8 players there are two snitches.</li></ol></details>`;
const settings=()=>G.me.host?`<div class="grid"><label>Dares<select id="pack"><option value="clean">Clean</option><option value="spicy" ${G.pack==='spicy'?'selected':''}>Spicy</option></select></label><label>Time to argue<select id="talk">${[60,90,120,180].map(t=>`<option value="${t}" ${t===G.talk?'selected':''}>${t} seconds</option>`).join('')}</select></label></div>`:`<p>${G.pack==='spicy'?'Spicy':'Clean'} dares, ${G.talk} seconds to argue.</p>`;
const starter=t=>{const n=G.players.filter(p=>!p.gone&&!off.includes(p.seat)).length;return G.me.host?btn('start',n<4?`Waiting for ${4-n} more`:t,'',n<4?'disabled':''):`<p style="text-align:center">Waiting for ${esc((G.players.find(p=>p.host)||{name:'the host'}).name)} to start.</p>`};
const link=()=>location.origin+location.pathname+'?room='+G.code;
const qr=()=>{try{const q=qrcode(0,'M');q.addData(link());q.make();return q.createSvgTag({scalable:true,margin:1}).replace('<svg','<svg class="qr" role="img" aria-label="QR code to join"')}catch(e){return ''}};

const V={
 home:()=>{const c=wanted();return `${hero()}<h1>Snitch</h1><p>Rob a bank with your friends. One of you is texting the cops. 4 to 8 players, each on your own phone.</p>
  <form class="card" id="joinf"><label>Your name<input id="name" maxlength="14" autocomplete="nickname" value="${esc(store.get('name')||'')}"></label>
  <label>Game code<input id="codei" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase" value="${esc(c)}"></label><button class="btn">Join game</button></form>
  ${btn('create','Start a new game','w')}${rules}<p style="text-align:center"><a class="link" href="one-phone.html">Only have one phone? Pass it around</a></p>`},
 lobby:()=>`<div class="card share"><div><p>Game code</p><p class="code">${G.code}</p><button class="link" style="padding:0" data-a="share">Send invite link</button></div>${qr()}</div>
  <div class="card"><h1 style="font-size:26px">${G.players.length} in the crew</h1>${G.players.map(p=>`<div class="row">${av(p.seat,0,off.includes(p.seat)?'away':'')}<span class="g">${esc(p.name)}${p.seat===G.me.seat?' (you)':''}<small>${off.includes(p.seat)?'away':p.host?'host':''}</small></span>${G.me.host&&p.seat!==G.me.seat?`<button class="link" data-a="kick" data-i="${p.seat}" aria-label="Remove ${esc(p.name)}">Remove</button>`:''}</div>`).join('')}${settings()}</div>${starter('Start the heist')}${rules}`,
 move:()=>{const j=JOBS[G.round],m=G.me,d=m.move!==null;return `${clock(`Job ${G.round+1} of 3`)}<h1>${j.n}</h1><p>${j.t}</p>${texts()}
  ${m.jail||d?`<p>${m.jail?'Sit tight while they work.':'Locked in. Act normal.'}</p>${who()}`:`<div class="pick end">${btn('move',`${j.good}<small>No alarm</small>`,'w','data-i="0"')}${btn('move',`${m.snitch?j.tip:j.cash}<small>${m.snitch?'Trips an alarm':'Trips an alarm, $100 if crew wins'}</small>`,'w','data-i="1"')}</div>`}`},
 talk:()=>`<div class="mid"><p>${G.trip===1?'1 alarm':G.trip+' alarms'} tripped. ${G.trip?'Snitch, or somebody getting greedy?':'The snitch is playing nice.'}</p><h1>Who's the snitch?</h1><div class="big time" data-t role="timer"></div></div>${heat(true)}
  <button class="link" data-a="peek" aria-expanded="${peek}">${peek?'Hide my texts':'Check my dare'}</button>${peek?texts():''}${who()}
  ${G.me.jail?'':btn('ready',G.me.ready?'Not ready after all':'Ready to vote',G.me.ready?'w':'')}${G.me.host?'<button class="link" data-a="next">Skip to the vote</button>':''}`,
 vote:()=>{const d=G.me.vote!==null;return `${clock('Voting ends in')}<h1>${G.me.jail?'They\'re voting':d?'Vote is in':'Who goes to jail?'}</h1>${G.me.jail||d?`<p>${d?(G.me.vote<0?'You voted for nobody.':`You voted for ${esc(seat(G.me.vote).name)}.`):'No votes from jail.'}</p>${who()}`:
  `<p>Nobody sees your vote until everyone is done.</p><div class="grid">${alive().filter(p=>p.seat!==G.me.seat).map(p=>`<button class="opt" data-a="sel" data-i="${p.seat}" aria-pressed="${sel[0]===p.seat}">${av(p.seat)}<span>${esc(p.name)}</span></button>`).join('')}</div><button class="opt" data-a="sel" data-i="-1" aria-pressed="${sel[0]===-1}"><span>Nobody</span></button>${btn('vote','Lock in my vote','end',sel.length?'':'disabled')}`}`},
 jail:()=>{const p=G.jailed>=0?seat(G.jailed):null,vs=crew().filter(q=>q.vote!==null&&q.vote!==undefined),two=crew().length>6;
  return `<div class="mid">${p?av(p.seat,p.snitch?-5:0):''}<h1>${p?`${esc(p.name)} was ${p.snitch?(two?'a snitch':'the snitch'):'innocent'}`:'Nobody goes to jail'}</h1><p>${p?(p.snitch?(two?'If there\'s another one out there, keep looking.':'Got them.'):'Nice work, everybody. The snitch is still here.'):'No agreement, so the snitch keeps going.'}</p></div>
  ${vs.length?`<div class="card"><h2>Who voted for who</h2>${vs.map(q=>`<div class="row">${av(q.seat)}<span class="g">${esc(q.name)} voted for ${q.vote<0?'nobody':esc(seat(q.vote).name)}</span></div>`).join('')}</div>`:''}${G.me.host?btn('next','Show the dares'):clock('Dares in')}`},
 dares:()=>{const d=G.me.did!==null;return `${clock('Who did their dare?')}<p>${!G.me.seated?'They\'re deciding who pulled it off.':d?'Sent. Waiting for everyone else.':'Tap everyone you saw do it. Half the group has to agree for the $50.'}</p><div class="list">${crew().map(p=>{const me=p.seat===G.me.seat;return `<button class="opt" data-a="tog" data-i="${p.seat}" aria-pressed="${(d?G.me.did:sel).includes(p.seat)}" ${me||d||!G.me.seated?'disabled':''}>${av(p.seat)}<span>${esc(p.name)}${me?' (you)':''}<small>${esc(p.dare||'')}</small></span></button>`}).join('')}</div>${d||!G.me.seated?'':btn('did',sel.length?'Send':'Nobody did it','end')}`},
 over:()=>{const c=G.win==='crew',sn=G.players.filter(p=>p.snitch),nm=sn.map(p=>esc(p.name)).join(' and ');
  const why={heat:'Too many alarms. The cops showed up.',escaped:'Three jobs and nobody caught on.',outnumbered:'Not enough honest crew left.',caught:'Caught in time.',left:'Someone walked out mid-heist.'}[G.reason]||'';
  return `<div class="mid"><div class="row">${sn.map(p=>av(p.seat,-5)).join('')}</div><h1>${c?'The crew got away':sn.length>1?'The snitches win':'The snitch wins'}</h1><p>${why} ${nm?`It was ${nm}.`:''} ${c?'Crew gets $200 each, or $100 from jail, plus anything pocketed.':'The snitch side gets $500 each. Pocketed cash is gone.'}</p></div>
  <div class="card"><h2>Cash so far</h2>${G.players.filter(p=>!p.gone).sort((a,b)=>b.bank-a.bank).map(p=>`<div class="row">${av(p.seat,0,off.includes(p.seat)?'away':'')}<span class="g">${esc(p.name)}${p.got&&!p.snitch?`<small>pocketed $${p.got}</small>`:''}</span><span class="cash">$${p.bank}</span></div>`).join('')}${settings()}</div>${starter('Run it back')}<button class="link" data-a="share">Invite someone else (${G.code})</button>`}
};
let pop=false;
function draw(jump){pop=!!jump;
 uid=0;const s=!token?'home':G?G.phase:'';
 const wait=G&&!G.me.seated&&['move','talk','vote','jail'].includes(s);
 app.innerHTML=!s?'<div class="mid"><h1>Getting you back in</h1></div>':(wait?`<p>You're watching this one. You're in when the next game starts.</p>`:'')+(wait&&s!=='jail'?`<div class="mid"><h1>${JOBS[G.round].n}</h1><p>${{move:'They\'re picking their moves.',talk:`${G.trip} alarms tripped. They're arguing.`,vote:'They\'re voting.'}[s]}</p>${who()}</div>`:V[s]());
 $('foot').innerHTML=token?`<button class="link" data-a="leave">${sure?'Tap again to leave the game':'Leave game'}</button>`:'';
 $('chat').hidden=!G||G.phase==='move';
 ticktock();
 if(jump){scrollTo(0,0);const h=app.querySelector('h1');if(h&&s!=='home'){h.tabIndex=-1;h.focus({preventScroll:true})}}}
let lastId=0;
function chat(){const l=$('log'),id=G.chat.length?G.chat[G.chat.length-1].id:0;if(id===lastId&&l.childElementCount)return;
 const low=l.scrollHeight-l.scrollTop-l.clientHeight<40||!lastId;lastId=id;
 l.innerHTML=G.chat.map(m=>`<p><b style="color:${COL[m.seat]==='#8fa2b8'?'#d5dfeb':COL[m.seat]==='#c98d5e'?'#f0c39e':COL[m.seat]==='#36b5ff'?'#9bdcff':COL[m.seat]==='#b98cff'?'#dcc6ff':COL[m.seat]==='#20c6b0'?'#8df0e2':COL[m.seat]==='#ff8a1f'?'#ffc48e':'#ffd0e5'}">${esc(m.name)}</b> ${esc(m.body)}</p>`).join('')||'<p>No messages yet.</p>';
 if(low)l.scrollTop=l.scrollHeight}
const ticktock=()=>document.querySelectorAll('[data-t]').forEach(e=>{const n=String(Math.max(0,Math.ceil((end-Date.now())/1000)));if(e.textContent!==n)e.textContent=n});
setInterval(ticktock,250);

const A={
 create(){enter('snitch_create',{p_name:$('name').value})},
 async share(){const u=link();try{if(navigator.share){await navigator.share({title:'Snitch',text:'Get in, we\'re robbing a bank.',url:u});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);toast('Invite link copied.')}catch(e){toast(u,12000)}},
 kick(i){act('kick',i)},start(){act('start')},move(i){act('move',i)},ready(){act('ready')},next(){act('next')},
 peek(){peek=!peek;draw()},sel(i){sel=[i];draw()},vote(){if(sel.length)act('vote',sel[0])},
 tog(i){sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i];draw()},did(){act('did',sel)},
 leave(){if(!sure){sure=true;draw();return}history.replaceState(null,'',location.pathname);if(G)act('leave');else{token=null;store.set('token',null);draw(true)}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;awake();A[b.dataset.a](b.dataset.i===undefined?undefined:+b.dataset.i)});
document.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.id==='joinf')enter('snitch_join',{p_code:$('codei').value,p_name:$('name').value});
 if(e.target.id==='say'){const v=$('line').value.trim();if(v&&!busy){$('line').value='';act('chat',v)}}});
document.addEventListener('change',e=>{if(e.target.id==='pack'||e.target.id==='talk')act('set',{[e.target.id]:e.target.value})});
let lock;const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch(e){}};
draw(true);poll();
