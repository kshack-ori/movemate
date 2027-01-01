const $=id=>document.getElementById(id),root=$('root'),sheet=$('sheet'),icon=n=>icons[n]||'',money=n=>'₹'+Math.abs(n).toLocaleString('en-IN'),esc=v=>String(v??'').replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';'),enc=encodeURIComponent;
const btn=(label,act,style='',sym='')=>`<button type="button" class="${style}" data-act="${esc(act)}">${icon(sym)}${label}</button>`;
const ib=(title,act,sym,style='')=>`<button type="button" title="${title}" aria-label="${title}" class="icon ${style}" data-act="${esc(act)}">${icon(sym)}</button>`;
const link=(label,url,sym='ArrowUpRight')=>`<a class="outline" href="${esc(url)}" rel="noreferrer" target="_blank">${label}${icon(sym)}</a>`;
const brand=`<div class="brand"><b>${icon('MapPin')}</b>MoveMate</div>`;
const scene=`<svg class="scene" viewBox="0 0 520 360" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A green city with a winding path and a metro train">
<defs><g id="tree"><path d="M0 0V-50" stroke="#315e48" stroke-width="6"/><ellipse cy="-66" rx="25" ry="47" fill="currentColor"/><path d="M0 -11V-84m0 30l-12-13m12 30l14-13" fill="none" stroke="#234f39" stroke-width="3"/></g><pattern id="win" width="19" height="23" patternUnits="userSpaceOnUse"><path fill="#f1f1d9" d="M5 3h9v13H5z"/></pattern></defs>
<circle cx="336" cy="147" r="109" fill="#f5ce87"/><path fill="#fffbee" d="M55 99q5-20 25-15a25 25 0 0 1 46 2q20-3 22 13zM389 64q0-12 20-12a23 23 0 0 1 43 0q13-1 20 12z"/>
<path fill="#a5c5aa" d="M30 267V184h65v-47h47v46h44V85h23V68h25v17h20v133h46V124h46v40h75v-50h27V84h36v97h36v149z"/><path fill="#78a687" d="M130 278V162h50v-17h35v125h86V98h61v160h55V132h58v162z"/><path fill="url(#win)" d="M152 161h57v100h-57zM303 115h57v144h-57zM419 143h53v117h-53z"/>
<path fill="#fff1cc" d="M227 265V170l32-28 34 28v95zm142 0v-65h40v65z"/><path fill="#be7549" d="M218 173l41-36 43 36zm140 28 30-22 30 22z"/><path d="M246 258v-48a13 13 0 0 1 26 0v48z" fill="#386e53"/>
<path fill="#65936a" d="M0 301Q120 205 237 253T520 214v146H0z"/><path fill="#b6ce83" d="M0 292q147-54 290 3t230-43v108H0z"/>
<path d="M65 276h455m-350 0v68m143-68v72m137-72v58" stroke="#3e6956" stroke-width="10"/>
<path d="M111 271q6-44 43-44h366v44z" fill="#fcf8e8"/><path d="M123 253q10-21 31-21h17v21z" fill="#215141"/><path d="M183 242h337" stroke="#215141" stroke-width="17" stroke-dasharray="26 7"/><path d="M117 262h403" stroke="#e69357" stroke-width="6"/>
<use href="#tree" x="78" y="312" color="#326c52"/><use href="#tree" x="131" y="328" color="#77a451"/><use href="#tree" x="468" y="343" color="#194b3d"/><path d="M0 323q120-40 220-8t300-11v56H0Z" fill="#487e51"/><path d="M0 343q89-45 265-9t255 1v25H0Z" fill="#2a5c46"/><path fill="#efdeaf" d="M176 360q46-39 162-42-92 13-99 42z"/>
<path d="M122 174Q79 120 79 96a43 43 0 0 1 86 0q0 24-43 78" fill="#184c3b"/><circle cx="122" cy="96" r="17" fill="#f6f6ec"/></svg>`;
const navigation=[['Home','House'],['Matches','Compass'],['City guide','Map'],['My week','CalendarDays'],['Budget','Wallet'],['Saved','Bookmark'],['Ask Mate','MessageCircle'],['Profile','UserRound'],['Emergency','HeartPulse']];
let p=defaults(),draft,local=location.protocol==='file:',liveEnabled=false,cloudAI=false,optIn=false,screen=0,step=0,day=0,cat=1,sort='Fit',queue=Promise.resolve(),toastTimer,sync='',chats=[],busy=false,filter='All',epoch=0;
const key='movemate-v2',dbHeaders={'Content-Type':'application/json'},list=()=>rank(p),current=()=>list().find(a=>a.name===p.selected)||list()[0],city=()=>cities[p.city],zone=()=>current().name+', '+p.city,extra=()=>p.cost.slice(1).reduce((a,b)=>a+b,0);
const map=q=>'https://www.google.com/maps/search/?api=1&query='+enc(q),route=q=>'https://www.google.com/maps/dir/?api=1&origin='+enc(zone())+'&destination='+enc(q)+'&travelmode='+['transit','walking','bicycling','driving'][transport.indexOf(p.mode)];
function toast(msg){clearTimeout(toastTimer);$('toast').textContent=msg;toastTimer=setTimeout(()=>$('toast').textContent='',3600)}
function status(msg){sync=msg;if($('state'))$('state').textContent=msg}
function save(){
 const body=JSON.stringify(p);status('Saving…');
 queue=queue.then(async()=>{if(local)localStorage.setItem(key,body);else if(!(await fetch('/plan',{method:'PUT',headers:dbHeaders,body})).ok)throw Error();
 status(local?'Saved on this device':'Saved to account')}).catch(()=>{status('Unsaved · retry in Profile');toast('Save failed. Your plan is still open. Retry in Profile.')});return queue}
function modal(title,html){sheet.innerHTML=`<div class="between"><h2>${title}</h2>${ib('Close','close','X')}</div>${html}`;if(!sheet.open)sheet.showModal()}
function restore(data){
 if(!data)return defaults();
 const d=defaults();
 if(!Object.keys(cities).includes(data.city))throw Error();
 for(const k of ['city','origin','name','anchor','language'])if(typeof data[k]==='string')d[k]=data[k].slice(0,80);
 for(const [k,values] of Object.entries({role:roles,priority:types,mode:transport,food:foods,pace:['Quiet','Balanced','Social'],habit:habits}))if(values.includes(data[k]))d[k]=data[k];
 if(/^([01]\d|2[0-3]):[0-5]\d$/.test(data.wake))d.wake=data.wake;
 if(/^\d{4}-\d\d-\d\d$/.test(data.start)&&Number.isFinite(Date.parse(data.start)))d.start=data.start;
 if(Number.isInteger(data.budget)&&data.budget>0&&data.budget<=10000000)d.budget=data.budget;
 if(cities[d.city].rows.some(r=>r[0]===data.selected))d.selected=data.selected;
 if(Array.isArray(data.cost)&&data.cost.every(n=>Number.isInteger(n)&&n>=0&&n<=10000000)){
 if(data.cost.length===6)d.cost=data.cost;else if(data.cost.length===4)d.cost=[...data.cost,0,0]}
 d.started=data.started===true;d.access=data.access===true;
 if(!data.version)d.priority=['Familiar food','Green spaces','Social life','Public transport'][data.focus]||types[0];
 for(const [name,v] of Object.entries(data.votes||{}))if(cities[d.city].rows.some(r=>r[0]===name)&&Number.isFinite(v?.value??v))d.votes[name]={value:Math.min(1,Math.max(-1,v?.value??v)),reason:String(v?.reason||'')};
 for(const k of ['saved','done','notes'])if(Array.isArray(data[k]))d[k]=data[k].filter(x=>typeof x==='string').slice(0,120);
 for(const [id,t] of Object.entries(data.custom||{}))if(/^[0-6]-[0-9]$/.test(id)&&typeof t?.title==='string'&&/^\d\d:\d\d$/.test(t.time))d.custom[id]=t;
 return d
}
async function init(){
 try{
 let data;
 if(local){try{data=JSON.parse(localStorage.getItem(key)||localStorage.getItem('mm1')||'null')}catch{status('Storage unavailable')}}
 else{
 const res=await fetch('/plan');
 if(res.status===401){root.innerHTML=`<main class="welcome">${brand}<section class="intro"><div><h1>Feel at home in a new city.</h1><p>Sign in to save your plan across devices.</p><a class="solid" target="_top" href="/signin-with-chatgpt?return_to=%2F">Sign in with ChatGPT</a>${btn('Try offline demo','local')}</div>${scene}</section></main>`;return}
 if(!res.ok)throw Error();data=await res.json();
 try{const flags=await(await fetch('/features')).json();cloudAI=flags.gemini===true;liveEnabled=flags.places===true}catch{}
 }
 p=restore(data);status(local?'On this device':'Signed in');p.started?go(0):welcome()
 }catch{root.innerHTML=`<div class="welcome">${brand}<p>Your saved plan could not be opened. Retry or open a separate device demo.</p>${btn('Retry','retry','solid')}${btn('Device demo','local')}</div>`}
}
function welcome(){
 root.innerHTML=`<main class="welcome fade"><header class="between">${brand}${btn('Explore demo','demo','outline','Compass')}</header>
 <section class="intro"><div><div class="kicker">Your city companion</div><h1>New city.<br>Same you.</h1><p>Bring the parts of home you love into a new neighbourhood, from your morning walk to your favourite meal.</p><div class="actions">${btn('Plan my move','onboard','solid','ArrowRight')}</div><small>Chennai · Bengaluru · Hyderabad</small></div>${scene}</section>
 <div class="three">${[['Compass','Find your neighbourhood','Compare lifestyle fit and monthly costs.'],['Coffee','Keep familiar habits','Find food, local services and ways to get around.'],['CalendarDays','Plan your first week','Turn your preferences into an editable routine.']].map(([i,t,d])=>`<div class="card"><div class="row"><span class="symbol">${icon(i)}</span><h3>${t}</h3></div><p>${d}</p></div>`).join('')}</div><p class="subtle">${local?'Offline mode · Your plan stays in this browser.':'Signed in · Your plan is private to your account.'} Costs and fit ratings use sample data.</p></main>`
}
const select=(label,key,opts)=>`<label>${label}<select name="${key}">${opts.map(v=>`<option ${draft[key]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
const field=(label,key,val,type='text',attr='')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(val)}" ${attr}></label>`;
function wizard(){
 const d=draft;
 const fields=[
 field('First name or nickname','name',d.name,'text','maxlength=28 placeholder="Optional"')+select('I’m moving as a','role',roles)+field('Moving from','origin',d.origin,'text','required maxlength=55')+select('Moving to','city',Object.keys(cities))+field('First day','start',d.start,'date','required min="2000-01-01" max="2099-12-31"')+field('Monthly budget (₹)','budget',d.budget,'number','min=1000 max=10000000 required'),
 select('My top priority','priority',types)+select('Neighbourhood pace','pace',['Quiet','Balanced','Social'])+select('Food preference','food',foods)+select('How I get around','mode',transport)+field('Language I speak','language',d.language,'text','maxlength=30 required')+field('Campus or workplace (optional)','anchor',d.anchor,'text','maxlength=70 placeholder="Public landmark only"'),
 field('I wake up at','wake',d.wake,'time','required')+select('A habit I want to keep','habit',habits)+`<label class="row"><input type="checkbox" name="access" ${d.access?'checked':''}>Look for step-free options</label>`
 ];
 root.innerHTML=`<main class="welcome fade"><div class="between">${brand}${btn('Cancel','cancel')}</div><section class="card wizard"><div class="kicker">Step ${step+1} of 3</div><progress max="3" value="${step+1}"></progress><h1 class="space">${['Where are you moving?','What feels like home?','Shape your day'][step]}</h1><p>${['Start with your destination and spending limit.','These choices guide your shortlist and local searches.','Your wake time and daily habit shape your first week.'][step]}</p><form id="wizard"><div class="two">${fields[step]}</div>${step===2?`<div class="light card space"><h3>${esc(d.origin)} → ${d.city}</h3><p>${d.role} · ${d.priority} · ${d.food} · ${d.mode}</p>${money(d.budget)} per month</div><p class="subtle">${d.city!==p.city&&p.started?'Changing city will reset the current shortlist, custom routine, notes and saved places. ':''}${local?'This browser stores your plan.':'Your account stores your plan.'} No precise location required.</p>`:''}<div class="between">${btn('Back','back','','ChevronLeft')}<button class="solid">${step===2?'Build my plan':'Continue'} ${icon('ArrowRight')}</button></div></form></section></main>`;scrollTo(0,0)
}
function collect(form){
 const f=new FormData(form);for(const [k,v] of f)draft[k]=k==='budget'?+v:v.trim();
 if(step===2)draft.access=f.has('access')
}
function finish(){
 if(p.city!==draft.city)Object.assign(draft,{votes:{},selected:'',custom:{},done:[],notes:[],saved:[]});
 p=draft;p.started=true;day=0;chats=[];epoch++;optIn=false;busy=false;sort='Fit';filter='All';save();go(0)
}
function go(i){
 screen=i;sheet.close();render();window.scrollTo(0,0)
}
function nav(i,mobile=false){const [label,sym]=navigation[i];return btn(mobile?['Home','Matches','Guide','Week','','','Ask'][i]:label,'go:'+i,screen===i?'active':'',sym)}
function render(){
 root.innerHTML=`<div class="wrap"><aside>${brand}${navigation.map((_,i)=>nav(i)).join('')}<small class="bottom" id="state">${sync}</small></aside>
 <main class="main"><header class="between bar"><span class="mobile">${brand}</span><div class="row desktop">${icon('MapPin')}<b>${p.city}</b>${btn('Change city','onboard','','ChevronRight')}</div><div class="actions">${ib('Saved places','go:5','Bookmark')}${btn(esc((p.name||p.role).slice(0,1).toUpperCase()),'go:7','avatar')}${ib('All sections','menu','Menu','mobile')}</div></header><div class="fade">${[home,matches,guide,week,budget,saved,assistant,profile,emergency][screen]()}</div>
 <footer class="subtle">Sample rents and ratings · Check real prices and availability before deciding. ${btn('Sources & privacy','trust')}</footer></main>
 <nav class="mobile mobileNav">${[0,1,2,3,6].map(i=>nav(i,true)).join('')}</nav></div>`;
 if($('chat'))$('chat').scrollTop=$('chat').scrollHeight
}
const title=(t,d)=>`<h1>${t}</h1><p>${d}</p>`,section=(t,more='')=>`<div class="between section"><h2>${t}</h2>${more}</div>`;
const savedButton=n=>ib(p.saved.includes(n)?'Remove from saved':'Save '+esc(n),'save:'+n,'Bookmark',p.saved.includes(n)?'booked light':'outline');
const balance=n=>`<span class="${n<0?'warning':''}">${money(n)} ${n<0?'over budget':'left'}</span>`;
function areaCard(a){
 const {name,r,score,rent,left}=a;
 return `<article class="card"><div class="between"><span class="pill">${score}% fit</span>${savedButton(name)}</div><h2 class="space">${name}</h2><p>${types[types.indexOf(p.priority)]} · ${r[2+types.indexOf(p.priority)]}/10<br>${money(rent)} rent · ${balance(left)}</p><div class="actions">${btn('Details','area:'+name,'outline')}${btn(p.selected===name?'Chosen ✓':'Choose','pick:'+name,'solid')}${btn(a.skipped?'Undo skip':'Skip',a.skipped?'undo:'+name:'skip:'+name)}</div></article>`
}
function home(){
 const a=current(),done=tasks(day).filter(t=>p.done.includes(t.id)).length;
 return `<section class="hero"><div><div class="kicker">${p.role} · ${p.city}</div><h1>${city().hello}${p.name?', '+esc(p.name):''}!</h1><p>${p.selected?'Your base is':'Your top match is'} <b>${a.name}</b>. Keep your ${p.habit.toLowerCase()} and explore ${esc(a.r[8])} this week.</p>${btn('Explore my matches','go:1','solid','Compass')}</div>${scene}</section>
 ${section('Your first week',btn('View routine','go:3','','ArrowRight'))}
 <div class="two"><div class="card"><div class="between"><span class="pill">Day ${day+1} of 7</span><small>${done} of ${tasks(day).length} complete</small></div><h2 class="space">${days[day]}</h2><p>${esc(tasks(day).find(t=>!p.done.includes(t.id))?.title||'All done for today')}</p><progress value="${done}" max="${tasks(day).length}"></progress></div>
 <div class="card dark"><div class="between"><span>Monthly budget</span>${icon('Wallet')}</div><div class="price">${money(a.left)} ${a.left<0?'over budget':'left'}</div><p>${money(a.rent+extra())} planned out of ${money(p.budget)}</p>${btn('Review budget','go:4')}</div></div>
 ${section('Around '+a.name,btn('All services','go:2','','ArrowRight'))}
 <div class="two compact">${[1,2,p.role==='Student'?4:p.role==='Professional'?5:6,3].map(categoryBtn).join('')}</div>
 ${section('Your shortlist',btn('Compare all','go:1','','ArrowRight'))}<div class="three">${list().filter(a=>!a.skipped).slice(0,3).map(areaCard).join('')||btn('Review skipped areas','go:1','outline')}</div>`
}
function matches(){
 let rows=list();if(sort==='Rent')rows.sort((a,b)=>a.rent-b.rent);
 if(filter==='Affordable')rows=rows.filter(a=>a.left>=0);if(filter==='Shortlist')rows=rows.filter(a=>!a.skipped);
 return title('Neighbourhood matches',p.city+' · '+p.priority+' · '+p.mode)+`<div class="between"><div class="links">${['All','Affordable','Shortlist'].map(f=>btn(f,'filter:'+f,filter===f?'active':'')).join('')}</div>${btn('Sort by '+(sort==='Fit'?'rent':'fit'),'sort','outline','SlidersHorizontal')}</div><div class="subtle">${Object.values(p.votes).some(v=>v.reason)?'Adjusted from feedback · '+[...new Set(Object.values(p.votes).map(v=>esc(v.reason)).filter(Boolean))].join(', '):'Choose an area to set your base. Skip or rate one to refine the ranking.'}</div><div class="grid">${rows.map(areaCard).join('')||'<p>No results. Adjust your budget or filters.</p>'}</div>`
}
function details(name){
 const a=list().find(x=>x.name===name),vote=p.votes[name];
 modal(name,`<div class="between"><span class="pill">${a.score}% lifestyle fit</span>${savedButton(name)}</div><p>${money(a.rent)} monthly rent · ${balance(a.left)}<br>Explore ${a.r[8]}.</p>${types.map((v,i)=>`<div class="between"><small>${v}</small><b>${a.r[i+2]}/10</b></div><progress value="${a.r[i+2]}" max="10"></progress>`).join('')}<p>Fit combines your priorities, budget, saved areas and feedback. Ratings are illustrative.</p><div class="actions">${link('Map',map(name+', '+p.city))}${p.anchor?link('Commute',route(p.anchor+', '+p.city).replace(enc(zone()),enc(name+', '+p.city))):''}${btn('Choose area','pick:'+name,'solid')}</div><h3 class="space">Rate your fit</h3><div class="actions">${[1,2,3,4,5].map(n=>btn(n,'rate:'+name+':'+n,vote?.rating===n?'active':'','Star')).join('')}</div>`)
}
const categoryBtn=i=>btn(`<span class="symbol">${icon(symbols[i])}</span>${categories[i]}${icon('ChevronRight')}`,'cat:'+i,'category');
function optionsFor(i){
 const a=current(),food=p.food==='Local specialities'?city().dish:p.food+' restaurants',place=a.r[8];
 return [
 [[p.role==='Student'?'Student hostels':'Shared apartments','Ask what the deposit covers and which utilities are extra.'],['Rental properties','Compare total monthly costs and visit before paying.'],['Short stay accommodation','Check cancellation terms and travel time.']],
 [[food,'Start with a meal that feels like home. Confirm ingredients with the kitchen.'],[city().dish,'Try a local favourite. Check that it fits your diet.'],['Grocery stores','Find ingredients for a familiar recipe.']],
 [[p.mode==='Public transport'?'Metro stations':p.mode==='Cycling'?'Bicycle shops':p.mode==='Car'?'Parking':'Pedestrian paths','Check the route at your usual departure time.'],['Bus stops','Check current service with the operator.'],['Railway stations','Compare the full journey including the last mile.']],
 [['Hospitals','Confirm the required services directly. For emergencies in India call 112.'],['Pharmacies','Check opening hours before travelling.'],['Clinics','Contact the clinic to confirm availability.']],
 [['Libraries','Look up membership and study hours.'],['Colleges','Check campus access and admissions directly.'],['Bookshops','Explore nearby study resources.']],
 [['Coworking spaces','Ask about day passes and Wi-Fi.'],['Business parks','Test the commute before choosing housing.'],['Career centres','Verify opportunities with the employer.']],
 [[place,'Start your weekend here. Verify opening times and entry rules.'],[city().culture.split(' ').slice(1).join(' '),city().culture+'.'],['Community centres','Look for a local group or weekend activity.']],
 [['Supermarkets','Stock up on basics.'],['Laundry services','Check collection and delivery windows.'],['Mobile network stores','Check plans and identification requirements.']]
 ][i].map(([t,d],j)=>({t,d,q:t+(p.access?' wheelchair accessible':'')+' '+(i===6&&j<2?p.city:zone())}))
}
async function livePlaces(query){
 modal('Nearby results','<p id="live">Checking Google Maps…</p>');
 const live=$('live');
 try{
 const r=await fetch('/places',{method:'POST',headers:dbHeaders,body:JSON.stringify({query}),signal:AbortSignal.timeout(14000)});
 if(!r.ok)throw Error();
 const data=await r.json(),urls=(label,url)=>/^https:\/\//.test(url)?link(esc(label),url):esc(label);
 if(!live.isConnected)return;
 live.outerHTML='<div class="stack"><b>Google Maps</b>'+ (data.places.map(x=>'<div class="eyeline"><h3>'+esc(x.name)+'</h3><p>'+esc(x.address)+'</p>'+urls('Open in Google Maps',x.url)+x.credits.map(c=>urls(c.provider||'Attribution',c.providerUri)).join('')+'</div>').join('')||'<p>No results for this search.</p>')+'</div>';
 }catch{live.innerHTML='Live results unavailable. '+link('Open Google Maps',map(query))}
}
function suggestion(o){
 return `<article class="card"><div class="between"><span class="pill">Map search</span>${savedButton(o.q)}</div><h3>${esc(o.t)}</h3><p>${esc(o.d)}</p><div class="actions">${liveEnabled?btn('Live results','live:'+o.q,'solid','Search'):link('Find nearby',map(o.q),'MapPin')}${link('Directions',route(o.q),'Navigation')}</div></article>`
}
function guide(){
 return title('City guide',zone()+' · '+esc(p.mode))+`<div class="two compact">${categories.map((_,i)=>categoryBtn(i)).join('')}</div>
 <div id="results">${section(categories[cat],btn('Emergency','go:8','danger','HeartPulse'))}</div>
 ${cat===2?`<div class="card space"><h3>Plan your journey</h3><p>From ${zone()} by ${p.mode.toLowerCase()}</p><form id="route" class="compose"><input name="to" required maxlength="100" placeholder="Destination landmark" aria-label="Destination" value="${esc(p.anchor)}"><button class="solid">Route ${icon('ArrowUpRight')}</button></form><div class="space">${link('Official metro information',city().metro)}</div></div>`:''}
 ${cat===6?`<div class="card light"><h3>${city().hello}!</h3><p>A greeting in ${city().language}. ${esc(p.language)===city().language?'Try it when meeting a neighbour.':'If you usually speak '+esc(p.language)+', start with this greeting and ask which language works for both of you.'}</p></div>`:''}
 <p class="subtle">${liveEnabled?'Live results send the displayed search and area to Google Maps.':'These searches open Google Maps.'} Check current details there. ${p.access?'Step-free search enabled. Confirm access with the venue.':''}</p><div class="grid">${optionsFor(cat).map(suggestion).join('')}</div>
 ${section('Local tips') }<p>Record advice from someone you trust. These notes are private.</p><form id="note" class="compose"><input name="tip" aria-label="Local tip" maxlength=160 required placeholder="Add a tip and who shared it"><button class="solid">Add</button></form>${p.notes.map((n,i)=>`<div class="between card space">${esc(n)}${ib('Remove tip','delnote:'+i,'Trash2')}</div>`).join('')}`
}
function saved(){
 return title('Saved places','Your neighbourhoods and map searches in '+p.city)+`<div class="grid">${p.saved.map(n=>{let a=list().find(x=>x.name===n);return a?areaCard(a):suggestion({q:n,t:n,d:'Saved search · Google Maps'})}).join('')||`<div class="card"><h2>Start a shortlist</h2><p>Use the bookmark icon on any match or map search.</p>${btn('Find places','go:2','solid')}</div>`}</div>`
}
function tasks(d){
 const a=current(),shift=p.role==='Student'?'Study or attend classes':p.role==='Professional'?'Work session':'Explore a local landmark';
 const focus=['Find groceries near '+a.name,'Try '+(p.food===foods[6]?city().dish:p.food+' food'),'Test your route to '+(p.anchor||'a local landmark'),p.role==='Student'?'Visit a library':p.role==='Professional'?'Find a coworking space':'Find a local community group','Locate a clinic and pharmacy','Explore '+a.r[8],'Review your spending and rate '+a.name][d];
 const base=[p.habit==='Evening sports'?'Breakfast and planning':p.habit,d>4?'Slow morning near '+a.name:shift,'Lunch · '+p.food,focus,p.habit==='Evening sports'?p.habit:'Review tomorrow’s plans'];
 const [h,m]=p.wake.split(':').map(Number);let ret=[];
 for(let j=0;j<10;j++){
 const id=d+'-'+j,mins=h*60+m+[0,90,330,555,720][j],t=p.custom[id];
 if(t?.deleted||(!t&&j>=5))continue;
 ret.push({id,title:t?t.title:base[j],time:t?t.time:String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0'),cat:!t&&j===3?[7,1,2,p.role==='Student'?4:p.role==='Professional'?5:6,3,6,-1][d]:null})
 }
 return ret.sort((a,b)=>a.time.localeCompare(b.time))
}
function week(){
 const rows=tasks(day),count=rows.filter(r=>p.done.includes(r.id)).length;
 return title('My first week',current().name+' · '+p.role+' routine')+`<div class="links">${days.map((_,i)=>{let date=new Date(p.start+'T12:00');date.setDate(date.getDate()+i);return btn('Day '+(i+1)+' · '+date.toLocaleDateString('en-IN',{day:'numeric',month:'short'}),'day:'+i,i===day?'active':'')}).join('')}</div><section class="card"><div class="between"><h2>${days[day]}</h2>${btn('Add task','addtask','outline','Plus')}</div><p>${count} of ${rows.length} complete</p><progress value="${count}" max="${rows.length||1}"></progress>${rows.map(t=>`<div class="timeline eyeline"><input type=checkbox aria-label="Complete ${esc(t.title)}" data-done="${t.id}" ${p.done.includes(t.id)?'checked':''}><small>${t.time}</small><div class="${p.done.includes(t.id)?'complete':''}">${esc(t.title)}${t.cat!=null?btn('Open',t.cat===-1?'go:4':'cat:'+t.cat,'','ArrowUpRight'):''}</div>${ib('Edit task','task:'+t.id,'Pencil')}</div>`).join('')}</section><div class="actions space">${btn('Download calendar','calendar','outline','Download')}${btn('Adjust routine','onboard','','SlidersHorizontal')}</div>`
}
function taskEditor(id){
 const rows=tasks(day),r=rows.find(t=>t.id===id);
 if(!id)id=Array.from({length:10},(_,i)=>day+'-'+i).find(k=>!rows.some(t=>t.id===k));
 if(!id)return toast('You can plan up to 10 tasks each day.');
 modal(r?'Edit task':'Add task',`<form class="stack" id="task" data-id="${id}">${field('Activity','activity',r?.title||'','text','required maxlength=90')}${field('Time','time',r?.time||'16:00','time','required')}<div class="between"><button class="solid">Save task</button>${r?btn('Remove','remove:'+id,'danger'):''}</div></form>`)
}
function download(name,type,body){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function calendar(){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MoveMate//City Planner//EN'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 days.forEach((_,i)=>{let d=new Date(p.start+'T12:00');d.setDate(d.getDate()+i);const date=d.toLocaleDateString('sv-SE').replaceAll('-','');
 for(const t of tasks(i))lines.push('BEGIN:VEVENT','UID:'+date+'-'+t.id+'@movemate','DTSTAMP:'+stamp,'DTSTART:'+date+'T'+t.time.replace(':','')+'00','DURATION:PT30M','SUMMARY:'+t.title.replace(/[\r\n]/g,' ').replace(/([,;\\])/g,'\\$1'),'END:VEVENT')});
 download('MoveMate-week.ics','text/calendar',lines.concat('END:VCALENDAR','').join('\r\n'))
}
function budget(){
 let a=current();
 return title('Monthly budget',a.name+' · '+p.city)+`<div class="two"><form id="budget" class="card stack">${field('Monthly limit (₹)','limit',p.budget,'number','min=1000 max=10000000 required')}<div class="two compact">${buckets.map((name,i)=>field(name+' (₹)','c'+i,i?p.cost[i]:a.rent,'number','min=0 max=10000000 required')).join('')}</div><small>Saving sets ${a.name} as your base and applies your rent estimate to that area.</small><button class="solid">Save budget</button></form><section class="card" id="budgetView">${breakdown(p.budget,[a.rent,...p.cost.slice(1)])}</section></div>`
}
function breakdown(limit,n){
 const sum=n.reduce((a,b)=>a+b,0),percent=Math.round(sum/Math.max(limit,1)*100);
 return `<div class="between"><div><h2>${balance(limit-sum)}</h2><p>${money(sum)} planned</p></div><div class="ring" style="background:conic-gradient(${sum>limit?'#c76e50':'#528462'} ${Math.min(percent,100)}%,#edf0e6 0)"><b>${percent>999?'999+':percent}%</b></div></div>${n.map((v,i)=>`<div class="between eyeline">${buckets[i]}<b>${money(v)}</b></div>`).join('')}${sum>limit?btn('Compare lower rents','cheaper','light space','Compass'):''}`
}
function profile(){
 return title('My profile','Your preferences shape the recommendations you see.')+`<div class="two"><section class="card"><h2>${esc(p.name||p.role)}</h2><p>${esc(p.origin)} → ${p.city}</p>${[['Role',p.role],['Priority',p.priority],['Food',p.food],['Daily habit',p.habit],['Travel',p.mode],['Wake time',p.wake],['Language',p.language],['Step-free search',p.access?'On':'Off']].map(([k,v])=>`<div class="between eyeline">${k}<b>${esc(v)}</b></div>`).join('')}${btn('Edit profile','onboard','solid space','Pencil')}</section><div class="stack"><section class="card"><h2>Privacy and memory</h2><p>${local?'This device stores this plan.':'This plan is tied to your signed-in account.'} ${esc(sync)}.</p><div class="stack">${btn('Sources & privacy','trust','outline','ShieldCheck')}${btn('Retry save','saveagain','outline','RefreshCw')}${btn('Export plan','export','outline','Download')}${btn('Clear feedback','resetvotes','light')}${btn('Delete my plan','delete','danger','Trash2')}${local?'':'<a href="/signout-with-chatgpt?return_to=%2F" target="_top">Sign out</a>'}</div></section>${btn('Emergency contacts','go:8','danger','Phone')}</div></div>`
}
function emergency(){
 return title('Emergency help','India · '+p.city)+`<section class="card"><h2>Emergency response</h2><p>For immediate help in India, call 112. MoveMate cannot dispatch help or share your location.</p><div class="actions"><a class="danger" href="tel:112">${icon('Phone')} Call 112</a>${link('Ministry of Home Affairs','https://mha.gov.in/nirbhayaerss-section')}</div></section>${section('Search near '+current().name)}<p>Searches use your selected area, not your current location. Check results directly.</p><div class="actions">${['Hospitals','Police stations','Pharmacies'].map(q=>link(q,map(q+' '+zone()),'MapPin')).join('')}</div>`
}
function assistant(){
 return title('Ask Mate','Planning help for '+zone())+`<div class="card"><div class="between"><span class="pill">${optIn?'Gemini enabled':'Local guide'}</span>${cloudAI?btn(optIn?'Use local guide':'Enable Gemini','ai','outline','Sparkles'):''}${btn('Clear chat','clear')}</div><div class="stack" id="chat"><div class="bubble">What would make ${p.city} feel more like home? Ask about food, your budget, daily routine or neighbourhoods.</div>${chats.map(([role,msg])=>`<div class="bubble ${role==='You'?'mine':''}"><b>${role}</b><br>${esc(msg)}</div>`).join('')}${busy?'<p>Checking your plan…</p>':''}</div><div class="links">${['Why this area?','Can I save more?','Find familiar food','Plan my weekend','How do I commute?'].map((q,i)=>btn(q,'prompt:'+i)).join('')}</div><form id="ask" class="compose"><input name="q" aria-label="Question" placeholder="Ask about your move…" required maxlength="500"><button aria-label="Send question" class="solid" ${busy?'disabled':''}>${icon('Send')}</button></form><p class="subtle">${optIn?'Google receives your question and planning summary. Verify AI suggestions.':'Local answers use your plan and supported topics.'} Chat is temporary. Leave out sensitive details.</p></div>`
}
function answer(q){
 const a=current(),cheap=list().sort((x,y)=>x.rent-y.rent)[0],food=optionsFor(1)[0].t;
 if(/emergency|ambulance|police|urgent/i.test(q))return 'In India, call 112 for emergency help. MoveMate cannot contact emergency services.';
 if(/hospital|pharmac|clinic|doctor|health/i.test(q))return 'Open City guide → Healthcare to search near '+zone()+'. Confirm services with the provider. For emergencies in India call 112.';
 if(/save|budget|cost|rent|cheap|money|afford|left|expenses/i.test(q))return money(a.left)+(a.left<0?' over your budget':' left each month')+' with '+money(a.rent)+' for rent and '+money(extra())+' for other expenses. '+cheap.name+' has the lowest planned rent at '+money(cheap.rent)+'. '+(a.rent>cheap.rent?'Switching would free up '+money(a.rent-cheap.rent)+' per month. ':'')+'These are estimates.';
 if(/food|eat|breakfast|meal|restaurant|cafe|dinner|lunch/i.test(q))return 'Search for '+food+' near '+a.name+' under City guide → Food. For a local option, explore '+city().dish+' and confirm ingredients before ordering.';
 if(/travel|metro|train|bus|transport|route|commute/i.test(q))return 'Your travel preference is '+p.mode+'. Open City guide → Transport and check your route from '+a.name+' to '+(p.anchor||'your destination')+'. Allow '+money(p.cost[2])+' per month in your current plan.';
 if(/weekend|culture|explore|visit/i.test(q))return 'On day six, explore '+a.r[8]+'. '+city().culture+'. Check entry times before leaving.';
 if(/routine|morning|day|schedule|week|plan/i.test(q))return tasks(day).map(t=>t.time+'  '+t.title).join('\n')||'Add a task under My week.';
 if(/area|neighbo|why|best|match|housing|stay|live|quiet|crowd/i.test(q)){let b=list()[0];return b.name+' ranks first at '+b.score+'% fit. It scores '+b.r[types.indexOf(p.priority)+2]+'/10 for '+p.priority.toLowerCase()+' and '+(b.left<0?'is over':'fits')+' your sample budget. '+(p.selected&&p.selected!==b.name?'You chose '+a.name+'. ':'')+'Skip a crowded place to give quiet streets more weight.'}
 if(/language|hello|speak/i.test(q))return 'Try “'+city().hello+'” as a greeting in '+city().language+'.';
 return 'I can help with neighbourhood fit, monthly costs, travel, food, routines and weekend plans. Try “Why this area?”'
}
async function ask(q){
 q=q.trim();if(!q||busy)return;
 chats.push(['You',q]);let token=epoch;if(chats.length>39)chats.splice(0,2);
 if(optIn&&!/emergency|ambulance|police|urgent|hospital|clinic|medical/i.test(q)){
 busy=true;render();
 try{
 const context=JSON.stringify({city:p.city,base:current().name,role:p.role,priority:p.priority,food:p.food,travel:p.mode,monthlyLimit:p.budget,exampleCosts:[current().rent,...p.cost.slice(1)],categories:buckets,topThree:list().slice(0,3).map(a=>[a.name,a.score,a.left]),wake:p.wake,habit:p.habit});
 const res=await fetch('/ask',{method:'POST',headers:dbHeaders,body:JSON.stringify({context,question:q}),signal:AbortSignal.timeout(30000)});
 const result=await res.json();if(!res.ok||!result.answer)throw Error();
 if(token!==epoch)return;chats.push(['Gemini',result.answer])
 }catch{if(token!==epoch)return;chats.push(['Local guide · Gemini unavailable',answer(q)])}
 busy=false
 }else chats.push(['Local guide',answer(q)]);
 if(screen===6){render();$('ask').elements.q.focus()}
}
async function erase(){
 sheet.close();await queue;
 try{
 if(local){localStorage.removeItem(key);localStorage.removeItem('mm1')}
 else if(!(await fetch('/plan',{method:'DELETE',headers:dbHeaders})).ok)throw Error();
 p=defaults();day=0;chats=[];epoch++;busy=false;optIn=false;welcome();toast('Plan deleted')
 }catch{toast('Could not delete your plan. Retry in Profile.')}
}
function change(){sheet.close();save();render()}
function act(s){
 const [op,v,x]=s.split(':');
 if(op==='go')return go(+v);
 if(op==='close')return sheet.close();
 if(op==='retry')return init();
 if(op==='local'){local=true;return init()}
 if(op==='demo'){draft=defaults();draft.name='Alex';return finish()}
 if(op==='onboard'){draft=structuredClone(p);step=0;return wizard()}
 if(op==='confirmcity')return finish();
 if(op==='cancel')return p.started?go(0):welcome();
 if(op==='back'){if(!step)return act('cancel');if(!$('wizard').reportValidity())return;collect($('wizard'));step--;return wizard()}
 if(op==='menu')return modal('MoveMate','<div class="stack">'+navigation.map((_,i)=>nav(i)).join('')+'</div>');
 if(op==='live')return livePlaces(s.slice(5));
 if(op==='area')return details(v);
 if(op==='pick'){
 const a=list().find(a=>a.name===v);p.selected=v;p.cost[0]=a.rent;
 if(a.skipped)delete p.votes[v];save();go(0);return toast(v+' is now your base')
 }
 if(op==='save'){const n=s.slice(5);if(p.saved.length>=80&&!p.saved.includes(n))return toast('Remove an older bookmark before adding more.');p.saved=p.saved.includes(n)?p.saved.filter(m=>m!==n):[...p.saved,n];const open=sheet.open;change();if(open)details(n);return toast(p.saved.includes(n)?'Saved':'Removed from saved')}
 if(op==='skip')return modal('Skip '+v+'?',`<p>What should MoveMate change? ${p.selected===v?'Skipping clears this selected base.':''}</p><div class="stack">${['Too crowded','Too expensive','Hard to reach','Other'].map(r=>btn(r,'reason:'+v+':'+r,'outline')).join('')}</div>`);
 if(op==='reason'){if(p.selected===v)p.selected='';p.votes[v]={value:-1,reason:x};change();return toast('Updated shortlist · '+list()[0].name+' ranks first')}
 if(op==='rate'){p.votes[v]={value:(+x-3)/2,rating:+x};change();return toast('Rating saved')}
 if(op==='undo'){delete p.votes[v];return change()}
 if(op==='filter'){filter=v;return render()}
 if(op==='sort'){sort=sort==='Fit'?'Rent':'Fit';return render()}
 if(op==='cheaper'){sort='Rent';filter='All';return go(1)}
 if(op==='cat'){cat=+v;go(2);return $('results').scrollIntoView({block:'start'})}
 if(op==='delnote'){p.notes.splice(+v,1);return change()}
 if(op==='day'){day=+v;render();return document.querySelector('.links .active').scrollIntoView({block:'nearest',inline:'center'})}
 if(op==='addtask'||op==='task')return taskEditor(v);
 if(op==='remove'){p.custom[v]={deleted:true,time:'00:00',title:''};p.done=p.done.filter(id=>id!==v);return change()}
 if(op==='calendar')return calendar();
 if(op==='export')return download('MoveMate-plan.json','application/json',JSON.stringify(p,null,2));
 if(op==='saveagain')return save();
 if(op==='delete')return modal('Delete your plan?',`<p>This removes your profile, budget, week, favourites and feedback from ${local?'this browser':'your account'}. This cannot be undone.</p>${btn('Cancel','close','outline')}${btn('Delete permanently','erase','danger')}`);
 if(op==='erase')return erase();
 if(op==='resetvotes'){p.votes={};change();return toast('Feedback cleared')}
 if(op==='trust')return modal('Sources & privacy',`<p>Neighbourhood attributes and shared rents are illustrative examples. Your preferences, budget and ratings adjust fit scores. They are not probabilities or verified property listings.</p><p>Maps and directions open Google Maps with the displayed search or route. Live results, when enabled, send the search terms and area to Google only when requested. No GPS is collected. Check prices, hours and accessibility with the provider.</p><p>${local?'Your plan is saved in this browser.':'Your account stores a private plan.'} You can export or delete it in Profile. Local chat stays in memory. Gemini receives a short planning summary and your question only if enabled.</p><div class="actions">${link('Google privacy','https://policies.google.com/privacy')}${link('Maps terms','https://maps.google.com/help/terms_maps/')}${link('City transit',city().metro)}${link('Emergency information','https://mha.gov.in/nirbhayaerss-section')}</div>`);
 if(op==='prompt')return ask(document.querySelector('[data-act="prompt:'+v+'"]').textContent);
 if(op==='clear'){epoch++;chats=[];busy=false;return render()}
 if(op==='ai'){if(optIn){optIn=false;return render()}return modal('Use Gemini for this session?',`<p>Google will receive each question plus your city, base, role, preferences, wake time, monthly budget, costs and top three matches. Your name, origin, private notes and custom tasks stay out of the summary. Provider charges may apply.</p>${btn('Keep local','close','outline')}${btn('Enable Gemini','consent','solid')}`)}
 if(op==='consent'){optIn=true;sheet.close();render()}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('change',e=>{let id=e.target.dataset.done;if(id){p.done=e.target.checked?[...p.done,id]:p.done.filter(i=>i!==id);change()}});
document.addEventListener('input',e=>{let f=e.target.form;if(f?.id==='budget')$('budgetView').innerHTML=breakdown(+f.elements.limit.value,buckets.map((_,i)=>Math.max(0,+f.elements['c'+i].value)))});
document.addEventListener('submit',e=>{
 e.preventDefault();const form=e.target,f=new FormData(form);
 switch(form.id){
 case 'wizard':if([...form.elements].some(x=>x.required&&!x.value.trim()))return toast('Complete the required fields.');collect(form);if(step<2){step++;wizard()}else if(p.started&&p.city!==draft.city)modal('Start a new city plan?',btn('Keep current plan','close','outline')+btn('Replace city plan','confirmcity','solid'));else finish();break;
 case 'route':window.open(route(f.get('to')+', '+p.city),'_blank','noopener,noreferrer');break;
 case 'note':if(p.notes.length>=25)return toast('Remove an old tip to add another.');if(f.get('tip').trim())p.notes.push(f.get('tip').trim());change();break;
 case 'budget':p.selected=current().name;p.budget=+f.get('limit');p.cost=buckets.map((_,i)=>+f.get('c'+i));change();toast('Budget updated');break;
 case 'task':if(!f.get('activity').trim())return;p.custom[form.dataset.id]={title:f.get('activity').trim(),time:f.get('time')};change();break;
 case 'ask':ask(f.get('q'));break
 }
});
init()
