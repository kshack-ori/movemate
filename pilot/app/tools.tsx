"use client"
import {useState,useEffect} from 'react'
import {ArrowRight,Check,Footprints,House,Languages,MapPin,Volume2,Wallet,SlidersHorizontal,Compass,Heart,CalendarCheck,ShieldAlert,Navigation,ArrowUpRight,ArrowLeft,Bookmark} from 'lucide-react'
import {get,modes,places} from './city'
import {areas,services,preferences,localStop,simulate,evaluate,discoveries,type Model,type Setup} from './logic'
const ru=(n:number)=>'₹'+Math.abs(n).toLocaleString('en-IN')
const cash=(n:number)=>n<0?ru(n)+' over budget':ru(n)+' left'
const toggle=(a:number[],i:number)=>a.includes(i)?a.length>1?a.filter(v=>v!==i):a:[...a,i]
export const labels=['Lifestyle DNA','Find my neighbourhood','15-minute life','Move-in costs','What-if simulator','Comfort zone','Kannada phrases','Preference conflicts','First 72 hours']
const icons=[Heart,House,Footprints,Wallet,SlidersHorizontal,Compass,Languages,ShieldAlert,CalendarCheck]
type Context={m:Model;report:ReturnType<typeof evaluate>;setCfg:(patch:Partial<Setup>)=>void;apply:(patch:Partial<Model>)=>void;open:(n:number)=>void;explore:(n:number)=>void;tab:number;progress:string}
function Amount({title,n,on,max=1000000,min=0}:{title:string;n:number;on:(v:number)=>void;max?:number;min?:number}){
 return <label>{title}<input type="number" value={n} min={min} max={max} onFocus={e=>e.target.select()} onChange={e=>on(Math.min(max,Math.max(min,Math.trunc(Number(e.target.value)||0))))}/></label>
}
function Chips({items,ids,on}:{items:string[];ids:number[];on:(v:number[])=>void}){
 return <div className="row chips">{items.map((t,i)=><button key={t} aria-pressed={ids.includes(i)} className={ids.includes(i)?'on':''} onClick={()=>on(toggle(ids,i))}>{ids.includes(i)&&<Check/>}{t}</button>)}</div>
}
function Phrases(){
 const groups=[
 ['Everyday',['Hello','ನಮಸ್ಕಾರ','Namaskāra'],['Thank you','ಧನ್ಯವಾದಗಳು','Dhanyavādagalu'],['I don’t know Kannada','ನನಗೆ ಕನ್ನಡ ಗೊತ್ತಿಲ್ಲ','Nanage Kannada gottilla'],['Please speak slowly','ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ','Dayaviṭṭu nidhānavāgi mātanāḍi']],
 ['Transport',['Where is the bus stop?','ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?','Bus nildāṇa ellide?'],['Please use the meter','ದಯವಿಟ್ಟು ಮೀಟರ್ ಹಾಕಿ','Dayaviṭṭu mīṭar hāki'],['Please stop here','ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ','Illi nillisi']],
 ['Food',['Is this vegetarian?','ಇದು ಸಸ್ಯಾಹಾರವೇ?','Idu sasyāhāravē?'],['Less spicy, please','ಖಾರ ಕಡಿಮೆ ಮಾಡಿ','Khāra kaḍime māḍi'],['Water, please','ನೀರು ಕೊಡಿ','Nīru koḍi']],
 ['Housing',['How much is the rent?','ಬಾಡಿಗೆ ಎಷ್ಟು?','Bāḍige eṣṭu?'],['Is water included?','ನೀರಿನ ವೆಚ್ಚ ಸೇರಿದೆಯೇ?','Nīrina veccha sēr ideyē?'],['Can I see the room?','ಕೊಠಡಿ ನೋಡಬಹುದೇ?','Koṭhaḍi nōḍabahudē?']],
 ['Shopping',['How much is this?','ಇದು ಎಷ್ಟು?','Idu eṣṭu?'],['Can I pay by UPI?','ಯುಪಿಐ ಮೂಲಕ ಪಾವತಿಸಬಹುದೇ?','UPI mūlaka pāvatisabahudē?'],['Where is the market?','ಮಾರುಕಟ್ಟೆ ಎಲ್ಲಿದೆ?','Mārukaṭṭe ellide?']]
 ] as [string,...string[][]][]
 const [index,choose]=useState(0),[error,warn]=useState(''),[fav,save]=useState<string[]>([])
 useEffect(()=>{try{const v=JSON.parse(localStorage.getItem('mmKn')||'[]');if(Array.isArray(v))save(v)}catch{};window.speechSynthesis?.getVoices();return ()=>window.speechSynthesis?.cancel()},[])
 function speak(line:string){
 const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>/^kn[-_]/i.test(v.lang))
 if(!voice){warn('This browser has no Kannada voice. Select Listen online, then tap the speaker in Google Translate.');return}
 synth.cancel();const msg=new SpeechSynthesisUtterance(line);msg.lang='kn-IN';msg.voice=voice;msg.rate=.8;msg.onerror=()=>warn('Playback unavailable. Use Listen online.');synth.speak(msg);warn('')
 }
 const rows=index===5?groups.flatMap(([, ...phrases])=>phrases).filter(r=>fav.includes(r[1])):groups[index].slice(1) as string[][]
 return <><p>Show the Kannada text or practise with the pronunciation guide. Playback uses your browser’s Kannada voice where installed.</p><div className="row tabs">{[...groups.map(g=>g[0]),'Saved'].map((v,i)=><button key={v} className={i===index?'on':''} onClick={()=>{choose(i);warn('')}}>{v}</button>)}</div>{error&&<p role="status" className="notice">{error}</p>}
 <div className="cards">{rows.map(([en,kn,roman])=><article className="box" key={kn}><div className="between"><b>{en}</b><button className="bare" aria-label="Bookmark phrase" aria-pressed={fav.includes(kn)} onClick={()=>{const f=fav.includes(kn)?fav.filter(x=>x!==kn):[...fav,kn];save(f);try{localStorage.setItem('mmKn',JSON.stringify(f))}catch{}}}><Bookmark fill={fav.includes(kn)?'currentColor':'none'}/></button></div><h3 lang="kn" className="kannada">{kn}</h3><p>{roman}</p><div className="row"><button onClick={()=>speak(kn)}><Volume2/>Listen</button><a target="_blank" rel="noreferrer" className={error?"primary":""} href={'https://translate.google.com/?sl=kn&tl=en&text='+encodeURIComponent(kn)}>Listen online <ArrowUpRight/></a></div></article>)}</div>{!rows.length&&<p>Use the bookmark beside a phrase to keep it here.</p>}</>
}
type Credit={provider:string;providerUri:string}
function Credits({items}:{items:Credit[]}){return <>{items?.map((i,j)=><a key={j} href={i.providerUri?.startsWith('https://')?i.providerUri:undefined} target="_blank" rel="noreferrer">{i.provider}</a>)}</>}
function Walk({m,setCfg}:Context){
 const c=m.cfg,a=areas[c.area]
 const [anchor,set]=useState(''),[line,select]=useState(0),[status,say]=useState(''),[loading,wait]=useState(false),[data,show]=useState<{origin:string;credits:Credit[];results:{name:string;url:string;address:string;minutes:number;credits:Credit[]}[]}|null>(null)
 async function check(){
 wait(true);show(null);say('')
 try{
 if(location.protocol==='file:')throw Error()
 const r=await fetch('/api/walk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({area:c.area,service:line,landmark:anchor}),signal:AbortSignal.timeout(17000)})
 if(!r.ok)throw Error()
 const json=await r.json();if(!json.results.length)throw Error();show(json)
 }catch{say('Live walking times unavailable. Use directions to check the route. Sample times below are unchanged.')}finally{wait(false)}
 }
 return <><div className="box"><small>Walk from a public landmark</small><h3>{a.name} · Bengaluru</h3><p>Enter a campus, station or public building. Check sends this landmark and category to Google Maps when connected. Avoid private addresses.</p><form onSubmit={e=>{e.preventDefault();check()}} className="row">
 <label>Starting point<input required disabled={loading} maxLength={90} placeholder="Station or campus" value={anchor} onChange={e=>{set(e.target.value);show(null);say('')}}/></label>
 <label>Destination<select disabled={loading} value={line} onChange={e=>{select(+e.target.value);show(null);say('')}}>{services.map((s,i)=><option value={i} key={s}>{s}</option>)}</select></label><button className="primary" disabled={!anchor.trim()||loading}>{loading?'Checking…':'Check walk'}</button>
 <a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+encodeURIComponent(anchor+' '+a.name+' Bengaluru')+'&destination='+encodeURIComponent(services[line]+' '+a.name+' Bengaluru')}>Directions <ArrowUpRight/></a></form>
 {status&&<p role="status">{status}</p>}
 {data&&<div className="notice"><b>Google Maps · Walking from {data.origin}</b><Credits items={data.credits}/>{data.results.map((r,i)=><div key={i} className="between task"><div><b>{r.name}</b><div>{r.address}</div><Credits items={r.credits}/></div><a href={r.url?.startsWith('https://')?r.url:undefined} target="_blank" rel="noreferrer">{r.minutes} min · {r.minutes<=15?'Within 15':'Over 15'} <ArrowUpRight/></a></div>)}<p>Walking routes may miss sidewalks or pedestrian paths. Check local conditions.</p></div>}
 </div>
 <div className="between section"><h3>Sample walking times</h3><b>{c.must.filter(i=>a.mins[i]<=15).length} of {c.must.length} priorities within 15 min</b></div>
 <p>These illustrative times compare neighbourhoods. They are independent of the landmark above. Select what matters to your shortlist.</p><Chips items={services} ids={c.must} on={must=>setCfg({must})}/>
 <div className="box">{services.map((s,i)=><div key={s} className="walkrow"><b>{s}</b><div><span style={{width:Math.min(100,a.mins[i]/30*100)+'%',background:a.mins[i]>15?'#c57442':'#427b59'}}/></div><strong>{a.mins[i]} min</strong></div>)}</div></>
}
function Simulator({m,apply,open}:Context){
 const {p,cfg:c,ids}=m
 const [limit,cap]=useState(Math.max(1000,p.budget-5000)),[area,move]=useState(c.area),[meals,eat]=useState(p.meals),[rides,ride]=useState(p.rides),[home,cook]=useState(0),[mode,travel]=useState('')
 const x=simulate(m,limit,meals,rides,home,area,mode),now=evaluate(m).bill.monthly,diff=now-x.sum
 const stop=(id:string,a:number)=>localStop(get(id),a).name
 function reset(){cap(p.budget);move(c.area);eat(p.meals);ride(p.rides);cook(0);travel('')}
 return <><div className="box"><div className="between"><h3>Protect your favourite habit</h3><button onClick={reset}>Reset</button></div><p>Test a tighter budget, a different base or fewer rides. We keep your chosen leisure activity and only compare meals and transport within your preferences.</p>
 <div className="row chips"><button onClick={()=>cap(Math.max(1000,p.budget-5000))}>₹5,000 less</button><button onClick={()=>{eat(Math.floor(p.meals/2));cook(Math.ceil(p.meals/2)*30)}}>Cook half my meals</button><button onClick={()=>{travel('bus');ride(p.rides)}}>Switch to bus</button><button onClick={()=>move(3)}>Shorter sample commute</button></div>
 <div className="grid sm:grid-cols-3 gap-4">
 <Amount title="New monthly limit (₹)" n={limit} min={1000} on={cap}/><label>Neighbourhood<select value={area} onChange={e=>move(+e.target.value)}>{areas.map((a,i)=><option key={a.name} value={i}>{a.name} · {a.commute} min</option>)}</select></label>
 <label>Transport<select value={mode} onChange={e=>travel(e.target.value)}><option value="">Optimise within my preferences</option>{places.filter(s=>s.group===1).map(s=><option key={s.id} value={s.id}>{s.tag}</option>)}</select></label>
 <Amount title="Meals out" n={meals} on={eat} max={90}/><Amount title="Additional groceries (₹)" n={home} on={cook}/><Amount title="One-way rides" n={rides} on={ride} max={150}/></div>
 <p className="hint">Cooking uses ₹30 per replaced meal as a starting estimate. Additional groceries are included in fixed spending when applied. Changing areas resets place bookmarks and location-specific tasks. Commutes and prices are examples.</p></div>
 <div className="grid sm:grid-cols-2 gap-4 my-5">{[now,x.sum].map((n,i)=><div key={i} className={'box '+(i?'sage':'')}><small>{i?'Proposed plan':'Current choices'} · per month</small><h2>{ru(n)}</h2><b>{cash(limit-n)}</b></div>)}</div>
 <div className="box"><h3>{diff===0?'No change to spending':ru(diff)+(diff>0?' saved':' more')+' per month'}</h3>
 <div className="between task"><b>{areas[c.area].name}</b>→ {areas[area].name}</div>
 {ids.map((id,i)=><div className="between task" key={i}><span>{stop(id,c.area)}</span><strong>{x.next[i]===id&&area===c.area?'Kept':'→ '+stop(x.next[i],area)}</strong></div>)}
 <p>{x.over?'The available combinations exceed this limit. Adjust the amounts or travel options.':'The new plan fits your limit. Applying updates the budget, local searches and checklist.'}</p>
 <div className="row"><button className="primary" disabled={!!x.over} onClick={()=>apply({p:{...x.profile,travel:mode?[get(mode).tag,...p.travel.filter(t=>t!==get(mode).tag)]:p.travel},ids:x.next,cfg:{...c,area,rent:area===c.area?c.rent:areas[area].rent}})}>Apply this plan <Check/></button><button onClick={()=>open(0)}>Keep current plan</button></div></div></>
}

export function Tools(ctx:Context){
 const {m,report,tab,setCfg,apply,open,explore,progress}=ctx
 const {cfg:c,p,ids}=m,{results,conflicts,bill,dna}=report,a=areas[c.area],fit=dna.filter(v=>v.yes).length
 const stats=[fit+'/5 familiar',results[0].name,a.mins.filter(x=>x<=15).length+'/6 nearby',ru(bill.first)+' upfront','Compare scenarios','Week '+(c.week+1),'16 phrases',conflicts.length+' to review',progress]
 const t=tab-6
 function fix(s:string){if(s==='priority')return;if(s==='sim')open(5);else if(s==='areas')open(7);else explore(s==='food'?0:s==='transport'?1:3)}
 if(tab===0||tab===15)return <><div className="between section"><h3>Plan your move</h3><small>{a.name} · Sample data</small></div><div className="toolgrid">{labels.map((l,i)=>{const I=icons[i];return <button key={l} className="toolcard" onClick={()=>open(i===8?3:i===4?5:i+6)}><i><I/></i><span>{l}<small>{stats[i]}</small></span><ArrowRight/></button>})}</div></>
 return <><div className="row tabs toolnav"><button onClick={()=>open(15)}><ArrowLeft/>All tools</button>{[0,1,4,7].map(i=><button key={i} className={i===t||tab===5&&i===4?'on':''} onClick={()=>open(i===4?5:i+6)}>{labels[i]}</button>)}</div>
 {tab===5&&<Simulator {...ctx}/>}
 {t===0&&<><div className="box sage"><small>Lifestyle DNA · {p.origin} → {a.name}</small><h2>{fit} of 5 preferences kept</h2><p>Each match counts once. These checks compare your choices with your routine, including spending. Add the names of places or habits you miss to make your comparison personal.</p>
 <div className="grid sm:grid-cols-3 gap-4">{(['homeFood','homeTravel','homeActivity'] as const).map((k,i)=><label key={k}>{['My usual meal','My old commute','My go-to place'][i]}<input maxLength={60} value={c[k]} placeholder={dna[i].from} onChange={e=>setCfg({[k]:e.target.value})}/></label>)}</div></div>
 <div className="box mt-5">{dna.map((d,i)=><div className="dnaRow" key={d.title}><div><small>{d.title} · {p.origin}</small><b>{[c.homeFood,c.homeTravel,c.homeActivity][i]||(i===4?ru(p.budget):d.from)}</b></div><ArrowRight/><div><small>{a.name}</small><b>{i===4?ru(bill.monthly):i<3?localStop(get(ids[[0,1,3][i]]),c.area).name:d.to}</b></div><button onClick={()=>i===4?open(5):explore([0,1,3,3][i])}>{d.yes?'Matched':'Adjust'} <ArrowRight/></button></div>)}</div></>}
 {t===1&&<><div className="box"><h3>Start with the life you want</h3><p>Compare five illustrative Bengaluru profiles. Commute minutes use a sample destination. Lower mismatch count comes first, then your priority score.</p>
 <div className="grid sm:grid-cols-2 gap-4"><Amount title="Rent ceiling (₹)" n={c.cap} on={cap=>setCfg({cap})}/><Amount title="Maximum commute (min)" max={180} n={c.minutes} on={minutes=>setCfg({minutes})}/></div>
 <Chips items={preferences} ids={c.goals} on={goals=>setCfg({goals})}/><button onClick={()=>open(8)}>Set walking priorities <Footprints/></button></div>
 <div className="section"><h3>{results[0].issues.length?'Closest alternatives':'Your strongest matches'}</h3></div><div className="cards">{results.map((r,i)=><article key={r.name} className={'box '+(!i?'sage':'')}><small>#{i+1} · Fit {r.score}/100</small><h3>{r.name}</h3><p>{ru(r.rent)} rent · {r.commute} min commute<br/>{r.quiet}/10 quiet · {r.social}/10 social<br/>{r.near}/{c.must.length} walking priorities met</p><strong>{ru(r.monthly)} / month</strong><p className={r.issues.length?'bad':'good'}>{r.issues.join(' · ')||'Meets all selected constraints'}</p><button disabled={c.area===r.index} onClick={()=>apply({p:{...p,fixed:p.fixed-c.rent+r.rent},cfg:{...c,area:r.index,rent:r.rent}})}>{c.area===r.index?'Current base':'Use this area'}</button></article>)}</div><p className="hint">Changing base replaces the rent and resets location-specific tasks and bookmarks. Outside Jayanagar the guide offers searches instead of named venues.</p></>}
 {t===2&&<Walk {...ctx}/>}
 {t===3&&<><div className="grid sm:grid-cols-2 gap-4"><div className="box sage"><small>First month including deposit</small><h2>{ru(bill.first)}</h2><p>{ru(bill.held)} deposit held · {ru(bill.oneOff)} one-time costs</p></div><div className="box"><small>Recurring monthly spend</small><h2>{ru(bill.monthly)}</h2><p>{cash(p.budget-bill.monthly)} · {ru(c.extras)} additional bills</p></div></div>
 <div className="box mt-5"><h3>Find costs you might have missed</h3><p>Rent is already part of your {ru(p.fixed)} fixed expenses. Adjust the rent portion without changing that total. Enter only expenses you haven’t counted yet.</p>
 <div className="grid sm:grid-cols-2 gap-4">{([['rent','Rent already included (₹)',p.fixed],['deposit','Deposit in months',12],['broker','Broker fee (₹)'],['moving','Travel and moving (₹)'],['setup','Furniture and supplies (₹)'],['extras','Extra monthly bills (₹)']] as const).map(([k,title,max])=><Amount key={k} title={title} n={c[k]} max={max} on={v=>setCfg({[k]:v})}/>)}</div><p>Check for laundry, water, electricity, last-mile rides and delivery fees. The deposit is shown as cash needed, separate from spending. Verify refund terms.</p><button className="primary" onClick={()=>open(5)}>Test my budget <ArrowRight/></button></div></>}
 {t===5&&<><div className="box"><small>Comfort zone</small><h3>How much would you like to explore?</h3><p>Start with familiar routines. Each week adds more local suggestions. Choose your pace below.</p><label>Starting curiosity · {c.comfort}%<input type="range" min="0" max="100" step="5" value={c.comfort} onChange={e=>setCfg({comfort:+e.target.value})}/></label><div className="row tabs">{[0,1,2,3].map(i=><button key={i} className={c.week===i?'on':''} onClick={()=>setCfg({week:i})}>Week {i+1}</button>)}</div><h3>{discoveries(m).filter(r=>r.new).length} {discoveries(m).filter(r=>r.new).length===1?'new experience':'new experiences'} out of 4</h3></div>
 <div className="cards mt-5">{discoveries(m).map((v,i)=>{const id=c.week+'-'+v.label;return <div className="box" key={i}><small>{v.new?'Discover':'Familiar'}</small><h3>{v.label}</h3><div className="row mt-4"><button className={c.checked.includes(id)?'on':''} onClick={()=>setCfg({checked:c.checked.includes(id)?c.checked.filter(k=>k!==id):[...c.checked.slice(-28),id]})}><Check/>{c.checked.includes(id)?'Tried':'Mark tried'}</button>{v.query==='Kannada language classes'?<button onClick={()=>open(12)}>Practise</button>:<a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.query+' '+a.name+' Bengaluru')} target="_blank" rel="noreferrer">Search <MapPin/></a>}</div></div>})}</div></>}
 {t===6&&<Phrases/>}
 {t===7&&<><p>Review competing preferences before changing your plan. The checks use your budget and sample neighbourhood data.</p><div className="grid gap-4">{conflicts.map(v=><div className="box" key={v.text}><h3>{v.text}</h3><div className="row mt-4">{v.action==='priority'?[1,2].map(i=><button key={i} onClick={()=>setCfg({goals:c.goals.filter(j=>j!==(i===1?2:1))})}>Keep {preferences[i].toLowerCase()}</button>):<button onClick={()=>fix(v.action)}>{v.fix} <ArrowRight/></button>}</div></div>)}{!conflicts.length&&<div className="box sage"><h3>No conflicts found in the sample data.</h3><p>Try adjusting rent, walking needs or commute limits to test other scenarios.</p><button onClick={()=>open(7)}>Compare areas</button></div>}</div></>}
 </>
}

