import {services,areas} from '../../logic'
const respond=(x:unknown,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(r:Request){
 if(r.headers.get('sec-fetch-site')==='cross-site'||r.headers.get('content-type')!=='application/json')return respond(null,403)
 const text=await r.text();if(text.length>512)return respond(null,413)
 let v;try{v=JSON.parse(text)}catch{return respond(null,400)}
 if(!v||!Number.isInteger(v.service)||!services[v.service]||!Number.isInteger(v.area)||!areas[v.area]||typeof v.landmark!=='string'||!v.landmark.trim()||v.landmark.length>90)return respond(null,400)
 const key=process.env.GOOGLE_PLACES_API_KEY
 if(!key)return respond({error:'No live connection'},503)
 const search=async(body:object,mask:string)=>{
 const res=await fetch('https://places.googleapis.com/v1/places:searchText',{method:'POST',headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':mask,'Content-Type':'application/json'},body:JSON.stringify({...body,regionCode:'IN'}),signal:AbortSignal.timeout(7500)})
 if(!res.ok)throw Error();return res.json()}
 try{
 const city=areas[v.area].name+', Bengaluru, India'
 const origin=(await search({textQuery:v.landmark+', '+city,pageSize:1},'places.displayName,places.location,places.attributions')).places?.[0]
 if(!origin?.location)return respond({error:'No matching landmark'},404)
 const data=await search({textQuery:services[v.service]+' near '+city,pageSize:5,locationBias:{circle:{center:origin.location,radius:1800}},routingParameters:{origin:origin.location,travelMode:'WALK'}},'places.displayName,places.googleMapsUri,places.formattedAddress,places.attributions,routingSummaries')
 const results=(data.places||[]).map((s:any,i:number)=>{
 const duration=data.routingSummaries?.[i]?.legs?.[0]?.duration
 return {name:s.displayName?.text,url:s.googleMapsUri,address:s.formattedAddress,credits:s.attributions||[],minutes:typeof duration==='string'&&/^\d+(\.\d+)?s$/.test(duration)?Math.ceil(parseFloat(duration)/60):null}
 }).filter((x:any)=>x.minutes!==null).sort((a:any,b:any)=>a.minutes-b.minutes)
 return respond({origin:origin.displayName?.text,credits:origin.attributions||[],results})
 }catch{return respond({error:'No walking estimate available'},502)}
}
