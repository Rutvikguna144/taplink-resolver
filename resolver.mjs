const slug = /^[a-z0-9][a-z0-9-]{0,62}$/;
const allowed = {review:'Leave a review', contact:'Contact the shop', website:'Visit website'};
const esc = (value) => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeUrl(value) {
  if(typeof value !== 'string' || value.length > 2048) return null;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
export function compile(raw) {
  if (!raw || Array.isArray(raw) || typeof raw !== 'object') throw new Error('cards must be an object');
  const result = new Map();
  for (const [id, c] of Object.entries(raw)) {
    if (!slug.test(id) || !c || typeof c.name !== 'string' || !c.name.trim() || c.name.length > 100) throw new Error('invalid card: '+id);
    if (c.mode === 'paused') result.set(id,{name:c.name,mode:c.mode});
    else if (c.mode === 'direct') {
      const destination = safeUrl(c.destination);
      if (!destination) throw new Error('invalid HTTPS destination: '+id);
      result.set(id,{name:c.name,mode:c.mode,destination});
    } else if (c.mode === 'page') {
      const links = Object.entries(allowed).flatMap(([key,label])=>{
        const value = c.links?.[key];
        if(value == null || value === '') return [];
        const url = safeUrl(value);
        if (!url) throw new Error('invalid HTTPS link: '+id+' '+key);
        return [{key,label,url}];
      });
      if(!links.length) throw new Error('page needs a link: '+id);
      result.set(id,{name:c.name,mode:c.mode,links});
    } else throw new Error('invalid card mode: '+id);
  }
  return result;
}
const headers = {
  'cache-control':'no-store',
  'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options':'nosniff',
  'referrer-policy':'no-referrer'
};
function html(title,inner,status=200){
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><style>body{margin:0;background:#fbf7ed;color:#2a0e12;font:1rem system-ui}main{width:min(90%,28rem);margin:10vh auto}a{display:block;color:#2a0e12;background:#fff;border:1px solid #dcd1c3;border-radius:12px;padding:14px;margin:10px 0}a.primary{background:#521e2a;color:#fff}a:focus-visible{outline:3px solid #336699;outline-offset:4px}small{display:block;margin-top:2rem}</style><main><h1>'+esc(title)+'</h1>'+inner+'</main></html>',{status,headers:{...headers,'content-type':'text/html; charset=utf-8'}});
}
export function respond(req, cards) {
  let res;
  if (!['GET','HEAD'].includes(req.method)) return new Response(null,{status:405,headers:{...headers,allow:'GET, HEAD'}});
  const path = new URL(req.url).pathname;
  const match = /^\/c\/([^/]+)$/.exec(path);
  const c = match && slug.test(match[1]) ? cards.get(match[1]) : undefined;
  if(!c) res=html('Card not found','<p>Check the printed link and try again.</p>',404);
  else if(c.mode==='paused') res=html('Card temporarily unavailable','<p>Please check back later.</p>');
  else if(c.mode==='direct') res=new Response(null,{status:302,headers:{...headers,location:c.destination}});
  else res=html(c.name,c.links.map(l=>'<a class="'+(l.key==='review'?'primary':'secondary')+'" href="'+esc(l.url)+'">'+l.label+'</a>').join('')+'<small>Powered by TapLink</small>');
  return req.method==='HEAD'?new Response(null,{status:res.status,headers:res.headers}):res;
}
