
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ============================== BRAND / ICONS ============================== */
const VIOLET='#7D39EB', LIME='#C6FF33';
const PALETTE = ['#7D39EB','#C6FF33','#3DDC97','#FF5C7A','#39B7EB','#FFB23E','#B36BFF','#5CE1E6','#FF7AC6','#9EE04B','#8B5CF6','#E0FF66'];
/* Real GameCrypto logo mark (inlined at build time). Also serves as the GCT token icon. */
const LOGO_SRC='__LOGO_DATA_URI__';

const Icon = ({d, size=20, stroke=2, fill='none', className=''}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className}>{d}</svg>
);
const I = {
  home:    <Icon d={<><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></>}/>,
  battle:  <Icon d={<><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4M7 17l-3 3M3 19l2 2"/></>}/>,
  markets: <Icon d={<><path d="M3 3v18h18"/><path d="m7 14 3-4 3 3 4-6"/></>}/>,
  trophy:  <Icon d={<><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M9 20h6M12 13v7"/></>}/>,
  wallet:  <Icon d={<><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12h3M3 9h13a2 2 0 0 1 2 2"/></>}/>,
  user:    <Icon d={<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>}/>,
  bolt:    <Icon d={<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>}/>,
  fire:    <Icon d={<path d="M12 2s5 4 5 9a5 5 0 0 1-10 0c0-1.5.7-2.7 1.5-3.5C8.5 9 9 7 8 5c3 1 4 3 4 5 .8-1 1.2-2.4 0-8Z"/>}/>,
  plus:    <Icon d={<><path d="M12 5v14M5 12h14"/></>}/>,
  clock:   <Icon d={<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}/>,
  users:   <Icon d={<><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5.5a3.5 3.5 0 0 1 0 5M21 20a6 6 0 0 0-4-5.6"/></>}/>,
  chart:   <Icon d={<><path d="M4 19V5M4 19h16"/><path d="m7 15 3-3 3 2 5-6"/></>}/>,
  bell:    <Icon d={<><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.5 21a2 2 0 0 1-3 0"/></>}/>,
  shield:  <Icon d={<><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/></>}/>,
  send:    <Icon d={<path d="m4 12 16-7-7 16-2-6-7-3z"/>}/>,
  search:  <Icon d={<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>}/>,
  arrow:   <Icon d={<><path d="M5 12h14M13 6l6 6-6 6"/></>}/>,
  check:   <Icon d={<path d="m5 12 4 4 10-10"/>}/>,
  star:    <Icon d={<path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 17l-5.4 2.7 1.2-6.1L3.3 9.4l6.1-.8z"/>}/>,
  globe:   <Icon d={<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></>}/>,
  gift:    <Icon d={<><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S9 3 6.5 5 8 8 12 8ZM12 8s3-5 5.5-3S16 8 12 8Z"/></>}/>,
  lock:    <Icon d={<><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></>}/>,
};

/* ============================== HELPERS ============================== */
const clsx = (...a)=>a.filter(Boolean).join(' ');
const fmtUSD = (n,dp)=>{ if(n==null||isNaN(n)) return '—'; const d = dp!=null?dp:(n<1?4:n<100?2:2); return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}); };
const fmtNum = (n,dp=2)=> Number(n).toLocaleString('en-US',{minimumFractionDigits:dp,maximumFractionDigits:dp});
const fmtCompact = (n)=> Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n||0);
const pct = (n)=> (n>=0?'+':'')+Number(n||0).toFixed(2)+'%';
const mulberry32=(a)=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hash=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};

/* seed fallback data — replaced by live CoinGecko data when available */
const SEED = [
  ['bitcoin','BTC','Bitcoin',118240,0.42,1.9],['ethereum','ETH','Ethereum',3720,-0.31,3.4],
  ['tether','USDT','Tether',1,0.01,0.0],['binancecoin','BNB','BNB',712,0.88,2.1],
  ['solana','SOL','Solana',186,1.65,5.2],['ripple','XRP','XRP',3.12,-1.1,4.4],
  ['usd-coin','USDC','USDC',1,0.0,0.0],['dogecoin','DOGE','Dogecoin',0.238,2.3,6.1],
  ['cardano','ADA','Cardano',0.83,-0.6,2.8],['tron','TRX','TRON',0.31,0.4,1.2],
  ['avalanche-2','AVAX','Avalanche',38.4,1.2,4.9],['chainlink','LINK','Chainlink',18.6,0.9,3.7],
  ['shiba-inu','SHIB','Shiba Inu',0.0000246,1.8,5.5],['polkadot','DOT','Polkadot',7.1,-0.4,2.2],
  ['sui','SUI','Sui',4.05,3.1,8.4],['litecoin','LTC','Litecoin',112,0.5,1.6],
  ['polygon','POL','Polygon',0.52,-0.9,3.1],['uniswap','UNI','Uniswap',11.3,1.4,4.2],
  ['aptos','APT','Aptos',9.8,2.0,6.7],['near','NEAR','NEAR',5.9,0.7,3.9],
  ['internet-computer','ICP','Internet Computer',12.2,-1.3,2.5],['pepe','PEPE','Pepe',0.0000151,4.2,9.1],
  ['stellar','XLM','Stellar',0.42,0.3,2.0],['ethereum-classic','ETC',' Eth Classic',28.7,0.6,1.9],
];
const seedCoins = ()=> SEED.map((c,i)=>({id:c[0],sym:c[1],name:c[2],price:c[3],ch1:c[4],ch24:c[5],rank:i+1}));

async function fetchCoins(){
  const url='https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=1h,24h,7d';
  try{
    const r = await fetch(url,{headers:{accept:'application/json'}});
    if(!r.ok) throw new Error(r.status);
    const d = await r.json();
    if(!Array.isArray(d)||!d.length) throw new Error('empty');
    return d.map(c=>({ id:c.id, sym:(c.symbol||'').toUpperCase(), name:c.name, price:c.current_price,
      ch1:c.price_change_percentage_1h_in_currency, ch24:c.price_change_percentage_24h_in_currency,
      ch7:c.price_change_percentage_7d_in_currency, rank:c.market_cap_rank, mcap:c.market_cap, vol:c.total_volume }));
  }catch(e){ return null; }
}

/* deterministic price path for a coin within a battle (reproducible & auditable) */
const coinPath = (seedKey, ticks, vol)=>{
  const rng = mulberry32(hash(seedKey));
  const v = Math.max(0.6, Math.min(6, (vol||2)))/100; // per-battle volatility
  let x=0; const out=[0];
  for(let i=1;i<ticks;i++){ const shock=(rng()-0.5)*2; x += shock*v*3.4; x*=0.995; out.push(+x.toFixed(4)); }
  return out;
};

const HANDLES=['NovaByte','ApeVanguard','ZkPhantom','LunaWhale','0xRaptor','SolSamurai','GweiGoblin','VectorX','NeonShogun','HashHydra','PixelPaladin','QuantQueen','DeltaDrift','ByteBaron','CryoFox','MoonMuse','TitanTrade','EchoViper','FluxFury','OrbitOx'];
const AVATAR=(seed)=>{ const rng=mulberry32(hash(seed)); return PALETTE[Math.floor(rng()*PALETTE.length)]; };

/* build a synthetic set of battles from live/seed coins (deterministic) */
function buildBattles(coins){
  if(!coins.length) return [];
  const eligible = coins.slice(0,40);
  const pick = (rng,n)=>{ const pool=[...eligible]; const out=[]; for(let i=0;i<n&&pool.length;i++){ out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]); } return out; };
  const durations=[15,30,60,120]; const tokens=['ETH','BTC','USDT','SOL'];
  const specs=[
    {status:'live',dur:30,tok:'BTC',cap:20,joined:14,entry:300,elapsed:0.46},
    {status:'live',dur:60,tok:'ETH',cap:12,joined:12,entry:150,elapsed:0.72},
    {status:'live',dur:15,tok:'SOL',cap:8,joined:6,entry:80,elapsed:0.30},
    {status:'upcoming',dur:120,tok:'ETH',cap:32,joined:19,entry:500,elapsed:0},
    {status:'upcoming',dur:30,tok:'USDT',cap:10,joined:4,entry:50,elapsed:0},
    {status:'upcoming',dur:60,tok:'BTC',cap:16,joined:9,entry:250,elapsed:0},
    {status:'finished',dur:30,tok:'SOL',cap:10,joined:10,entry:120,elapsed:1},
    {status:'finished',dur:15,tok:'ETH',cap:8,joined:8,entry:60,elapsed:1},
  ];
  return specs.map((s,idx)=>{
    const rng=mulberry32(1000+idx*7);
    const nPlayers = s.status==='upcoming'? s.joined : s.joined;
    const players = Array.from({length:nPlayers}).map((_,p)=>{
      const assets=pick(rng, 3+Math.floor(rng()*3));
      let rem=100; const basket=assets.map((a,ai)=>{ let w= ai===assets.length-1? rem : Math.max(5,Math.round(rng()*rem*0.6/5)*5); rem-=w; return {sym:a.sym,name:a.name,pct:w}; });
      basket[basket.length-1].pct += (100 - basket.reduce((x,b)=>x+b.pct,0));
      const name = HANDLES[(idx*5+p)%HANDLES.length]+(p>HANDLES.length? p:'');
      return { name, color:AVATAR(name+idx), basket, seed:`${idx}-${p}` };
    });
    const id=`${s.tok}${s.dur}M-${idx}`;
    const prizePool = s.joined*s.entry;
    return { id, name:`${s.tok}${s.dur}M`, token:s.tok, dur:s.dur, cap:s.cap, joined:s.joined,
      entry:s.entry, prizePool, status:s.status, elapsed:s.elapsed, players, creator:players[0].name, eligible:eligible.map(e=>e.sym) };
  });
}

/* ============================== SMALL UI ============================== */
const TokenBadge = ({sym, size=34})=>{
  const S=(sym||'').toUpperCase();
  if(S==='GCT'||S==='GC') return <img src={LOGO_SRC} alt="GCT" style={{width:size,height:size}} className="shrink-0 object-contain" draggable="false"/>;
  const c1=PALETTE[hash(sym)%PALETTE.length], c2=PALETTE[(hash(sym)+5)%PALETTE.length];
  return <div style={{width:size,height:size,background:`linear-gradient(135deg,${c1},${c2})`,fontSize:size*0.34}}
    className="rounded-full grid place-items-center font-black text-ink shrink-0">{(sym||'?').slice(0,3)}</div>;
};
const Avatar = ({name, size=34})=>{
  const c1=AVATAR(name), c2=PALETTE[(hash(name)+4)%PALETTE.length];
  return <div style={{width:size,height:size,background:`linear-gradient(135deg,${c1},${c2})`,fontSize:size*0.4}}
    className="rounded-full grid place-items-center font-black text-ink shrink-0">{(name||'?')[0]}</div>;
};
const Pill = ({children,tone='default',className=''})=>{
  const tones={ default:'text-muted', live:'text-down border-down/40', up:'text-up', violet:'text-violet border-violet/40', lime:'text-lime border-lime/40' };
  return <span className={clsx('chip px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1.5',tones[tone],className)}>{children}</span>;
};
const Stat = ({label,value,sub,tone})=>(
  <div className="card p-4">
    <div className="text-muted text-xs font-medium">{label}</div>
    <div className="text-xl font-black mt-1 tracking-tight">{value}</div>
    {sub!=null && <div className={clsx('text-xs font-bold mt-0.5', tone==='up'?'text-up':tone==='down'?'text-down':'text-muted')}>{sub}</div>}
  </div>
);

/* multi-line SVG performance chart (brand styled) */
const PerfChart = ({series, height=260, showBaseline=true})=>{
  const W=760, H=height, pl=8, pr=8, pt=14, pb=18;
  const all = series.flatMap(s=>s.data);
  let lo=Math.min(0,...all), hi=Math.max(0,...all); if(hi-lo<0.6){hi+=0.6;lo-=0.6;}
  const pad=(hi-lo)*0.12; hi+=pad; lo-=pad;
  const n = Math.max(...series.map(s=>s.data.length),2);
  const x=i=> pl + (i/(n-1))*(W-pl-pr);
  const y=v=> pt + (1-(v-lo)/(hi-lo))*(H-pt-pb);
  const zeroY=y(0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{overflow:'visible'}} preserveAspectRatio="none">
      <defs>
        {series.map((s,i)=>(<linearGradient key={i} id={`fill${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.color} stopOpacity="0.28"/><stop offset="1" stopColor={s.color} stopOpacity="0"/>
        </linearGradient>))}
        <filter id="glowc" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {[0,0.25,0.5,0.75,1].map((g,i)=>(<line key={i} x1={pl} x2={W-pr} y1={pt+g*(H-pt-pb)} y2={pt+g*(H-pt-pb)} stroke="#211F29" strokeWidth="1"/>))}
      {showBaseline && <line x1={pl} x2={W-pr} y1={zeroY} y2={zeroY} stroke="#3a3548" strokeDasharray="4 5" strokeWidth="1"/>}
      {series.map((s,i)=>{
        const pts=s.data.map((v,j)=>`${x(j)},${y(v)}`).join(' ');
        const area=`${pl},${zeroY} ${pts} ${x(s.data.length-1)},${zeroY}`;
        return (<g key={i} opacity={s.dim?0.35:1}>
          {s.lead && <polygon points={area} fill={`url(#fill${i})`}/>}
          <polyline points={pts} fill="none" stroke={s.color} strokeWidth={s.lead?3:1.8} filter={s.lead?'url(#glowc)':undefined} strokeLinejoin="round" strokeLinecap="round"/>
          {s.data.length>0 && <circle cx={x(s.data.length-1)} cy={y(s.data[s.data.length-1])} r={s.lead?4.5:3} fill={s.color}/>}
        </g>);
      })}
    </svg>
  );
};

const Donut = ({data, size=170})=>{
  const total=data.reduce((a,b)=>a+b.pct,0)||1; const r=size/2-14, cx=size/2, cy=size/2; let ang=-90;
  const arc=(pct)=>{ const a0=ang, a1=ang+pct/total*360; ang=a1; const rad=(d)=>(d*Math.PI)/180;
    const x0=cx+r*Math.cos(rad(a0)), y0=cy+r*Math.sin(rad(a0)), x1=cx+r*Math.cos(rad(a1)), y1=cy+r*Math.sin(rad(a1));
    return `M ${x0} ${y0} A ${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}`; };
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{width:size,height:size}}>
      {data.map((d,i)=>(<path key={i} d={arc(d.pct)} fill="none" stroke={PALETTE[hash(d.sym)%PALETTE.length]} strokeWidth="14" strokeLinecap="round"/>))}
      <text x={cx} y={cy-4} textAnchor="middle" className="fill-white" style={{font:'900 18px Satoshi'}}>{data.length}</text>
      <text x={cx} y={cy+14} textAnchor="middle" className="fill-current text-muted" style={{font:'600 10px Satoshi',fill:'#8B8896'}}>ASSETS</text>
    </svg>
  );
};

/* ============================== APP STATE / DATA CONTEXT ============================== */
const useCountdown = (secondsLeft)=>{ const [t,setT]=useState(secondsLeft); useEffect(()=>{ setT(secondsLeft); },[secondsLeft]);
  useEffect(()=>{ if(t<=0) return; const id=setInterval(()=>setT(x=>Math.max(0,x-1)),1000); return ()=>clearInterval(id); },[t]);
  const m=Math.floor(t/60), s=t%60; return {t, label:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}; };

/* ============================== NAV ============================== */
const NAV=[['home','Home',I.home],['battles','Battles',I.battle],['markets','Markets',I.markets],['leaderboard','Ranks',I.trophy],['wallet','Wallet',I.wallet],['profile','Profile',I.user]];

const Sidebar = ({route,go})=>(
  <aside className="hidden lg:flex flex-col w-[248px] shrink-0 h-screen sticky top-0 border-r border-[#1b1a22] px-4 py-6 gap-1">
    <button onClick={()=>go('home')} className="flex items-center gap-2.5 px-2 mb-6">
      <Logo size={34}/><span className="grad-text font-black text-xl tracking-tight">GameCrypto</span>
    </button>
    <button onClick={()=>go('create')} className="btn-grad rounded-xl px-4 py-3 flex items-center justify-center gap-2 mb-4 text-sm">
      {I.plus}<span>Create Battle</span>
    </button>
    {NAV.map(([k,label,icon])=>(
      <button key={k} onClick={()=>go(k)} className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition',
        route===k?'bg-[#1C1B22] text-white border border-[#2A2833]':'text-muted hover:text-white hover:bg-[#151420]')}>
        <span className={route===k?'text-lime':''}>{icon}</span>{label}
      </button>
    ))}
    <div className="mt-auto card p-4 diag-bg">
      <div className="flex items-center gap-2 text-lime text-xs font-bold mb-1">{I.bolt} GC SPARK</div>
      <div className="text-2xl font-black">1,240</div>
      <button onClick={()=>go('wallet')} className="text-xs text-muted mt-1 hover:text-lime">Spend Spark →</button>
    </div>
  </aside>
);

const MobileTop = ({go})=>(
  <div className="lg:hidden sticky top-0 z-30 glass border-b border-[#1b1a22] px-4 h-14 flex items-center justify-between">
    <button onClick={()=>go('home')} className="flex items-center gap-2"><Logo size={28}/><span className="grad-text font-black text-lg">GameCrypto</span></button>
    <div className="flex items-center gap-2">
      <button onClick={()=>go('wallet')} className="chip px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 text-lime">{I.bolt}1,240</button>
      <button onClick={()=>go('profile')}><Avatar name="You" size={30}/></button>
    </div>
  </div>
);

const MobileTabs = ({route,go})=>(
  <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass border-t border-[#1b1a22] px-2 pb-[env(safe-area-inset-bottom)]">
    <div className="grid grid-cols-6 relative">
      {NAV.map(([k,label,icon])=>(
        <button key={k} onClick={()=>go(k)} className={clsx('flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold',route===k?'text-lime':'text-muted')}>
          {icon}<span>{label}</span>
        </button>
      ))}
    </div>
  </nav>
);

const Logo = ({size=36})=>(
  <img src={LOGO_SRC} alt="GameCrypto" width={size} height={size}
    style={{width:size,height:size}} className="object-contain shrink-0" draggable="false"/>
);

/* ============================== HOME ============================== */
const HeroChart = ()=>{
  const data = useMemo(()=>coinPath('hero',60,3.2).map(v=>v+ (Math.random()*0)),[]);
  return <PerfChart series={[{color:LIME,data,lead:true}]} height={120} showBaseline={false}/>;
};

const Home = ({coins,battles,go})=>{
  const movers = [...coins].filter(c=>c.ch24!=null).sort((a,b)=>Math.abs(b.ch24)-Math.abs(a.ch24)).slice(0,6);
  const live = battles.filter(b=>b.status==='live');
  return (
    <div className="space-y-6 animate-rise">
      {/* HERO */}
      <section className="relative overflow-hidden card p-6 md:p-10 glow-v">
        <div className="absolute inset-0 dot-bg opacity-40"/>
        <div className="relative grid md:grid-cols-2 gap-8 items-center">
          <div>
            <Pill tone="lime" className="mb-4">{I.fire} SEASON 4 — LIVE NOW</Pill>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-[1.05]">
              <span className="grad-text">Predict</span> markets.<br/><span className="grad-text">Battle</span> players.<br/><span className="grad-text">Earn</span> rewards.
            </h1>
            <p className="text-muted mt-4 max-w-md">Build a virtual crypto basket, stake your entry, and battle live on real market movements. Skill over luck — every result auditable.</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <button onClick={()=>go('create')} className="btn-grad rounded-xl px-5 py-3 flex items-center gap-2">{I.plus} Create Battle</button>
              <button onClick={()=>go('battles')} className="btn-ghost rounded-xl px-5 py-3 flex items-center gap-2">{I.battle} Join a Battle</button>
            </div>
          </div>
          <div className="card p-5 bg-[#0f0e14]">
            <div className="flex items-center justify-between mb-1">
              <div><div className="text-muted text-xs">Your Balance</div><div className="text-2xl font-black">12,450.50 <span className="text-muted text-sm">GCT</span></div></div>
              <Pill tone="up">▲ 12.45%</Pill>
            </div>
            <HeroChart/>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[['Win rate','63%'],['Battles','184'],['Best','+18.4%']].map(([l,v])=>(
                <div key={l} className="chip py-2 text-center"><div className="text-[10px] text-muted">{l}</div><div className="font-black text-sm">{v}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Prize pools live" value="$248.9K" sub="▲ across 32 battles" tone="up"/>
        <Stat label="Players online" value="8,412" sub="▲ 4.2% today" tone="up"/>
        <Stat label="Battles today" value="1,096" sub="peak season" tone="up"/>
        <Stat label="Avg. payout" value="2.7×" sub="top finishers" />
      </div>

      {/* LIVE BATTLES */}
      <section>
        <SectionHead title="Live battles" icon={I.fire} action="View all" onAction={()=>go('battles')}/>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {live.map(b=><BattleCard key={b.id} b={b} go={go}/>)}
        </div>
      </section>

      {/* MOVERS */}
      <section>
        <SectionHead title="Top movers (live)" icon={I.markets} action="Markets" onAction={()=>go('markets')}/>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {movers.map(c=>(
            <div key={c.id} className="card card-hover p-4 flex items-center gap-3">
              <TokenBadge sym={c.sym}/>
              <div className="min-w-0 flex-1"><div className="font-bold truncate">{c.name}</div><div className="text-muted text-xs">{c.sym} · #{c.rank}</div></div>
              <div className="text-right"><div className="font-bold">{fmtUSD(c.price)}</div><div className={clsx('text-xs font-bold',c.ch24>=0?'text-up':'text-down')}>{pct(c.ch24)}</div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const SectionHead = ({title,icon,action,onAction})=>(
  <div className="flex items-center justify-between mb-3">
    <h2 className="text-lg font-black flex items-center gap-2"><span className="text-lime">{icon}</span>{title}</h2>
    {action && <button onClick={onAction} className="text-sm text-muted hover:text-lime flex items-center gap-1 font-bold">{action} {I.arrow}</button>}
  </div>
);

/* ============================== BATTLE CARD ============================== */
const BattleCard = ({b,go})=>{
  const secs = Math.round(b.dur*60*(1-b.elapsed));
  return (
    <button onClick={()=>go('battle',b.id)} className="card card-hover p-4 text-left w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5"><TokenBadge sym={b.token} size={38}/>
          <div><div className="font-black tracking-tight">{b.name}</div>
            <div className="text-muted text-xs flex items-center gap-1">{I.clock}{b.dur}m · {b.token} stake</div></div>
        </div>
        {b.status==='live'? <span className="flex items-center gap-1.5 text-down text-xs font-bold"><span className="live-dot"/>LIVE</span>
          : b.status==='upcoming'? <Pill tone="violet">SOON</Pill> : <Pill>ENDED</Pill>}
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="chip py-2 text-center"><div className="text-[10px] text-muted">Prize pool</div><div className="font-black text-sm grad-text">{fmtCompact(b.prizePool)}</div></div>
        <div className="chip py-2 text-center"><div className="text-[10px] text-muted">Entry</div><div className="font-black text-sm">{b.entry}</div></div>
        <div className="chip py-2 text-center"><div className="text-[10px] text-muted">{b.status==='live'?'Ends in':'Players'}</div><div className="font-black text-sm">{b.status==='live'?`${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}`:`${b.joined}/${b.cap}`}</div></div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">{b.players.slice(0,5).map((p,i)=><div key={i} className="ring-2 ring-ink rounded-full"><Avatar name={p.name} size={24}/></div>)}
          {b.joined>5 && <div className="w-6 h-6 rounded-full bg-[#26242E] ring-2 ring-ink grid place-items-center text-[9px] font-bold">+{b.joined-5}</div>}</div>
        <span className="text-xs font-bold text-lime flex items-center gap-1">{b.status==='live'?'Watch':b.status==='finished'?'Results':(b.creator==='You'?'Manage':'Join')} {I.arrow}</span>
      </div>
    </button>
  );
};

/* ============================== BATTLES LOBBY ============================== */
const isMine = (b)=> b.creator==='You' || b.players.some(p=>p.name==='You');
const Battles = ({battles,go})=>{
  const [f,setF]=useState('all');
  const filtered = battles.filter(b=> f==='all'?true : f==='mine'? isMine(b) : b.status===f);
  const mineCount = battles.filter(isMine).length;
  const tabs=[['all','All'],['live','Live'],['upcoming','Upcoming'],['finished','Finished'],['mine','My Battles']];
  return (
    <div className="space-y-4 animate-rise">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">Battle Arena</h1>
          <p className="text-muted text-sm">Join a battle or create your own — you host it, then start it when ready.</p></div>
        <button onClick={()=>go('create')} className="btn-grad rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm">{I.plus} Create Battle</button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(([k,l])=>(<button key={k} onClick={()=>setF(k)} className={clsx('px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition',f===k?'btn-grad':'chip text-muted')}>{l}{k==='live'&&<span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-down align-middle"/>}{k==='mine'&&mineCount>0&&<span className="ml-1.5">({mineCount})</span>}</button>))}
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {/* always-present create tile */}
        <button onClick={()=>go('create')} className="card card-hover p-4 text-left w-full border-dashed flex flex-col items-center justify-center min-h-[168px] gap-2 text-muted hover:text-white">
          <span className="w-12 h-12 rounded-2xl grad grid place-items-center text-ink">{I.plus}</span>
          <span className="font-black text-white">Create a battle</span>
          <span className="text-xs text-center">Set token, duration, entry &amp; build your basket</span>
        </button>
        {filtered.map(b=><BattleCard key={b.id} b={b} go={go}/>)}
      </div>
      {f==='mine' && mineCount===0 && (
        <div className="text-center text-muted text-sm py-6">You haven't created or joined a battle yet. Hit <span className="text-lime font-bold">Create Battle</span> to host your first one.</div>
      )}
    </div>
  );
};

/* ============================== LIVE BATTLE (flagship) ============================== */
const LiveBattle = ({battle,coins,go,onGoLive})=>{
  const TICKS=90;
  const revealed = battle.status!=='upcoming';
  const isUpcoming = battle.status==='upcoming';
  const iAmHost = battle.creator==='You';
  const iAmPlayer = battle.players.some(p=>p.name==='You');
  const shareUrl = `gamecrypto.com/b/${battle.id}`;
  const copyLink = ()=>{ try{ navigator.clipboard&&navigator.clipboard.writeText('https://'+shareUrl); }catch(e){} };
  const paths = useMemo(()=>{
    const volMap={}; coins.forEach(c=>volMap[c.sym]=Math.abs(c.ch24||2));
    return battle.players.map(p=>{
      const combined=Array.from({length:TICKS}).map((_,t)=>{
        let v=0; p.basket.forEach(a=>{ const cp=coinPath(`${battle.id}-${a.sym}`,TICKS,volMap[a.sym]||2); v+= cp[t]*(a.pct/100); }); return +v.toFixed(4);
      });
      return {...p, path:combined};
    });
  },[battle,coins]);

  // Real-time clock: the battle runs for its full set duration (e.g. 30 min), not a fixed short demo loop.
  const durSec = Math.max(1, battle.dur*60);
  const startedAt = useMemo(()=> battle.startedAt || (Date.now() - (battle.elapsed||0)*durSec*1000), [battle.id, battle.status, battle.startedAt]);
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{ if(battle.status!=='live') return; const id=setInterval(()=>setNow(Date.now()),1000); return ()=>clearInterval(id); },[battle.status]);
  const elapsedSec = battle.status==='finished' ? durSec : Math.min(durSec, Math.max(0,(now-startedAt)/1000));
  const progress = Math.min(1, elapsedSec/durSec);
  const idx = Math.max(2, Math.floor(progress*(TICKS-1)));
  const over = battle.status==='finished' || progress>=1;
  const secsLeft = Math.max(0, Math.round(durSec-elapsedSec));
  const label = `${String(Math.floor(secsLeft/60)).padStart(2,'0')}:${String(secsLeft%60).padStart(2,'0')}`;

  const standings = useMemo(()=> paths.map(p=>({...p,val:p.path[idx]})).sort((a,b)=>b.val-a.val),[paths,idx]);
  const lead = standings[0];
  const series = paths.map(p=>({ color:p.color, data:p.path.slice(0,idx+1), lead:p===paths.find(x=>x.name===lead.name), dim:!revealed }));

  const [tab,setTab]=useState('leader');
  return (
    <div className="space-y-4 animate-rise pb-2">
      <button onClick={()=>go('battles')} className="text-muted text-sm hover:text-white flex items-center gap-1">← Arena</button>
      {/* header */}
      <div className="card p-5 relative overflow-hidden glow-v">
        <div className="absolute inset-0 diag-bg opacity-50"/>
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <TokenBadge sym={battle.token} size={48}/>
            <div>
              <div className="flex items-center gap-2 flex-wrap"><h1 className="text-2xl font-black">{battle.name}</h1>
                {battle.status==='live'&&<span className="flex items-center gap-1.5 text-down text-xs font-bold"><span className="live-dot"/>LIVE</span>}
                {isUpcoming&&<Pill tone="violet">LOBBY</Pill>}
                {battle.status==='finished'&&<Pill>ENDED</Pill>}</div>
              <div className="text-muted text-sm">{battle.joined} players · {battle.token} stake · {battle.dur} min</div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-center"><div className="text-[10px] text-muted uppercase">Prize pool</div><div className="text-xl font-black grad-text">{fmtUSD(battle.prizePool,0)}</div></div>
            <div className="w-px h-8 bg-stroke"/>
            {isUpcoming ? (
              <>
                <div className="text-center"><div className="text-[10px] text-muted uppercase">Players</div><div className="text-xl font-black tabular-nums">{battle.joined}/{battle.cap}</div></div>
                {iAmHost
                  ? <button onClick={()=>onGoLive&&onGoLive(battle.id)} className="btn-grad rounded-xl px-4 py-2.5 text-sm flex items-center gap-2">{I.bolt} Go Live</button>
                  : iAmPlayer
                    ? <Pill tone="lime">{I.check} You're in</Pill>
                    : <button onClick={()=>go('join',battle.id)} className="btn-grad rounded-xl px-4 py-2.5 text-sm flex items-center gap-2">{I.plus} Join Battle</button>}
              </>
            ) : (
              <div className="text-center"><div className="text-[10px] text-muted uppercase flex items-center gap-1 justify-center">{I.clock}{over?'Result':'Ends in'}</div>
                <div className={clsx('text-xl font-black tabular-nums',secsLeft<60&&!over?'text-down':'')}>{over?'FINAL':label}</div></div>
            )}
          </div>
        </div>
      </div>

      {isUpcoming ? (
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-6 relative overflow-hidden">
          <div className="absolute inset-0 dot-bg opacity-30"/>
          <div className="relative text-center py-6 sm:py-10">
            <div className="inline-grid place-items-center w-16 h-16 rounded-2xl grad mb-4 animate-pulseGlow text-ink">{I.lock}</div>
            <h3 className="text-xl font-black">{iAmHost?'Your battle is in the lobby':'Waiting for the host to go live'}</h3>
            <p className="text-muted text-sm mt-2 max-w-md mx-auto">Baskets stay private until it goes live. The moment it does, every basket is revealed and locked — then tokens and live performance (XXX%) appear here.</p>
            {iAmHost && (
              <div className="max-w-md mx-auto mt-5 text-left">
                <div className="text-[11px] text-muted font-bold mb-1">Share this link to invite players</div>
                <div className="flex gap-2">
                  <div className="chip flex-1 px-3 py-2.5 text-sm truncate text-left">{shareUrl}</div>
                  <button onClick={copyLink} className="btn-ghost rounded-xl px-4 text-sm font-bold">Copy</button>
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2 justify-center">
              {iAmHost
                ? <>
                    <button onClick={()=>onGoLive&&onGoLive(battle.id)} className="btn-grad rounded-xl px-6 py-3 inline-flex items-center gap-2">{I.bolt} Go Live Now</button>
                    {!iAmPlayer && <button onClick={()=>go('join',battle.id)} className="btn-ghost rounded-xl px-6 py-3 inline-flex items-center gap-2">{I.plus} Join as player</button>}
                  </>
                : iAmPlayer
                  ? <Pill tone="lime" className="px-4 py-2.5">{I.check} You're in — waiting for host to go live</Pill>
                  : <button onClick={()=>go('join',battle.id)} className="btn-grad rounded-xl px-6 py-3 inline-flex items-center gap-2">{I.plus} Join Battle · {battle.entry} {battle.token}</button>}
            </div>
            {iAmHost && !iAmPlayer && <div className="text-[11px] text-muted mt-3">You're hosting this one — you don't have to play.</div>}
          </div>
        </div>
        <div className="card p-4 flex flex-col" style={{maxHeight:560}}>
          <h3 className="font-black mb-3 flex items-center gap-2">{I.users} Players ({battle.joined}/{battle.cap})</h3>
          <div className="overflow-y-auto flex-1 -mr-1 pr-1 space-y-1.5">
            {battle.players.map((p,i)=>(
              <button key={p.name+i} onClick={()=>go('profile',p.name)} className="w-full text-left flex items-center gap-3 p-2 rounded-xl bg-[#1C1B22] hover:brightness-125 transition">
                <Avatar name={p.name} size={30}/>
                <span className="font-bold text-sm flex-1 truncate">{p.name}{p.name===battle.creator&&<span className="ml-2 text-[10px] text-lime font-black">HOST</span>}</span>
                <Pill tone="violet">Ready</Pill>
              </button>
            ))}
            {Array.from({length:Math.max(0,battle.cap-battle.joined)}).slice(0,8).map((_,i)=>(
              <div key={'e'+i} className="flex items-center gap-3 p-2 rounded-xl border border-dashed border-stroke text-muted">
                <span className="w-[30px] h-[30px] rounded-full bg-[#1C1B22] grid place-items-center">{I.user}</span>
                <span className="text-sm">Open slot…</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-3 card p-4 flex flex-col" style={{height:340}}>
          <h3 className="font-black mb-2 flex items-center gap-2">{I.users} Lobby chat</h3>
          <BattleChat battle={battle}/>
        </div>
      </div>
      ) : (
      <div className="grid lg:grid-cols-3 gap-4">
        {/* chart + stats */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black flex items-center gap-2">{I.chart} Basket performance</h3>
              <Pill tone="lime">Leader {pct(lead.val)}</Pill>
            </div>
            <PerfChart series={series} height={300}/>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
              {standings.slice(0,6).map(p=>(<div key={p.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{background:p.color}}/><span className="font-bold">{p.name}</span>
                <span className={p.val>=0?'text-up':'text-down'}>{pct(p.val)}</span></div>))}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat label="Best asset" value={lead.basket.slice().sort((a,b)=>b.pct-a.pct)[0].sym}/>
            <Stat label="Avg return" value={pct(standings.reduce((a,b)=>a+b.val,0)/standings.length)} tone={standings.reduce((a,b)=>a+b.val,0)>=0?'up':'down'}/>
            <Stat label="Spread" value={pct(lead.val-standings[standings.length-1].val)}/>
            <Stat label="Fee (10%)" value={fmtUSD(battle.prizePool*0.1,0)}/>
          </div>
        </div>

        {/* right column: tabs leaderboard/players/chat */}
        <div className="card p-4 flex flex-col" style={{maxHeight:640}}>
          <div className="flex gap-1 mb-3 chip p-1">
            {[['leader','Ranks'],['players','Baskets'],['chat','Chat']].map(([k,l])=>(
              <button key={k} onClick={()=>setTab(k)} className={clsx('flex-1 py-1.5 rounded-full text-xs font-bold transition',tab===k?'btn-grad':'text-muted')}>{l}</button>))}
          </div>
          <div className="overflow-y-auto flex-1 -mr-1 pr-1">
            {tab==='leader' && standings.map((p,i)=>(
              <button key={p.name} onClick={()=>go('profile',p.name)} className={clsx('w-full text-left flex items-center gap-3 p-2 rounded-xl mb-1 hover:brightness-125 transition',i===0?'bg-lime/10 border border-lime/20':i<3?'bg-[#1C1B22]':'')}>
                <div className={clsx('w-6 text-center font-black',i===0?'text-lime':i===1?'text-white':i===2?'text-violet':'text-muted')}>{i+1}</div>
                <Avatar name={p.name} size={30}/>
                <div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">{p.name}{p.name==='You'&&<span className="ml-1.5 text-[10px] text-lime">YOU</span>}</div>
                  <div className="text-[10px] text-muted truncate">{p.basket.map(a=>a.sym).join(' · ')}</div></div>
                <div className={clsx('font-black text-sm',p.val>=0?'text-up':'text-down')}>{pct(p.val)}</div>
              </button>
            ))}
            {tab==='players' && (revealed? standings.map(p=>(
              <div key={p.name} className="p-3 rounded-xl bg-[#1C1B22] mb-2">
                <div className="flex items-center gap-2 mb-2"><Avatar name={p.name} size={26}/><span className="font-bold text-sm">{p.name}</span>
                  <span className={clsx('ml-auto font-black text-sm',p.val>=0?'text-up':'text-down')}>{pct(p.val)}</span></div>
                {p.basket.map(a=>(<div key={a.sym} className="flex items-center gap-2 mb-1">
                  <span className="text-xs w-10 font-bold">{a.sym}</span>
                  <div className="flex-1 h-2 rounded-full bg-[#26242E] overflow-hidden"><div className="h-full grad" style={{width:a.pct+'%'}}/></div>
                  <span className="text-xs text-muted w-9 text-right">{a.pct}%</span></div>))}
              </div>
            )) : <div className="text-center text-muted text-sm py-10">{I.lock}<div className="mt-2">Baskets are hidden until the battle starts.</div></div>)}
            {tab==='chat' && <BattleChat battle={battle}/>}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

const BattleChat = ({battle})=>{
  const seedMsgs=[
    {u:battle.players[0]?.name||'Nova',t:'gm degens, SOL heavy today 🚀'},
    {u:battle.players[1]?.name||'Ape',t:'BTC 50% is the safe play imo'},
    {u:'System',t:'Battle is live — baskets locked & revealed.',sys:true},
    {u:battle.players[2]?.name||'Zk',t:'watching that ETH candle 👀'},
  ];
  const [msgs,setMsgs]=useState(seedMsgs); const [v,setV]=useState(''); const boxRef=useRef();
  useEffect(()=>{ boxRef.current&&(boxRef.current.scrollTop=boxRef.current.scrollHeight); },[msgs]);
  useEffect(()=>{ const lines=['nice pump 📈','who staked max?','my basket is cooking','GG well played','LINK carrying me','not selling 💎'];
    const id=setInterval(()=>{ const p=battle.players[Math.floor(Math.random()*battle.players.length)];
      setMsgs(m=>[...m.slice(-30),{u:p?.name||'Player',t:lines[Math.floor(Math.random()*lines.length)]}]); },5200); return ()=>clearInterval(id); },[battle]);
  const send=()=>{ if(!v.trim())return; setMsgs(m=>[...m,{u:'You',t:v.trim(),me:true}]); setV(''); };
  return (
    <div className="flex flex-col h-full">
      <div ref={boxRef} className="flex-1 overflow-y-auto space-y-2 pr-1">
        {msgs.map((m,i)=> m.sys? <div key={i} className="text-center text-[10px] text-muted py-1">{m.t}</div> :
          <div key={i} className={clsx('flex gap-2',m.me&&'flex-row-reverse')}>
            <Avatar name={m.u} size={24}/>
            <div className={clsx('rounded-2xl px-3 py-1.5 max-w-[75%]',m.me?'grad text-ink':'bg-[#1C1B22]')}>
              {!m.me&&<div className="text-[10px] text-muted font-bold">{m.u}</div>}
              <div className="text-sm">{m.t}</div></div>
          </div>)}
      </div>
      <div className="flex gap-2 mt-2">
        <input value={v} onChange={e=>setV(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Message…"
          className="flex-1 bg-[#1C1B22] border border-stroke rounded-full px-4 py-2 text-sm outline-none focus:border-violet"/>
        <button onClick={send} className="btn-grad w-10 h-10 rounded-full grid place-items-center">{I.send}</button>
      </div>
    </div>
  );
};

/* ============================== CREATE / START / JOIN + BASKET BUILDER ============================== */
const CreateBattle = ({coins,go,onCreate,joinBattle,onJoinBattle})=>{
  const joining=!!joinBattle;
  const [step,setStep]=useState(joining?2:1);
  const [cfg,setCfg]=useState(joining
    ? {token:joinBattle.token,dur:joinBattle.dur,cap:joinBattle.cap,entry:joinBattle.entry}
    : {token:'ETH',dur:30,cap:12,entry:150});
  const [hostOnly,setHostOnly]=useState(false); // false = play (Start a battle) · true = host only (Create a battle)
  const eligible = coins.slice(0,30);
  const [basket,setBasket]=useState([]);
  const total = basket.reduce((a,b)=>a+b.pct,0);
  const add=(c)=>{ if(basket.find(b=>b.sym===c.sym)) { setBasket(basket.filter(b=>b.sym!==c.sym)); return; } if(basket.length>=8) return; setBasket([...basket,{sym:c.sym,name:c.name,pct: Math.max(0,Math.min(100-total, basket.length? 10:100))}]); };
  const setPct=(sym,val)=> setBasket(basket.map(b=>b.sym===sym?{...b,pct:val}:b));
  const auto=()=>{ if(!basket.length)return; const each=Math.floor(100/basket.length); const nb=basket.map((b,i)=>({...b,pct: i===0? 100-each*(basket.length-1):each})); setBasket(nb); };
  const valid = total===100 && basket.length>=2;
  const finishPlay=()=> joining ? onJoinBattle(joinBattle.id, basket) : onCreate(cfg, basket, true);

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-rise">
      <button onClick={()=> joining? go('battle',joinBattle.id) : go('battles')} className="text-muted text-sm hover:text-white">← Cancel</button>

      {joining ? (
        <div className="flex items-center gap-3">
          <TokenBadge sym={joinBattle.token} size={40}/>
          <div><h1 className="text-xl font-black">Join {joinBattle.name}</h1>
            <div className="text-muted text-sm">Build your basket to enter · stake {joinBattle.entry} {joinBattle.token}</div></div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {[1,2].map(s=>(<React.Fragment key={s}><div className={clsx('w-8 h-8 rounded-full grid place-items-center font-black text-sm',step>=s?'btn-grad':'chip text-muted')}>{s}</div>
            {s<2&&<div className={clsx('flex-1 h-0.5 rounded',step>1?'grad':'bg-stroke')}/>}</React.Fragment>))}
          <span className="ml-3 text-sm text-muted font-bold">{step===1?'Battle settings':'Build your basket'}</span>
        </div>
      )}

      {step===1 && !joining && (
        <div className="card p-6 space-y-5">
          <h2 className="text-xl font-black">Configure your battle</h2>
          <div>
            <label className="text-sm text-muted font-bold">Staking token</label>
            <div className="flex flex-wrap gap-2 mt-2">{['ETH','BTC','USDT','SOL'].map(t=>(
              <button key={t} onClick={()=>setCfg({...cfg,token:t})} className={clsx('flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl font-bold text-sm',cfg.token===t?'btn-grad':'chip text-muted')}><TokenBadge sym={t} size={22}/>{t}</button>))}</div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="text-sm text-muted font-bold">Duration</label>
              <div className="flex gap-2 mt-2 flex-wrap">{[15,30,60,120].map(d=>(<button key={d} onClick={()=>setCfg({...cfg,dur:d})} className={clsx('px-3 sm:px-4 py-2 rounded-xl font-bold text-sm',cfg.dur===d?'btn-grad':'chip text-muted')}>{d<60?d+'m':d/60+'h'}</button>))}</div></div>
            <div><label className="text-sm text-muted font-bold">Max players</label>
              <div className="flex gap-2 mt-2 flex-wrap">{[8,12,20,32].map(c=>(<button key={c} onClick={()=>setCfg({...cfg,cap:c})} className={clsx('px-3 sm:px-4 py-2 rounded-xl font-bold text-sm',cfg.cap===c?'btn-grad':'chip text-muted')}>{c}</button>))}</div></div>
          </div>
          <div><label className="text-sm text-muted font-bold">Entry amount ({cfg.token})</label>
            <input type="number" inputMode="decimal" min="0" placeholder="0" value={cfg.entry}
              onChange={e=>{ const v=e.target.value; setCfg({...cfg, entry: v==='' ? '' : Math.max(0, Number(v))}); }}
              className="w-full mt-2 bg-[#1C1B22] border border-stroke rounded-xl px-4 py-3 font-bold outline-none focus:border-violet"/>
            <div className="flex justify-between text-xs text-muted mt-2"><span>Est. prize pool (full lobby)</span><span className="grad-text font-black">{fmtCompact((+cfg.entry||0)*cfg.cap)} {cfg.token}</span></div>
            <div className="flex justify-between text-xs text-muted"><span>Platform fee (10%)</span><span>{fmtCompact((+cfg.entry||0)*cfg.cap*0.1)} {cfg.token}</span></div>
          </div>

          <div>
            <label className="text-sm text-muted font-bold">Are you playing?</label>
            <div className="grid sm:grid-cols-2 gap-2 mt-2">
              <button onClick={()=>setHostOnly(false)} className={clsx('text-left p-3 rounded-xl border transition',!hostOnly?'bg-violet/15 border-violet/50':'chip border-transparent')}>
                <div className="font-black flex items-center gap-2">{I.bolt} Start a battle</div>
                <div className="text-xs text-muted mt-0.5">You'll play — build your basket now and join as a player.</div>
              </button>
              <button onClick={()=>setHostOnly(true)} className={clsx('text-left p-3 rounded-xl border transition',hostOnly?'bg-violet/15 border-violet/50':'chip border-transparent')}>
                <div className="font-black flex items-center gap-2">{I.users} Create a battle</div>
                <div className="text-xs text-muted mt-0.5">Just host it &amp; share a link — you don't have to play.</div>
              </button>
            </div>
          </div>

          {hostOnly
            ? <button disabled={!(+cfg.entry>0)} onClick={()=>onCreate(cfg,null,false)} className={clsx('rounded-xl w-full py-3 flex items-center justify-center gap-2 font-bold',(+cfg.entry>0)?'btn-grad':'chip text-muted cursor-not-allowed')}>{(+cfg.entry>0)?<>Create battle &amp; get share link {I.arrow}</>:'Enter an entry amount'}</button>
            : <button disabled={!(+cfg.entry>0)} onClick={()=>setStep(2)} className={clsx('rounded-xl w-full py-3 flex items-center justify-center gap-2 font-bold',(+cfg.entry>0)?'btn-grad':'chip text-muted cursor-not-allowed')}>{(+cfg.entry>0)?<>Next: build your basket {I.arrow}</>:'Enter an entry amount'}</button>}
        </div>
      )}

      {step===2 && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3"><h3 className="font-black">Pick assets ({basket.length}/8)</h3>
              <button onClick={auto} className="text-xs text-lime font-bold">Auto-balance</button></div>
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {eligible.map(c=>{ const on=basket.find(b=>b.sym===c.sym); return (
                <button key={c.id} onClick={()=>add(c)} className={clsx('w-full flex items-center gap-3 p-2 rounded-xl transition',on?'bg-violet/15 border border-violet/40':'hover:bg-[#1C1B22] border border-transparent')}>
                  <TokenBadge sym={c.sym} size={30}/><div className="text-left flex-1 min-w-0"><div className="font-bold text-sm truncate">{c.name}</div><div className="text-[10px] text-muted">{c.sym} · {fmtUSD(c.price)}</div></div>
                  <div className={clsx('text-xs font-bold',c.ch24>=0?'text-up':'text-down')}>{pct(c.ch24)}</div>
                  <div className={clsx('w-5 h-5 rounded-md grid place-items-center',on?'grad text-ink':'chip')}>{on&&I.check}</div>
                </button>);})}
            </div>
          </div>
          <div className="card p-5 flex flex-col">
            <h3 className="font-black mb-3">Allocation</h3>
            {basket.length? <>
              <div className="grid place-items-center mb-2"><Donut data={basket}/></div>
              <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                {basket.map(b=>(<div key={b.sym} className="chip p-2.5">
                  <div className="flex items-center justify-between mb-1.5"><span className="font-bold text-sm flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{background:PALETTE[hash(b.sym)%PALETTE.length]}}/>{b.sym}</span>
                    <span className="font-black text-sm">{b.pct}%</span></div>
                  <input type="range" min="0" max="100" value={b.pct} onChange={e=>setPct(b.sym,+e.target.value)} className="w-full"/></div>))}
              </div>
              <div className={clsx('flex items-center justify-between mt-3 px-3 py-2 rounded-xl font-black',total===100?'bg-lime/10 text-lime':'bg-down/10 text-down')}>
                <span>Total</span><span>{total}% {total===100?'✓':`(${100-total>0?'+':''}${100-total} to go)`}</span></div>
              {!joining && <button onClick={()=>setStep(1)} className="text-xs text-muted hover:text-white mt-2">← Back to settings</button>}
              <button disabled={!valid} onClick={finishPlay} className={clsx('rounded-xl w-full py-3 mt-2 font-bold flex items-center justify-center gap-2',valid?'btn-grad':'chip text-muted cursor-not-allowed')}>
                {valid?(joining?<>Join &amp; stake {cfg.entry} {cfg.token} {I.arrow}</>:<>Start battle · stake {cfg.entry} {cfg.token} {I.arrow}</>):'Basket must equal 100%'}</button>
            </> : <div className="flex-1 grid place-items-center text-muted text-sm text-center">Select at least 2 assets<br/>to build your basket.</div>}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================== LEADERBOARD ============================== */
const Leaderboard = ({go})=>{
  const [tab,setTab]=useState('global');
  const rows = useMemo(()=> Array.from({length:20}).map((_,i)=>{ const rng=mulberry32(hash(tab+i));
    const name=HANDLES[i%HANDLES.length]+(i>=HANDLES.length?i:''); return { name, wins:Math.floor(rng()*400+40), wr:Math.floor(rng()*35+45),
      avg:(rng()*8+1), earn:Math.floor(rng()*90000+2000), best:['BTC','ETH','SOL','SUI','PEPE','LINK'][Math.floor(rng()*6)], country:['🇬🇧','🇺🇸','🇩🇪','🇯🇵','🇧🇷','🇳🇬','🇰🇷','🇮🇳'][Math.floor(rng()*8)] };
  }).sort((a,b)=>b.earn-a.earn),[tab]);
  const tabs=[['global','Global'],['season','Season 4'],['country','Country'],['creators','Creators']];
  return (
    <div className="space-y-4 animate-rise">
      <div className="flex items-center gap-2"><span className="text-lime">{I.trophy}</span><h1 className="text-2xl font-black">Leaderboard</h1></div>
      <div className="flex gap-2 overflow-x-auto pb-1">{tabs.map(([k,l])=>(<button key={k} onClick={()=>setTab(k)} className={clsx('px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap',tab===k?'btn-grad':'chip text-muted')}>{l}</button>))}</div>
      {/* podium */}
      <div className="grid grid-cols-3 gap-3">
        {[1,0,2].map(pos=>{ const p=rows[pos]; const h=pos===0?'md:mt-0':'md:mt-6'; return (
          <button key={pos} onClick={()=>go('profile',p.name)} className={clsx('card card-hover p-4 text-center relative overflow-hidden',pos===0&&'glow-l',h)}>
            {pos===0&&<div className="absolute inset-0 grad opacity-10"/>}
            <div className="relative"><div className="text-2xl mb-1">{pos===0?'🥇':pos===1?'🥈':'🥉'}</div>
              <div className="grid place-items-center mb-2"><Avatar name={p.name} size={pos===0?56:44}/></div>
              <div className="font-black truncate">{p.name} {p.country}</div>
              <div className="grad-text font-black text-lg">{fmtUSD(p.earn,0)}</div>
              <div className="text-xs text-muted">{p.wr}% WR · {p.wins} wins</div></div>
          </button>);})}
      </div>
      {/* table */}
      <div className="card overflow-hidden">
        <div className="hidden sm:grid grid-cols-12 gap-2 px-4 py-3 text-xs text-muted font-bold border-b border-[#211F29]">
          <div className="col-span-1">#</div><div className="col-span-4">Player</div><div className="col-span-2 text-right">Win rate</div><div className="col-span-2 text-right">Avg return</div><div className="col-span-1 text-center">Best</div><div className="col-span-2 text-right">Earnings</div></div>
        {rows.map((p,i)=>(<button key={p.name} onClick={()=>go('profile',p.name)} className="w-full text-left grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-[#151420] border-b border-[#19181f] text-sm">
          <div className={clsx('col-span-2 sm:col-span-1 font-black',i<3?'text-lime':'text-muted')}>{i+1}</div>
          <div className="col-span-6 sm:col-span-4 flex items-center gap-2 min-w-0"><Avatar name={p.name} size={28}/><span className="font-bold truncate">{p.name}</span><span>{p.country}</span></div>
          <div className="hidden sm:block col-span-2 text-right font-bold">{p.wr}%</div>
          <div className="hidden sm:block col-span-2 text-right text-up font-bold">+{p.avg.toFixed(1)}%</div>
          <div className="hidden sm:block col-span-1 text-center"><Pill tone="violet">{p.best}</Pill></div>
          <div className="col-span-4 sm:col-span-2 text-right grad-text font-black">{fmtUSD(p.earn,0)}</div>
        </button>))}
      </div>
    </div>
  );
};

/* ============================== WALLET ============================== */
const Wallet = ()=>{
  const tx=[['Battle win · ETH30M','+420 GCT','up'],['Entry stake · BTC15M','-80 GCT','down'],['Daily mission','+50 Spark','spark'],['Referral bonus','+200 Spark','spark'],['Battle win · SOL60M','+1,240 GCT','up'],['Withdraw','-500 GCT','down'],['Creator payout','+318 GCT','up']];
  const spark=[['Unlock basket early','120'],['Premium cosmetics','300'],['AI basket insights','80'],['Username change','150']];
  return (
    <div className="space-y-4 animate-rise">
      <h1 className="text-2xl font-black">Wallet</h1>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="card p-6 relative overflow-hidden glow-v">
          <div className="absolute inset-0 diag-bg opacity-40"/>
          <div className="relative">
            <div className="flex items-center justify-between"><span className="text-muted text-sm font-bold">Total Balance</span><Logo size={28}/></div>
            <div className="text-4xl font-black mt-2">12,450.50 <span className="text-lg text-muted">GCT</span></div>
            <div className="text-up font-bold text-sm mt-1">+$1,250.00 (12.45%) today</div>
            <div className="flex gap-2 mt-5"><button className="btn-grad rounded-xl px-4 py-2.5 text-sm flex-1">Deposit</button><button className="btn-ghost rounded-xl px-4 py-2.5 text-sm flex-1">Withdraw</button></div>
          </div>
        </div>
        <div className="card p-6 diag-bg">
          <div className="flex items-center justify-between"><span className="text-lime text-sm font-bold flex items-center gap-1.5">{I.bolt} GC SPARK</span><Pill tone="lime">Reward currency</Pill></div>
          <div className="text-4xl font-black mt-2">1,240</div>
          <div className="text-muted text-sm mt-1">Earn from missions, referrals & new basket highs.</div>
          <div className="grid grid-cols-2 gap-2 mt-4">{spark.map(([l,c])=>(<button key={l} className="chip p-2.5 text-left hover:border-lime transition"><div className="text-xs font-bold">{l}</div><div className="text-lime text-xs flex items-center gap-1 mt-0.5">{I.bolt}{c}</div></button>))}</div>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="font-black mb-3">Recent activity</h3>
        <div className="divide-y divide-[#19181f]">
          {tx.map(([t,a,tone],i)=>(<div key={i} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3"><div className={clsx('w-9 h-9 rounded-full grid place-items-center',tone==='spark'?'bg-lime/15 text-lime':tone==='up'?'bg-up/15 text-up':'bg-down/15 text-down')}>{tone==='spark'?I.bolt:tone==='up'?I.arrow:I.wallet}</div>
              <span className="text-sm font-medium">{t}</span></div>
            <span className={clsx('font-black text-sm',tone==='up'?'text-up':tone==='spark'?'text-lime':'text-down')}>{a}</span></div>))}
        </div>
      </div>
    </div>
  );
};

/* ============================== PROFILE ============================== */
const SELF_NAME='NovaByte';
const StarIcon = ({filled})=> (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 17l-5.4 2.7 1.2-6.1L3.3 9.4l6.1-.8z"/></svg>
);
const Profile = ({coins, name, following, favs, onFollow, onFav, go})=>{
  const isSelf = !name || name===SELF_NAME || name==='You';
  const who = isSelf ? SELF_NAME : name;
  const rng = useMemo(()=>mulberry32(hash(who+'profile')),[who]);
  const S = useMemo(()=>{
    if(isSelf) return {rank:7,wr:63,battles:184,best:'+18.4%',earned:'$42.8K',followers:'1,284',followingN:'312',country:'🇬🇧',lvl:42};
    const r=mulberry32(hash(who+'profile'));
    return { rank:1+Math.floor(r()*4000), wr:Math.floor(r()*35+45), battles:Math.floor(r()*400+30),
      best:'+'+(r()*15+3).toFixed(1)+'%', earned:'$'+fmtCompact(Math.floor(r()*90000+2500)),
      followers:fmtNum(Math.floor(r()*9000+120),0), followingN:fmtNum(Math.floor(r()*800+40),0),
      country:['🇺🇸','🇩🇪','🇯🇵','🇧🇷','🇳🇬','🇰🇷','🇮🇳','🇬🇧'][Math.floor(r()*8)], lvl:Math.floor(r()*60+3) };
  },[who,isSelf]);
  const isFollowing = !!(following && following.has(who));
  const isFav = !!(favs && favs.has(who));
  const badges=[['🏆','Season Champ'],['🔥','30-Win Streak'],['💎','Diamond Hands'],['⚡','Spark Lord'],['🎯','Sniper'],['👑','Creator']];
  const hist=[['ETH30M','1st','+14.2%','+420','up'],['BTC15M','4th','-2.1%','-80','down'],['SOL60M','1st','+9.8%','+1,240','up'],['USDT1H','2nd','+3.4%','+150','up'],['ETH2H','7th','-5.6%','-250','down']];
  const perf = useMemo(()=>coinPath('me'+who,40,2.6),[who]);
  return (
    <div className="space-y-4 animate-rise">
      {!isSelf && <button onClick={()=>go('leaderboard')} className="text-muted text-sm hover:text-white flex items-center gap-1">← Back</button>}
      <div className="card p-6 relative overflow-hidden">
        <div className="absolute inset-0 grad opacity-[0.07]"/><div className="absolute inset-0 dot-bg opacity-30"/>
        <div className="relative flex flex-col sm:flex-row items-center gap-5">
          <div className="grad-ring rounded-full"><div className="bg-ink rounded-full p-0.5"><Avatar name={who} size={84}/></div></div>
          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap"><h1 className="text-2xl font-black">{who}</h1><Pill tone="lime">LVL {S.lvl}</Pill><span>{S.country}</span>
              {isFav && <Pill tone="lime"><StarIcon filled/> Favourite</Pill>}</div>
            <div className="text-muted text-sm mt-0.5">Rank #{S.rank} global · Season 4{isSelf?' · Joined 2024':''}</div>
            <div className="flex gap-4 mt-3 justify-center sm:justify-start text-sm">
              <div><span className="font-black">{S.followers}</span> <span className="text-muted">Followers</span></div>
              <div><span className="font-black">{S.followingN}</span> <span className="text-muted">Following</span></div>
            </div>
          </div>
          {isSelf
            ? <button onClick={()=>go('wallet')} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold">Edit profile</button>
            : <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <button onClick={()=>onFollow(who)} className={clsx('rounded-xl px-5 py-2.5 text-sm font-bold transition',isFollowing?'btn-ghost text-white':'btn-grad')}>{isFollowing?'Following ✓':'Follow'}</button>
                  <button onClick={()=>onFav(who)} title="Add to favourites" className={clsx('rounded-xl px-3 py-2.5 border transition grid place-items-center',isFav?'text-lime border-lime/50 bg-lime/10':'text-muted border-stroke hover:border-lime hover:text-lime')}><StarIcon filled={isFav}/></button>
                </div>
                {isFollowing && <div className="text-[10px] text-muted text-center max-w-[150px]">You'll be notified when {who} creates or joins a battle.</div>}
              </div>}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Battles" value={String(S.battles)}/><Stat label="Win rate" value={S.wr+'%'} sub={S.wr>=60?'▲ strong':undefined} tone="up"/>
        <Stat label="Best return" value={S.best} tone="up"/><Stat label="Total earned" value={S.earned} tone="up"/>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-black mb-2 flex items-center gap-2">{I.chart} Performance trend</h3>
          <PerfChart series={[{color:LIME,data:perf,lead:true}]} height={200}/>
        </div>
        <div className="card p-5">
          <h3 className="font-black mb-3">Badges</h3>
          <div className="grid grid-cols-3 gap-2">{badges.map(([e,n])=>(<div key={n} className="chip p-3 text-center"><div className="text-2xl">{e}</div><div className="text-[10px] text-muted mt-1 font-bold">{n}</div></div>))}</div>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="font-black mb-3">Battle history</h3>
        <div className="divide-y divide-[#19181f]">
          {hist.map(([n,r,perfv,g,tone],i)=>(<div key={i} className="flex items-center justify-between py-3 text-sm">
            <div className="flex items-center gap-3"><TokenBadge sym={n.slice(0,3)} size={32}/><div><div className="font-bold">{n}</div><div className="text-xs text-muted">Finished {r}</div></div></div>
            <div className="flex items-center gap-4"><span className={clsx('font-bold',tone==='up'?'text-up':'text-down')}>{perfv}</span><span className={clsx('font-black w-16 text-right',tone==='up'?'text-up':'text-down')}>{g} GCT</span></div></div>))}
        </div>
      </div>
    </div>
  );
};

/* ============================== MARKETS ============================== */
const Markets = ({coins})=>{
  const [q,setQ]=useState('');
  const list = coins.filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase())||c.sym.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4 animate-rise">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black flex items-center gap-2"><span className="text-lime">{I.markets}</span>Markets</h1>
          <p className="text-muted text-sm">Live top-100 assets — the eligible basket universe.</p></div>
        <div className="chip flex items-center gap-2 px-3 py-2 w-full sm:w-64">{I.search}<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search token…" className="bg-transparent outline-none text-sm flex-1"/></div>
      </div>
      <div className="card overflow-hidden">
        <div className="hidden sm:grid grid-cols-12 gap-2 px-4 py-3 text-xs text-muted font-bold border-b border-[#211F29]">
          <div className="col-span-1">#</div><div className="col-span-4">Asset</div><div className="col-span-2 text-right">Price</div><div className="col-span-2 text-right">1h</div><div className="col-span-3 text-right">24h</div></div>
        {list.slice(0,100).map(c=>(<div key={c.id} className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-[#151420] border-b border-[#19181f]">
          <div className="col-span-2 sm:col-span-1 text-muted font-bold text-sm">{c.rank}</div>
          <div className="col-span-6 sm:col-span-4 flex items-center gap-2.5 min-w-0"><TokenBadge sym={c.sym} size={30}/><div className="min-w-0"><div className="font-bold text-sm truncate">{c.name}</div><div className="text-[10px] text-muted">{c.sym}</div></div></div>
          <div className="col-span-4 sm:col-span-2 text-right font-bold text-sm">{fmtUSD(c.price)}</div>
          <div className={clsx('hidden sm:block col-span-2 text-right text-sm font-bold',c.ch1>=0?'text-up':'text-down')}>{pct(c.ch1)}</div>
          <div className={clsx('hidden sm:block col-span-3 text-right text-sm font-bold',c.ch24>=0?'text-up':'text-down')}>{pct(c.ch24)}</div>
        </div>))}
      </div>
    </div>
  );
};

/* ============================== ROOT APP ============================== */
function App(){
  const [route,setRoute]=useState('home');
  const [param,setParam]=useState(null);
  const [coins,setCoins]=useState(seedCoins());
  const [live,setLive]=useState(false);
  const [battles,setBattles]=useState(()=>buildBattles(seedCoins()));
  const [following,setFollowing]=useState(()=>new Set());
  const [favs,setFavs]=useState(()=>new Set());
  const toggleFollow=useCallback((n)=>setFollowing(s=>{const x=new Set(s); x.has(n)?x.delete(n):x.add(n); return x;}),[]);
  const toggleFav=useCallback((n)=>setFavs(s=>{const x=new Set(s); x.has(n)?x.delete(n):x.add(n); return x;}),[]);
  const go=useCallback((r,p=null)=>{ setRoute(r); setParam(p); window.scrollTo(0,0); },[]);

  useEffect(()=>{ let alive=true;
    const load=async()=>{ const d=await fetchCoins(); if(alive&&d){ setCoins(d); setLive(true); setBattles(buildBattles(d)); } };
    load(); const id=setInterval(load,60000); return ()=>{ alive=false; clearInterval(id); };
  },[]);
  useEffect(()=>{ const s=document.getElementById('splash'); if(!s) return;
    const wait=Math.max(0, 2700-(Date.now()-(window.__splashStart||0)));
    const t=setTimeout(()=>{ s.classList.add('hide'); setTimeout(()=>{ s.remove(); },850); }, wait);
    return ()=>clearTimeout(t); },[]);

  const autoBasket=(rng)=>{ const assets=coins.slice(0,20).sort(()=>rng()-0.5).slice(0,3+Math.floor(rng()*3)); let rem=100;
    const bk=assets.map((a,ai)=>{let w=ai===assets.length-1?rem:Math.max(5,Math.round(rng()*rem*0.6/5)*5);rem-=w;return{sym:a.sym,name:a.name,pct:w};});
    bk[bk.length-1].pct+=100-bk.reduce((x,b)=>x+b.pct,0); return bk; };

  // CREATE = host a battle (playing=false → you just host & share a link, no basket).
  // START  = create AND play (playing=true → you build a basket and join as a player).
  const onCreate=(cfg,basket,playing)=>{
    const rng=mulberry32(Date.now()%99999);
    const bots=Array.from({length:Math.min(playing?cfg.cap-1:cfg.cap,5)}).map((_,i)=>{ const nm=HANDLES[i%HANDLES.length]; return {name:nm,color:AVATAR(nm+'c'),basket:autoBasket(rng),seed:'c'+i}; });
    const players= playing ? [{name:'You',color:LIME,basket,seed:'you'}, ...bots] : bots;
    const nb={ id:`${cfg.token}${cfg.dur}M-u${Date.now().toString(36)}`, name:`${cfg.token}${cfg.dur}M`, token:cfg.token, dur:cfg.dur, cap:cfg.cap, joined:players.length,
      entry:+cfg.entry, prizePool:players.length*(+cfg.entry), status:'upcoming', elapsed:0, players, creator:'You', hostPlaying:!!playing, eligible:coins.slice(0,30).map(c=>c.sym) };
    setBattles(b=>[nb,...b]); go('battle',nb.id);
  };
  // GO LIVE = host launches the battle → baskets revealed, goes live and runs for the full duration.
  const onGoLive=(id)=> setBattles(bs=>bs.map(b=> b.id===id?{...b,status:'live',elapsed:0,startedAt:Date.now()}:b));
  // JOIN = participate by adding YOUR basket. Host then launches (simulated for demo).
  const onJoinBattle=(id,basket)=>{
    setBattles(bs=>bs.map(b=>{ if(b.id!==id||b.players.some(p=>p.name==='You')) return b;
      const players=[...b.players,{name:'You',color:LIME,basket,seed:'you'}];
      return {...b,players,joined:players.length,prizePool:players.length*b.entry}; }));
    go('battle',id);
    setTimeout(()=> setBattles(bs=>bs.map(b=> b.id===id && b.creator!=='You' ?{...b,status:'live',elapsed:0,startedAt:Date.now()}:b)), 1600);
  };

  const battle = battles.find(b=>b.id===param);
  let content;
  if(route==='home') content=<Home coins={coins} battles={battles} go={go}/>;
  else if(route==='battles') content=<Battles battles={battles} go={go}/>;
  else if(route==='battle'&&battle) content=<LiveBattle battle={battle} coins={coins} go={go} onGoLive={onGoLive}/>;
  else if(route==='join'&&battle) content=<CreateBattle coins={coins} go={go} joinBattle={battle} onJoinBattle={onJoinBattle}/>;
  else if(route==='markets') content=<Markets coins={coins}/>;
  else if(route==='leaderboard') content=<Leaderboard go={go}/>;
  else if(route==='wallet') content=<Wallet/>;
  else if(route==='profile') content=<Profile coins={coins} name={param} following={following} favs={favs} onFollow={toggleFollow} onFav={toggleFav} go={go}/>;
  else if(route==='create') content=<CreateBattle coins={coins} go={go} onCreate={onCreate}/>;
  else content=<Home coins={coins} battles={battles} go={go}/>;

  return (
    <div className="min-h-screen flex relative z-10">
      <Sidebar route={route} go={go}/>
      <div className="flex-1 min-w-0 flex flex-col">
        <MobileTop go={go}/>
        {!live && <div className="text-center text-[11px] text-muted py-1 bg-[#141318] border-b border-[#211F29]">Connecting to live market feed…</div>}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8 max-w-[1200px] w-full mx-auto">{content}</main>
      </div>
      <MobileTabs route={route} go={go}/>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
