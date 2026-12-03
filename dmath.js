// Numbers every browser computes alike. +, -, *, /, Math.sqrt, floor and round give the same last bit in every engine (IEEE 754); Math.pow, exp,
// log, hypot, sin, cos, atan2 and their kin are only approximated, each engine its own way (Chrome 158 and Node 22 differ in the last digit of pow,
// cos, atan2, log2: found when the game first ran in Node, December 2026). The simulation and the making of worlds and levels take DMath instead,
// made of the first kind alone, so that a seed plays the same game in every browser; ESLint keeps Math's approximations out of those files.
// About as accurate as Math's (a few units in the last digit), which is more than any rule of the game asks.
const DMath=(()=>{
  const LN2=0.6931471805599453, LN2_HI=0.6931471803691238, LN2_LO=1.9082149292705877e-10, SQRT2=1.4142135623730951;
  // 2^k for a whole k, by doubling and halving (exact)
  const two=k=>{ let p=1; if(k>0) for(;k>0;k--) p*=2; else for(;k<0;k++) p/=2; return p; };
  function exp(x){
    if(x!==x) return NaN; if(x>709.79) return Infinity; if(x<-745.2) return 0;
    const k=Math.round(x/LN2), r=(x-k*LN2_HI)-k*LN2_LO;       // x = k·ln2 + r, |r| <= ln2/2 (ln2 in two parts: k·LN2_HI is exact)
    let s=1, t=1; for(let i=1;i<=17;i++){ t=t*r/i; s+=t; }       // e^r by its series (the 18th term is below 1e-19)
    const h=Math.trunc(k/2); return s*two(h)*two(k-h);       // (in two steps: 2^1024 alone would overflow)
  }
  function log(x){
    if(x!==x || x<0) return NaN; if(x===0) return -Infinity; if(x===Infinity) return x;
    let e=0; while(x>=SQRT2){ x/=2; e++; } while(x<SQRT2/2){ x*=2; e--; }       // x = m·2^e with m between 1/√2 and √2
    const s=(x-1)/(x+1), s2=s*s; let t=s, sum=0;
    for(let i=1;i<=29;i+=2){ sum+=t/i; t*=s2; }       // ln m = 2·atanh(s) = 2(s + s³/3 + s⁵/5 + …), |s| <= 0.172
    return 2*sum+(e*LN2_HI+e*LN2_LO);
  }
  function pow(a,b){
    if(b===0) return 1;
    if(Number.isInteger(b) && Math.abs(b)<=1024){       // a whole power: by squaring
      let r=1, p=a, n=Math.abs(b); while(n>0){ if(n%2===1) r*=p; p*=p; n=Math.floor(n/2); }
      return b<0 ? 1/r : r;
    }
    if(a!==a || b!==b || a<0) return NaN;
    if(a===0) return b>0 ? 0 : Infinity;
    if(a===1) return 1;
    return exp(b*log(a));
  }
  const hypot=(x,y)=>Math.sqrt(x*x+y*y);
  return { exp, log, pow, hypot };
})();
