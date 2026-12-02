/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.0
   js/practice.js — 연습장 · 감정의 에고 웨폰 전투 키트

   연습장 (타이틀 → 연습장)
     · 이든은 감정의 에고 웨폰 15종 + 센티아 · 센수스 중 아무거나 손/등에 들 수 있다
     · 네시스도 사용 가능 (이럽디오 · 클라우스룸)
     · 화면 왼쪽 '연습장 시스템' 창 (P 키 / 휴대폰은 ⚙ 버튼으로 열고 닫기)
         무기 선택 · 쿨타임 무제한 · 궁극기 게이지 무한 · 링크 게이지 무한 · 체력 무한 · 공격력 10배
         상대 소환 (허수아비 · 적 무리 · 상위 보스 · 최상위 보스 시험전) · 피해량 측정(DPS)

   감정 에고 웨폰 키트 — 기단(tier)이 공격 방식을, 감정(emo)이 추가 효과를 정한다
     몰레스 M : 느리고 묵직한 3연격, 3타 = 지면 충격파 / E 붕격(도약 내려찍기)   / 호출 = 거대 강타
     파레스 P : 정교한 3연격, 3타 = 관통 찌르기      / E 일섬(돌진 베기)        / 호출 = 일직선 참격
     레비스 L : 빠른 3연격, 3타 = 연속 난격          / E 난무(주변 연속 베기)    / 호출 = 회전 난무
     기쁨 = 맞힐 때마다 회복 · 분노 = 피해 +35% · 공포 = 경직 · 슬픔 = 링크 게이지 축적 · 교만 = 보스·거구에게 피해 +50%
   ================================================================== */
'use strict';
const TIER_KIT={
  M:{e:'붕격',cd:7,combo:[{d:.32,r:110,a:2.7,dmg:16},{d:.32,r:110,a:2.7,dmg:16},{d:.48,r:126,a:3.4,dmg:26,fin:'quake'}],call:'거대 강타'},
  P:{e:'일섬',cd:6,combo:[{d:.2,r:92,a:1.9,dmg:11},{d:.2,r:92,a:1.9,dmg:11},{d:.32,r:104,a:1.4,dmg:17,fin:'pierce'}],call:'일직선 참격'},
  L:{e:'난무',cd:6,combo:[{d:.14,r:82,a:1.9,dmg:7},{d:.14,r:82,a:1.9,dmg:7},{d:.24,r:92,a:2.2,dmg:9,fin:'flurry'}],call:'회전 난무'},
};
const EMO_BARK={joy:['즐겁게 가볼까!','웃으면서 끝내자고!'],anger:['박살 내주마!','비켜라, 전부 베어버린다!'],fear:['……두려워해라.','그림자 속에서 끝난다.'],
  sorrow:['슬픔째로 베어낸다.','……이 비가 그칠 때까지.'],pride:['무릎 꿇어라.','격이 다르다는 걸 보여주지.']};
for(const id in EMO_WEAPONS){const o=EMO_WEAPONS[id],T=TIER_KIT[o.tier],en=EMO_INFO[o.emo].n;
  KIT[id]={col:o.glow,emo:o.emo,tier:o.tier,e:{n:en+' '+T.e,full:WEAPONS[id].name+' · '+en+' '+T.e,cd:T.cd},combo:T.combo,
    call:{n:T.call,cd:12,bark:[o.owner,EMO_BARK[o.emo][0]]}};}

/* 감정 추가 효과를 붙인 타격 */
function emoHit(e,dmg,o,emo){
  if(emo==='anger')dmg*=1.35;
  if(emo==='pride'&&(e.d.boss||e.d.heavy))dmg*=1.5;
  hitEnemy(e,dmg,o);
  if(emo==='fear'&&e.alive)e.stun=Math.max(e.stun,e.d.boss?.25:.7);
  if(emo==='joy'&&P.hp[P.active]>0)P.hp[P.active]=Math.min(CH[P.active].maxhp,P.hp[P.active]+CH[P.active].maxhp*.012);
  if(emo==='sorrow')addLink(2.5);
}
function emoArea(x,y,r,dmg,o,emo,arc,face){let n=0;
  for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;const d=dist({x,y},e);if(d>r+e.r)continue;
    if(arc&&arc<6){let da=Math.atan2(e.y-y,e.x-x)-face;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>arc/2&&d>e.r+20)continue;}
    emoHit(e,dmg,{...o,ang:Math.atan2(e.y-y,e.x-x)},emo);n++;}return n;}
function emoLine(x,y,a,len,w,dmg,o,emo){for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;if(lineHitTest(e,x,y,a,len,w))emoHit(e,dmg,{...o,ang:a},emo);}}

/* 3타째 추가 효과 (battle.js doAttack에서 호출) */
function emoFinisher(k,K){
  const c=K.col,emo=K.emo;
  if(k.fin==='quake'){const x=P.x+Math.cos(P.face)*60,y=P.y+Math.sin(P.face)*60;emoArea(x,y,120,12,{kb:160,col:c,big:1},emo);
    FX.ring(x*S,y*S,.2,120*S,c,.4);FX.burst(x*S,.2,y*S,18,c,5,.5,.1);B.shake=Math.max(B.shake,.25);SFX.boom();}
  else if(k.fin==='flurry'){for(let i=0;i<3;i++)P.pend.push({t:.06+i*.06,fn:()=>{emoArea(P.x,P.y,96,5,{kb:30,col:c},emo,2.6,P.face);FX.slash(P.x*S,P.y*S,P.face+rand(-.4,.4),90*S,2.2,c,i%2?1:-1,1.0,.25);SFX.slashE();}});}
}
/* E 스킬 */
function emoSkillE(w){
  const K=KIT[w],c=K.col,emo=K.emo;aimFace(300);
  if(K.tier==='M'){ // 붕격: 살짝 뛰어올라 앞쪽을 내려찍는다
    setPose('heavy',.45);P.vz=260;const fx=()=>{const x=P.x+Math.cos(P.face)*70,y=P.y+Math.sin(P.face)*70;
      emoArea(x,y,150,32,{kb:240,col:c,big:1},emo);FX.ring(x*S,y*S,.3,150*S,c,.5);FX.pillar(x*S,y*S,.8,4,c,.45);FX.burst(x*S,.3,y*S,30,c,7,.6,.12);
      B.shake=Math.max(B.shake,.45);SFX.boom();};P.pend.push({t:.38,fn:fx});}
  else if(K.tier==='P'){ // 일섬: 앞으로 돌진하며 한 줄로 벤다
    const a=P.face,len=240;emoLine(P.x,P.y,a,len,70,28,{kb:120,col:c,big:1},emo);
    FX.beam([P.x*S,1,P.y*S],[(P.x+Math.cos(a)*len)*S,1,(P.y+Math.sin(a)*len)*S],.22,c,.9);
    P.dvx=Math.cos(a)*len/.16;P.dvy=Math.sin(a)*len/.16;P.dashT=.16;P.dashI=.2;P.perfectUsed=true;setPose('dash',.2);SFX.dash();SFX.slashE();}
  else{ // 난무: 제자리에서 빠르게 다섯 번 베기
    setPose('atk',.5);for(let i=0;i<5;i++)P.pend.push({t:i*.08,fn:()=>{emoArea(P.x,P.y,112,8,{kb:40,col:c},emo);
      FX.slash(P.x*S,P.y*S,rand(0,TAU),110*S,3.2,c,i%2?1:-1,1.05,.3);if(i===4)FX.ring(P.x*S,P.y*S,.2,112*S,c,.3);SFX.slashE();}});}
  if(Math.random()<.5)bark(EMO_WEAPONS[w].owner,pick(EMO_BARK[emo]));
}
/* 호출: 등의 감정 무기가 거대한 에고 투영으로 나와 한 번 공격한다 */
function emoEgoFire(eg){
  const K=KIT[eg.id],c=K.col,emo=K.emo,x=eg.x,y=eg.y,a=eg.ang;
  if(K.tier==='M'){const fx=x+Math.cos(a)*40,fy=y+Math.sin(a)*40;emoArea(fx,fy,150,48,{kb:260,col:c,big:1},emo);
    FX.ring(fx*S,fy*S,.3,150*S,c,.45);FX.pillar(fx*S,fy*S,1,5,c,.5);FX.burst(fx*S,.3,fy*S,30,c,7,.6,.12);B.shake=Math.max(B.shake,.4);SFX.boom();}
  else if(K.tier==='P'){emoLine(x,y,a,440,64,40,{kb:150,col:c,big:1},emo);FX.beam([x*S,1.2,y*S],[(x+Math.cos(a)*440)*S,1.2,(y+Math.sin(a)*440)*S],.3,c,1);
    eg.dash={x0:x,y0:y,x1:clamp(x+Math.cos(a)*440,30,B.w-30),y1:clamp(y+Math.sin(a)*440,30,B.h-30)};SFX.perfect();}
  else{eg.spin=3;eg.spinEmo=emo;}
}

/* ================================================================
   연습장
   ================================================================ */
ET.pdummy={name:'연습용 허수아비',sub:'피해량 측정',hp:30000,r:24,spd:0,ai:'dummy',dmg:0,col:'#58d6ff',holo:1,hgt:2.4,heavy:1,av:'holobrute'};
BATTLES.practice={arena:'chamber',w:1400,h:1100,allies:[],obj:'연습장 — 시스템 창(P)에서 무기와 상대를 고르세요',practice:1,
  init(){PRAC.dmg=[];PRAC.total=0;PRAC.max=0;applyLoadout('eden',PRAC.load.eden[0],PRAC.load.eden[1]);applyLoadout('nesis',PRAC.load.nesis[0],PRAC.load.nesis[1]);
    pracSpawn('dummy1');show('prac',true);pracBuild();$('prac').classList.toggle('min',!!inp.touch);
    setTimeout(()=>B&&bark('에토스','연습장 시뮬레이션 가동. 시스템 창에서 무기와 제한을 조정할 수 있습니다.'),500);},
  tick(dt){ // 허수아비는 쓰러지지 않는다 · 쓰러져도 바로 부활
    for(const e of B.en)if(e.alive&&e.type==='pdummy'&&e.hp<e.maxhp*.3){e.hp=e.maxhp;ftxt(e.x,e.y,'체력 회복','#9fe8ff',0,e.d.hgt+.4);}
    for(const k of ['eden','nesis'])if(P.hp[k]<=0&&!B.over){P.hp[k]=CH[k].maxhp;ftxt(P.x,P.y,CH[k].name+' 부활','#9fe8ff',1,2.6);}
    PRAC.uiT-=dt;if(PRAC.uiT<=0){PRAC.uiT=.25;pracStats();}},
};
const PRAC={on:false,opt:{},load:{eden:['sentia','sensus'],nesis:['eruptio','klausroom']},dmg:[],total:0,max:0,uiT:0};
const PRAC_OPTS=[['nocd','쿨타임 무제한'],['ultinf','궁극기 게이지 무한'],['linkinf','링크 게이지 무한'],['god','체력 무한 (무적)'],['dmg','공격력 10배']];
const DEF_WEAPONS={eden:['sentia','sensus'],nesis:['eruptio','klausroom']};
function startPractice(){PRAC.on=true;document.body.classList.add('prac');startBattle('practice');}
function endPractice(){PRAC.on=false;show('prac',false);document.body.classList.remove('prac');CH.eden.weapons=DEF_WEAPONS.eden.slice();CH.nesis.weapons=DEF_WEAPONS.nesis.slice();}
/* 손·등 무기 바꾸기 (연습장) */
function applyLoadout(k,held,back){
  if(held===back)back=held===DEF_WEAPONS[k][0]?DEF_WEAPONS[k][1]:DEF_WEAPONS[k][0];
  B.egos=B.egos.filter(g=>g.owner!==k); // 날아가던 호출 취소
  CH[k].weapons=[held,back];P.held[k]=held;equipPair(P.rig[k],[held,back],held);
  PRAC.load[k]=[held,back];P.cdE[k]=0;P.cdZ[k]=0;if(P.active===k)P.combo=0;updateHudStatic();
}
function weaponOptions(k,sel){
  const own=k==='eden'?['sentia','sensus']:['eruptio','klausroom'];
  let h=`<optgroup label="${CH[k].name}의 에고 웨폰">`+own.map(id=>`<option value="${id}"${id===sel?' selected':''}>${WEAPONS[id].name}</option>`).join('')+'</optgroup>';
  if(k==='eden')for(const emo in EMO_INFO){h+=`<optgroup label="${EMO_INFO[emo].n}의 에고 웨폰">`;
    for(const id in EMO_WEAPONS)if(EMO_WEAPONS[id].emo===emo){const o=EMO_WEAPONS[id];h+=`<option value="${id}"${id===sel?' selected':''}>${o.owner} (${({M:'몰레스',P:'파레스',L:'레비스'})[o.tier]})</option>`;}
    h+='</optgroup>';}
  return h;
}
const PRAC_FOES=[['dummy1','허수아비 1'],['dummy3','허수아비 3'],['mob','적 무리'],['brute','금속 외피 거구'],['phasis','상위 보스 · 파시스'],['clear','상대 모두 지우기']];
function pracBuild(){
  const el=$('pracBody');
  let h='<div class="pg"><b>무기</b>';
  for(const k of ['eden','nesis']){const [a,b]=PRAC.load[k];
    h+=`<div class="pw"><span style="color:${CH[k].col}">${CH[k].name}</span><label>손<select data-k="${k}" data-s="0">${weaponOptions(k,a)}</select></label><label>등<select data-k="${k}" data-s="1">${weaponOptions(k,b)}</select></label></div>`;}
  h+='<div class="pinfo" id="pwInfo"></div></div><div class="pg"><b>제한 해제</b>';
  for(const [k,n] of PRAC_OPTS)h+=`<label class="tg"><input type="checkbox" data-o="${k}"${PRAC.opt[k]?' checked':''}> ${n}</label>`;
  h+='<div class="prow"><button class="sbtn" data-f="ult">궁극기 채우기</button><button class="sbtn" data-f="link">링크 채우기</button><button class="sbtn" data-f="hp">체력 회복</button></div></div>';
  h+='<div class="pg"><b>상대</b><div class="prow">'+PRAC_FOES.map(([k,n])=>`<button class="sbtn" data-p="${k}">${n}</button>`).join('')+'</div>';
  h+='<div class="prow">'+Object.keys(TOP_BOSSES).map(id=>`<button class="sbtn top" data-b="${id}">최상위 보스 시험 · ${ET[id].name.split(' - ')[1]}</button>`).join('')+'</div></div>';
  h+='<div class="pg"><b>피해량</b><div id="pStat" class="pstat"></div><div class="prow"><button class="sbtn" data-f="reset">측정 초기화</button><button class="sbtn" data-f="exit">연습장 나가기</button></div></div>';
  el.innerHTML=h;
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{SFX.ui();const k=s.dataset.k,l=PRAC.load[k].slice();l[+s.dataset.s]=s.value;
    if(l[0]===l[1])l[1-(+s.dataset.s)]=PRAC.load[k][+s.dataset.s];applyLoadout(k,l[0],l[1]);pracBuild();s.blur();});
  el.querySelectorAll('input[data-o]').forEach(c=>c.onchange=()=>{PRAC.opt[c.dataset.o]=c.checked;SFX.ui();c.blur();});
  el.querySelectorAll('button[data-f]').forEach(b=>b.onclick=()=>{SFX.ui();const f=b.dataset.f;
    if(f==='ult')P.ult.eden=P.ult.nesis=100;else if(f==='link')P.link=100;else if(f==='hp')healAll(1);
    else if(f==='reset'){PRAC.dmg=[];PRAC.total=0;PRAC.max=0;pracStats();}else if(f==='exit'){toTitle();}b.blur();});
  el.querySelectorAll('button[data-p]').forEach(b=>b.onclick=()=>{SFX.ui();pracSpawn(b.dataset.p);b.blur();});
  el.querySelectorAll('button[data-b]').forEach(b=>b.onclick=()=>{SFX.ui();const L=JSON.parse(JSON.stringify(PRAC.load));endPractice();PRAC.back=true;startBattle(b.dataset.b);
    applyLoadout('eden',L.eden[0],L.eden[1]);applyLoadout('nesis',L.nesis[0],L.nesis[1]);}); // 고른 무기 그대로 보스전으로
  pracInfo();pracStats();
}
function pracInfo(){const k=P.active,w=heldOf(k),K=KIT[w],o=EMO_WEAPONS[w];const el=$('pwInfo');if(!el)return;
  el.innerHTML=o?`<i style="color:${K.col}">●</i> ${WEAPONS[w].name} — ${EMO_INFO[o.emo].n} · ${({M:'몰레스 (묵직한 대검)',P:'파레스 (정교한 검)',L:'레비스 (빠른 검)'})[o.tier]}<br><small>E ${K.e.n} · 호출 ${KIT[backOf(k)].call.n} · ${({joy:'맞힐 때마다 회복',anger:'피해 +35%',fear:'적 경직',sorrow:'링크 게이지 축적',pride:'보스·거구 피해 +50%'})[o.emo]}</small>`
    :`<i style="color:${K.col}">●</i> ${WEAPONS[w].name} — ${CH[k].name}의 에고 웨폰<br><small>E ${K.e.n} · 호출 ${KIT[backOf(k)].call.n}</small>`;}
function pracSpawn(k){
  const cx=B.w/2,cy=B.h*.34;
  if(k==='clear'){for(const e of B.en)if(e.alive){e.alive=false;}B.bossIds=[];B.haz=[];B.eb=[];B.hud=null;return;}
  if(k==='dummy1')spawn('pdummy',cx,cy);
  else if(k==='dummy3')for(let i=-1;i<=1;i++)spawn('pdummy',cx+i*170,cy+Math.abs(i)*40);
  else if(k==='mob'){for(let i=0;i<5;i++)spawn('claw',cx+rand(-260,260),cy+rand(-80,60));for(let i=0;i<2;i++)spawn('spitter',cx+rand(-300,300),cy-60);}
  else if(k==='brute')spawn('brute',cx,cy);
  else if(k==='phasis'){const e=spawn('phasis',cx,cy-40);B.bossIds.push(e);}
  B.hud=null;
}
function pracStats(){
  const el=$('pStat');if(!el||!B)return;const now=B.t;PRAC.dmg=PRAC.dmg.filter(d=>now-d[0]<5);
  const d5=PRAC.dmg.reduce((s,d)=>s+d[1],0),span=Math.max(1,Math.min(5,PRAC.dmg.length?now-PRAC.dmg[0][0]:1));
  el.innerHTML=`<span>최근 5초 DPS</span><b>${Math.round(d5/span)}</b><span>누적 피해</span><b>${Math.round(PRAC.total)}</b><span>최대 일격</span><b>${PRAC.max}</b>`;
  if(PRAC._w!==heldOf(P.active)+P.active){PRAC._w=heldOf(P.active)+P.active;pracInfo();}
}
function pracDamage(d){if(!PRAC.on)return;PRAC.dmg.push([B.t,d]);PRAC.total+=d;PRAC.max=Math.max(PRAC.max,d);}
function togglePrac(){if(!PRAC.on||!B)return;const el=$('prac');el.classList.toggle('min');if(!el.classList.contains('min'))releaseLock();SFX.ui();}
$('mPrac').onclick=()=>{audioInit();SFX.ui();startPractice();};
$('pracT').onclick=e=>{e.stopPropagation();togglePrac();};
$('pracB').onclick=e=>{e.stopPropagation();togglePrac();};
Object.assign(BATTLE_NAMES,{practice:'연습장'});
