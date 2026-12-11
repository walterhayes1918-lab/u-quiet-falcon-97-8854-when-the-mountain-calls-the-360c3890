// World generation: nine seeded regions forming one mountain pass.
// Exactly one quest per seed; one true clue; gear placed before its gate.
import {makeRng,ri,pick} from './rng.js';
export const W=46,H=19;
export const REGION_NAMES=['Trailhead','Pine Hollow','Scree Slope','River Ford','Dark Gallery','Thorn Shelf','Ice Steps','Beast Hollow','Summit Shrine'];
const THEMES=[
 {floor:'.',deco:'T',wall:'#',note:'The village bell fades behind you.'},
 {floor:'.',deco:'T',wall:'#',note:'Pines lean away from the wind.'},
 {floor:'.',deco:'^',wall:'#',note:'Loose scree ticks downhill. Anchor before a breath.'},
 {floor:'.',deco:'~',wall:'#',note:'Meltwater runs fast. A rope makes it a road.'},
 {floor:'.',deco:':',wall:'#',note:'No sky here. A lantern turns dark into map.'},
 {floor:'.',deco:'%',wall:'#',note:'Thorns hold old bones politely.'},
 {floor:'.',deco:'*',wall:'#',note:'Ice remembers every boot.'},
 {floor:'.',deco:'"',wall:'#',note:'Something has been sleeping warm here.'},
 {floor:'.',deco:'+',wall:'#',note:'The summit shrine. The mountain is listening.'}];
export const GEAR={
 pitons:{glyph:'p',name:'pitons',use:'anchor on scree / ice'},
 rope:{glyph:'r',name:'rope',use:'ford rivers safely'},
 lantern:{glyph:'L',name:'lantern',use:'see in the Dark Gallery'},
 salt:{glyph:'s',name:'salt',use:'repel beasts, break a curse'}};
const ENEMIES=[
 {glyph:'w',name:'pass wolf',hp:6,dmg:2,speed:1},
 {glyph:'g',name:'scree goat',hp:5,dmg:2,speed:1},
 {glyph:'c',name:'thorn cat',hp:7,dmg:3,speed:1},
 {glyph:'B',name:'hollow bear',hp:12,dmg:4,speed:1}];

export function generateWorld(seed){
 const rng=makeRng(seed);
 const questKind=pick(rng,['relic','curse','beast']);
 const quest={
  relic:{kind:'relic',title:'RECOVER THE RELIC',goal:'Take the Sun Relic ($) in region 9, then return west to region 1.'},
  curse:{kind:'curse',title:'BREAK THE CURSE',goal:'Scatter salt (s) on the cursed shrine (&) in region 9, then return west to region 1.'},
  beast:{kind:'beast',title:'DRIVE OUT THE BEAST',goal:'Drive out the great beast (Ω) in region 9, then return west to region 1.'}}[questKind];
 const regions=[];
 for(let i=0;i<9;i++){
  const th=THEMES[i],grid=[];
  for(let y=0;y<H;y++){const row=[];for(let x=0;x<W;x++){
   let c=th.floor;
   if(x===0||y===0||x===W-1||y===H-1)c=th.wall;
   else if(rng()<0.07)c=th.wall;
   else if(rng()<0.13)c=th.deco;
   row.push(c)}grid.push(row)}
  // carve a guaranteed winding path west->east
  let py=Math.floor(H/2);
  for(let x=1;x<W-1;x++){grid[py][x]='.';if(rng()<0.35)py=Math.max(2,Math.min(H-3,py+ri(rng,-1,1)));grid[py][x]='.'}
  grid[Math.floor(H/2)][0]= i===0?'#':'<';
  grid[Math.floor(H/2)][W-1]= i===8?'#':'>';
  // clear entry/exit aprons
  for(const cx of [1,2,W-3,W-2])for(let y=Math.floor(H/2)-1;y<=Math.floor(H/2)+1;y++)grid[y][cx]='.';
  const items=[],enemies=[];
  const free=()=>{for(let t=0;t<200;t++){const x=ri(rng,3,W-4),y=ri(rng,2,H-3);if(grid[y][x]==='.'&&!items.some(o=>o.x===x&&o.y===y))return{x,y}}return{x:5,y:5}};
  if(i===1)items.push({...free(),kind:'gear',gear:'pitons'});
  if(i===2)items.push({...free(),kind:'gear',gear:'rope'});
  if(i===3)items.push({...free(),kind:'gear',gear:'lantern'});
  if(i===5)items.push({...free(),kind:'gear',gear:'salt'});
  if(i===1)items.push({x:8,y:Math.floor(H/2)-2,kind:'clue'});
  if(rng()<0.8)items.push({...free(),kind:'herb'});
  if(i===8){
   if(questKind==='relic')items.push({x:W-6,y:Math.floor(H/2),kind:'relic'});
   if(questKind==='curse')items.push({x:W-6,y:Math.floor(H/2),kind:'shrine'});
   if(questKind==='beast')enemies.push({x:W-6,y:Math.floor(H/2),glyph:'Ω',name:'the great beast',hp:16,maxhp:16,dmg:4,intent:'stalk',boss:true});
  }
  const n=i===0?0:ri(rng,1,2)+(i>=6?1:0);
  for(let k=0;k<n;k++){const base=ENEMIES[Math.min(ENEMIES.length-1,Math.floor(i/3)+ (rng()<0.3?1:0))];
   const p=free();enemies.push({x:p.x,y:p.y,...base,maxhp:base.hp,intent:'stalk'})}
  regions.push({index:i,name:REGION_NAMES[i],note:th.note,grid,items,enemies,visited:i===0});
 }
 const clueText={
  relic:'CLUE (true): “The relic sleeps east in 9. Rope in 3 fords 4; lantern in 4 lights 5. Come home west — the pass will not be the one you climbed.”',
  curse:'CLUE (true): “Salt in 6 breaks the shrine-curse in 9. Rope in 3 fords 4; lantern in 4 lights 5. The way home changes behind you.”',
  beast:'CLUE (true): “Salt in 6 stings the beast in 9 — bait it onto scree when the mountain breathes. Rope in 3, lantern in 4.”'}[questKind];
 return {seed,quest,clueText,regions,breathEvery:12};
}
// The mountain breathes: scree slides, rivers swell/shrink, beasts drift warm.
export function breathe(region,rng,phase,returning){
 let moved=0;const g=region.grid;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(g[y][x]==='^'&&rng()<0.5){const dy=phase==='inhale'?1:-1;
   if(g[y+dy]&&g[y+dy][x]==='.'){g[y+dy][x]='^';g[y][x]='.';moved++}}
  else if(g[y][x]==='~'){if(phase==='inhale'&&rng()<0.4&&g[y][x+1]==='.'){g[y][x+1]='~';moved++}
   else if(phase==='exhale'&&rng()<0.5){g[y][x]='.';moved++}}
 }
 if(returning){ // the pass changes behind you: snow + new scree on old paths
  for(let k=0;k<26;k++){const x=ri(rng,2,W-3),y=ri(rng,2,H-3);
   if(g[y][x]==='.')g[y][x]=rng()<0.5?'*':'^'}
 }
 return moved;
}
export function tileAt(region,x,y){if(x<0||y<0||x>=W||y>=H)return '#';return region.grid[y][x]}
