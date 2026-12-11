// WHEN THE MOUNTAIN CALLS — an ASCII roguelike.
// Core rule, one sentence: the mountain breathes every 12 turns and the
// terrain slides with it, so where you stand (and where you bait beasts
// to stand) when it breathes decides who gets hurt.
import {generateWorld,breathe,tileAt,W,H,GEAR} from './worldgen.js';
import {resolveChoice,hazardDamage,enemyIntent} from './combat.js';
import {renderMap,renderPanel} from './render.js';
import {makeRng} from './rng.js';

const params=new URLSearchParams(location.search);
const seed=params.get('seed')||'mountain-1';
const shot=params.get('shot');
let S;
function newGame(){
 const world=generateWorld(seed);
 S={world,region:0,player:{x:3,y:Math.floor(H/2),hp:26,maxhp:26,strikeBonus:0},
  gear:{},turn:0,breathIn:world.breathEvery,phase:'inhale',returning:false,
  objectiveDone:false,clueRead:false,log:[world.regions[0].note,'Go east (>). Read the ! clue in region 2.'],
  kills:0,over:null,adjacent:null,tileHere:'flat',flash:null,anchored:false,
  rng:makeRng(seed+':play')};
 if(shot)setupShot(shot);
 draw();
}
function region(){return S.world.regions[S.region]}
function say(m){S.log.push(m)}
function draw(){
 const title=document.getElementById('title'),game=document.getElementById('game');
 if(S.over==='title'){title.style.display='flex';game.style.display='none';return}
 title.style.display='none';game.style.display='flex';
 document.getElementById('map').innerHTML=renderMap(S);
 document.getElementById('panel').innerHTML=renderPanel(S);
 const end=document.getElementById('ending');
 if(S.over==='dead'||S.over==='won'){end.style.display='flex';
  end.innerHTML=`<div class="endcard"><h1>${S.over==='won'?'/\ THE MOUNTAIN LETS YOU GO':'x THE MOUNTAIN KEEPS YOU'}</h1>
  <p>${S.endingText}</p><p>Seed ${seed} · Quest: ${S.world.quest.title} · Turns ${S.turn} · Regions reached ${Math.max(...S.world.regions.map((r,i)=>r.visited?i+1:0))}/9 · Kills/routs ${S.kills}</p>
  <p>Press R for a new climb (same seed) — or change ?seed= for a new mountain.</p></div>`;
 }else end.style.display='none';
}
function checkAdjacent(){
 const p=S.player;
 S.adjacent=region().enemies.find(e=>e.hp>0&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)===1)||null;
 if(S.adjacent)S.adjacent.intent=enemyIntent(S.adjacent,1);
 const t=tileAt(region(),p.x,p.y);
 S.tileHere=t==='^'?'scree':t==='~'?'river':t==='*'?'ice':t==='%'?'thorn':'flat';
}
function hurt(n,why){if(n<=0)return;S.player.hp-=n;say(`${why} (−${n} HP)`);
 S.flash={x:S.player.x,y:S.player.y};
 if(S.player.hp<=0){S.over='dead';S.endingText=`You died in region ${S.region+1} (${region().name}) on turn ${S.turn}. ${S.objectiveDone?'The quest was done; the way home was not.':'The quest — '+S.world.quest.title.toLowerCase()+' — goes unanswered.'}`}}
function afterTurn(){
 S.turn++;S.breathIn--;
 // enemies stalk
 const p=S.player;
 for(const e of region().enemies){if(e.hp<=0)continue;
  const d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y);e.intent=enemyIntent(e,d);
  if(d>1&&d<=6&&S.rng()<0.75){const dx=Math.sign(p.x-e.x),dy=Math.sign(p.y-e.y);
   const tryMove=(nx,ny)=>{if(tileAt(region(),nx,ny)!=='#'&&!(nx===p.x&&ny===p.y)&&!region().enemies.some(o=>o!==e&&o.hp>0&&o.x===nx&&o.y===ny)){e.x=nx;e.y=ny;return true}return false};
   if(Math.abs(p.x-e.x)>=Math.abs(p.y-e.y)){if(!tryMove(e.x+dx,e.y))tryMove(e.x,e.y+dy)}else if(!tryMove(e.x,e.y+dy))tryMove(e.x+dx,e.y)}
 }
 if(S.breathIn<=0){
  const moved=breathe(region(),S.rng,S.phase,S.returning);
  say(`>> The mountain ${S.phase}s — ${moved} tiles slide.`);
  const t=tileAt(region(),p.x,p.y),hz=hazardDamage(t,S.gear);
  if(hz>0&&!S.anchored)hurt(hz,`Caught unanchored on ${t==='~'?'the river':'the scree'} as it moved`);
  else if(hz>0)say('Anchored — the breath passes through you.');
  for(const e of region().enemies){if(e.hp>0){const eh=hazardDamage(tileAt(region(),e.x,e.y),{});
   if(eh>0){e.hp-=eh;say(`The breath drags the ${e.name} over bad ground (−${eh}).`);if(e.hp<=0)kill(e)}}}
  S.phase=S.phase==='inhale'?'exhale':'inhale';S.breathIn=S.world.breathEvery;
 }
 S.anchored=false;checkAdjacent();draw();
}
function kill(e){S.kills++;say(e.boss?'Ω The great beast breaks and flees the pass! Quest done — go home west.':`The ${e.name} is down.`);
 if(e.boss&&S.world.quest.kind==='beast')completeObjective()}
function completeObjective(){if(S.objectiveDone)return;S.objectiveDone=true;S.returning=true;
 say('>> Behind you the pass exhales hard — snow, scree and flood rearrange the way home. RETURN WEST to region 1.');
 for(const r of S.world.regions)breathe(r,S.rng,'inhale',true)}
function move(dx,dy){
 if(S.over)return;
 const p=S.player,nx=p.x+dx,ny=p.y+dy,r=region(),t=tileAt(r,nx,ny);
 const en=r.enemies.find(e=>e.hp>0&&e.x===nx&&e.y===ny);
 if(en){choice('strike',en);return}
 if(t==='#'){say('Rock. The mountain says no.');draw();return}
 if(t==='>'||t==='<'){
  const nr=S.region+(t==='>'?1:-1);
  if(nr<0||nr>8)return;
  // gear gates on the threshold
  if(t==='>'&&nr===4&&!S.gear.rope){say('The ford is waist-deep and rising. You need the rope (r, region 3).');draw();return}
  if(t==='>'&&nr===5&&!S.gear.lantern){say('Pitch dark beyond. You need the lantern (L, region 4) — or turn back.');draw();return}
  S.region=nr;const nrg=region();nrg.visited=true;
  p.x=t==='>'?2:W-3;p.y=Math.floor(H/2);
  say(`— Region ${nr+1}/9: ${nrg.name}. ${nrg.note}`);
  if(S.returning&&nr===0){S.over='won';S.endingText=`You came down changed, quest settled (${S.world.quest.title.toLowerCase()}), through a pass that was no longer the one you climbed.`}
  afterTurn();return;
 }
 p.x=nx;p.y=ny;
 const hz=hazardDamage(t,S.gear);
 if(hz>0)hurt(hz,t==='~'?'The river takes your footing':t==='^'?'Scree slides under you':t==='*'?'Ice bites':'Thorns rake you');
 pickup();afterTurn();
}
function pickup(){
 const r=region(),p=S.player;
 const i=r.items.findIndex(o=>o.x===p.x&&o.y===p.y);if(i<0)return;
 const it=r.items[i];
 if(it.kind==='gear'){S.gear[it.gear]=true;say(`* Got ${GEAR[it.gear].name} (${GEAR[it.gear].glyph}) — ${GEAR[it.gear].use}.`);r.items.splice(i,1)}
 else if(it.kind==='clue'){S.clueRead=true;say(S.world.clueText)}
 else if(it.kind==='herb'){p.hp=Math.min(p.maxhp,p.hp+6);say('+ Herb: +6 HP.');r.items.splice(i,1)}
 else if(it.kind==='relic'){say('* The Sun Relic is warm as a held hand. Quest done — go home west.');r.items.splice(i,1);completeObjective()}
 else if(it.kind==='shrine'){
  if(S.gear.salt){say('* Salt on the shrine-stone: the curse cracks like ice. Quest done — go home west.');r.items.splice(i,1);completeObjective()}
  else say('The cursed shrine hums. You need salt (s, region 6).')}
}
function choice(c,en){
 en=en||S.adjacent;if(!en||S.over)return;
 const p=S.player,tile=tileAt(region(),p.x,p.y);
 const out=resolveChoice(c,p,en,tile,S.gear,S.rng);
 say(out.log);en.hp-=out.enemyDmg;S.flash={x:en.x,y:en.y};
 if(c==='strike')p.strikeBonus=0;
 if(out.footing)S.anchored=true;
 if(out.routed){en.hp=0;S.kills++;say(`The ${en.name} routs — no kill needed.`)}
 else if(en.hp<=0)kill(en);
 if(out.playerDmg)hurt(out.playerDmg,`The ${en.name} hits you`);
 if(c==='bait'&&en.hp>0){ // beast lunges onto your tile, you step back west if free
  const bx=p.x-1;if(tileAt(region(),bx,p.y)!=='#'){const ex=en.x,ey=en.y;en.x=p.x;en.y=p.y;p.x=bx;p.y=ey===p.y?p.y:p.y;void ex}
 }
 afterTurn();
}
// deterministic screenshot states (real game states, seeded)
function setupShot(name){
 const give=k=>S.gear[k]=true;
 if(name==='title'){S.over='title';return}
 if(name==='play'){S.region=2;S.world.regions.forEach((r,i)=>r.visited=i<=2);
  give('pitons');S.clueRead=true;S.player.x=18;S.player.y=9;S.turn=23;S.breathIn=3;
  S.log=['— Region 3/9: Scree Slope. Loose scree ticks downhill.','* Got pitons (p) — anchor on scree / ice.','>> The mountain inhales in 3 — anchor [X] or leave the scree!'];checkAdjacent();return}
 if(name==='encounter'){S.region=3;S.world.regions.forEach((r,i)=>r.visited=i<=3);
  give('pitons');give('rope');S.clueRead=true;S.player.x=20;S.player.y=9;S.turn=41;S.breathIn=2;S.player.hp=16;
  const r=region();r.grid[9][20]='~';r.enemies=[{x:21,y:9,glyph:'w',name:'pass wolf',hp:6,maxhp:6,dmg:2,intent:'STRIKE!'}];
  S.log=['— Region 4/9: River Ford. Meltwater runs fast.','* Rope in hand: the river is a road for you, not for wolves.','A pass wolf blocks the ford. Bait it into the river [3]?'];
  checkAdjacent();return}
 if(name==='return'){S.region=5;S.world.regions.forEach(r=>r.visited=true);
  ['pitons','rope','lantern','salt'].forEach(give);S.clueRead=true;S.returning=true;S.objectiveDone=true;
  S.player.x=24;S.player.y=9;S.turn=118;S.breathIn=5;S.player.hp=13;S.kills=4;
  for(const r of S.world.regions)breathe(r,S.rng,'inhale',true);
  S.log=['* Quest done in region 9.','>> Behind you the pass exhales hard — snow, scree and flood rearrange the way home.','— Region 6/9: Thorn Shelf, under new snow. Go west (<) to region 1.'];
  checkAdjacent();return}
 if(name==='ending'){S.region=0;S.world.regions.forEach(r=>r.visited=true);
  ['pitons','rope','lantern','salt'].forEach(give);S.clueRead=true;S.returning=true;S.objectiveDone=true;
  S.turn=164;S.kills=5;S.player.hp=9;S.over='won';
  S.endingText=`You came down changed, quest settled (${S.world.quest.title.toLowerCase()}), through a pass that was no longer the one you climbed.`;
  S.log=['— Region 1/9: Trailhead. The village bell, again.'];checkAdjacent();return}
}
document.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(S.over==='title'){S.over=null;draw();return}
 if(k==='r'){newGame();if(!shot){S.over=null;draw()}return}
 if(S.over)return;
 const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 // 'a' is anchor when adjacent danger? keep WASD move; anchor is A via shift or 'x'
 if(k==='x'){S.anchored=true;say(S.gear.pitons?'# Pitons set. Anchored for the breath.':'# You brace against the slope.');afterTurn();return}
 if(dirs[k]){e.preventDefault();move(...dirs[k])}
 else if(k==='1')choice('strike');else if(k==='2')choice('brace');
 else if(k==='3')choice('bait');else if(k==='4')choice('slip');
 else if(k==='.'){say('You wait, listening to the mountain.');afterTurn()}
 else if(k==='?'){say('Goal: settle the quest in region 9, return west to region 1. Breath every 12 turns slides terrain — anchor [X], bait beasts onto hazards [3].');draw()}
});
if(!shot){newGame();S.over='title';draw()}else newGame();
