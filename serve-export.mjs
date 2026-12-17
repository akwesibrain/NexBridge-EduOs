import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {dirname,resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),process.env.EDUOS_RELEASE === 'motion' ? 'out-motion' : process.env.EDUOS_RELEASE === 'redesign' ? 'out-redesign' : 'out');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain','.svg':'image/svg+xml','.ico':'image/x-icon'};
await readFile(resolve(root,'index.html'));
createServer(async(req,res)=>{
 try{
  const decoded=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const path=resolve(root,'.'+decoded+(decoded.endsWith('/')?'index.html':''));
  if(!path.startsWith(root+sep))throw new Error('Invalid path');
  const asset=await readFile(path);
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});
  res.end(req.method==='HEAD'?undefined:asset);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(Number(process.env.EDUOS_PORT || 5174),'127.0.0.1',()=>console.log('EduOS Next export listening'));
