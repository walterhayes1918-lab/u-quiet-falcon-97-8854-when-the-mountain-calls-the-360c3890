// Ordinary-encounter tactics. Every adjacent beast telegraphs an intent;
// the player picks a response — the choice, not stats alone, decides cost.
//  1 STRIKE  reliable damage, beast hits back if it survives
//  2 BRACE   halve the incoming hit, counter for 2, gain footing (breath-safe)
//  3 BAIT    step back; beast lunges onto your tile — hazards hurt IT
//  4 SLIP    move past without a hit, but lose your next strike bonus
// Salt (gear) turns BAIT into a rout for beasts; scree/river do the damage.
export function hazardDamage(tile,gear){
 if(tile==='^')return gear.pitons?1:3;      // scree
 if(tile==='~')return gear.rope?0:3;        // river
 if(tile==='*')return 2;                    // ice
 if(tile==='%')return 2;                    // thorns
 return 0;
}
export function resolveChoice(choice,player,enemy,tileUnderPlayer,gear,rng){
 const out={playerDmg:0,enemyDmg:0,log:'',footing:false,slipped:false,routed:false};
 const roll=n=>1+Math.floor(rng()*n);
 if(choice==='strike'){
  out.enemyDmg=3+roll(4)+(player.strikeBonus||0);
  out.log=`You strike the ${enemy.name} for ${out.enemyDmg}.`;
  if(enemy.hp-out.enemyDmg>0){out.playerDmg=enemy.dmg;out.log+=` It rakes you for ${enemy.dmg}.`}
 }else if(choice==='brace'){
  out.playerDmg=Math.ceil(enemy.dmg/2);out.enemyDmg=2;out.footing=true;
  out.log=`You brace. The ${enemy.name}'s blow lands soft (${out.playerDmg}); your counter bites for 2. Footing set — breath-safe.`;
 }else if(choice==='bait'){
  const hz=hazardDamage(tileUnderPlayer,{}); // beast has no rope/pitons — raw hazard
  out.enemyDmg=hz+ (gear.salt?2:0);
  if(hz===0)out.playerDmg=Math.ceil(enemy.dmg/2); // flat-ground bait still gets clipped
  out.log=hz>0?`You bait the ${enemy.name} onto the ${tileUnderPlayer==='~'?'river':tileUnderPlayer==='^'?'scree':'bad ground'} — it takes ${out.enemyDmg}.`
              :`You bait the ${enemy.name} onto flat ground — it merely follows${gear.salt?', salt stinging its eyes for 3':''}.`;
  if(gear.salt&&!enemy.boss&&enemy.hp-out.enemyDmg<=3){out.routed=true;out.log+=' Salt-routed, it flees the pass!'}
 }else if(choice==='slip'){
  out.slipped=true;player.strikeBonus=-1;
  out.log=`You slip past the ${enemy.name} untouched — but your next strike is weak.`;
 }
 return out;
}
export function enemyIntent(enemy,dist){
 if(dist<=1)return 'STRIKE!';
 if(dist<=4)return 'stalk';
 return 'prowl';
}
