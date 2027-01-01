import {get,spend,protect,checklist,ranked,type Profile,type Stop} from './city'

export const areas=[
 {name:'Jayanagar',rent:9500,quiet:8,social:6,mins:[7,9,12,18,8,13],commute:25},
 {name:'Indiranagar',rent:14500,quiet:4,social:10,mins:[5,7,9,16,14,6],commute:34},
 {name:'Basavanagudi',rent:8700,quiet:9,social:4,mins:[10,8,18,22,7,19],commute:30},
 {name:'Koramangala',rent:12500,quiet:5,social:9,mins:[6,8,11,17,12,7],commute:20},
 {name:'Kengeri',rent:6500,quiet:8,social:4,mins:[14,13,16,28,17,21],commute:50}
]
export const services=['Supermarket','Pharmacy','Transit stop','Hospital','Park','Gym']
export const preferences=['Low rent','Quiet streets','Social life','Short commute','Walkable services']
export const setup={area:0,rent:9500,deposit:2,broker:0,setup:2500,moving:1500,extras:0,cap:11000,minutes:30,goals:[1,3,4],must:[0,1,2,4],comfort:30,week:0,anchor:'',homeFood:'',homeActivity:'',homeTravel:'',checked:[] as string[],hidden:false}
export type Setup=typeof setup
export type Model={p:Profile,ids:string[],skip:string[],cfg:Setup}
export function fit(p:Profile,ids:string[]){
 const s=ids.map(get)
 return [
 {title:'Cuisine',yes:p.food==='Either'||s[0].tag===p.food,from:p.food,to:s[0].name},
 {title:'Transport',yes:p.travel.includes(s[1].tag),from:p.travel.join(' or '),to:s[1].name},
 {title:'Ritual',yes:s[3].id===({'Morning walk':'park','Coffee break':'coffee','Evening game':'sport','Reading':'read'} as Record<string,string>)[p.ritual],from:p.ritual,to:s[3].name},
 {title:'Interests',yes:p.likes.includes(s[3].tag),from:p.likes.join(', '),to:s[3].tag},
 {title:'Spending',yes:spend(p,ids)<=p.budget,from:'Monthly limit',to:'Monthly estimate'}]
}
export function costs(m:Model){
 const {p,ids,cfg:c}=m
 const monthly=spend(p,ids)+c.extras,held=c.deposit*c.rent,oneOff=c.broker+c.setup+c.moving
 return {monthly,held,oneOff,first:monthly+held+oneOff}
}
export function evaluate(m:Model){
 const {p,cfg:c,ids}=m
 const bill=costs(m), dna=fit(p,ids)
 dna[4].yes=bill.monthly<=p.budget
 const results=areas.map((a,index)=>{
 const monthly=bill.monthly-c.rent+a.rent,near=c.must.filter(j=>a.mins[j]<=15).length
 const values=[Math.min(100,100*c.cap/a.rent),a.quiet*10,a.social*10,Math.min(100,100*c.minutes/a.commute),100*near/Math.max(c.must.length,1)]
 const issues:string[]=[]
 if(a.rent>c.cap)issues.push('rent above cap')
 if(monthly>p.budget)issues.push('monthly shortfall')
 if(c.goals.includes(3)&&a.commute>c.minutes)issues.push('long commute')
 if(c.goals.includes(1)&&a.quiet<7)issues.push('less quiet')
 if(c.goals.includes(2)&&a.social<7)issues.push('less social')
 if(c.goals.includes(4)&&near<c.must.length)issues.push('services outside 15 min')
 const score=Math.max(0,Math.round(c.goals.reduce((sum,i)=>sum+values[i],0)/Math.max(1,c.goals.length)-Math.min(40,Math.max(0,monthly-p.budget)/200)-Math.min(20,Math.max(0,a.rent-c.cap)/250)))
 return {...a,index,score,monthly,near,issues}
 }).sort((a,b)=>a.issues.length-b.issues.length||b.score-a.score||a.monthly-b.monthly)
 const conflicts:{text:string,fix:string,action:string}[]=[]
 if(bill.monthly>p.budget)conflicts.push({text:'Your monthly plan exceeds the limit by ₹'+(bill.monthly-p.budget).toLocaleString('en-IN')+'.',fix:'Compare lower-cost choices',action:'sim'})
 if(c.goals.includes(1)&&c.goals.includes(2)&&!areas.some(a=>a.quiet>=7&&a.social>=7))conflicts.push({text:'No sample area scores at least 7/10 on both quiet streets and social life.',fix:'Choose the priority to keep',action:'priority'})
 const here=results.find(a=>a.index===c.area)!
 if(here.issues.length)conflicts.push({text:here.name+' has trade-offs: '+here.issues.join(', ')+'.',fix:'Compare areas',action:'areas'})
 if(!dna[1].yes)conflicts.push({text:'Your travel choice falls outside your preferred modes.',fix:'Review transport',action:'transport'})
 if(!dna[2].yes)conflicts.push({text:'Your usual ritual has changed in this plan.',fix:'Review activities',action:'habit'})
 if(!dna[0].yes)conflicts.push({text:'The meal does not match your usual cuisine.',fix:'Review food',action:'food'})
 if(!conflicts.length&&results[0].issues.length)conflicts.push({text:'No area meets every constraint.',fix:'Adjust priorities',action:'areas'})
 return {bill,dna,results,conflicts}
}
export function simulate(m:Model,limit:number,meals:number,rides:number,home:number,area:number,mode:string){
 const {p,cfg:c,ids,skip}=m
 const profile={...p,meals,rides,budget:limit,fixed:p.fixed-c.rent+(area===c.area?c.rent:areas[area].rent)+home}
 const next=[...ids];if(mode)next[1]=mode
 const sampleP={...profile,fixed:profile.fixed+c.extras,travel:mode?[get(mode).tag]:p.travel}
 const res=protect(sampleP,next,limit,skip)
 return {...res,profile,original:spend(sampleP,next),area}
}
export function milestones(m:Model){
 const {p,ids,cfg}=m
 const d=checklist(p,ids)
 d[0].unshift(['base','Explore '+areas[cfg.area].name])
 d[1].push(['say','Try a Kannada phrase'])
 d[2].push(['discover','Choose a local discovery'])
 return d
}
export function localStop(s:Stop,area:number):Stop{
 if(!area)return s
 const a=areas[area].name
 const name=({dosa:'Idli and dosa restaurants',north:'North Indian meals',andhra:'Andhra restaurants',hospital:'Hospitals',grocer:'Supermarkets',park:'Public parks',coffee:'Cafés',market:'Local markets',bus:'BMTC bus stops',metro:'Metro stations',rail:'Railway stations',walk:'Walking paths'} as Record<string,string>)[s.id]||s.name
 return {...s,name,area:a,search:true,source:undefined,why:'Search around '+a+' and confirm details before visiting.'}
}
export function discoveries(m:Model){
 const {p,ids,cfg:c}=m
 const count=Math.round(Math.min(100,c.comfort+[0,15,30,50][c.week])/25)
 const local=['Try a local breakfast','Visit a neighbourhood market','Try a Kannada greeting','Join a local sports group']
 const usual=[localStop(get(ids[0]),c.area).name,localStop(get(ids[3]),c.area).name,'Practise the '+get(ids[1]).tag.toLowerCase()+' route',localStop(ranked(p,3).find(s=>s.id!==ids[3])!,c.area).name]
 const searches=['Karnataka breakfast','Local markets','Kannada language classes','Sports clubs']
 return usual.map((t,i)=>({new:i<count,label:i<count?local[i]:t,query:i<count?searches[i]:t}))
}

