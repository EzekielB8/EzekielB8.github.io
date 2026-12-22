-- Snitch: all game rules run here, so a phone only ever receives what its player may see.
create schema if not exists snitch;
revoke all on schema snitch from public;

create table snitch.rooms(
  code text primary key, phase text not null default 'lobby', pack text not null default 'clean',
  talk int not null default 90, round int not null default 0, heat int not null default 0, heatmax int not null default 4,
  trip int not null default 0, deadline timestamptz, v bigint not null default 1, win text, reason text,
  jailed int, used int[] not null default '{}', touched timestamptz not null default now());
create table snitch.players(
  token uuid primary key default gen_random_uuid(), room text not null references snitch.rooms on delete cascade,
  seat int not null, name text not null, host boolean not null default false, seated boolean not null default false,
  gone boolean not null default false, jail boolean not null default false, snitch boolean not null default false,
  got int not null default 0, bank int not null default 0, move int, ready boolean not null default false, vote int,
  dare text, did int[], seen timestamptz not null default now(), unique(room,seat));
create table snitch.chat(id bigint generated always as identity primary key,
  room text not null references snitch.rooms on delete cascade, seat int not null, name text not null, body text not null, at timestamptz not null default now());
create index on snitch.chat(room,id);
create table snitch.dares(id int generated always as identity primary key, pack text not null, body text not null);
alter table snitch.rooms enable row level security; alter table snitch.players enable row level security;
alter table snitch.chat enable row level security; alter table snitch.dares enable row level security;

insert into snitch.dares(pack,body) values
('clean','Get {x} to say "I swear".'),('clean','Defend {x}, no matter what.'),('clean','Be the first person to accuse someone.'),
('clean','Say "that''s exactly what a snitch would say".'),('clean','Get {x} to raise their voice.'),('clean','Agree with everything {x} says.'),
('clean','Claim {x} smiled at their screen.'),('clean','Say nothing for the first 20 seconds.'),('clean','Get someone to defend you.'),
('clean','Change your mind about who it is, out loud.'),('clean','Get two people arguing with each other.'),('clean','Answer two questions with questions.'),
('clean','Say {x}''s name five times.'),('clean','Swear on something ridiculous.'),('clean','Get {x} to explain what they picked.'),
('clean','Call {x} "boss" the whole time.'),('clean','Laugh at the worst possible moment.'),('clean','Give a speech about loyalty.'),
('clean','Ask {x} why they''re being so quiet.'),('clean','Suspiciously overexplain yourself.'),('clean','Start two sentences with "Not gonna lie".'),
('clean','Get someone else to accuse {x}.'),('clean','Compliment {x}, then accuse them.'),('clean','Make up a clue and get someone to believe it.'),
('spicy','Roast {x}''s outfit, then vote like nothing happened.'),('spicy','Tell everyone {x} would fold in five minutes of questioning.'),('spicy','Bring up something {x} still owes you.'),
('spicy','Say {x} has been acting different lately.'),('spicy','Call out the last text {x} left on read.'),('spicy','Name who here would be the worst getaway driver.'),
('spicy','Say you always knew {x} was shady.'),('spicy','Do your best impression of {x} lying.'),('spicy','Tell {x} their poker face is embarrassing.'),
('spicy','Rank everyone here by how fast they''d snitch.'),('spicy','Ask {x} to show their screen. Act hurt when they won''t.'),('spicy','Bring up an old argument like it''s evidence.'),
('spicy','Say "this is why I don''t tell {x} anything".'),('spicy','Give {x} a criminal nickname and make it stick.'),('spicy','Accuse {x} of being fake, then take it back.'),
('spicy','Say who here gives the worst advice.'),('spicy','Get {x} to admit to a lie they told this month.'),('spicy','Act betrayed by {x} for no reason.'),
('spicy','Tell the story of {x} being late to something.'),('spicy','Say {x} would sell you out for a sandwich.'),('spicy','Say who here has the worst taste in music.'),
('spicy','Turn two people against {x}.'),('spicy','Tell {x} to "say it with your chest".'),('spicy','Say which person here would cry first in jail.');

create function snitch.say(m text) returns void language plpgsql set search_path='' as $$ begin raise exception using errcode='P0001', message=m; end $$;

create function snitch.finish(c text, w text, why text) returns void language plpgsql set search_path='' as $$
begin
  if w='crew' then
    update snitch.players set bank=bank+case when jail then 100 else 200 end+got where room=c and seated and not gone and not snitch;
  else update snitch.players set bank=bank+500 where room=c and seated and not gone and snitch; end if;
  update snitch.rooms set phase='over',win=w,reason=why,deadline=null,v=v+1 where code=c;
end $$;

create function snitch.ended(c text) returns text language sql stable set search_path='' as $$
  select case when count(*) filter(where snitch)=0 then 'crew' when count(*) filter(where not snitch)<=count(*) filter(where snitch) then 'snitch' end
  from snitch.players where room=c and seated and not gone and not jail $$;

create function snitch.deal(c text) returns void language plpgsql set search_path='' as $$
declare p record; d record; x text; pk text;
begin
  select pack into pk from snitch.rooms where code=c;
  update snitch.players set move=null,ready=false,vote=null,did=null,dare=null where room=c;
  for p in select * from snitch.players where room=c and seated and not gone order by seat loop
    select dd.id,dd.body into d from snitch.dares dd, snitch.rooms r where r.code=c and dd.pack=pk and not dd.id=any(r.used) order by random() limit 1;
    select name into x from snitch.players where room=c and seated and not gone and seat<>p.seat order by random() limit 1;
    update snitch.players set dare=replace(d.body,'{x}',coalesce(x,'someone')) where token=p.token;
    update snitch.rooms set used=used||d.id where code=c;
  end loop;
  update snitch.rooms set phase='move',trip=0,jailed=null,deadline=now()+interval '45 seconds',v=v+1 where code=c;
end $$;

-- Moves a room on when everyone has acted, the clock ran out, or the host pushed it. Caller holds the room lock.
create function snitch.tick(c text, force boolean) returns void language plpgsql set search_path='' as $$
declare r snitch.rooms; n int; k int; top int; w text; ok boolean;
begin
  select * into r from snitch.rooms where code=c for update;
  if r.phase in('lobby','over') then return; end if;
  select count(*) filter(where not jail),
    case r.phase when 'move' then count(*) filter(where not jail and move is not null) when 'talk' then count(*) filter(where not jail and ready)
      when 'vote' then count(*) filter(where not jail and vote is not null) else 0 end
    into n,k from snitch.players where room=c and seated and not gone;
  ok := force or r.deadline<=now() or (r.phase in('move','vote') and k>=n) or (r.phase='talk' and k*2>n)
    or (r.phase='dares' and not exists(select 1 from snitch.players where room=c and seated and not gone and did is null));
  if not ok then return; end if;
  if r.phase='move' then
    select coalesce(sum(move),0) into k from snitch.players where room=c and seated and not gone and not jail;
    update snitch.players set got=got+100 where room=c and seated and not gone and not jail and not snitch and move=1;
    update snitch.rooms set trip=k,heat=heat+k,phase='talk',deadline=now()+make_interval(secs=>r.talk),v=v+1 where code=c;
    if r.heat+k>=r.heatmax then perform snitch.finish(c,'snitch','heat'); end if;
  elsif r.phase='talk' then
    update snitch.rooms set phase='vote',deadline=now()+interval '30 seconds',v=v+1 where code=c;
  elsif r.phase='vote' then
    with t as(select vote,count(*) q from snitch.players where room=c and seated and not gone and not jail and vote is not null group by vote),
      m as(select vote from t where q=(select max(q) from t))
    select case when count(*)=1 then min(vote) else -1 end into top from m;
    if top>=0 then update snitch.players set jail=true where room=c and seat=top; end if;
    update snitch.rooms set phase='jail',jailed=top,deadline=now()+interval '15 seconds',v=v+1 where code=c;
  elsif r.phase='jail' then
    update snitch.rooms set phase='dares',deadline=now()+interval '40 seconds',v=v+1 where code=c;
  elsif r.phase='dares' then
    -- A dare pays when at least half of the other people who answered say it happened.
    update snitch.players p set bank=bank+50 where room=c and seated and not gone and
      (select count(*) filter(where p.seat=any(q.did))>0 and count(*) filter(where p.seat=any(q.did))*2>=count(*)
       from snitch.players q where q.room=c and q.seated and not q.gone and q.seat<>p.seat and q.did is not null);
    w := snitch.ended(c);
    if w is not null then perform snitch.finish(c,w,case w when 'crew' then 'caught' else 'outnumbered' end);
    elsif r.round>=2 then perform snitch.finish(c,'snitch','escaped');
    else update snitch.rooms set round=round+1 where code=c; perform snitch.deal(c); end if;
  end if;
end $$;

create function snitch.rehost(c text) returns void language plpgsql set search_path='' as $$
begin
  if not exists(select 1 from snitch.players where room=c and host and not gone and seen>now()-interval '30 seconds') then
    if exists(select 1 from snitch.players where room=c and not gone and seen>now()-interval '15 seconds') then
      update snitch.players set host=false where room=c and host;
      update snitch.players set host=true where token=(select token from snitch.players where room=c and not gone and seen>now()-interval '15 seconds' order by seat limit 1);
      update snitch.rooms set v=v+1 where code=c;
    end if;
  end if;
end $$;

create function snitch.clean_name(n text) returns text language plpgsql immutable set search_path='' as $$
begin
  n := left(btrim(regexp_replace(coalesce(n,''),'\s+',' ','g')),14);
  if n='' then perform snitch.say('Type your name first.'); end if;
  return n;
end $$;

create function public.snitch_create(p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c text; t uuid; n text := snitch.clean_name(p_name); a text := 'BCDFGHJKLMNPQRSTVWXZ';
begin
  delete from snitch.rooms where touched<now()-interval '6 hours';
  if (select count(*) from snitch.rooms)>=1000 then perform snitch.say('Too many games are open right now. Try again later.'); end if;
  loop
    select string_agg(substr(a,1+floor(random()*20)::int,1),'') into c from generate_series(1,4);
    begin insert into snitch.rooms(code) values(c); exit; exception when unique_violation then null; end;
  end loop;
  insert into snitch.players(room,seat,name,host) values(c,0,n,true) returning token into t;
  return jsonb_build_object('code',c,'token',t);
end $$;

create function public.snitch_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c text := upper(btrim(coalesce(p_code,''))); r snitch.rooms; t uuid; n text := snitch.clean_name(p_name); s int;
begin
  select * into r from snitch.rooms where code=c for update;
  if not found then perform snitch.say('No game has that code. Check it and try again.'); end if;
  if r.phase in('lobby','over') then delete from snitch.players where room=c and (gone or seen<now()-interval '3 minutes'); end if;
  if exists(select 1 from snitch.players where room=c and not gone and lower(name)=lower(n)) then perform snitch.say('Someone in this game already has that name.'); end if;
  select min(g) into s from generate_series(0,7) g where not exists(select 1 from snitch.players where room=c and seat=g);
  if s is null then perform snitch.say('This game is full. It holds 8 players.'); end if;
  insert into snitch.players(room,seat,name) values(c,s,n) returning token into t;
  update snitch.rooms set v=v+1,touched=now() where code=c;
  return jsonb_build_object('code',c,'token',t);
end $$;

create function public.snitch_state(p_token uuid, p_v bigint default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare me snitch.players; r snitch.rooms; o jsonb; off jsonb; live boolean;
begin
  select * into me from snitch.players where token=p_token and not gone;
  if not found then return jsonb_build_object('gone',true); end if;
  if me.seen<now()-interval '5 seconds' then
    perform 1 from snitch.rooms where code=me.room for update;
    update snitch.players set seen=now() where token=p_token;
    update snitch.rooms set touched=now() where code=me.room;
    perform snitch.rehost(me.room);
  end if;
  select * into r from snitch.rooms where code=me.room;
  if r.deadline<=now() then
    perform snitch.tick(me.room,false);
    select * into r from snitch.rooms where code=me.room;
  end if;
  select * into me from snitch.players where token=p_token;
  if me.token is null then return jsonb_build_object('gone',true); end if;
  select coalesce(jsonb_agg(seat),'[]') into off from snitch.players where room=r.code and not gone and seen<now()-interval '20 seconds';
  o := jsonb_build_object('v',r.v,'off',off,'left',greatest(0,extract(epoch from r.deadline-now())));
  if p_v=r.v then return o; end if;
  live := me.seated and r.phase not in('lobby','over');
  return o||jsonb_build_object('code',r.code,'phase',r.phase,'pack',r.pack,'talk',r.talk,'round',r.round,'heat',r.heat,'max',r.heatmax,'trip',r.trip,
    'win',r.win,'reason',r.reason,'jailed',r.jailed,
    'me',jsonb_build_object('seat',me.seat,'host',me.host,'seated',me.seated,'jail',me.jail,'move',me.move,'vote',me.vote,'ready',me.ready,'did',me.did,
      'snitch',live and me.snitch,'got',me.got,'dare',case when live then me.dare end,
      'pals',case when live and me.snitch then (select coalesce(jsonb_agg(name),'[]') from snitch.players where room=r.code and seated and snitch and seat<>me.seat) else '[]' end),
    'players',(select jsonb_agg(jsonb_build_object('seat',seat,'name',name,'host',host,'seated',seated,'gone',gone,'jail',jail,'bank',bank,
       'done',case r.phase when 'move' then move is not null or jail when 'talk' then ready when 'vote' then vote is not null or jail when 'dares' then did is not null else false end)
       ||case when r.phase='over' and seated then jsonb_build_object('snitch',snitch,'got',got) else '{}' end
       ||case when r.phase='jail' and seat=r.jailed then jsonb_build_object('snitch',snitch) else '{}' end
       ||case when r.phase='jail' and seated then jsonb_build_object('vote',vote) else '{}' end
       ||case when r.phase='dares' and seated then jsonb_build_object('dare',dare) else '{}' end order by seat)
       from snitch.players where room=r.code and (not gone or (seated and r.phase<>'lobby'))),
    'chat',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'seat',seat,'name',name,'body',body) order by id),'[]') from (select * from snitch.chat where room=r.code order by id desc limit 40) q));
end $$;

create function public.snitch_act(p_token uuid, p_do text, p_phase text default null, p_val jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare me snitch.players; r snitch.rooms; n int; i int; ids int[]; playing boolean; w text; s text;
begin
  select * into me from snitch.players where token=p_token and not gone;
  if not found then return jsonb_build_object('gone',true); end if;
  select * into r from snitch.rooms where code=me.room for update;
  select * into me from snitch.players where token=p_token and not gone;
  if not found then return jsonb_build_object('gone',true); end if;
  playing := me.seated and not me.jail;
  -- A tap that arrives after the phase moved on is dropped.
  if p_do not in('leave','chat') and (p_phase is distinct from r.phase or r.deadline<=now()) then return public.snitch_state(p_token,0); end if;
  if p_do='leave' then
    if r.phase in('lobby','over') or not me.seated then delete from snitch.players where token=p_token;
    else update snitch.players set gone=true,host=false where token=p_token; end if;
    if not exists(select 1 from snitch.players where room=r.code and not gone) then delete from snitch.rooms where code=r.code;
    else
      update snitch.rooms set v=v+1 where code=r.code;
      if me.host then update snitch.players set host=true where token=(select token from snitch.players where room=r.code and not gone order by seen desc limit 1); end if;
      if me.seated and r.phase not in('lobby','over') then
        w := snitch.ended(r.code);
        if w is not null and r.phase not in('jail','dares') then perform snitch.finish(r.code,w,'left'); else perform snitch.tick(r.code,false); end if;
      end if;
    end if;
    return jsonb_build_object('gone',true);
  elsif p_do='chat' then
    s := left(btrim(p_val#>>'{}'),140);
    if s<>'' and r.phase<>'move' and not exists(select 1 from snitch.chat where room=r.code and seat=me.seat and at>now()-interval '700 milliseconds') then
      insert into snitch.chat(room,seat,name,body) values(r.code,me.seat,me.name,s);
      delete from snitch.chat where room=r.code and id<=(select id from snitch.chat where room=r.code order by id desc offset 60 limit 1);
    end if;
  elsif p_do='set' and me.host and r.phase in('lobby','over') then
    update snitch.rooms set pack=case when p_val->>'pack' in('clean','spicy') then p_val->>'pack' else pack end,
      talk=case when p_val->>'talk' in('60','90','120','180') then (p_val->>'talk')::int else talk end where code=r.code;
  elsif p_do='kick' and me.host and r.phase in('lobby','over') then
    delete from snitch.players where room=r.code and seat=(p_val#>>'{}')::int and seat<>me.seat;
  elsif p_do='start' and me.host and r.phase in('lobby','over') then
    delete from snitch.players where room=r.code and gone;
    update snitch.players set seated=(seen>now()-interval '30 seconds' or token=p_token),jail=false,snitch=false,got=0 where room=r.code;
    select count(*) into n from snitch.players where room=r.code and seated;
    if n<4 then perform snitch.say('You need at least 4 players connected to start.'); end if;
    update snitch.players set snitch=true where token in(select token from snitch.players where room=r.code and seated order by random() limit case when n>6 then 2 else 1 end);
    update snitch.rooms set round=0,heat=0,heatmax=case when n=4 then 4 when n<7 then 5 else 8 end,win=null,reason=null,used='{}' where code=r.code;
    perform snitch.deal(r.code);
  elsif p_do='move' and playing and r.phase='move' and me.move is null then
    update snitch.players set move=case when p_val#>>'{}'='1' then 1 else 0 end where token=p_token;
  elsif p_do='ready' and playing and r.phase='talk' then update snitch.players set ready=not ready where token=p_token;
  elsif p_do='vote' and playing and r.phase='vote' and me.vote is null then
    i := (p_val#>>'{}')::int;
    if i=-1 or exists(select 1 from snitch.players where room=r.code and seat=i and seat<>me.seat and seated and not gone and not jail) then
      update snitch.players set vote=i where token=p_token; end if;
  elsif p_do='did' and me.seated and r.phase='dares' and me.did is null then
    select coalesce(array_agg(x::int),'{}') into ids from jsonb_array_elements_text(p_val) x where x::int between 0 and 7 and x::int<>me.seat;
    update snitch.players set did=ids where token=p_token;
  elsif p_do='next' and me.host and r.phase in('talk','jail') then perform snitch.tick(r.code,true);
  end if;
  update snitch.players set seen=now() where token=p_token;
  update snitch.rooms set v=v+1,touched=now() where code=r.code;
  if p_do in('move','ready','vote','did') then perform snitch.tick(r.code,false); end if;
  return public.snitch_state(p_token,0);
end $$;

revoke all on all functions in schema snitch from public;
revoke all on function public.snitch_create(text), public.snitch_join(text,text), public.snitch_state(uuid,bigint), public.snitch_act(uuid,text,text,jsonb) from public;
grant execute on function public.snitch_create(text), public.snitch_join(text,text), public.snitch_state(uuid,bigint), public.snitch_act(uuid,text,text,jsonb) to anon;
