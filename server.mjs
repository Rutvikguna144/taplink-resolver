import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {compile,respond} from './resolver.mjs';
const source = process.env.CARD_CONFIG || 'cards.example.json';
const readCards=async()=>compile(JSON.parse(await readFile(source,'utf8')));
let lastValid = await readCards();
const port = Number(process.env.PORT || 8787);
createServer(async (req,res)=>{
  try {
    const path=req.url || '/';
    if(!path.startsWith('/') || path.startsWith('//')) {
      res.writeHead(400).end(); return;
    }
    try { lastValid=await readCards(); } catch { /* Keep serving the last valid snapshot. */ }
    const r = respond(new Request('http://localhost'+path,{method:req.method || 'GET'}),lastValid);
    res.writeHead(r.status,Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch { res.writeHead(500,{'cache-control':'no-store'}).end('Card service unavailable'); }
}).listen(port,'127.0.0.1',()=>console.log('Demo at http://127.0.0.1:'+port+'/c/demo-cafe'));
