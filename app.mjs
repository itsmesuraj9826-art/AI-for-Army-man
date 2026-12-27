import {service14} from './services14.mjs'

import fs from 'node:fs';
import path from 'node:path';
import {randomBytes,randomUUID,createHmac,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {localDb} from './scripts/local-db.mjs';
import worker from './worker/index.js';
const hashes=new Map();
export async function createApp(env){

const hosted=env.NODE_ENV==='production',mode=env.APP_MODE||'demo',demo=mode==='demo';
const root=env.DATA_DIR||'./data';
const token=()=>randomBytes(32).toString('hex');
const sha=s=>createHash('sha256').update(s).digest('hex');
const secret=env.ROSTER_SECRET||(!hosted&&demo?'local-demo-only-not-for-real-records':'');
const adminPass=env.ADMIN_PASSWORD||(!hosted&&demo?'Admin!Demo2026':'');
const demoPass=env.DEMO_PASSWORD||(!hosted?'Veer!Practice26':'');
if(!['demo','pilot'].includes(mode)||secret.length<32||adminPass.length<13||demo&&(!demoPass||demoPass.length<12||demoPass===adminPass))throw Error('Configure APP_MODE, ROSTER_SECRET, ADMIN_PASSWORD and a separate DEMO_PASSWORD. See START_HERE.md.');
fs.mkdirSync(root,{recursive:true,mode:0o700});
const DB=localDb(path.join(root,'veer.sqlite')),sql=DB.raw;
try{
sql.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000');
const one=(q,...args)=>sql.prepare(q).get(...args),run=(q,...args)=>sql.prepare(q).run(...args);
const lookup=s=>createHmac('sha256',secret).update(s).digest('hex');
const marker=lookup('settings'),setup=one('SELECT * FROM setup');
if(!setup)run('INSERT INTO setup VALUES(?,?)',mode,marker);
else if(setup.marker!==marker||setup.mode!==mode)throw Error('Use the original secret and mode or a fresh directory.');
function check(value,msg='Access denied.',status=403){if(!value)throw Object.assign(Error(msg),{status})}
const kdf=promisify(scrypt);
async function hash(p,salt=token()){
 const v=await kdf(p,salt,64,{N:32768,r:8,p:3,maxmem:67108864});
 return salt+':'+v.toString('hex')
}
const dummy='00'.repeat(32)+':'+ '00'.repeat(64);
async function seedHash(pass,salt){
 const k=sha(pass+':'+salt);
 if(!hashes.has(k)){if(hashes.size>12)hashes.clear();hashes.set(k,await hash(pass,salt))}
 return hashes.get(k)
}
function account(uid){
 run('INSERT OR IGNORE INTO accounts(account_id,subject,created_at) VALUES(?,?,?)',randomUUID(),uid,Date.now());
 return one('SELECT account_id FROM accounts WHERE subject=?',uid).account_id
}
async function bootstrap(id,role,pass){
 let m=one('SELECT * FROM members WHERE lookup=?',lookup(id));
 if(!m){
 const uid=randomUUID();run('INSERT INTO members(uid,lookup,suffix,role,credential,created) VALUES(?,?,?,?,?,?)',uid,lookup(id),id.slice(-4),role,await hash(pass),Date.now());
 m={uid}
 }else if(await seedHash(pass,m.credential.split(':')[0])!==m.credential){
 run('UPDATE members SET credential=?,version=version+1 WHERE uid=?',await hash(pass),m.uid);run('DELETE FROM sessions WHERE uid=?',m.uid)
 }
 return account(m.uid)
}
await bootstrap('ADMIN13','admin',adminPass);
if(demo){
 await bootstrap('DEMO1001','candidate',demoPass);
 const employer=await bootstrap('EMP-DEMO','employer',demoPass);
 const db=JSON.parse(one('SELECT records FROM recruitment_pilot').records);
 if(!db.employers.some(e=>e.user===employer)){
 db.employers.push({user:employer,key:randomUUID(),name:'Cedar Transit · Demo',reference:'Fictional employer',status:'Approved'});
 for(const [title,city,skills,description] of [
 ['Transport coordinator','Delhi',['Scheduling','Route planning','Record keeping','Dispatch'],'Plan driver rosters and coordinate daily shipment handovers.'],
 ['Fleet supervisor','Jaipur',['Team leadership','Fleet management','Maintenance'],'Supervise drivers and coordinate vehicle maintenance.'],
 ['Inventory coordinator','Pune',['Inventory','Excel','Record keeping'],'Reconcile daily stock registers and track discrepancies.']])
 db.posts.push({key:randomUUID(),employer,title,company:'Cedar Transit · Demo',city,skills,description,created:Date.now(),open:true});
 run('UPDATE recruitment_pilot SET records=?,revision=revision+1',JSON.stringify(db))
 }
}
const login=fs.readFileSync('web/login.html','utf8').replaceAll('MODE13',demo?'Fictional demonstration':'Approved roster').replace('<!--NOTICE-->',demo?'Shared test accounts. Use fictional data only. This demo does not verify military service.':'Access requires an approved roster entry and private activation. Independent prototype.');
const roster=fs.readFileSync('web/admin.html'),image=fs.readFileSync('engine/hero.webp'),font=fs.readFileSync('engine/manrope.woff2');
let inFlight=0;
sql.exec('CREATE TABLE IF NOT EXISTS attempts (k TEXT PRIMARY KEY, expiry INTEGER, n INTEGER)');
function limit(k,n){
 const now=Date.now();
 run('DELETE FROM attempts WHERE expiry<?',now);
 run('DELETE FROM sessions WHERE expires<?',now);
 run('INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(k) DO UPDATE SET n=n+1',k,now+600000);
 check(one('SELECT n FROM attempts WHERE k=?',k).n<=n,'Too many attempts. Wait ten minutes.',429)
}
const clean=x=>String(x||'').trim().toUpperCase();
const log=(event,u)=>run('INSERT INTO events VALUES(?,?,?)',Date.now(),event,u);
const cookie=(s,age)=>'vs13='+s+'; HttpOnly; Path=/; SameSite=Lax; Max-Age='+age+(hosted?'; Secure':'');
const expire=()=>Date.now()+86400000;
function manage(body){
 const {action,role}=body;
 if(action==='issue'){
 check(['candidate','employer'].includes(role));
 const ids=String(body.ids||'').split(/[,\n]/).map(clean).filter(Boolean);
 check(ids.length>0&&ids.length<=100&&new Set(ids).size===ids.length,'Use 1–100 unique IDs.',400);
 for(const id of ids){
 check(role==='candidate'?/^[A-Z0-9][A-Z0-9-]{4,23}$/.test(id)&&!id.startsWith('EMP-')&&id!=='ADMIN13':/^EMP-[A-Z0-9-]{3,20}$/.test(id),'Check ID format.',400);
 check(!demo||id.startsWith(role==='candidate'?'DEMO':'EMP-DEMO'),'Only DEMO or EMP-DEMO test IDs allowed.',400);
 check(!one('SELECT uid FROM members WHERE lookup=?',lookup(id)),'An ID already exists. No changes made.',409)
 }
 sql.exec('BEGIN IMMEDIATE');
 try{
 const codes=ids.map(id=>{
 const key=randomUUID(),code=token().slice(0,24);
 run('INSERT INTO members(uid,lookup,suffix,role,activation,expires,created) VALUES(?,?,?,?,?,?,?)',key,lookup(id),id.slice(-4),role,sha(code),expire(),Date.now());
 log('issued',key);return {id,code}
 });sql.exec('COMMIT');return {codes}
 }catch(e){sql.exec('ROLLBACK');throw e}
 }
 const m=one("SELECT * FROM members WHERE uid=? AND role!='admin'",String(body.uid));check(m);
 check(['disable','reset','enable'].includes(action));
 const code=token().slice(0,24);
 if(action==='reset'){
 check(![lookup('DEMO1001'),lookup('EMP-DEMO')].includes(m.lookup)||!demo,'Rotate DEMO_PASSWORD instead.');
 run('UPDATE members SET enabled=1,credential=NULL,activation=?,expires=?,version=version+1 WHERE uid=?',sha(code),expire(),m.uid)
 }else run('UPDATE members SET enabled=?,version=version+1 WHERE uid=?',Number(action==='enable'),m.uid);
 run('DELETE FROM sessions WHERE uid=?',m.uid);log(action,m.uid);
 return action==='reset'?{codes:[{id:'…'+m.suffix,code}]}:{ok:true}
}
return {close:()=>DB.close(),handle:async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'none'");
 const send=(status,p,type='application/json')=>{res.writeHead(status,{'Content-Type':type});res.end(type==='application/json'?JSON.stringify(p):p)};
 const redirect=url=>{res.writeHead(303,{Location:url});res.end()};
 try{
 const origin=env.PUBLIC_ORIGIN||env.RENDER_EXTERNAL_URL||((hosted?'https':'http')+'://'+req.headers.host);
 const pathname=new URL(req.url,origin).pathname,post=req.method==='POST';
 check(!pathname.startsWith("//"));
 check(post||req.method==='GET','Unsupported request.',405);
 if(pathname==='/healthz')return send(200,{ok:true});
 if(pathname==='/banner.webp')return send(200,image,'image/webp');
 if(pathname==='/font.woff2')return send(200,font,'font/woff2');
 const sid=sha(req.headers.cookie?.match(/(?:^|;\s*)vs13=([a-f0-9]{64})(?:;|$)/)?.[1]||'');
 const member=one('SELECT m.uid,m.role FROM sessions s JOIN members m ON m.uid=s.uid WHERE s.sid=? AND s.expires>? AND m.enabled=1',sid,Date.now());
 let raw;
 if(post){
 check(req.headers.origin===new URL(origin).origin&&req.headers['content-type']?.split(';')[0]==='application/json'&&req.headers['x-veersetu']==='1');
 const chunks=[];let size=0;for await(const part of req){size+=part.length;check(size<=150000,'Record too large.',413);chunks.push(part)}
 raw=Buffer.concat(chunks).toString()
 }
 if(pathname==='/login'&&!post)return send(200,login,'text/html; charset=utf-8');
 if(pathname==='/auth/logout'&&post){run('DELETE FROM sessions WHERE sid=?',sid);res.setHeader('Set-Cookie',cookie('',0));return send(200,{ok:true})}
 if(post&&['/auth/login','/auth/activate'].includes(pathname)){
 const p=JSON.parse(raw),id=clean(p.id),key=lookup(id),activate=pathname.endsWith('activate');
 check(typeof p.password==='string'&&p.password.length<=128&&id.length<=32,'Invalid credentials.',401);
 limit('server',300);limit('user'+key,15);check(inFlight<3,'Busy. Try again.',429);
 const m=one('SELECT * FROM members WHERE lookup=?',key),credential=m?.credential||dummy;
 inFlight++;
 try{
 const v=await hash(p.password,activate?token():credential.split(':')[0]);
 const now=Date.now(),fresh=m&&one('SELECT * FROM members WHERE uid=? AND enabled=1 AND version=?',m.uid,m.version);
 const bad='Invalid ID, password or activation code.';
 if(activate){
 check(p.password.length>=12,'Use 12 or more characters.',400);
 check(fresh?.activation&&fresh.expires>now&&timingSafeEqual(Buffer.from(fresh.activation),Buffer.from(sha(String(p.code||'').trim()))),bad,401);
 run('UPDATE members SET credential=?,activation=NULL,expires=NULL,version=version+1 WHERE uid=?',v,m.uid);account(m.uid);log('activated',m.uid)
 }else check(fresh?.credential&&timingSafeEqual(Buffer.from(credential),Buffer.from(v)),bad,401);
 const value=token();run('DELETE FROM sessions WHERE sid=?',sid);
 run('INSERT INTO sessions VALUES(?,?,?)',sha(value),m.uid,now+4*3600000);res.setHeader('Set-Cookie',cookie(value,14400));run('DELETE FROM attempts WHERE k=?','user'+key);
 return send(200,{ok:true})
 }finally{inFlight--}
 }
 if(!member){if(pathname.startsWith('/api/'))return send(401,{error:'Sign in again.'});return redirect('/login')}
 if(pathname==='/api/discovery'){
 check(member.role==='candidate')
 if(post)check(req.headers['x-account']===one('SELECT account_id FROM accounts WHERE subject=?',member.uid)?.account_id)
 try{return send(200,await service14(env,post?JSON.parse(raw):null))}
 catch(e){return send(400,{error:/^(Daily AI|Remove contact|Review your|Provider returned|AI calls disabled)/.test(e.message)?e.message:'Unable to complete AI request. Check provider configuration or use local tools.'})}
 }
 if(pathname==='/admin'||pathname==='/api/roster'){
 check(member.role==='admin');
 if(pathname==='/admin')return send(200,roster,'text/html; charset=utf-8');
 if(post)return send(200,manage(JSON.parse(raw)));
 return send(200,{demo,members:sql.prepare("SELECT uid,suffix,role,enabled,credential IS NOT NULL AS ready,expires FROM members WHERE role!='admin' ORDER BY created DESC").all(),events:sql.prepare('SELECT at,action,suffix FROM events JOIN members ON member=uid ORDER BY at DESC LIMIT 20').all()})
 }
 if(pathname.startsWith('/api/account/')&&member.role!=='candidate')check(pathname==='/api/account/recruit');
 const h={'oai-authenticated-user-id':member.uid};
 if(post)Object.assign(h,{'content-type':'application/json','x-veersetu':'1','x-account':req.headers['x-account']||'',origin:new URL(origin).origin});
 const response=await worker.fetch(new Request(new URL(pathname,origin),{method:req.method,headers:h,body:raw}),{DB,role13:member.role});
 let out=Buffer.from(await response.arrayBuffer());
 if(pathname==='/'||pathname==='/index.html')out=out.toString().replace('<!--SESSION13-->','<meta name="role13" content="'+member.role+'"><meta name="demo13" content="'+demo+'">');
 if(response.headers.get('permissions-policy'))res.setHeader('Permissions-Policy',response.headers.get('permissions-policy'));
 res.writeHead(response.status,{'Content-Type':response.headers.get('content-type')});res.end(out)
 }catch(e){if(!res.headersSent)send(e.status||400,{error:e.status?e.message:'Request could not be processed.'})}
}} 
}catch(e){DB.close();throw e}
}
