import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createApp} from './app.mjs'
// A short-lived database per invocation. A conditional save must succeed before releasing a session or acknowledging a change.
// Serialize local mutations. Other instances are guarded by the Blob ETag and retry loop.
let writeQueue=Promise.resolve()
export async function respond(request,store,env){
 if(request.method==='GET'||new URL(request.url).pathname==='/api/discovery')return invoke(request,store,env)
 const result=writeQueue.then(()=>invoke(request,store,env))
 writeQueue=result.then(()=>{},()=>{})
 return result
}
async function invoke(request,store,env){
 const url=new URL(request.url),key='demo.sqlite'
 const body=request.body?Buffer.from(await request.arrayBuffer()):Buffer.alloc(0)
 if(body.length>150000)return Response.json({error:'Request too large.'},{status:413})
 for(let retry=0;retry<4;retry++){
  const prev=await store.getWithMetadata(key,{type:'arrayBuffer'})
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'vs13-')),file=path.join(root,'veer.sqlite')
  try{
   if(prev)fs.writeFileSync(file,Buffer.from(prev.data),{mode:0o600})
   const app=await createApp({...env,NODE_ENV:'production',APP_MODE:'demo',DATA_DIR:root,PUBLIC_ORIGIN:url.origin})
   const headers=new Headers(),req={url:url.pathname,method:request.method,headers:Object.fromEntries(request.headers),async *[Symbol.asyncIterator](){yield body}}
   let status=200,output
   const res={setHeader:(k,v)=>headers.set(k,v),writeHead(s,h){status=s;this.headersSent=true;for(const [k,v] of Object.entries(h))headers.set(k,v)},end(v){output=v}}
   try{await app.handle(req,res)}finally{app.close()}
   const next=fs.readFileSync(file)
   if(!prev||!next.equals(Buffer.from(prev.data))){
    const condition=prev?{onlyIfMatch:prev.etag}:{onlyIfNew:true}
    const {modified}=await store.set(key,new Uint8Array(next).buffer,condition)
    if(!modified){if(url.pathname==='/api/discovery')break;continue}
   }
   return new Response(output,{status,headers})
  }finally{fs.rmSync(root,{recursive:true,force:true})}
 }
 return Response.json({error:'Another change is in progress. Refresh and try again.'},{status:409})
}
