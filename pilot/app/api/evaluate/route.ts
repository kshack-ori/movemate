import {modelSchema} from '../../schema'
import {evaluate,milestones,discoveries} from '../../logic'
export async function POST(r:Request){
 if(r.headers.get('content-type')!=='application/json'||r.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
 const text=await r.text()
 if(text.length>12000)return new Response(null,{status:413})
 let input;try{input=JSON.parse(text)}catch{return new Response(null,{status:400})}
 const parsed=modelSchema.safeParse(input)
 if(!parsed.success)return new Response(null,{status:400})
 const m=parsed.data
 return Response.json({analysis:evaluate(m),plan:milestones(m),explore:discoveries(m)},{headers:{'Cache-Control':'private, no-store'}})
}
