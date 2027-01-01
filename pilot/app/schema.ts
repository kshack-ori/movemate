import {z} from 'zod'
import {ranked,initial,interests,modes,spend} from './city'
const amount=z.number().int().min(0).max(1000000)
export const schema=z.object({origin:z.string().max(40),role:z.enum(['Student','Professional','Family','Visitor']),budget:amount.min(1000),fixed:amount,food:z.enum(['South Indian','North Indian','Either']),diet:z.enum(['Non-vegetarian','Vegetarian','Flexible']),travel:z.array(z.string().refine(x=>modes.includes(x))).min(1).max(6),likes:z.array(z.string().refine(x=>interests.includes(x))).min(1).max(6),ritual:z.enum(['Morning walk','Coffee break','Evening game','Reading']),meals:amount.max(90),rides:amount.max(150),outings:amount.max(40)})
import {get,eligible} from './city'
const setOf=(max:number)=>z.array(z.number().int().min(0).max(max)).min(1).max(max+1).refine(x=>new Set(x).size===x.length)
export const modelSchema=z.object({
 p:schema,ids:z.array(z.string()).length(4),skip:z.array(z.string()).max(24),
 cfg:z.object({area:amount.max(4),rent:amount,deposit:amount.max(12),broker:amount,setup:amount,moving:amount,extras:amount,cap:amount,minutes:amount.max(180),goals:setOf(4),must:setOf(5),comfort:amount.max(100),week:amount.max(3),anchor:z.string().max(90),homeFood:z.string().max(90),homeActivity:z.string().max(90),homeTravel:z.string().max(90),checked:z.array(z.string().max(100)).max(30),hidden:z.boolean()})
}).refine(m=>m.cfg.rent<=m.p.fixed&&m.ids.every((id,i)=>get(id)?.group===i&&eligible(m.p,get(id))))

