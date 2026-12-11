// Seeded RNG (mulberry32) + string seed hashing. Deterministic per seed.
export function hashSeed(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function makeRng(seed){let a=hashSeed(seed);return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const ri=(rng,lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
export const pick=(rng,arr)=>arr[Math.floor(rng()*arr.length)];
