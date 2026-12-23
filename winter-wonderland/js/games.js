// Every game: init → state, act(state, player, action) → change it, view(state) → what to show. Host-side only for act and tick.
const say=t=>`<div class="host"><svg viewBox="0 0 90 92" width="84" height="86" aria-hidden="true"><path d="M30 30Q8 30 8 8q6 8 12 9-3-8 0-14 4 14 16 18zM60 30q22 0 22-22-6 8-12 9 3-8 0-14-4 14-16 18z" fill="#c99757"/><path d="M12 92q2-24 33-24t33 24z" fill="#7b2ea8"/><path d="M36 70l9 14 9-14z" fill="#fff"/><path d="M45 74l-9-5v10zM45 74l9-5v10z" fill="#ffd84a"/><path d="M26 34q19-14 38 0l2 14q6 24-21 24T24 48z" fill="#8a5638"/><ellipse cx="45" cy="60" rx="17" ry="12" fill="#b9805a"/><ellipse cx="38" cy="57" rx="2.4" ry="3.4" fill="#3b2016"/><ellipse cx="52" cy="57" rx="2.4" ry="3.4" fill="#3b2016"/><path d="M36 65q9 6 18 0" stroke="#3b2016" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="36" cy="42" r="4.4" fill="#fff"/><circle cx="54" cy="42" r="4.4" fill="#fff"/><circle cx="37" cy="42.6" r="2.3" fill="#231322"/><circle cx="53" cy="42.6" r="2.3" fill="#231322"/><path d="M20 34q-9 0-12 7 9 4 15-1zM70 34q9 0 12 7-9 4-15-1z" fill="#8a5638"/></svg><p>${t}</p></div>`;
const form=(p,ph,btn='Lock it in',id='g'+p)=>`<form class="ans" data-p="${p}"><input id="${id}" autocomplete="off" autocapitalize="off" enterkeyhint="go" maxlength="40" placeholder="${ph}" aria-label="${ph}" autofocus><button class="b big">${btn}</button></form>`;
// ---------- answer matching ----------
const norm=t=>String(t).toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!['a','an','the','some','your','my','their','his','her','to','of','it','with'].includes(w)).map(w=>w.length>3?w.replace(/(ies)$/,'y').replace(/([^s])s$/,'$1').replace(/ing$/,''):w).join(' ');
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]};
function match(q,t){const g=norm(t);if(!g)return-1;const A=FEUD[q][1].map(x=>x[0].split('|').map(norm).filter(Boolean));let i=A.findIndex(x=>x.includes(g));if(i>=0)return i;
 i=A.findIndex(x=>x.some(w=>w.length>4&&lev(w,g)<=(w.length>8?2:1)));if(i>=0)return i;let best=-1,L=0;A.forEach((x,k)=>x.forEach(w=>{if(w.length>2&&(' '+g+' ').includes(' '+w+' ')&&w.length>L){best=k;L=w.length}}));return best}
const lab=(q,i)=>esc(FEUD[q][1][i][0].split('|')[0]),pts=(q,i)=>FEUD[q][1][i][1];

G.feud={name:'Fireside Feud',music:'show',cupo:{r:'2'},blurb:'Guess the most popular answers before you strike out three times.',how:'Buzz in on the face-off, then play the board or pass it. Three strikes and the other player gets one guess to steal the whole bank. It ends with Fast Money, played as a team. The survey numbers are made up for fun.',
 opts:[['r','Rounds',[['4','Full show'],['2','Quick']]],['t','Timer',[['1','On'],['0','Off']]]],
 init(o){const n=+(o.r||4);return{q:deal('feud',[...FEUD.keys()],n+5),n,tm:o.t==='0'?0:1,r:0,ph:'face',buzz:-1,fo:[-1,-1],op:0,str:0,ctl:-1,bank:0,sc:[0,0],u:0,m:'Hands on your buzzers! First one in gets to answer.',fm:[[],[]],fu:[0,0]}},
 mul(s){return s.n===2?[1,2][s.r]:[1,1,2,3][s.r]},
 T(s,t){s.u=s.tm?Date.now()+t*1000:0},
 open(s,i){s.op|=1<<i;s.bank+=pts(s.q[s.r],i)*this.mul(s);fx(s,'ding')},
 bank(s,p,m){s.sc[p]+=s.bank;s.m=m;s.ph='rev';s.u=0;s.turn=-1},
 guess(s,p,t){const q=s.q[s.r],i=t===null?-1:match(q,t),tx=t===null?'Time ran out!':`“${esc(t)}”`,O=1-p;
  if(s.ph==='face'){if(i>=0&&!(s.op>>i&1))this.open(s,i);else if(i<0)fx(s,'buzz');s.fo[p]=i<0?0:pts(q,i);
   let w=-1;if(i===0)w=p;else if(s.fo[O]<0){s.buzz=O;s.turn=O;this.T(s,15);s.m=i<0?`${tx} is not up there. ${nm(O)}, can you find one?`:`${tx} is on the board, but it isn't number one. ${nm(O)}, beat it!`;return}
   else w=s.fo[0]===s.fo[1]?s.b1:s.fo[0]>s.fo[1]?0:1;s.ph='pass';s.turn=w;s.u=0;s.m=`${nm(w)} wins the face-off. Play the board or pass it?`;return}
  if(s.ph==='play'){if(i>=0&&s.op>>i&1){s.m=`${tx} is already up there. Try another.`;return}
   if(i>=0){this.open(s,i);if(s.op===(1<<FEUD[q][1].length)-1){this.bank(s,p,`${nm(p)} cleared the whole board for ${s.bank}!`);return}s.m=`${tx} is on the board! Keep going, ${nm(p)}.`;this.T(s,30)}
   else{s.str++;fx(s,'buzz');if(s.str>=3){s.ph='steal';s.turn=O;this.T(s,30);s.m=`Strike three! ${nm(O)}, one good answer steals ${s.bank}.`}else{s.m=`${tx} is not on the board. Strike ${s.str}.`;this.T(s,30)}}return}
  if(s.ph==='steal'){if(i>=0&&!(s.op>>i&1)){this.open(s,i);this.bank(s,p,`${tx} is up there! ${nm(p)} steals ${s.bank}!`)}else{fx(s,'buzz');this.bank(s,O,`${tx} won't do it. ${nm(O)} keeps the ${s.bank}.`)}}},
 act(s,p,a,x){
  if(s.ph==='face'&&s.buzz<0&&a.buzz){s.buzz=s.b1=p;s.turn=p;this.T(s,15);fx(s,'in');s.m=`${nm(p)} is in first! What's your answer?`}
  else if(a.t&&((s.ph==='face'&&s.buzz===p)||((s.ph==='play'||s.ph==='steal')&&s.turn===p)))this.guess(s,p,a.t);
  else if(s.ph==='pass'&&s.turn===p&&(a.play||a.pass)){s.ctl=a.play?p:1-p;s.turn=s.ctl;s.ph='play';this.T(s,30);if(s.op===(1<<FEUD[s.q[s.r]][1].length)-1)return this.bank(s,s.ctl,'Board cleared!');s.m=`${nm(s.ctl)} has the board. Name another!`}
  else if(s.ph==='rev'&&a.next){if(s.op!==(1<<FEUD[s.q[s.r]][1].length)-1){s.op=(1<<FEUD[s.q[s.r]][1].length)-1;fx(s,'ding');s.m='And there is the full board.';return}
   if(++s.r<s.n){Object.assign(s,{ph:'face',buzz:-1,fo:[-1,-1],op:0,str:0,ctl:-1,bank:0,turn:-1,m:this.mul(s)>1?`Points are worth ${['','','double','triple'][this.mul(s)]} now. Hands on buzzers!`:'New board. Hands on your buzzers!'})}
   else{s.ph='fm';s.turn=-1;fx(s,'open')}}
  else if(s.ph==='fm'){if(a.go1&&!s.fu[p]){s.fu[p]=Date.now()+60000;fx(s,'in')}else if((a.t||a.pass)&&s.fu[p]&&s.fm[p].length<5){s.fm[p].push(a.pass?'':a.t.slice(0,24))}this.fmd(s)}
  else if(s.ph==='fmr'&&a.next){const T=this.fmt(s),w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,`Together you made ${T} in Fast Money${T>=180?', and that wins the bonus.':'. The bonus needs 180.'}`,T>=180?55:35)}},
 fmd(s){if(s.fm[0].length>=5&&s.fm[1].length>=5&&s.ph==='fm'){s.ph='fmr';fx(s,'win')}},
 fmp(s,p,k){const q=s.q[s.n+k],t=s.fm[p][k],i=t?match(q,t):-1;if(i<0)return 0;if(p===1&&s.fm[0][k]&&match(q,s.fm[0][k])===i)return 0;return pts(q,i)},
 fmt(s){let t=0;for(const p of[0,1])for(let k=0;k<5;k++)t+=this.fmp(s,p,k);return t},
 tick(s,t){let c=false;if(s.u&&t>s.u&&['face','play','steal'].includes(s.ph)){s.u=0;this.guess(s,s.turn,null);c=true}
  if(s.ph==='fm')for(const p of[0,1])if(s.fu[p]&&t>s.fu[p]&&s.fm[p].length<5){while(s.fm[p].length<5)s.fm[p].push('');this.fmd(s);c=true}return c},
 view(s){
  if(s.ph==='fm'){const one=p=>{const n=s.fm[p].length;if(n>=5)return'';if(!can(p))return'';if(p===1&&meIdx()===2&&s.fm[0].length<5)return'';
    if(!s.fu[p])return`<div class="card mid">${say(`<b>Fast Money, ${nm(p)}.</b> Five questions, 60 seconds, one answer each.${p===1?' If you match your partner, that one scores zero.':''} Reach 180 together to win the bonus.`)}${meIdx()===2&&p===1?`<p>${nm(0)}, hand it over and look away.</p>`:''}${B("I'm ready",{go1:1},p,'big')}</div>`;
    return`<div class="card mid">${clock(s.fu[p],60000)}<small>Question ${n+1} of 5</small><h2>${FEUD[s.q[s.n+n]][0]}</h2>${form(p,'Your answer','Next')}${B('Pass',{pass:1},p,'ghost')}</div>`};
   return one(0)||one(1)||wait(s.fm[0].length<5?0:1,'is still answering. No hints!')}
  if(s.ph==='fmr'){const T=this.fmt(s);return`<div class="card">${say(T>=180?`<b>${T} points!</b> You two win the bonus!`:`<b>${T} points.</b> So close to 180. Blame the reindeer.`)}<div class="fmt"><b></b><b>${nm(0)}</b><b>${nm(1)}</b>${[0,1,2,3,4].map(k=>`<p>${FEUD[s.q[s.n+k]][0]}</p>${[0,1].map(p=>`<div><span>${esc(s.fm[p][k])||'—'}</span><b>${this.fmp(s,p,k)}</b></div>`).join('')}`).join('')}</div>${B('Finish the show',{next:1},pm(),'big')}</div>`}
  const q=s.q[s.r],A=FEUD[q][1];
  return`<div class="feud">${say(s.m)}<div class="marquee"><h2>${FEUD[q][0]}</h2><ol class="board">${A.map((a,i)=>s.op>>i&1?`<li class="up"><span>${lab(q,i)}</span><b>${a[1]}</b></li>`:`<li><i>${i+1}</i></li>`).join('')}</ol><div class="bank"><div class="x">${[0,1,2].map(i=>`<i class="${s.str>i?'on':''}">✕</i>`).join('')}</div><b>${s.bank}</b><span>in the bank${this.mul(s)>1?', ×'+this.mul(s):''}</span></div></div>
  ${s.u?clock(s.u,s.ph==='face'?15000:30000):''}
  ${s.ph==='face'&&s.buzz<0?`<div class="buzzers">${[0,1].map(p=>B(`<span>${nm(p)}</span>`,{buzz:1},p,'buzzer p'+p)).join('')}</div>`:''}
  ${(s.ph==='face'&&s.buzz>=0)||s.ph==='play'||s.ph==='steal'?(can(s.turn)?`<p class="who">${nm(s.turn)}'s answer</p>${form(s.turn,s.ph==='steal'?'One guess to steal it':'Type an answer','Say it')}`:wait(s.turn,'is thinking')):''}
  ${s.ph==='pass'?(can(s.turn)?`<div class="row">${B('Play it',{play:1},s.turn,'big')}${B('Pass it',{pass:1},s.turn,'alt')}</div>`:wait(s.turn,'is choosing: play or pass?')):''}
  ${s.ph==='rev'?`<div class="row">${B(s.op!==(1<<A.length)-1?'Show the rest of the board':s.r+1<s.n?'Next round':'On to Fast Money',{next:1},pm(),'big')}</div>`:''}</div>`}};

// ---------- quizzes: trivia and name that tune share one engine ----------
function quiz(d){return{cupo:{n:'6'},...d,
 act(s,p,a,x){if(s.ph==='q'&&a.c!==undefined&&s.an[p]===null){s.an[p]=a.c|0;s.at[p]=clamp(s.u-Date.now(),0,s.L);fx(s,'pop');if(s.an.every(v=>v!==null))this.show(s)}else if(s.ph==='a'&&a.next)this.nx(s,x)},
 show(s){s.ph='a';s.g=[0,1].map(p=>s.an[p]===0?100+Math.round(s.at[p]/s.L*50):0);s.sc[0]+=s.g[0];s.sc[1]+=s.g[1];s.u=0;fx(s,s.g[0]||s.g[1]?'good':'bad')},
 nx(s,x){if(++s.i>=s.q.length){s.i--;const w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,s.q.length+' questions down.',25);return}s.ph='q';s.an=[null,null];s.at=[0,0];s.u=Date.now()+s.L},
 tick(s,t){if(s.ph==='q'&&t>s.u){this.show(s);return true}},
 view(s){const o=this.ops(s),R=shuf([0,1,2,3],seeded(s.sd+s.i*77)),r=s.ph==='a',m=meIdx(),AB='ABCD';
  return`<div class="card quiz">${s.ph==='q'?clock(s.u,s.L):'<div class="clock"></div>'}<small>${s.i+1} of ${s.q.length}${this.tag?' · '+this.tag(s):''}</small>${this.ask(s)}
  <div class="opts">${R.map((k,j)=>{const who=[0,1].filter(p=>r&&s.an[p]===k).map(p=>`<em class="p${p}">${nm(p)}</em>`).join('');const c=r?(k===0?'yes':'no'):(m!==2&&s.an[m]===k?'sel':'');
   return m!==2&&!r&&s.an[m]===null&&m>=0?`<button class="opt" data-p="${m}" data-a='{"c":${k}}'><i>${AB[j]}</i><span>${esc(o[k])}</span></button>`:`<div class="opt ${c}"><i>${AB[j]}</i><span>${esc(o[k])}</span>${who}</div>`}).join('')}</div>
  ${m===2&&!r?`<div class="pads">${[0,1].map(p=>`<div class="pad p${p}"><b>${nm(p)}</b>${s.an[p]!==null?'<p>Locked in</p>':`<div>${R.map((k,j)=>`<button data-p="${p}" data-a='{"c":${k}}'>${AB[j]}</button>`).join('')}</div>`}</div>`).join('')}</div>`:''}
  ${App.tv&&!r?`<p class="who">${[0,1].map(p=>nm(p)+(s.an[p]!==null?' is locked in':' is thinking')).join(' &nbsp;·&nbsp; ')}</p>`:''}
  ${m!==2&&m>=0&&!r&&s.an[m]!==null?`<p class="who">Locked in. Waiting for ${nm(1-m)}…</p>`:''}
  ${r?`<p class="fact">${this.fact(s)}</p><p class="who">${[0,1].map(p=>`${nm(p)} +${s.g[p]}`).join(' &nbsp; ')}</p>${B(s.i+1<s.q.length?'Next question':'See who won',{next:1},pm(),'big')}`:''}</div>`}}}
G.trivia=quiz({name:'Snow Globe Trivia',music:'think',blurb:'Movies, music, food, animals and emoji riddles. Fast answers score more.',how:'You both answer every question. A right answer is 100 points, plus up to 50 for speed.',
 opts:[['c','Topic',CATS],['n','Questions',[['8','8'],['12','12'],['20','20']]]],
 init(o){const ids=[...TRIV.keys()].filter(i=>!o.c||o.c==='mix'||TRIV[i][0]===o.c),L=20000;return{q:deal('triv',ids,Math.min(+(o.n||8),ids.length)),i:0,ph:'q',an:[null,null],at:[0,0],sc:[0,0],sd:rnd(1e6),L,u:Date.now()+L}},
 tag:s=>CATS.find(c=>c[0]===TRIV[s.q[s.i]][0])[1],ask(s){const q=TRIV[s.q[s.i]];return q[0]==='emoji'?`<h2 class="emo">${q[1]}</h2>`:`<h2>${esc(q[1])}</h2>`},ops:s=>TRIV[s.q[s.i]].slice(2,6),fact:s=>esc(TRIV[s.q[s.i]][6])});
G.tunes=quiz({name:'Carol Hall',blurb:'Name the carol from its music-box melody.',how:'The tune plays, you both pick a title. The faster you know it, the more it scores. Turn your sound up.',opts:[['n','Tunes',[['6','6'],['10','10'],['16','All 16']]]],
 init(o){const L=25000;return{q:deal('tune',[...TUNES.keys()],+(o.n||6)),i:0,ph:'q',an:[null,null],at:[0,0],sc:[0,0],sd:rnd(1e6),L,u:Date.now()+L}},
 ask:s=>`<div class="mbox ${s.ph}"><svg viewBox="0 0 200 90" aria-hidden="true"><rect x="18" y="38" width="164" height="46" rx="7" fill="#7a2f52"/><rect x="18" y="38" width="164" height="10" rx="5" fill="#a34671"/><rect x="50" y="20" width="100" height="26" rx="13" fill="#f2c14e"/>${[...Array(22)].map((_,i)=>`<circle cx="${58+i*4}" cy="${24+(i*7)%18}" r="1.6" fill="#8a5a12"/>`).join('')}<path d="M182 60h9v-16" stroke="#f2c14e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="191" cy="42" r="5.5" fill="#fff"/></svg></div><h2>${s.ph==='q'?'Which carol is this?':esc(TUNES[s.q[s.i]][0])}</h2><button class="b ghost" data-tune="${s.q[s.i]}">Hear it again</button>`,
 ops(s){const r=seeded(s.sd+s.i*13),t=s.q[s.i];return[t,...shuf([...TUNES.keys()].filter(i=>i!==t),r).slice(0,3)].map(i=>TUNES[i][0])},fact:()=>'',
 after(s){if(s.ph==='q'&&cur.ui.pl!==s.i){cur.ui.pl=s.i;Snd.stop();setTimeout(()=>cur?.k==='tunes'&&Snd.tune(s.q[s.i]),450)}},close(){Snd.stop()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tune]');if(b){Snd.stop();setTimeout(()=>Snd.tune(+b.dataset.tune),450)}});

// ---------- how well do you know me ----------
G.know={name:'Cocoa Café',music:'think',cupo:{n:'6'},blurb:'How well do you really know each other?',how:'One of you secretly answers about yourself. The other guesses what you picked. Then you swap.',opts:[['n','Questions',[['8','8'],['12','12'],['20','20']]]],
 init(o){return{q:deal('know',[...KNOW.keys()],+(o.n||8)),i:0,ph:'s',a:-1,g:-1,sc:[0,0]}},
 act(s,p,a,x){const sub=s.i%2;if(s.ph==='s'&&p===sub&&a.c>=0){s.a=a.c;s.ph='g';fx(s,'pop')}else if(s.ph==='g'&&p!==sub&&a.c>=0){s.g=a.c;s.ph='r';const ok=s.a===s.g;if(ok)s.sc[p]++;fx(s,ok?'good':'bad')}
  else if(s.ph==='r'&&a.next){if(++s.i>=s.q.length){s.i--;const T=s.sc[0]+s.sc[1],w=s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;x.end(w,`Together you got ${T} of ${s.q.length}. ${T/s.q.length>.7?'Basically one person.':T/s.q.length>.4?'Pretty good, with room for more cocoa.':'Looks like you need more date nights.'}`,30);return}s.ph='s';s.a=s.g=-1}},
 view(s){const sub=s.i%2,p=s.ph==='s'?sub:1-sub,q=KNOW[s.q[s.i]],T=q[0].replaceAll('{n}',nm(sub));
  const O=(f)=>`<div class="opts">${q.slice(1).map((o,i)=>f(o,i)).join('')}</div>`,top=`<small>${s.i+1} of ${s.q.length}</small><h2>${T}</h2>`;
  if(s.ph==='r')return`<div class="card mid">${top}${O((o,i)=>`<div class="opt ${i===s.a?'yes':i===s.g?'bad':'no'}"><span>${esc(o)}</span>${i===s.a?`<em class="p${sub}">the truth</em>`:''}${i===s.g?`<em class="p${1-sub}">${nm(1-sub)}'s guess</em>`:''}</div>`)}<h3>${s.a===s.g?`${nm(1-sub)} knows you.`:`Not this time. Explain yourself, ${nm(sub)}.`}</h3>${B(s.i+1<s.q.length?'Next question':'See the score',{next:1},pm(),'big')}</div>`;
  if(!can(p)&&App.tv)return`<div class="card mid">${top}<p>${s.ph==='s'?`${nm(sub)} is answering in secret.`:`${nm(1-sub)}, what did ${nm(sub)} pick?`}</p>${O(o=>`<div class="opt"><span>${esc(o)}</span></div>`)}</div>`;
  if(!can(p))return wait(p,s.ph==='s'?'is answering about themselves. No peeking.':'is guessing what you picked…');
  return cover(p,s.i+s.ph,s.ph==='s'?'This answer is secret.':`Time to guess what ${nm(sub)} picked.`)||`<div class="card mid">${top}<p>${s.ph==='s'?'Be honest. Pick your real answer.':`What did ${nm(sub)} say?`}</p>${O((o,i)=>`<button class="opt" data-p="${p}" data-a='{"c":${i}}'><span>${esc(o)}</span></button>`)}</div>`}};

// ---------- this or that ----------
G.meld={name:'Mistletoe Match',music:'think',blurb:'This or that? Tap at the same time and see how in sync you are.',how:'Two choices. Both pick without saying a word. You score as a team when you match.',opts:[['n','Rounds',[['10','10'],['20','20']]]],
 init(o){return{q:deal('meld',[...MELD.keys()],+(o.n||10)),i:0,pk:[-1,-1],h:0,ph:'q'}},
 act(s,p,a,x){if(s.ph==='q'&&a.c>=0&&s.pk[p]<0){s.pk[p]=a.c;fx(s,'pop');if(s.pk.every(v=>v>=0)){s.ph='r';const ok=s.pk[0]===s.pk[1];if(ok)s.h++;fx(s,ok?'good':'bad')}}
  else if(s.ph==='r'&&a.next){if(++s.i>=s.q.length){const P=Math.round(s.h/s.q.length*100);s.done=null;x.end(-3,P>=80?'Soulmates, says the science of mistletoe.':P>=50?'In tune where it counts.':'Opposites attract. That is a real thing.',25);s.done.title=`You matched ${P}%`;return}s.ph='q';s.pk=[-1,-1]}},
 view(s){if(s.i>=s.q.length)return'';const q=MELD[s.q[s.i]],r=s.ph==='r',m=meIdx();
  const col=p=>`<div class="tcol p${p}"><b>${nm(p)}</b>${s.pk[p]>=0&&!r?'<p>Picked. Shh.</p>':q.map((o,i)=>r?`<div class="tt ${s.pk[p]===i?'sel':'dim'}">${esc(o)}</div>`:can(p)?`<button class="tt" data-p="${p}" data-a='{"c":${i}}'>${esc(o)}</button>`:i?'':'<p>Choosing…</p>').join('')}</div>`;
  return`<div class="card mid"><small>${s.i+1} of ${s.q.length} · ${s.h} matched</small><h2>${esc(q[0])} <span class="or">or</span> ${esc(q[1])}?</h2><div class="tcols">${m===1?col(1)+col(0):col(0)+col(1)}</div>${r?`<h3>${s.pk[0]===s.pk[1]?'Match!':'Split decision'}</h3>${B(s.i+1<s.q.length?'Next pair':'See the result',{next:1},pm(),'big')}`:''}</div>`}};

// ---------- campfire cards ----------
const DN={truth:'Truth',dare:'Dare',rather:'Would you rather',memory:'Memory lane'};
G.deck={name:'Campfire Cards',music:'village',blurb:'Truths, dares, would-you-rathers and memories, one card at a time.',how:'Take turns. The card says who is up. Swap any card you do not like, no questions asked.',opts:[['d','Deck',[['mix','Mixed'],...Object.entries(DN)]]],
 init(o){const ks=!o.d||o.d==='mix'?Object.keys(DECK):[o.d];let q=[];for(const k of ks)q.push(...deal('deck_'+k,[...DECK[k].keys()],Math.min(DECK[k].length,ks.length>1?6:12)).map(i=>k[0]+i));return{q:shuf(q),i:0,n:0,turn:rnd(2)}},
 act(s,p,a,x){if(a.next||a.swap){if(a.next){s.n++;s.turn=1-s.turn}s.i++;fx(s,'slide');if(s.i>=s.q.length)x.end(-3,`${s.n} cards by the fire.`,20)}if(a.stop&&!s.done)x.end(-3,`${s.n} cards by the fire.`,Math.min(25,5+s.n*3))},
 view(s){const c=s.q[s.i]||s.q[0],k={t:'truth',d:'dare',r:'rather',m:'memory'}[c[0]];return`<div class="fire"><article class="dk ${k}"><small>${DN[k]}</small><h2>${esc(DECK[k][+c.slice(1)])}</h2><p>${k==='rather'||k==='memory'?'Both of you':`${nm(s.turn)}, this one is yours`}</p></article><div class="row">${B('Done, next card',{next:1},pm(),'big')}${B('Swap it',{swap:1},pm(),'alt')}</div>${s.n?B('That is enough for now',{stop:1},pm(),'ghost'):''}</div>`}};

// ---------- memory ----------
G.memory={name:'Ornament Shop',music:'arcade',blurb:'Find the matching pairs before your partner does.',how:'Flip two cards. A pair is yours to keep and you go again. A miss passes the turn.',
 init(){return{d:shuf([...ORN.keys(),...ORN.keys()]).join(),up:[],o:Array(24).fill('-').join(''),turn:rnd(2),sc:[0,0],h:0}},
 act(s,p,a,x){if(a.f===undefined||p!==s.turn||s.h||s.up.includes(a.f)||s.o[a.f]!=='-')return;s.up.push(a.f);fx(s,'tap');if(s.up.length<2)return;const d=s.d.split(','),[i,j]=s.up;if(d[i]===d[j]){const o=[...s.o];o[i]=o[j]=''+p;s.o=o.join('');s.up=[];s.sc[p]++;fx(s,'good');if(!s.o.includes('-'))x.end(s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1,'The shop is empty.',20)}else s.h=Date.now()+1300},
 tick(s,t){if(s.h&&t>s.h){s.h=0;s.up=[];s.turn=1-s.turn;return true}},
 view(s){const d=s.d.split(',');return`<div class="card"><p class="who">${can(s.turn)&&meIdx()!==2?'Your turn':nm(s.turn)+"'s turn"}</p><div class="mem">${d.map((k,i)=>s.o[i]!=='-'?`<div class="mc got p${s.o[i]}">${orn(k,44)}</div>`:s.up.includes(i)?`<div class="mc up">${orn(k,44)}</div>`:can(s.turn)&&!s.h?`<button class="mc" aria-label="Card ${i+1}" data-p="${s.turn}" data-a='{"f":${i}}'></button>`:'<div class="mc"></div>').join('')}</div></div>`}};

// ---------- four in a row ----------
G.four={name:'Candy Cane Four',music:'arcade',blurb:'Drop baubles, connect four. First to win two rounds.',how:'Tap a column to drop your bauble. Four in a line, any direction, takes the round.',
 init(){const t=rnd(2);return{b:'-'.repeat(42),turn:t,st:t,sc:[0,0],w:'',l:-1}},
 act(s,p,a,x){if(s.w&&a.next){if(Math.max(...s.sc)>=2){x.end(s.sc[0]>s.sc[1]?0:1,'Sweet victory.',20);return}s.st=1-s.st;Object.assign(s,{b:'-'.repeat(42),turn:s.st,w:'',l:-1});return}
  if(s.w||p!==s.turn||!(a.c>=0&&a.c<7))return;let r=5;while(r>=0&&s.b[r*7+a.c]!=='-')r--;if(r<0)return;const b=[...s.b],i=r*7+a.c;b[i]=''+p;s.b=b.join('');s.l=i;fx(s,'knock');
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[i];for(const k of[-1,1])for(let q=1;q<4;q++){const X=a.c+dx*k*q,Y=r+dy*k*q;if(X<0||X>6||Y<0||Y>5||b[Y*7+X]!==''+p)break;L.push(Y*7+X)}if(L.length>=4){s.w=L.join();s.sc[p]++;s.wp=p;fx(s,'good');return}}
  if(!s.b.includes('-')){s.w='x';s.wp=-1;return}s.turn=1-p},
 view(s){const W=s.w.split(','),m=can(s.turn)&&!s.w;return`<div class="card mid"><p class="who">${s.w?(s.wp<0?'Nobody. The board is full.':nm(s.wp)+' takes the round!'):can(s.turn)&&meIdx()!==2?'Your turn':nm(s.turn)+"'s turn"}</p><div class="four">${[0,1,2,3,4,5,6].map(c=>`<${m?`button data-p="${s.turn}" data-a='{"c":${c}}' aria-label="Column ${c+1}"`:'div'} class="fc">${[0,1,2,3,4,5].map(r=>{const v=s.b[r*7+c];return`<i class="${v==='-'?'':'p'+v} ${W.includes(''+(r*7+c))?'hit':''} ${s.l===r*7+c?'drop':''}"></i>`}).join('')}</${m?'button':'div'}>`).join('')}</div>${s.w?B(Math.max(...s.sc)>=2?'Finish':'Next round',{next:1},pm(),'big'):''}</div>`}};

// ---------- the wheel ----------
const WK=['bump','hockey','toys','sled','feud','trivia','curl','sketch','know','snow','tunes','meld','gift','deck','memory'];
G.wheel={name:'Wonder Wheel',hidden:true,blurb:'Bored? Let the wheel choose what happens next.',how:'Spin for a game, or spin for what the winner gets.',opts:[['m','Spin for',[['game','A game'],['stake','A prize']]]],
 init(o){const m=o.m==='stake'?'stake':'game';return{m,it:m==='game'?shuf(WK).slice(0,8):pick(STAKES.length,8),to:-1,z:0}},
 act(s,p,a){if(a.spin&&(s.to<0||s.show)){s.to=rnd(8);s.z=Date.now();s.k=(s.k||0)+1;s.show=false;fx(s,'slide')}},
 tick(s,t){if(s.z&&!s.show&&t>s.z+4300){s.show=true;fx(s,'win');return true}},
 view(s){const C=['#d9263f','#f6f8ff','#1f7a5c','#ffcf4a','#3a6fdc','#f6f8ff','#8b3fb0','#ff9db4'],n=i=>s.m==='game'?G[s.it[i]].name:STAKES[s.it[i]];const ar=i=>{const a=(i*45-22.5)*Math.PI/180,b=(i*45+22.5)*Math.PI/180;return`M0 0L${Math.sin(a)*140} ${-Math.cos(a)*140}A140 140 0 0 1 ${Math.sin(b)*140} ${-Math.cos(b)*140}z`};
  const wr=t=>{const w=t.split(' '),L=[''];for(const x of w)(L.at(-1)+' '+x).length>11?L.push(x):L[L.length-1]=(L.at(-1)+' '+x).trim();return L.slice(0,4)};
  return`<div class="wheelw"><div class="whl"><svg viewBox="-155 -165 310 320" role="img" aria-label="Prize wheel"><circle r="151" fill="#7a4326"/><g id="wh">${s.it.map((_,i)=>`<path d="${ar(i)}" fill="${C[i]}"/><g transform="rotate(${i*45})"><text text-anchor="middle" fill="${i===1||i===5||i===3||i===7?'#1a2350':'#fff'}" font-size="12.5">${wr(n(i)).map((l,j)=>`<tspan x="0" y="${-120+j*14}">${esc(l)}</tspan>`).join('')}</text></g>`).join('')}</g>${[...Array(16)].map((_,i)=>`<circle cx="${Math.sin(i*.3927)*146}" cy="${-Math.cos(i*.3927)*146}" r="4" fill="${i%2?'#ffd84a':'#fff'}"/>`).join('')}<circle r="22" fill="#ffd84a"/><path d="M0-134l-13-28h26z" fill="#1a2350"/></svg></div>
  ${s.show?`<h2>${esc(n(s.to))}</h2><div class="row">${s.m==='game'?B('Play it now',{go:s.it[s.to]},pm(),'big'):''}${B('Spin again',{spin:1},pm(),s.m==='game'?'alt':'big')}</div>`:s.z?'<h2>Round and round…</h2>':`<h2>${s.m==='game'?'What should we play?':'What does the winner get?'}</h2>${B('Spin the wheel',{spin:1},pm(),'big')}`}${s.m==='stake'&&s.show?B('Back to the village',{sh:'stop'},pm(),'ghost'):''}</div>`},
 after(s){const w=$('#wh');if(!w||s.to<0)return;const e=360*5-s.to*45,go=now()-s.z<4000&&cur.ui.k!==s.k;if(go){cur.ui.k=s.k;w.style.transform='rotate(0deg)';w.getBoundingClientRect();w.style.transition='transform 4s cubic-bezier(.12,.7,.12,1)'}w.style.transform=`rotate(${e}deg)`}};

// ---------- the secret cabin: two halves of every clue ----------
const EC=[['red','#e02a46'],['gold','#ffc93d'],['green','#23946c'],['blue','#3f7bea'],['pink','#ff8fb4'],['white','#ffffff']],EN=['Pip','Nutmeg','Tinsel','Juniper'];
G.cabin={name:'The Secret Cabin',music:'think',blurb:'A co-op escape. Each of you gets half of every clue.',how:'Four locks stand between you and the attic. On two phones you see different clues, so talk to each other. On one screen, take a side each. The clock is counting.',
 gen(s){const r=seeded(s.sd),sy=shuf([...ORN.keys()],r).slice(0,6),dg=shuf([1,2,3,4,5,6,7,8,9],r).slice(0,6),co=[0,1,2,3].map(()=>r()*6|0),li=[0,1,2,3,4,5].map(()=>r()*6|0),el=shuf([0,1,2,3],r);
  const P=[],go=(a,x)=>x.length?x.forEach((v,i)=>go([...a,v],[...x.slice(0,i),...x.slice(i+1)])):P.push(a);go([],[0,1,2,3]);const all=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){all.push([`${EN[i]} hangs somewhere to the left of ${EN[j]}.`,o=>o.indexOf(i)<o.indexOf(j)]);all.push([`${EN[i]} and ${EN[j]} are not side by side.`,o=>Math.abs(o.indexOf(i)-o.indexOf(j))>1])}for(let i=0;i<4;i++){all.push([`${EN[i]} is not on either end.`,o=>o.indexOf(i)%3!==0]);all.push([`${EN[i]} is not first.`,o=>o.indexOf(i)>0])}
  const T=shuf(all.filter(c=>c[1](el)),r),cl=[];let Q=P;for(const c of T){const n=Q.filter(c[1]);if(n.length<Q.length){cl.push(c[0]);Q=n}if(Q.length===1)break}return{sy,dg,code:co.map(i=>dg[i]).join(''),co,li,el,cl}},
 init(){return{sd:rnd(1e7),st:0,in:'',t0:Date.now(),pen:0,hd:[0,0],m:''}},
 ok(s,m){s.st++;s.in='';s.m=m;fx(s,'good')},no(s,m){s.in='';s.m=m;fx(s,'bad')},
 act(s,p,a,x){const g=this.gen(s);if(a.hint){s.pen+=30;const h=[`The first digit is ${g.code[0]}.`,`Start with ${EC[g.li[0]][0]}, then ${EC[g.li[1]][0]}.`,`${EN[g.el[0]]} is on the far left.`,'Count down from three out loud, then tap together.'][s.st];s.m='Hint (30 seconds added): '+h;return}
  if(s.st===0&&a.k!==undefined){s.in+=String(a.k)[0];fx(s,'tap');if(s.in.length===4)s.in===g.code?this.ok(s,'Click. The front door swings open.'):this.no(s,'The lock buzzes. Try the code again.')}
  else if(s.st===1&&a.k>=0){const i=s.in.length;if(g.li[i]===a.k){s.in+=a.k;fx(s,'ding');if(s.in.length===6)this.ok(s,'The lanterns stay lit. A stairway appears.')}else this.no(s,'Everything goes dark. Start the lights over.')}
  else if(s.st===2){if(a.k>=0&&!s.in.includes(a.k)){s.in+=a.k;fx(s,'tap');if(s.in.length===4)s.in===g.el.join('')?this.ok(s,'The stockings swing aside. One lock left.'):this.no(s,'The stockings fall down. Not that order.')}}
  else if(s.st===3&&a.h){s.hd[p]=Date.now();fx(s,'knock');if(s.hd[0]&&s.hd[1]&&Math.abs(s.hd[0]-s.hd[1])<900){const t=Math.round((Date.now()-s.t0)/1000)+s.pen;x.end(-3,`Out in ${t/60|0}:${String(t%60).padStart(2,'0')}. In the attic there is a note: “Each of you, say one thing you want to do together next year.”`,60);s.done.title='You escaped the cabin'}else s.m=s.hd[0]&&s.hd[1]?'Almost! Closer together.':''}},
 view(s){const g=this.gen(s),dots=n=>`<div class="dots">${[...Array(n)].map((_,i)=>`<i class="${i<s.in.length?'on':''}">${s.st===0&&s.in[i]||''}</i>`).join('')}</div>`,pan=(p,h)=>can(p)?`<section class="pan p${p}"><b>${nm(p)}</b>${h}</section>`:'';
  const T=['The front door','The lantern stairs','The stocking wall','The last lock'];let A='',Z='';
  if(s.st===0){A=`<p>You found a carved plank. Each picture has a number.</p><div class="leg">${g.sy.map((k,i)=>`<span>${orn(k,38)}<b>${g.dg[i]}</b></span>`).join('')}</div>`;Z=`<p>The lock shows four pictures.</p><div class="leg">${g.co.map(i=>`<span>${orn(g.sy[i],38)}</span>`).join('')}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(k=>B(k,{k},1)).join('')}</div>`}
  if(s.st===1){A=`<p>Six dark lanterns. Light them in the right order.</p><div class="lan">${EC.map((c,i)=>B(`<i style="background:${c[1]}"></i><span>${c[0]}</span>`,{k:i},0,'lamp')).join('')}</div>`;Z=`<p>Scratched on the wall, in order:</p><ol class="seq">${g.li.map(i=>`<li>${EC[i][0]}</li>`).join('')}</ol>`}
  if(s.st===2){const h=Math.ceil(g.cl.length/2),btn=p=>`<div class="lan">${EN.map((n,i)=>s.in.includes(i)?`<span class="b used">${n}</span>`:B(n,{k:i},p)).join('')}</div>`;A=`<ul>${g.cl.slice(0,h).map(c=>`<li>${c}</li>`).join('')}</ul>${btn(0)}`;Z=`<ul>${g.cl.slice(h).map(c=>`<li>${c}</li>`).join('')||'<li>Your half of the note is torn away. Trust your partner.</li>'}</ul>${meIdx()===2?'':btn(1)}`}
  if(s.st===3){A=Z='<p>Two brass hands. Press them at the very same moment.</p>';A+=B('Press',{h:1},0,'buzzer p0');Z+=B('Press',{h:1},1,'buzzer p1')}
  return`<div class="cab"><small>Lock ${s.st+1} of 4</small><h2>${T[s.st]}</h2>${s.st===2?'<p>Tap the four elves in order, left to right.</p>':''}${App.tv?'<p>Your clues are on your phones, and they are different. Talk to each other.</p>':''}${s.st<3?dots([4,6,4][s.st]):''}<p class="who">${s.m||'&nbsp;'}</p><div class="pans">${pan(0,A)}${pan(1,Z)}</div>${B('Give us a hint',{hint:1},pm(),'ghost')}</div>`}};
