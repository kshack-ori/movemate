export const groups=["Food","Transport","Essentials","Lifestyle"] as const
export const interests=["Parks","Cafés","Sports","Libraries","Gyms","Markets"]
export const modes=["Bus","Metro","Walking","Auto","Cab","Train"]
export const sample={origin:"Chennai",role:"Student",budget:20000,fixed:13500,food:"South Indian",diet:"Non-vegetarian",travel:["Metro","Bus"],likes:["Parks","Cafés","Sports"],ritual:"Morning walk",meals:12,rides:40,outings:4}
export type Profile=typeof sample
export type Stop={id:string,name:string,area:string,tag:string,group:number,price:number,why:string,source?:string,search?:boolean,veg?:boolean}
const metro="https://english.bmrc.co.in/"
const bus="https://play.google.com/store/apps/details?id=com.bmtc.bmtcavls.two"
export const places:Stop[]=[
{id:"dosa",name:"Taaza Thindi",area:"4th T Block",tag:"South Indian",group:0,price:50,veg:true,why:"Keep a familiar idli or dosa breakfast in your week.",source:"https://www.district.in/dining/bangalore/taaza-thindi-jayanagar"},
{id:"andhra",name:"Nagarjuna Chimney",area:"Jayanagar",tag:"South Indian",group:0,price:435,why:"Try an Andhra chicken biryani for a change of pace.",source:"https://www.swiggy.com/city/bangalore/nagarjuna-chimney-jayanagar-rest1050"},
{id:"north",name:"The Rasoiya Street",area:"Jayanagar",tag:"North Indian",group:0,price:250,veg:true,why:"Look for a roti-based meal that fits your usual lunch.",source:"https://www.swiggy.com/city/bangalore/the-rasoiya-street-kr-layout-jayanagar-rest780945"},
{id:"mess",name:"Vegetarian meal canteens",area:"Jayanagar",tag:"South Indian",group:0,price:90,veg:true,search:true,why:"Compare thali prices before committing to a meal plan."},
{id:"bus",name:"BMTC bus",area:"Jayanagar 4th Block bus stand",tag:"Bus",group:1,price:20,why:"Check a direct bus to your destination in Namma BMTC before heading out.",source:bus},
{id:"metro",name:"Namma Metro",area:"Jayanagar metro station",tag:"Metro",group:1,price:40,why:"Start at Jayanagar on the Green Line. Check transfers and the walk from your final stop.",source:metro},
{id:"walk",name:"Walk the last stretch",area:"Jayanagar 4th Block",tag:"Walking",group:1,price:0,why:"Check the actual walking route and pavement access before relying on it.",search:true},
{id:"auto",name:"Auto stands",area:"Jayanagar",tag:"Auto",group:1,price:85,why:"Compare a short last-mile auto trip with the walk from your station.",search:true},
{id:"cab",name:"Taxi services",area:"Jayanagar",tag:"Cab",group:1,price:220,why:"Check the quoted fare and pickup point when travelling with bags.",search:true},
{id:"rail",name:"KSR Bengaluru railway station",area:"Majestic",tag:"Train",group:1,price:60,why:"Check train schedules for longer journeys. This station is outside Jayanagar.",source:"https://enquiry.indianrail.gov.in/"},
{id:"hospital",name:"Manipal Hospital",area:"Jayanagar 9th Block",tag:"Hospital",group:2,price:0,why:"Save the location and verify available services directly.",source:"https://www.manipalhospitals.com/jayanagar/about-us/"},
{id:"pharmacy",name:"Pharmacies",area:"Jayanagar",tag:"Pharmacy",group:2,price:0,why:"Check opening hours and call before travelling.",search:true},
{id:"grocer",name:"Reliance SMART Bazaar",area:"Jayanagar 9th Block",tag:"Groceries",group:2,price:0,why:"Compare the cost of your usual staples and household supplies.",source:"https://stores.reliancesmartbazaar.com/reliance-smart-bazaar-hypermarket-jayanagar-bengaluru-280338/Home"},
{id:"bank",name:"Banks and ATMs",area:"Jayanagar 4th Block",tag:"Banking",group:2,price:0,why:"Check your bank’s own branch locator before visiting.",search:true},
{id:"park",name:"Madhavan Park",area:"South End Road, Jayanagar",tag:"Parks",group:3,price:0,why:"Try your regular walk in a new green space.",source:"https://www.mypacer.com/parks/185848/madhavan-park-bengaluru"},
{id:"coffee",name:"Third Wave Coffee",area:"Jayanagar 5th Block",tag:"Cafés",group:3,price:200,why:"Make time for a coffee break or a first catch-up.",source:"https://stores.thirdwavecoffeeroasters.com/store-pages/third-wave-coffee-jayanagar-bengaluru"},
{id:"sport",name:"Badminton courts",area:"Jayanagar",tag:"Sports",group:3,price:150,why:"Look for a casual game. Confirm court rates and booking rules.",search:true},
{id:"read",name:"Public libraries",area:"Jayanagar",tag:"Libraries",group:3,price:0,why:"Find a quiet place to read. Check membership requirements.",search:true},
{id:"gym",name:"Gyms with day passes",area:"Jayanagar",tag:"Gyms",group:3,price:100,why:"Try one session before committing to a membership.",search:true},
{id:"market",name:"Jayanagar 4th Block market",area:"Jayanagar 4th Block",tag:"Markets",group:3,price:0,why:"Explore the market and compare staples with your usual shops.",search:true}]
export const get=(id:string)=>places.find(s=>s.id===id)!
export function eligible(p:Profile,s:Stop){return s.group!==0||p.diet!=="Vegetarian"||s.veg}
export const count=(p:Profile,g:number)=>[p.meals,p.rides,0,p.outings][g]
export function ranked(p:Profile,g:number,skip:string[]=[]){
 const available=p.budget-p.fixed
 const score=(s:Stop)=>{
 let n=s.group===0?(p.food===s.tag?45:0)+(p.diet==="Non-vegetarian"&&!s.veg?9:0):s.group===1?(p.travel.includes(s.tag)?55-p.travel.indexOf(s.tag)*8:0):s.group===3?(p.likes.includes(s.tag)?50-p.likes.indexOf(s.tag)*3:0):0
 if(g===3&&s.id===({"Morning walk":"park","Coffee break":"coffee","Evening game":"sport","Reading":"read"} as Record<string,string>)[p.ritual])n+=25
 if(g===3&&p.role==="Student"&&s.id==="read")n+=5
 const cost=count(p,g)*s.price
 return n-(s.search?3:0)-Math.min(45,cost/Math.max(1,available)*38)-(cost>available?50:0)-(skip.includes(s.id)?200:0)
 }
 return places.filter(s=>s.group===g&&eligible(p,s)).sort((a,b)=>score(b)-score(a))
}
export function initial(p:Profile){return groups.map((_,i)=>ranked(p,i)[0].id)}
export function spend(p:Profile,ids:string[]){return ids.reduce((sum,id,i)=>sum+get(id).price*count(p,i),p.fixed)}
export function checklist(p:Profile,ids:string[]){
 const [food,travel,essential,habit]=ids
 const option=ranked(p,3).find(s=>s.id!==habit&&p.likes.includes(s.tag))||get('park')
 const role=({Student:'campus',Professional:'workplace',Family:'family destination',Visitor:'first outing'} as Record<string,string>)[p.role]||'destination'
 return [
 [...new Set([essential,'hospital','pharmacy',travel])].map(id=>[id,id===travel?'Locate your starting point':'Save the location']),
 [[food,'Try a familiar meal'],['grocer','Compare grocery prices'],[travel,'Test your route to your '+role]],
 [[habit,'Keep your routine'],[option.id===habit?'market':option.id,'Try something local'],['review','Review the monthly plan']]
 ]
}
export function maps(s:Stop){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((s.area.includes('Jayanagar')&&s.group===1&&['bus','metro','walk'].includes(s.id)?s.area:s.name+' '+s.area)+', Bengaluru, India')}


// Keep the chosen leisure habit and essential. Compare only plausible replacements.
export function protect(p:Profile,ids:string[],limit:number,skip:string[]=[]){
 const choices=(g:number)=>ranked({...p,budget:limit},g).filter(s=>ids[g]===s.id||(!skip.includes(s.id)&&(g===0?(p.food==="Either"||p.food===s.tag):p.travel.includes(s.tag))))
 const results=choices(0).flatMap(f=>choices(1).map(t=>{
 const next=[f.id,t.id,ids[2],ids[3]]
 const sum=spend(p,next),changes=next.filter((id,i)=>ids[i]!==id).length
 return {next,sum,changes,over:Math.max(0,sum-limit)}
 }))
 return results.sort((a,b)=>a.over-b.over||a.changes-b.changes||b.sum-a.sum)[0]
}
