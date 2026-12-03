import {createHash,randomUUID,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {rateLimit} from 'express-rate-limit';
import {roomIds,todayInGeorgia} from '../shared/booking.js';

const invalid='გადაამოწმე თარიღები და შევსებული ველები.';
const temporary='სერვერი დროებით მიუწვდომელია. სცადე მოგვიანებით.';
const unauthorized='მასპინძლის წვდომის გასაღები არასწორია.';
const hash=input=>createHash('sha256').update(input).digest();
const release=()=>({message:'ძალიან ბევრი მოთხოვნაა. სცადე მოგვიანებით.'});
const defaultStatic=fileURLToPath(new URL('../dist/',import.meta.url));

function validDate(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T00:00:00Z');
  return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
function validated(body){
  if(!body||typeof body!=='object'||Array.isArray(body))return null;
  const get=k=>typeof body[k]==='string'?body[k].trim():'';
  const room=get('room'),arrival=get('arrival'),departure=get('departure'),name=get('name'),email=get('email'),note=get('note'),count=get('guests');
  if(!roomIds.includes(room)||!validDate(arrival)||!validDate(departure)||arrival<todayInGeorgia()||departure<=arrival||!name||name.length>100||email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||note.length>600||!/^(?:[1-9]|1[0-6])$/.test(count)||[name,email,note].some(x=>x.includes('\0')))return null;
  return {room,arrival,departure,name,email,note,guests:Number(count)};
}
export function createApp({store,hostToken,origin,trustProxy=0,staticDir=defaultStatic}){
  if(!/^[\x21-\x7E]{32,200}$/.test(hostToken||''))throw new Error('HOST_ACCESS_TOKEN must be 32–200 non-space ASCII characters; use a random value.');
  const allowedOrigin=new URL(origin);
  if(!['http:','https:'].includes(allowedOrigin.protocol)||allowedOrigin.origin!==origin)throw new Error('APP_ORIGIN must be an http(s) origin without a trailing slash.');
  const app=express(), secret=hash(hostToken);
  app.disable('x-powered-by');
  if(trustProxy)app.set('trust proxy',trustProxy);
  app.use((_req,res,next)=>{
    res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});
    next();
  });
  app.use('/api',(_req,res,next)=>{res.set('Cache-Control','no-store');next();});
  const requestLimit=rateLimit({windowMs:15*60_000,limit:15,standardHeaders:'draft-8',legacyHeaders:false,message:release()});
  const hostLimit=rateLimit({windowMs:15*60_000,limit:30,skipSuccessfulRequests:true,standardHeaders:'draft-8',legacyHeaders:false,message:release()});
  const parse=express.json({limit:'8kb'});
  app.post('/api/requests',requestLimit,(req,res,next)=>{
    if(req.get('origin')!==origin||!req.is('application/json'))return res.status(403).json({message:'მოთხოვნა უარყოფილია.'});
    if(Number(req.get('content-length')||0)>8192)return res.status(413).json({message:invalid});
    next();
  },parse,async(req,res)=>{
    const entry=validated(req.body);
    if(!entry)return res.status(400).json({message:invalid});
    const id=randomUUID();
    try{await store.add(id,entry);}
    catch{return res.status(503).json({message:temporary});}
    res.status(201).json({reference:id.slice(0,8).toUpperCase()});
  });
  app.get('/api/host/requests',hostLimit,async(req,res)=>{
    const match=/^Bearer ([\x21-\x7E]{32,200})$/.exec(req.get('authorization')||'');
    if(!match||!timingSafeEqual(hash(match[1]),secret))return res.status(401).json({message:unauthorized});
    try{res.json({requests:await store.latest()});}
    catch{res.status(503).json({message:temporary});}
  });
  app.use('/api',(_req,res)=>res.status(404).json({message:'გვერდი ვერ მოიძებნა.'}));
  app.use(express.static(staticDir,{index:false,dotfiles:'ignore'}));
  app.get(['/','/requests'],(_req,res)=>res.sendFile('index.html',{root:staticDir}));
  app.use((_req,res)=>res.status(404).send('გვერდი ვერ მოიძებნა.'));
  app.use((err,_req,res,_next)=>{
    const status=err.type==='entity.too.large'?413:err.type==='entity.parse.failed'?400:err.status===404?404:500;
    res.status(status).json({message:status===500?temporary:status===404?'გვერდი ვერ მოიძებნა.':invalid});
  });
  return app;
}
