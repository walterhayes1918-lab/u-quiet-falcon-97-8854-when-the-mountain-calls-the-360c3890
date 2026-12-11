// Rendering: ASCII grid + readable side panel. Flexoki dark palette only.
import {W,H,GEAR} from './worldgen.js';
const COLORS={'#':'#6F6E69','.':'#403E3C','T':'#879A39','^':'#DA702C','~':'#4385BE',
 ':':'#575653','%':'#CE5D97','*':'#DAD8CE','"':'#AD8301','<':'#3AA99F','>':'#3AA99F',
 '@':'#FFFCF0','$':'#D0A215','&':'#887EC8','Ω':'#D14D41','!':'#D0A215','+':'#879A39'};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function renderMap(state){
 const r=state.world.regions[state.region],p=state.player;
 const dark=state.region===4&&!state.gear.lantern;
 let html='';
 for(let y=0;y<H;y++){for(let x=0;x<W;x++){
  let ch=r.grid[y][x],col=COLORS[ch]||'#B7B5AC',cls='';
  const item=r.items.find(i=>i.x===x&&i.y===y);
  if(item){ch=item.kind==='gear'?GEAR[item.gear].glyph:item.kind==='clue'?'!':item.kind==='herb'?'+':item.kind==='relic'?'$':'&';
   col=COLORS[ch]||'#D0A215';cls='item'}
  const en=r.enemies.find(e=>e.x===x&&e.y===y&&e.hp>0);
  if(en){ch=en.glyph;col=en.boss?'#D14D41':'#CE5D97';cls='enemy'}
  if(x===p.x&&y===p.y){ch='@';col='#FFFCF0';cls='player'}
  if(dark&&Math.abs(x-p.x)+Math.abs(y-p.y)>2){ch=' ';col='#100F0F'}
  if(state.flash&&state.flash.x===x&&state.flash.y===y)cls+=' flash';
  html+=`<span class="${cls}" style="color:${col}">${esc(ch)}</span>`;
 }html+='\n'}
 return html;
}
export function renderPanel(state){
 const w=state.world,p=state.player;
 const route=w.regions.map((r,i)=>i===state.region?`[${i+1}]`:r.visited?`${i+1}`:'·').join('—');
 const gear=Object.keys(GEAR).map(k=>state.gear[k]?`<b class="got">${GEAR[k].glyph} ${GEAR[k].name}</b>`:`<span class="dim">${GEAR[k].glyph} ${GEAR[k].name}?</span>`).join('  ');
 const breath=state.breathIn<=3?`<b class="warn">⚠ MOUNTAIN ${state.phase.toUpperCase()}S IN ${state.breathIn} — anchor [X] or leave scree/river!</b>`
   :`Mountain breathes in ${state.breathIn} turns (${state.phase})`;
 const adj=state.adjacent;
 const enc=adj?`<div class="enc"><b>ENCOUNTER — ${adj.name} (hp ${adj.hp}/${adj.maxhp}) intent: ${adj.intent}</b><br>
   [1] Strike &nbsp;[2] Brace+counter &nbsp;[3] Bait onto ${state.tileHere} ground &nbsp;[4] Slip past</div>`:'';
 return `<div class="quest">QUEST: ${w.quest.title}<br><span>${w.quest.goal}</span></div>
 <div>Seed <b>${esc(String(w.seed))}</b> · Region <b>${state.region+1}/9 ${w.regions[state.region].name}</b>${state.returning?' · <b class="warn">RETURNING — the pass has changed</b>':''}</div>
 <div class="route">Pass: ${route} &nbsp;(west &lt; · east &gt;)</div>
 <div>HP <b>${p.hp}/${p.maxhp}</b> <span style="color:#879A39">${'#'.repeat(Math.max(0,Math.round(p.hp/p.maxhp*14)))}</span><span style="color:#403E3C">${'#'.repeat(Math.max(0,14-Math.round(p.hp/p.maxhp*14)))}</span> · Turn ${state.turn} · Kills/routs ${state.kills}</div>
 <div>${breath}</div>
 <div>Gear: ${gear}</div>
 <div class="clue">${state.clueRead?esc(w.clueText):'Clue: find the ! stone in region 2 — it tells the truth.'}</div>
 ${enc}
 <div class="log">${state.log.slice(-6).map(esc).join('<br>')}</div>
 <div class="keys">Legend: @ you · # rock · ^ scree · ~ river · * ice/snow · % thorns · T pine · &lt;/&gt; pass west/east · ! true clue · + herb</div>
 <div class="keys">Move WASD/arrows · bump = strike · 1–4 encounter choice · X anchor · . wait · R restart · ? help</div>
 <div class="credit">Original ASCII art &amp; code for this bounty — no third-party assets. Flexoki palette (Steph Ango, MIT).</div>`;
}
