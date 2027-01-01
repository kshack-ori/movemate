"use client"
import {useEffect,useState} from 'react'
import {ArrowRight,ArrowUpRight,ArrowLeft,MapPin,Map as MapIcon,Footprints,TrainFront,Leaf,Utensils,CircleCheck,HeartPulse,Repeat2,CalendarDays,Bookmark,SlidersHorizontal,Wallet,Check,Compass,ChevronRight,Navigation,RefreshCw,Star} from 'lucide-react'
import {Button} from '../components/ui/button'
import {protect,sample,places,get,groups,interests,modes,ranked,initial,spend,checklist,count,maps,type Profile,type Stop} from './city'
import {Tools,labels} from './tools'
import {setup,evaluate,areas,localStop,milestones,type Model,type Setup} from './logic'
import {modelSchema} from './schema'
import {Scene} from './Scene'
const ru=(n:number)=>'₹'+Math.abs(n).toLocaleString('en-IN')
const sections=['My guide','Explore','Map','First 3 days']
const symbols=[Utensils,TrainFront,HeartPulse,Leaf]
const days=['Know your neighbourhood','Find your daily staples','Make time for yourself']
const tags=['A familiar meal','Your commute','First essentials','Your downtime']

const storageKey='movemate:three-days:1'
const base={cfg:setup,p:sample,ids:initial(sample),skip:[] as string[],done:[] as string[],saved:[] as string[],engine:'local'}
function Money({amount}:{amount:number}){return <b className={amount<0?'bad':''}>{ru(amount)} {amount<0?'over budget':'left'}</b>}
function ticks(a:string[],s:string){return a.includes(s)?a.filter(v=>v!==s):[...a,s]}
function outgoing(s:Stop){return <a className="link" href={maps(s)} rel="noreferrer" target="_blank">{s.search?'Search Maps':'Open Maps'} <ArrowUpRight/></a>}
export default function Page(){
 const [state,set]=useState(base),[draft,form]=useState(sample),[view,go]=useState(-2),[cat,filter]=useState(0),[day,onDay]=useState(0),[pin,locate]=useState('dosa'),[busy,wait]=useState(false),[note,say]=useState(''),[exists,resume]=useState(false),[ai,useAI]=useState(false),[preview,choose]=useState(''),[savedOnly,only]=useState(false)
 const [before,stash]=useState<typeof base|null>(null)
 const {p,ids,skip,done,saved,engine,cfg}=state
 const city=areas[cfg.area].name
 const local=(id:string)=>localStop(get(id),cfg.area)
 const [remote,update]=useState<{key:string,analysis:ReturnType<typeof evaluate>}|null>(null)
 const m={cfg,p,ids,skip}
 const payload=JSON.stringify({...m,p:{...p,origin:'Home'},cfg:{...cfg,anchor:'',homeFood:'',homeTravel:'',homeActivity:'',checked:[]}})
 const report=remote?.key===payload?remote.analysis:evaluate(m)
 const total=report.bill.monthly,plan=milestones(m)
 useEffect(()=>{
 if((!exists&&!before)||location.protocol==='file:')return
 const control=new AbortController()
 const timer=setTimeout(async()=>{try{
 const response=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,signal:control.signal})
 if(response.ok){const r=await response.json();if(!control.signal.aborted&&r.analysis)update({key:payload,analysis:r.analysis})}
 }catch{}},350)
 return ()=>{clearTimeout(timer);control.abort()}
 },[payload,exists,before])
 useEffect(()=>{try{const d=JSON.parse(localStorage.getItem(storageKey)||'null');if(d){const parsed=modelSchema.safeParse({...d,cfg:d.cfg||{...setup,rent:Math.min(d.p.fixed,9500)}});if(parsed.success){set({...base,...parsed.data,engine:d.engine==='Gemini'?'Gemini':'local',saved:Array.isArray(d.saved)?d.saved.filter((id:string)=>get(id)):[],done:Array.isArray(d.done)?d.done.filter((x:unknown)=>typeof x==='string'):[]});resume(true)}}}catch{}},[])
 function change(data:Partial<typeof base>){const next={...state,...data};set(next);if(before)return;try{localStorage.setItem(storageKey,JSON.stringify(next));resume(true)}catch{say('Your plan is open but this browser could not save it.')}}
 function show(n:number){go(n);say('');choose('');only(false);window.scrollTo(0,0)}
 function edit(){form(exists||before?p:sample);show(-1)}
 function demo(){
 if(!before)stash(state)
 set({...base,done:[],saved:[],cfg:{...setup,homeFood:'Idli and filter coffee',homeActivity:'Anna Nagar Tower Park',homeTravel:'MTC bus or Chennai Metro'}})
 onDay(0);filter(0);locate('dosa');streets(false);useAI(false);show(0)
 }
 function restorePlan(){if(!before)return;set(before);stash(null);onDay(0);filter(0);locate(before.ids[0]);streets(false);useAI(false);show(exists?0:-2)}
 function explore(i:number){filter(i);show(1)}
 function mapTo(id:string){locate(id);show(2)}
 function budget(){show(4)}
 function pick(id:string,remove=false){
 const s=get(id),old=ids[s.group],next=[...ids];next[s.group]=id
 const diff=spend(p,ids)-spend(p,next)
 change({ids:next,skip:remove?[...skip.filter(v=>v!==id&&v!==old),old]:skip.filter(v=>v!==id),done:done.filter(k=>!k.endsWith(':'+old)&&!k.endsWith(':review'))})
 choose('');say(local(id).name+' added to day '+[2,1,1,3][s.group]+'. '+(diff===0?'Monthly estimate unchanged.':ru(diff)+(diff>0?' less':' more')+' per month.'))
 }
 async function build(profile:Profile,withAI:boolean){
 if(busy)return
 let chosen=initial(profile),method='local';wait(true)
 if(withAI&&location.protocol!=='file:'){try{
 const r=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(profile),signal:AbortSignal.timeout(12000)})
 if(r.ok){const d=await r.json();if(d.engine==='Gemini'){chosen=d.ids;method=d.engine}}
 }catch{}}
 wait(false);change({...base,p:profile,ids:chosen,engine:method,cfg:{...cfg,rent:Math.min(cfg.rent,profile.fixed)}});onDay(0);locate(chosen[0]);show(0)
 if(withAI&&method==='local')say('Gemini is unavailable. Your guide uses the local matching rules and the same city catalogue.')
 }
 function toggle(id:string){change({saved:ticks(saved,id)})}
 const [street,streets]=useState(false)
 function setCfg(patch:Partial<Setup>){change({cfg:{...cfg,...patch}})}
 function apply(patch:Partial<Model>){
 const moved=patch.cfg&&patch.cfg.area!==cfg.area
 change({...patch,done:moved?[]:done.filter(k=>!k.endsWith(':review')&&(!patch.ids||!ids.includes(k.split(':')[1])||patch.ids.includes(k.split(':')[1]))),saved:moved?[]:saved})
 locate((patch.ids||ids)[0]);onDay(0);streets(false);show(0);say('Updated your budget, local guide and 72-hour plan.')
 }
 const active=local(pin)
 function card(s:Stop,compact=false){
 s=localStop(s,cfg.area);const i=s.group,Icon=symbols[i],selected=ids[i]===s.id,delta=(s.price-get(ids[i]).price)*count(p,i)
 const why=[p.food==='Either'?s.tag:p.food===s.tag?'Your usual '+p.food.toLowerCase()+' food':'A different cuisine',p.travel.includes(s.tag)?'One of your preferred modes':'An alternative route',s.tag,p.likes.includes(s.tag)?'One of your interests':'Something new'][i]
 return <article className={'box item tone'+i} key={s.id}>
 <div className="between"><span className="row"><i><Icon/></i><small>{compact?tags[i]:s.tag}</small></span><button className="bare" aria-label={(saved.includes(s.id)?'Unsave ':'Save ')+s.name} aria-pressed={saved.includes(s.id)} onClick={()=>toggle(s.id)}><Bookmark fill={saved.includes(s.id)?'currentColor':'none'}/></button></div>
 <h3>{s.name}</h3><div className="location">{s.area} {s.search?'· Search suggestion':''}</div>
 <p>{why}. {s.why}</p>
 {i!==2&&<div className="price">{s.price?ru(s.price)+' / '+['meal','ride','','visit'][i]:'No spend planned'}{!selected&&delta!==0&&<span className={delta>0?'bad':'good'}>{ru(delta)} {delta>0?'more':'less'}/mo</span>}</div>}
 <div className="row controls">{compact?<button onClick={()=>explore(i)}><Repeat2/> Swap</button>:selected?<span className="pill"><Check/>In plan</span>:<button className="primary" onClick={()=>{choose(s.id);window.scrollTo(0,0)}}>Compare</button>}
 <button onClick={()=>mapTo(s.id)}><MapPin/>Map</button>{!compact&&s.source&&<a href={s.source} target="_blank" rel="noreferrer">Source <ArrowUpRight/></a>}</div></article>
 }
 const q=preview?get(preview):null
 const head=<header className="between"><button className="brand" onClick={()=>before?restorePlan():show(-2)}><span><MapPin/></span>MoveMate</button>
 {view>=0?<nav>{sections.map((s,i)=><button key={s} className={view===i?'on':''} onClick={()=>show(i)}>{s}</button>)}<button onClick={()=>show(15)} className={view>=5?'on':''}>Tools</button></nav>:<span className="route">Chennai <ArrowRight/> Bengaluru</span>}
 {view>=0?<button onClick={edit}><SlidersHorizontal/>Preferences</button>:view===-1?<button onClick={()=>show(exists||before?0:-2)}><ArrowLeft/> Back</button>:exists?<button onClick={()=>show(0)}>My guide <ArrowRight/></button>:<button onClick={edit}>Get started <ArrowRight/></button>}</header>
 const field=(k:'role'|'food'|'diet'|'ritual',label:string,opts:string[])=><label>{label}<select value={draft[k]} onChange={e=>form({...draft,[k]:e.target.value})}>{opts.map(v=><option key={v}>{v}</option>)}</select></label>
 const options=(k:'travel'|'likes',label:string,opts:string[])=><fieldset><legend>{label}</legend><div className="row">{opts.map(v=><button key={v} type="button" aria-pressed={draft[k].includes(v)} className={draft[k].includes(v)?'on':''} onClick={()=>form({...draft,[k]:ticks(draft[k],v)})}>{draft[k].includes(v)&&<Check/>}{v}</button>)}</div></fieldset>
 const num=(k:'budget'|'fixed'|'meals'|'rides'|'outings',label:string,max:number)=><label>{label}<input required type="number" min={k==='budget'?1000:0} max={max} value={draft[k]} placeholder="0" onChange={e=>form({...draft,[k]:Number(e.target.value)})}/></label>
 const finished=plan.flatMap((rows,i)=>rows.filter(([id])=>done.includes(i+':'+id))).length
 const all=plan.flat().length
 const tools=<Tools m={m} report={report} setCfg={setCfg} apply={apply} open={show} explore={explore} tab={view} progress={finished+'/'+all+' tasks'}/>
 const tabs=<div className="row tabs">{groups.map((name,i)=><button className={cat===i&&!savedOnly?'on':''} key={name} onClick={()=>{filter(i);only(false);choose('')}}>{name}</button>)}<button className={savedOnly?'on':''} onClick={()=>{only(true);choose('')}}><Bookmark/>Saved ({saved.length})</button></div>
 return <div className="shell">{head}{before&&<div className="demobar between"><span>Practice mode · Your saved plan stays unchanged</span><div className="row"><button onClick={demo}>Restart demo</button><button onClick={restorePlan}>Exit demo</button></div></div>}<main key={view}>
 {view===-2&&<>
 <div className="hero"><div><span className="eyebrow"><Navigation/> Chennai to Bengaluru</span><h1>New city.<br/><em>Keep your rituals.</em></h1><p>Bring your favourite habits to Bengaluru. Compare neighbourhoods, test a tighter budget and plan your first 72 hours.</p><div className="row">
 <Button className="primary big" onClick={edit}>Plan my move <ArrowRight/></Button>
 <button className="big" onClick={demo}>Try the ₹20,000 demo</button></div></div><Scene/></div>
 <section className="strip">{['Find the essentials','Try your commute','Keep a favourite habit'].map((name,i)=><div key={name}><small>Day 0{i+1}</small><h3>{name}</h3></div>)}</section></>}
 {view===-1&&<form className="form box" onSubmit={e=>{e.preventDefault();if(!draft.origin.trim())return say("Enter your home city.");if(!draft.likes.length||!draft.travel.length){say('Choose at least one interest and one way to travel.');return;}build(draft,ai)}}>
 <small>Bengaluru · Relocation profile</small><h2>What feels like home?</h2><p>Tell us what to keep in your first three days.</p>
 <div className="grid sm:grid-cols-2 gap-4"><label>Moving from<input required maxLength={40} value={draft.origin} onChange={e=>form({...draft,origin:e.target.value})}/></label><label>Moving to<select><option>Bengaluru · {city}</option></select></label>
 {field('role','I’m a',['Student','Professional','Family','Visitor'])}{field('ritual','A habit I want to keep',['Morning walk','Coffee break','Evening game','Reading'])}
 {num('budget','Monthly limit (₹)',1000000)}{num('fixed','Rent and all other spending (₹)',1000000)}
 {field('food','Favourite cuisine',['South Indian','North Indian','Either'])}{field('diet','Diet',['Non-vegetarian','Vegetarian','Flexible'])}</div>
 <p className="hint">Exclude the meals out, local rides and leisure visits counted below from your other spending.</p>
 {options('travel','How would you like to travel?',modes)}{options('likes','What do you like doing?',interests)}
 <details><summary>Monthly routine · {draft.meals} meals out, {draft.rides} rides, {draft.outings} outings</summary><div className="grid sm:grid-cols-3 gap-3 mt-4">{num('meals','Meals out',90)}{num('rides','One-way rides',150)}{num('outings','Outings',40)}</div></details>
 <label className="row consent"><input type="checkbox" checked={ai} onChange={()=>useAI(!ai)}/>Use Gemini to choose from the city catalogue</label>
 <p className="hint">{ai?'If enabled on the server, Google receives these preferences and budget. Local matching takes over if unavailable.':'The planner saves locally and checks costs with the server. Home labels stay on this device.'} {before?'Practice changes disappear when you exit the demo.':exists?'Building again replaces the current checklist and bookmarks.':''}</p>
 {note&&<p className="bad" role="alert">{note}</p>}<Button className="primary big" disabled={busy}>{busy?'Matching your routine…':'Build my guide'} <ArrowRight/></Button></form>}
 {view>=0&&<div className="between heading"><div><small>{p.origin} → Bengaluru · {p.role}</small><h2>{[ 'Your life in '+city,'Explore '+city,'Your local map','Your first 72 hours','Your monthly budget','What if my budget changes?',...labels,'Your move toolkit'][view]}</h2></div><button onClick={budget}><Wallet/><Money amount={p.budget-total}/><ChevronRight/></button></div>}
 {view!==-1&&note&&<div className="notice between" role="status">{note}<button onClick={()=>say('')}>Dismiss</button></div>}
 {view===0&&<>
 <section className="banner"><div><small>From {p.origin} to Bengaluru</small><h2>{p.ritual} → {local(ids[3]).name}</h2><p>{local(ids[3]).why} Start by saving the location of {local(ids[2]).name}.</p><button onClick={()=>show(3)}><CalendarDays/>{finished===all?'All 72-hour tasks complete':'My first 72 hours'} · {finished}/{all}<ArrowRight/></button></div><Scene/></section>
 <div className="summary">
 <button onClick={()=>show(6)}><HeartPulse/><span><small>Lifestyle DNA</small><strong>{report.dna.filter(d=>d.yes).length}/5 familiar</strong></span></button>
 <button onClick={()=>show(9)}><Wallet/><span><small>Move-in month</small><strong>{ru(report.bill.first)}</strong></span></button>
 <button onClick={()=>show(13)}><SlidersHorizontal/><span><small>Conflicts</small><strong>{report.conflicts.length} to review</strong></span></button>
 </div>
 <div className="between notice mt-5"><div><b>Could you keep your routine with ₹5,000 less?</b><div>Simulate rent, cooking and travel before changing your plan.</div></div><button onClick={()=>show(5)}>Test a lower budget <ArrowRight/></button></div>
  <div className="between section"><h3>Four parts of your routine</h3><button onClick={()=>explore(0)}>See alternatives <ArrowRight/></button></div>
 <div className="cards">{ids.map(id=>card(get(id),true))}</div>
 <p className="hint">{engine==='Gemini'?'Gemini selected your starting places.':'Your starting places use local preference matching.'} Compare a commute to see your monthly balance change.</p>{tools}</>}
 {view===1&&<>{tabs}{q&&<section className="compare box"><small>What changes?</small><h3>{local(ids[q.group]).name} → {local(q.id).name}</h3><p>{q.group===2?'Your first stop changes. Hospital and pharmacy checks stay in the plan.':count(p,q.group)+' times a month · '+ru(get(ids[q.group]).price*count(p,q.group))+' → '+ru(q.price*count(p,q.group))}</p><Money amount={p.budget-total-(q.price-get(ids[q.group]).price)*count(p,q.group)}/><div className="row mt-4"><button className="primary" onClick={()=>pick(q.id)}>Use this instead</button><button onClick={()=>choose('')}>Keep original</button></div></section>}
 {!savedOnly&&<div className="between section"><h3>{groups[cat]} near your base</h3><button onClick={()=>{const next=ranked(p,cat,skip).find(s=>s.id!==ids[cat]);if(next)pick(next.id,true)}}><RefreshCw/>Skip current pick</button></div>}
 <div className="cards">{(savedOnly?saved.map(get):ranked(p,cat,skip)).map(s=>card(s))}</div>{savedOnly&&!saved.length&&<p>Bookmark places to compare them here.</p>}
 {cat===0&&<p>Confirm dietary suitability and ingredients directly with the kitchen.</p>}</>}
 {view===2&&<section className="maplayout"><div className="box"><div className="between"><small>{street&&!cfg.area?'Jayanagar metro area':city+' · schematic'}</small>{!cfg.area&&<button onClick={()=>streets(!street)}>{street?'Show categories':'Open street map'}</button>}</div>{street&&!cfg.area?<><iframe title="Jayanagar streets with metro station marker" className="w-full my-4 rounded-xl" height="360" referrerPolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=77.567%2C12.918%2C77.605%2C12.953&layer=mapnik&marker=12.938237%2C77.580076"/><a href="https://www.openstreetmap.org/?mlat=12.938237&mlon=77.580076#map=15/12.938237/77.580076" target="_blank" rel="noreferrer">Metro station · © OpenStreetMap contributors</a></>:<div className="diagram">
 <svg viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 72L530 350M140 -30L235 430M340 -20L292 425M-20 293L540 120M-10 370L520 220" stroke="#fffdf4" strokeWidth="14" fill="none"/><path d="M85 -10L100 150L68 420" fill="none" stroke="#518964" strokeWidth="6" strokeDasharray="11 4"/></svg>
 {['Transport','Lifestyle','Food','Essentials'].map((label,j)=>{const i=[1,3,0,2][j];return <button key={label} className={'marker m'+j+(active.group===i?' on':'')} onClick={()=>locate(ids[i])}><MapPin/>{label}</button>})}</div>}
 <p className="hint">Category markers are illustrative. Open Google Maps for actual locations and directions.</p></div><div className="box"><small>{groups[active.group]}</small><h3>{active.name}</h3><p>{active.area} · {active.why}</p>{outgoing(active)}
 <label className="mt-6">Choose another stop<select value={pin} onChange={e=>locate(e.target.value)}>{places.map(s=><option key={s.id} value={s.id}>{local(s.id).name}</option>)}</select></label>
 <a className="link mt-4" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent((!cfg.area&&(active.id==='metro'||active.id==='bus')?active.area:active.name+' '+active.area)+' Bengaluru')+'&travelmode='+(['walk','park'].includes(active.id)?'walking':'transit')} target="_blank" rel="noreferrer">Get directions <Navigation/></a></div></section>}
 {view===3&&<><div className="between"><p>{finished} of {all} steps complete</p><progress max={all} value={finished}/></div>
 <div className="row tabs">{days.map((_,i)=><button key={i} className={i===day?'on':''} onClick={()=>onDay(i)}>Day {i+1} · {plan[i].filter(([key])=>done.includes(i+':'+key)).length}/{plan[i].length}</button>)}</div>{finished===all&&<section className="notice"><b>Your first 72 hours are complete.</b> You’ve covered daily essentials, a commute and a local activity. <button onClick={()=>{setCfg({week:1});show(11)}}>Start week two</button></section>}<section className="box"><h3>{days[day]}</h3>
 {plan[day].map(([id,action])=>{const k=day+':'+id;return <div key={k} className="between task"><label className="row"><input type="checkbox" checked={done.includes(k)} onChange={()=>change({done:ticks(done,k)})}/><span className={done.includes(k)?'done':''}>{action}<strong>{id==='review'?ru(total)+' planned':id==='base'?city:id==='say'?'Kannada phrases':id==='discover'?'Comfort zone':local(id).name}</strong></span></label><button onClick={()=>id==='review'?budget():id==='base'?show(8):id==='say'?show(12):id==='discover'?show(11):mapTo(id)}>{id==='review'?'Budget':get(id)?'Map':'Open'}<ArrowRight/></button></div>})}
 <button className="primary mt-5" onClick={()=>day<2?onDay(day+1):show(0)}>{day===2?'My guide':'Next day'}<ArrowRight/></button></section></>}
 {view>=5&&tools}
 {view===4&&<div className="box"><h3>{ru(total)} planned out of {ru(p.budget)}</h3><progress value={Math.min(p.budget,total)} max={p.budget}/><div className="task between">Other spending including rent and extra bills <b>{ru(p.fixed+cfg.extras)}</b></div>
 {[0,1,3].map(i=><div className="task between" key={i}><div><strong>{local(ids[i]).name}</strong>{count(p,i)} × {ru(get(ids[i]).price)}</div><button onClick={()=>explore(i)}>{ru(count(p,i)*get(ids[i]).price)}<Repeat2/></button></div>)}
 <p>Only planned meals, rides and leisure visits are added to your other spending. Prices are examples, not live quotes.</p><button onClick={edit}>Edit amounts <SlidersHorizontal/></button><button className="mt-4" onClick={()=>show(9)}>Review move-in costs</button></div>}
 </main><footer className="between"><span>Bengaluru pilot · Estimated costs · Check availability with each provider.</span><div className="row">{view>=0&&<button className="bare" onClick={()=>window.print()}>Print</button>}<a href="https://movemate-envision-sai.coiledshrimp2048.chatgpt.site/classic">MoveMate Classic <ArrowUpRight/></a></div></footer></div>
}
