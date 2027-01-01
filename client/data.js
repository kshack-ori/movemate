// Each row is an illustrative shared room estimate followed by quiet, food,
// social, transit, nature and study/work scores, then an exploration search.
const cities={
 Chennai:{language:'Tamil',hello:'Vanakkam',metro:'https://travelplanner.chennaimetrorail.org/',culture:'Explore Mylapore’s heritage streets',dish:'idli and filter coffee',rows:[
 ['Adyar',14000,8,9,6,7,9,8,'Elliot’s Beach'],['Anna Nagar',12500,7,9,8,9,7,9,'Tower Park'],['Tambaram',7500,6,6,5,9,6,8,'Tambaram market'],['Nungambakkam',15000,4,10,10,8,4,9,'Khader Nawaz Khan Road'],['Mylapore',11500,6,10,7,7,6,6,'Luz Corner'],['Velachery',10500,5,8,8,8,7,8,'Velachery Lake'],['Guindy',12000,4,7,7,10,7,9,'Guindy National Park'],['Porur',9000,6,7,5,5,5,8,'Porur Lake'],['Besant Nagar',15500,7,9,9,6,9,6,'Besant Nagar Beach'],['West Mambalam',9500,7,8,6,9,5,7,'West Mambalam market']]},
 Bengaluru:{language:'Kannada',hello:'Namaskara',metro:'https://english.bmrc.co.in/',culture:'Explore the art spaces around Cubbon Park',dish:'masala dosa and filter coffee',rows:[
 ['Indiranagar',16500,3,10,10,9,5,9,'100 Feet Road'],['Jayanagar',12500,8,9,6,9,8,8,'Jayanagar 4th Block'],['Whitefield',11000,5,8,7,8,5,9,'Whitefield Main Road'],['Kengeri',8000,8,5,4,8,8,5,'Kengeri Lake'],['Basavanagudi',10500,9,9,5,7,9,7,'Bugle Rock Park'],['Koramangala',16000,4,10,10,6,6,10,'Koramangala 5th Block'],['Malleshwaram',13000,7,9,7,8,7,8,'Sankey Tank'],['Yelahanka',8500,8,7,5,6,9,7,'Yelahanka Lake'],['HSR Layout',14500,6,9,9,6,7,10,'Agara Lake'],['Rajajinagar',11500,6,8,7,9,6,8,'Dr Rajkumar Road']]},
 Hyderabad:{language:'Telugu',hello:'Namaskaram',metro:'https://ltmetro.com/plan/',culture:'Discover the markets around Charminar',dish:'Irani chai and Osmania biscuits',rows:[
 ['Madhapur',13500,4,9,9,8,5,10,'Durgam Cheruvu'],['Kukatpally',9000,5,7,7,9,5,8,'KPHB market'],['Banjara Hills',16000,7,10,9,5,7,7,'KBR Park'],['Tarnaka',8000,8,5,4,9,8,8,'Tarnaka market'],['Begumpet',11000,5,8,7,9,6,8,'Begumpet market'],['Gachibowli',13000,6,8,8,6,6,10,'Gachibowli Stadium'],['Secunderabad',9500,4,9,8,10,6,7,'Clock Tower'],['Kondapur',12000,6,8,7,6,7,9,'Botanical Garden'],['Himayatnagar',10500,6,9,7,7,7,7,'Himayatnagar Main Road'],['Uppal',7500,7,6,5,9,6,6,'Uppal market']]}
};
const types=['Quiet streets','Familiar food','Social life','Public transport','Green spaces','Study & work'];
const roles=['Student','Professional','Traveller'],foods=['South Indian','North Indian','Vegetarian','Vegan','Halal','Jain','Local specialities'],transport=['Public transport','Walking','Cycling','Car'],habits=['Morning walk','Gym','Reading','Coffee break','Evening sports','Meet friends'],categories=['Housing','Food','Transport','Healthcare','Education','Jobs','Culture','Essentials'],symbols=['BedDouble','Utensils','TrainFront','HeartPulse','GraduationCap','BriefcaseBusiness','Landmark','ShoppingBag'],buckets=['Rent','Food','Travel','Utilities','Leisure','Other'],days=['Settle in','Find familiar food','Test your route','Build your network','Cover essentials','Explore the city','Reflect and adjust'];
const defaults=()=>({version:2,started:false,name:'',city:'Bengaluru',origin:'Chennai',role:'Student',food:foods[0],mode:transport[0],habit:habits[0],language:'English',priority:types[0],pace:'Balanced',wake:'07:00',budget:22000,cost:[0,4500,1500,1000,1000,0],access:false,anchor:'',selected:'',votes:{},saved:[],done:[],custom:{},notes:[],start:new Date().toLocaleDateString('sv-SE')});
function rank(p){
 const rows=cities[p.city].rows;
 const weights=[1,1,1,1,1,1];weights[types.indexOf(p.priority)]+=5;
 weights[p.mode===transport[0]?3:p.mode==='Walking'?4:0]+=1;
 weights[p.role==='Traveller'?2:5]+=1;
 weights[p.pace==='Quiet'?0:p.pace==='Social'?2:1]+=2;
 weights[['Morning walk','Evening sports'].includes(p.habit)?4:p.habit==='Meet friends'?2:p.habit==='Coffee break'?1:5]++;
 const extra=p.cost.slice(1).reduce((s,n)=>s+n,0);
 const reasons=Object.values(p.votes).map(v=>v.reason);
 if(reasons.includes('Too crowded'))weights[0]+=7;
 if(reasons.includes('Hard to reach'))weights[3]+=6;
 return rows.map(r=>{
 let sum=0,total=0;
 for(const n of rows){
 const v=p.votes[n[0]];if(!v||!v.value)continue;
 const d=Math.hypot(...r.slice(2,8).map((x,i)=>x-n[i+2]),(r[1]-n[1])/2500),w=1/(1+d);
 sum+=v.value*w;total+=w
 }
 const rent=p.selected===r[0]?p.cost[0]:r[1],left=p.budget-rent-extra;
 const fit=weights.reduce((s,w,i)=>s+w*r[i+2],0)/weights.reduce((s,w)=>s+w,0);
 const adj=13*sum/(total+0.6)+8*(p.votes[r[0]]?.value||0)+(p.saved.includes(r[0])?3:0);
 const affordability=Math.min(10,Math.max(-35,left/p.budget*65))-(reasons.includes('Too expensive')?rent/p.budget*17:0);
 const score=Math.round(Math.max(1,Math.min(99,14+8.7*fit+affordability+adj)));
 return {r,name:r[0],rent,left,score,skipped:p.votes[r[0]]?.value===-1}
 }).sort((a,b)=>Number(a.skipped)-Number(b.skipped)||Number(a.left<0)-Number(b.left<0)||b.score-a.score||a.rent-b.rent)
}
