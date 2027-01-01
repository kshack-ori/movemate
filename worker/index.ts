import html from "../MoveMate.html?raw";
export default {
 async fetch(request:Request,env:Cloudflare.Env){
 const u=new URL(request.url), id=request.headers.get("oai-authenticated-user-id");
 const headers={"Cache-Control":"private, no-store"};
 if(u.pathname==="/")return new Response(html,{headers:{...headers,"Content-Type":"text/html;charset=utf-8"}});
 if(u.pathname!=="/plan")return new Response(null,{status:404});
 if(!id)return new Response(null,{status:401});
 const db=env.DB!;
 if(request.method==="GET"){
 const data=await db.prepare("SELECT data FROM plans WHERE owner=?").bind(id).first<string>("data");
 return new Response(data||"null",{headers:{...headers,"Content-Type":"application/json"}});
 }
 if(request.method!=="PUT"||request.headers.get("content-type")!=="application/json"||request.headers.get("sec-fetch-site")==="cross-site")return new Response(null,{status:403});
 const data=await request.text();
 if(data.length>8192)return new Response(null,{status:413});
 try{JSON.parse(data)}catch{return new Response(null,{status:400})}
 await db.prepare("INSERT OR REPLACE INTO plans(owner,data) VALUES(?,?)").bind(id,data).run();
 return new Response(null,{status:204});
 }
}
