import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPreviewServer} from './preview-server.mjs';
test('server refuses missing secrets',()=> assert.throws(()=>createPreviewServer({pin:'1234'})));
test('preview locks HTML, bundles and artwork; verifies sessions and supports logout', async()=>{
 const dir=await mkdtemp(join(tmpdir(),'red-preview-'));
 await mkdir(join(dir,'assets'));
 await writeFile(join(dir,'index.html'),'<html><body>RED DESIGN</body></html>');
 await writeFile(join(dir,'assets','a.js'),'ARTWORK');
 const server=createPreviewServer({pin:'1234',secret:'a'.repeat(48),distDir:dir,localHttp:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const request=(url,options={})=>fetch(base+url,{redirect:'manual',...options});
 try{
  assert.match(await (await request('/')).text(),/Private design/);
  assert.equal((await request('/assets/a.js')).status,404);
  assert.equal((await request('/__preview/unlock',{method:'POST',body:'pin=0000'})).status,401);
  const auth=await request('/__preview/unlock',{method:'POST',body:'pin=1234'});
  assert.equal(auth.status,303);const cookie=auth.headers.get('set-cookie').split(';')[0];
  const headers={cookie};
  assert.match(await (await request('/',{headers})).text(),/RED DESIGN/);
  assert.equal(await (await request('/assets/a.js',{headers})).text(),'ARTWORK');
  assert.equal((await request('/assets/a.js',{headers:{cookie:cookie+'x'}})).status,404);
  const lock=await request('/__preview/lock',{method:'POST',headers});
  assert.equal(lock.status,303);assert.match(lock.headers.get('set-cookie'),/Max-Age=0/);
  assert.match(lock.headers.get('location'),/businessforensics.tech/);
  for(let i=0;i<5;i++)assert.equal((await request('/__preview/unlock',{method:'POST',body:'pin=0000'})).status,401);
  assert.equal((await request('/__preview/unlock',{method:'POST',body:'pin=1234'})).status,429);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
