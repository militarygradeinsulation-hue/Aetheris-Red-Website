import { createServer } from 'node:http';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const SESSION = 'aetheris_red_preview';
const TTL = 60 * 60 * 4;
const WINDOW = 15 * 60 * 1000;
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.ico':'image/x-icon','.mp4':'video/mp4','.wasm':'application/wasm' };
const PUBLIC_SITE = 'https://businessforensics.tech/?design=public';

function equal(a,b) {
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x,y);
}
function gate(error='') {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Aetheris | Private design</title><style>*{box-sizing:border-box}body{margin:0;background:#090909;color:#f6efe4;font:16px system-ui;display:grid;place-items:center;min-height:100dvh;padding:24px}main{width:min(100%,420px);border:1px solid #4b4b4b;padding:32px}small{letter-spacing:.19em;color:#ef392c}h1{font-size:32px;margin:16px 0}label{display:block;margin:24px 0 8px}input,button{width:100%;padding:14px;font:inherit;color:inherit}input{background:#111;border:1px solid #777}button{background:#c7110c;border:0;margin-top:12px;font-weight:700;cursor:pointer}a{color:#f6efe4;display:inline-block;margin-top:24px}p{color:#f0a39b}</style><main><small>AETHERIS TECHNOLOGY</small><h1>Private design</h1><form method="post" action="/__preview/unlock"><label for="pin">Access code</label><input id="pin" name="pin" type="password" inputmode="numeric" required autocomplete="off" maxlength="32" autofocus><button>Unlock design</button></form><p role="status">${error}</p><a href="${PUBLIC_SITE}">Return to public website</a></main></html>`;
}

const lockControl = `<form method="post" action="/__preview/lock" style="position:fixed;right:12px;bottom:12px;z-index:2147483646;margin:0"><button type="submit" style="font:12px system-ui;color:#f6efe4;background:#111;border:1px solid #b62620;padding:10px 14px;cursor:pointer">Lock &amp; return to public site</button></form>`;

export function createPreviewServer({pin, secret, distDir='dist', localHttp=false}={}) {
  if (!pin || !/^\d{4,32}$/.test(pin) || !secret || Buffer.byteLength(secret)<32) throw new Error('Set PREVIEW_PIN and a random PREVIEW_SESSION_SECRET (32+ bytes).');
  const dir=resolve(distDir);
  const failures=new Map();
  let globalAttempts=[];
  const sign = value => createHmac('sha256',secret).update(value).digest('base64url');
  const valid = req => {
    const value=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION+'='))?.slice(SESSION.length+1)||'';
    const pieces=value.split('.');
    if(pieces.length!==3) return false;
    const [expires,nonce,sig]=pieces;
    return /^\d+$/.test(expires) && Number(expires)>Date.now() && equal(sign(expires+'.'+nonce),sig);
  };
  const cookie = (value,age) => `${SESSION}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${localHttp?'':'; Secure'}`;
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','private, no-store, max-age=0');
    res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Referrer-Policy','no-referrer');
    const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type});res.end(req.method==='HEAD'?undefined:body)};
    const redirect=(location)=>{res.writeHead(303,{Location:location});res.end()};
    const html=(status,body)=>send(status,body,MIME['.html']);
    try {
      const url=new URL(req.url,'http://localhost');
      const path=decodeURIComponent(url.pathname);
      if(req.method==='POST' && path==='/__preview/lock'){
        if(req.headers['sec-fetch-site']==='cross-site') return send(403,'Forbidden');
        res.setHeader('Set-Cookie',cookie('',0));
        return redirect(PUBLIC_SITE);
      }
      if(req.method==='POST' && path==='/__preview/unlock'){
        if(req.headers['sec-fetch-site']==='cross-site') return send(403,'Forbidden');
        const ip=req.socket.remoteAddress||'unknown', now=Date.now();
        globalAttempts=globalAttempts.filter(t=>now-t<WINDOW);
        for(const [k,v] of failures) if(now-v.since>=WINDOW) failures.delete(k);
        const old=failures.get(ip)||{since:now,count:0};
        if(old.count>=5||globalAttempts.length>=20) return html(429,gate('Too many attempts. Try again in 15 minutes.'));
        let body='';
        for await(const chunk of req){body+=chunk;if(body.length>2048)return send(413,'Request too large');}
        const attempt=new URLSearchParams(body).get('pin')||'';
        if(!equal(sign(attempt),sign(pin))){
          failures.set(ip,{since:old.since,count:old.count+1});globalAttempts.push(now);
          return html(401,gate('Incorrect access code.'));
        }
        failures.delete(ip);
        const value=`${now+TTL*1000}.${randomBytes(24).toString('base64url')}`;
        res.setHeader('Set-Cookie',cookie(value+'.'+sign(value),TTL));
        return redirect('/');
      }
      if(!['GET','HEAD'].includes(req.method)) return send(405,'Method not allowed');
      if(!valid(req)){
        if(path==='/' || path==='/index.html' || path==='/private-design') return html(200,gate());
        return send(404,'Not found');
      }
      const relative=path==='/' || path==='/private-design' ? 'index.html':path.slice(1);
      const file=resolve(dir,relative);
      if(!file.startsWith(dir+sep)||!MIME[extname(file)])return send(404,'Not found');
      const info=await stat(file).catch(()=>null);
      if(!info?.isFile())return send(404,'Not found');
      let content=await readFile(file);
      if(file===resolve(dir,'index.html'))content=content.toString('utf8').replace(/<\/body>/i,lockControl+'</body>');
      return send(200,content,MIME[extname(file)]);
    } catch { return send(400,'Invalid request'); }
  });
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const localHttp=process.env.PREVIEW_LOCAL_HTTP==='1';
  const server=createPreviewServer({pin:process.env.PREVIEW_PIN,secret:process.env.PREVIEW_SESSION_SECRET,localHttp});
  server.listen(Number(process.env.PORT||3000),localHttp?'127.0.0.1':'0.0.0.0',()=>console.log('Aetheris private preview ready'));
}
