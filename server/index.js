import {createApp} from './app.js';
import {createPool,createStore} from './db.js';

const port=Number(process.env.PORT||3001), trustProxy=Number(process.env.TRUST_PROXY_HOPS||0);
if(!Number.isInteger(port)||port<1||port>65535||!Number.isSafeInteger(trustProxy)||trustProxy<0){
  throw new Error('Check PORT and TRUST_PROXY_HOPS.');
}
const pool=createPool();
pool.on('error',()=>console.error('An idle database connection failed.'));
const app=createApp({store:createStore(pool),hostToken:process.env.HOST_ACCESS_TOKEN,origin:process.env.APP_ORIGIN,trustProxy});
const server=app.listen(port,()=>console.log('Varjanisi API ready on port '+port));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>pool.end()));
