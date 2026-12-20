import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Sparkles, Clock3, Coins, Crown, RotateCcw, Shirt, WandSparkles, Trophy, Check, ChevronRight } from 'lucide-react'
import RunwayModel from './RunwayModel'

type Character = {id:string;name:string;body:string;style:string;skin:string;hair:string;shape:'petite'|'athletic'|'average'|'curvy'|'plus'|'tall'}
const characters:Character[] = [
{id:'zara',name:'Zara',body:'Petite',style:'Playful chic',skin:'#75412f',hair:'#21151a',shape:'petite'},
{id:'kemi',name:'Kemi',body:'Athletic',style:'Sporty chic',skin:'#4b2b22',hair:'#171316',shape:'athletic'},
{id:'elena',name:'Elena',body:'Average',style:'Modern elegant',skin:'#c58b68',hair:'#493025',shape:'average'},
{id:'amara',name:'Amara',body:'Curvy',style:'Glamorous',skin:'#8c5139',hair:'#21151a',shape:'curvy'},
{id:'tola',name:'Tola',body:'Plus-size',style:'Bold & expressive',skin:'#5a3027',hair:'#21151a',shape:'plus'},
{id:'nadia',name:'Nadia',body:'Tall',style:'High fashion',skin:'#a96d50',hair:'#30201b',shape:'tall'}
]
type Piece = { id: string; name: string; type: 'top'|'bottom'|'shoes'|'accessory'; emoji: string; colour: string; tags: string[] }
const wardrobe: Piece[] = [
  {id:'top1',name:'Satin corset',type:'top',emoji:'👚',colour:'#d9a6bd',tags:['glam','date','party']},
  {id:'top2',name:'Oversized blazer',type:'top',emoji:'🧥',colour:'#e9d9c5',tags:['chic','street','work']},
  {id:'top3',name:'Graphic tee',type:'top',emoji:'👕',colour:'#f4c542',tags:['street','casual','fun']},
  {id:'top4',name:'Crystal top',type:'top',emoji:'✨',colour:'#b8a4df',tags:['glam','party']},
  {id:'bot1',name:'Wide-leg trousers',type:'bottom',emoji:'👖',colour:'#6d789a',tags:['chic','work','street']},
  {id:'bot2',name:'Pleated mini skirt',type:'bottom',emoji:'👗',colour:'#d98eaa',tags:['glam','date','party']},
  {id:'bot3',name:'Cargo pants',type:'bottom',emoji:'🩳',colour:'#9b9b79',tags:['street','casual']},
  {id:'bot4',name:'Flowy maxi skirt',type:'bottom',emoji:'🩱',colour:'#b88a75',tags:['date','boho','chic']},
  {id:'shoe1',name:'Platform heels',type:'shoes',emoji:'👠',colour:'#bd6685',tags:['glam','date','party']},
  {id:'shoe2',name:'Retro sneakers',type:'shoes',emoji:'👟',colour:'#f0e4d3',tags:['street','casual','fun']},
  {id:'shoe3',name:'Knee-high boots',type:'shoes',emoji:'👢',colour:'#78594e',tags:['chic','street','glam']},
  {id:'acc1',name:'Statement shades',type:'accessory',emoji:'🕶️',colour:'#2e2934',tags:['street','glam','fun']},
  {id:'acc2',name:'Gold hoops',type:'accessory',emoji:'💫',colour:'#d6ad58',tags:['glam','date','chic']},
  {id:'acc3',name:'Mini shoulder bag',type:'accessory',emoji:'👜',colour:'#d38c9f',tags:['chic','date','party']},
  {id:'acc4',name:'Bucket hat',type:'accessory',emoji:'👒',colour:'#d9b58c',tags:['casual','boho','fun']}
]
const briefs = [
  {title:'Gallery After Dark',tag:'ARTSY • ELEVATED • UNEXPECTED',desc:'You have an invite to the city’s coolest gallery opening. Make an entrance.',theme:'glam',time:75},
  {title:'Main Character Energy',tag:'BOLD • STREET • CONFIDENT',desc:'The city is your runway. Give us a look that stops traffic.',theme:'street',time:75},
  {title:'Soft Life Sunday',tag:'EFFORTLESS • CHIC • COMFORT',desc:'Brunch, sunshine and absolutely no bad outfit decisions.',theme:'chic',time:75}
]
const remixes = [
  {title:'RAIN CHECK!',desc:'A surprise downpour! Your look needs to handle the weather.',rule:'No heels allowed',ban:'shoes'},
  {title:'COLOUR CRASH!',desc:'The stylist has spoken. Keep the look, switch the energy.',rule:'No pink pieces',ban:'pink'},
  {title:'VIP DETOUR!',desc:'The venue changed. Make the outfit work for a night out.',rule:'Add one accessory',ban:'accessory'}
]
const categories = ['all','top','bottom','shoes','accessory'] as const
const isRestricted = (piece:Piece, remix:(typeof remixes)[number]|null) => {
  if(!remix) return false
  if(remix.ban==='shoes') return piece.id==='shoe1'
  if(remix.ban==='pink') return ['#d9a6bd','#d98eaa','#bd6685','#d38c9f'].includes(piece.colour)
  return false
}
export default function App() {
  const [screen,setScreen] = useState<'home'|'characters'|'studio'|'reveal'>('home')
  const [character,setCharacter] = useState<Character>(characters[0])
  const [briefIndex,setBriefIndex] = useState(0)
  const [tab,setTab] = useState<typeof categories[number]>('all')
  const [outfit,setOutfit] = useState<Record<string,Piece>>({})
  const [remix,setRemix] = useState<(typeof remixes)[number]|null>(null)
  const [coins,setCoins] = useState(120)
  const [seconds,setSeconds] = useState(75)
  const brief = briefs[briefIndex]
  const selected = Object.values(outfit)
  const visible = wardrobe.filter(p => tab==='all'||p.type===tab)
  const remixComplete = !remix || (remix.ban==='accessory' ? Boolean(outfit.accessory) : remix.ban==='shoes' ? outfit.shoes?.id!=='shoe1' : !selected.some(p=>isRestricted(p,remix)))
  const remixStatus = !remix ? 'No surprise rule active yet. Tap Fashion Remix when you are ready.' : remixComplete ? 'Challenge satisfied — your outfit follows the Remix rule.' : remix.ban==='accessory' ? 'Add an accessory to complete this Remix.' : 'Change the restricted piece to satisfy this Remix.'
  const scoreBreakdown = useMemo(()=>{
    const tags=selected.flatMap(p=>p.tags)
    const theme = Math.min(25, 10 + (tags.includes(brief.theme)?10:0) + (outfit.top && outfit.bottom?5:0))
    const colours = Math.min(20, 8 + Math.min(3, new Set(selected.map(p=>p.colour)).size)*4)
    const composition = Math.min(20, (outfit.top?7:0)+(outfit.bottom?7:0)+(outfit.shoes?3:0)+(outfit.accessory?3:0))
    const creativity = Math.min(15, 5 + selected.length*2 + (new Set(tags).size>=5?4:0))
    let remixPoints = 12
    if(remix?.ban==='shoes') remixPoints = outfit.shoes?.id==='shoe1'?0:20
    if(remix?.ban==='pink') remixPoints = selected.some(p=>p.colour==='#d9a6bd'||p.colour==='#d98eaa'||p.colour==='#bd6685'||p.colour==='#d38c9f')?0:20
    if(remix?.ban==='accessory') remixPoints = outfit.accessory?20:0
    return {theme, colours, composition, creativity, remix:remixPoints}
  },[outfit,brief.theme,remix,selected])
  const score = scoreBreakdown.theme+scoreBreakdown.colours+scoreBreakdown.composition+scoreBreakdown.creativity+scoreBreakdown.remix
  const rewardClaimed = useRef(false)
  useEffect(()=>{
    if(screen!=='studio') return
    const timer = window.setInterval(()=>{
      setSeconds(current=>{
        if(current<=1){
          window.clearInterval(timer)
          if(!rewardClaimed.current){
            rewardClaimed.current=true
            setCoins(total=>total+Math.max(10,Math.round(score/5)))
            setScreen('reveal')
          }
          return 0
        }
        return current-1
      })
    },1000)
    return ()=>window.clearInterval(timer)
  },[screen,score])
  const choose = (p:Piece) => setOutfit(prev=>({...prev,[p.type]:prev[p.type]?.id===p.id?undefined as never:p}))
  const start = () => {rewardClaimed.current=false;setOutfit({});setRemix(null);setSeconds(75);setBriefIndex(i=>(i+1)%briefs.length);setScreen('studio')}
  const openCharacters = () => setScreen('characters')
  const doRemix = () => {
    const next=remixes[Math.floor(Math.random()*remixes.length)]
    setRemix(next)
    setOutfit(current=>{
      const updated={...current}
      if(next.ban==='shoes' && updated.shoes?.id==='shoe1') delete updated.shoes
      if(next.ban==='pink') Object.keys(updated).forEach(key=>{if(['#d9a6bd','#d98eaa','#bd6685','#d38c9f'].includes(updated[key].colour)) delete updated[key]})
      return updated
    })
  }
  const finish = () => {
    if(screen!=='studio'||rewardClaimed.current)return
    rewardClaimed.current=true
    setCoins(c=>c+Math.max(10,Math.round(score/5)))
    setScreen('reveal')
  }
  return <main className="app-shell">
    <header className="topbar"><a className="brand" onClick={()=>setScreen('home')}>STYLE<span>SHOCK</span><b>!</b></a><div className="top-meta"><span className="coin-pill"><Coins size={16}/> {coins} <small>STYLE COINS</small></span><button className="avatar">Z</button></div></header>
    {screen==='home' && <section className="home home-editorial">
      <div className="home-topline">
        <div className="home-status-group"><div className="home-level"><span className="coin-gem">●</span><b>{coins}</b><span className="coin-plus">+</span></div><div className="home-level level-pill"><span className="crown-mark">♛</span><span>LEVEL 1</span></div></div>
        <div className="home-tools"><button className="settings-button" aria-label="Notifications" title="Notifications">♧</button><button className="settings-button" aria-label="Settings" title="Settings">⚙</button></div>
      </div>
      <div className="home-stage">
        <div className="home-hero-art"><img src="/style-shock/assets/runway-hero.webp" alt="STYLE SHOCK runway fashion model"/></div>
        <div className="home-brand-lockup"><span className="brand-crown">♕</span><div className="home-wordmark">STYLE<br/>SHOCK<span>!</span></div><small>STYLE <i>•</i> REMIX <i>•</i> SLAY</small></div>
        <div className="home-runway-lights"><i/><i/><i/><i/><i/><i/><i/></div>
      </div>
      <div className="home-menu">
        <button className="primary battle-button" onClick={openCharacters}><span>▶</span> PLAY STYLE BATTLE</button>
        <button className="daily-runway-card" onClick={openCharacters}><span className="card-kicker">DAILY RUNWAY</span><strong>Futuristic Elegance</strong><small>Style a bold, modern look with a futuristic twist.</small><span className="daily-expiry">◷ &nbsp; TODAY’S CHALLENGE</span><span className="card-arrow">›</span><span className="daily-art" aria-hidden="true">✦</span></button>
        <div className="home-mode-grid">
          <button className="mode-card" onClick={openCharacters}><span className="mode-icon">♧</span><strong>CHARACTER STUDIO</strong><small>Choose & customise your model</small></button>
          <button className="mode-card" onClick={start}><span className="mode-icon">♜</span><strong>WARDROBE</strong><small>Explore outfits, shoes & accessories</small></button>
          <button className="mode-card" onClick={()=>setScreen('reveal')}><span className="mode-icon">▧</span><strong>MY LOOKS</strong><small>Your saved styles & collections</small></button>
        </div>
      </div>
      <nav className="home-bottom-nav" aria-label="Main navigation">
        <button className="nav-active" onClick={()=>setScreen('home')}><span>⌂</span>Home</button>
        <button onClick={openCharacters}><span>♜</span>Challenges</button>
        <button onClick={start}><span>♧</span>Wardrobe</button>
        <button disabled title="Saved looks will be added in a later update"><span>▧</span>My Looks</button>
        <button disabled title="The Style Shop is coming soon"><span>♧</span>Shop</button>
      </nav>
    </section>}
    {screen==='characters' && <section className="character-screen">
      <div className="character-heading"><div className="eyebrow"><Sparkles size={15}/> CHOOSE YOUR RUNWAY ICON</div><h1>WHO’S THE <em>MAIN CHARACTER?</em></h1><p>Every look starts with a personality. Pick the character you want to style.</p></div>
      <div className="character-grid">{characters.map(person=><button key={person.id} className={'character-card '+(character.id===person.id?'selected':'')} onClick={()=>setCharacter(person)}>
        <div className={'character-portrait shape-'+person.shape+' hair-'+person.id}><div className="portrait-hair" style={{background:person.hair}}/><div className={'portrait-face face-'+person.id} style={{background:person.skin}}/><div className="portrait-body" style={{background:person.skin}}/></div>
        <div className="character-info"><span className="character-body">{person.body}</span><b>{person.name}</b><small>{person.style}</small></div>
        <span className="character-select">{character.id===person.id?'✓ SELECTED':'CHOOSE CHARACTER'}</span>
      </button>)}</div>
      <div className="character-footer"><button className="outline-button" onClick={()=>setScreen('home')}>BACK</button><button className="primary big" onClick={start}>STYLE WITH {character.name.toUpperCase()} <ArrowRight size={18}/></button></div>
    </section>}
    {screen==='studio' && <section className="studio">
      <div className="studio-head"><div><div className="eyebrow">ROUND 01 / THE STYLE STUDIO</div><h2>MAKE IT A <em>LOOK.</em></h2></div><div className="timer"><Clock3 size={17}/><b>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</b></div></div>
      <div className="challenge-strip"><div><span className="challenge-label">YOUR BRIEF</span><h3>{brief.title}</h3><p>{brief.desc}</p></div><button className="outline-button" onClick={doRemix}><WandSparkles size={16}/> FASHION REMIX</button></div>
      {remix&&<div className="remix-alert"><Sparkles size={19}/><div><b>{remix.title}</b><span>{remix.desc} <strong>{remix.rule}</strong></span><small className={remixComplete?'remix-status-good':'remix-status-live'}>{remixComplete?'✓ RULE FOLLOWED':'ADAPT YOUR OUTFIT TO CONTINUE'}</small></div></div>}
      <div className="studio-grid">
        <div className="wardrobe-panel"><div className="panel-head"><div><span className="eyebrow">THE WARDROBE</span><h3>Pick your pieces</h3></div><span className="piece-count">{selected.length}/4 SELECTED</span></div><div className="tabs">{categories.map(c=><button key={c} className={tab===c?'active':''} onClick={()=>setTab(c)}>{c==='all'?'ALL':c.toUpperCase()}</button>)}</div><div className="pieces">{visible.map(p=>{const blocked=isRestricted(p,remix);return <button key={p.id} disabled={blocked} title={blocked?'Unavailable during this Fashion Remix':p.name} className={'piece '+(outfit[p.type]?.id===p.id?'picked':'')+(blocked?' restricted':'')} onClick={()=>choose(p)}><span className="piece-art" style={{background:p.colour}}>{p.emoji}</span><span>{p.name}</span>{blocked?<span className="blocked-label">NOT ALLOWED</span>:outfit[p.type]?.id===p.id&&<Check size={15}/>}</button>})}</div><div className={'wardrobe-tip '+(remix?(remixComplete?'remix-good':'remix-live'):'')}><Sparkles size={14}/> {remixStatus}</div></div>
        <div className="fitting-panel"><div className="fitting-top"><span className="eyebrow">THE FITTING ROOM · {character.name.toUpperCase()}</span><span className="look-status">LIVE PREVIEW</span></div><div className="doll-stage"><RunwayModel character={character} topColour={outfit.top?.colour||"#eee5e2"} bottomColour={outfit.bottom?.colour||"#29263a"} shoeColour={outfit.shoes?.colour||"#d8c5bd"} accessory={outfit.accessory?.emoji||""}/><div className="stage-glow" style={{display:"none"}}/><div className={"doll body-"+character.shape} style={{display:"none"}}><div className={"doll-hair hair-"+character.id} style={{background:character.hair}}/><div className="doll-face" style={{background:character.skin}}><i/><i/><b/></div><div className="doll-neck" style={{background:character.skin}}/><div className="doll-body" style={{background:outfit.top?.colour||'#b76f52'}}><span>{outfit.top?.emoji||'+'}</span></div><div className="doll-arms" style={{borderColor:character.skin}}/><div className="doll-bottom" style={{background:outfit.bottom?.colour||'#29263a'}}><span>{outfit.bottom?.emoji||'+'}</span></div><div className="doll-leg left" style={{background:character.skin}}/><div className="doll-leg right" style={{background:character.skin}}/><div className="doll-foot left"/><div className="doll-foot right"/></div><div className="doll-accessories">{outfit.accessory?.emoji||'✧'}<small>{outfit.shoes?.emoji||' '}</small></div><div className="stage-floor"/></div><div className="fitting-summary"><div><span>YOUR LOOK</span><b>{selected.length?selected.map(p=>p.name).join(' + '):'A blank canvas'}</b></div><button className="clear-button" onClick={()=>setOutfit({})}><RotateCcw size={14}/> RESET</button></div><button className="primary reveal-button" onClick={finish}>REVEAL MY LOOK <ArrowRight size={17}/></button></div>
      </div>
    </section>}
    {screen==='reveal' && <section className="reveal-screen"><div className="eyebrow"><Trophy size={15}/> THE RUNWAY REVEAL</div><h1>THAT’S A <em>LOOK.</em></h1><p className="reveal-sub">The runway has spoken. Here's how you did.</p><div className="reveal-card"><div className={"reveal-doll body-"+character.shape}><div className={"doll-hair hair-"+character.id} style={{background:character.hair}}/><div className="doll-face" style={{background:character.skin}}><i/><i/><b/></div><div className="doll-neck" style={{background:character.skin}}/><div className="doll-body" style={{background:outfit.top?.colour||'#b76f52'}}/><div className="doll-arms" style={{borderColor:character.skin}}/><div className="doll-bottom" style={{background:outfit.bottom?.colour||'#29263a'}}/><div className="doll-leg left" style={{background:character.skin}}/><div className="doll-leg right" style={{background:character.skin}}/><div className="doll-foot left"/><div className="doll-foot right"/></div><div className="score-side"><span className="eyebrow">{character.name.toUpperCase()}’S STYLE SCORE</span><div className="score-number">{score}<small>/100</small></div><div className="score-track"><i style={{width:score+'%'}}/></div><div className="score-line"><span>Theme interpretation</span><b>{scoreBreakdown.theme}/25</b></div><div className="score-line"><span>Colour coordination</span><b>{scoreBreakdown.colours}/20</b></div><div className="score-line"><span>Outfit composition</span><b>{scoreBreakdown.composition}/20</b></div><div className="score-line"><span>Creativity</span><b>{scoreBreakdown.creativity}/15</b></div><div className="score-line"><span>Remix adaptation</span><b>{scoreBreakdown.remix}/20</b></div><div className="coin-earned"><Coins size={17}/> +{Math.max(10,Math.round(score/5))} STYLE COINS EARNED</div></div></div><div className="reveal-actions"><button className="outline-button" onClick={()=>setScreen('home')}>BACK TO HOME</button><button className="primary" onClick={start}>PLAY AGAIN <ArrowRight size={17}/></button></div></section>}
    <footer><span>STYLESHOCK! © 2026</span><span>CREATE BOLDLY. PLAY KINDLY.</span><span>PROTOTYPE 0.1</span></footer>
  </main>
}