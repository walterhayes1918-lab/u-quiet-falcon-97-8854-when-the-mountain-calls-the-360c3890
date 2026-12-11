# When the Mountain Calls: The ASCII Roguelike

[![make.fun](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/walterhayes1918-lab/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/walterhayes1918-lab/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

**The mountain breathes every 12 turns — and the terrain slides with it.**
Where you stand, and where you bait beasts to stand, when it breathes
decides who gets hurt.

An original browser ASCII roguelike: nine seeded regions forming one pass,
one `@` adventurer, exactly one quest per seed (recover a relic, break a
curse, or drive out a beast), a true clue in region 2, gear that opens the
way (pitons, rope, lantern, salt), and a pass that changes behind you —
snow, scree and flood rearrange the route home once the quest is settled.
Death ends the run and reports the ending.

## How to play

- **Move:** WASD / arrow keys (bump a beast to strike it)
- **Ordinary encounters are decisions:** when a beast is adjacent it
  telegraphs its intent — `[1]` Strike, `[2]` Brace + counter (breath-safe
  footing), `[3]` Bait it onto scree/river/ice so the mountain hurts it,
  `[4]` Slip past untouched at the cost of your next strike
- **Anchor:** `X` — brace/piton yourself before a breath (countdown shown)
- **Wait:** `.` · **Restart:** `R` · **Help:** `?`
- **Seed:** `game/index.html?seed=anything` — same seed, same mountain

Gear gates the pass: rope fords the River Ford, the lantern opens the
Dark Gallery, salt breaks the curse / routs beasts, pitons make scree
and anchoring safe. Screenshot states: `?seed=mountain-1&shot=title|play|encounter|return|ending`.

## Layout

- `main.ts` — entry program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` (never removes `/output` itself)
- `game/` — playable offline game (no dependencies, no network):
  `src/worldgen.js` (nine regions, quest, clue, gear, breathing),
  `src/combat.js` (encounter choices), `src/render.js` (ASCII + panel),
  `src/rng.js` (seeded RNG), `src/main.js` (turn loop, endings)
- `screenshots/` — real browser renders of title / climb / encounter / return
- `vendor/makefun-game.ts` — make.fun game library, copied from the kit unchanged

Art: original ASCII, no third-party assets. Palette: Flexoki (Steph Ango, MIT).

## License

MIT — see [LICENSE](LICENSE).
