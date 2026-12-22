import asyncio,os,sys,base64,time
from playwright.async_api import async_playwright
B='/home/claude/comic/'
async def page(p):
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  g=await b.new_page(viewport={'width':1080,'height':1920})
  g.on('console',lambda m:'GL Driver' in m.text or print(m.text[:400])); g.on('pageerror',lambda e:print('ERR',e))
  async def r(route):
   u=route.request.url
   f='/home/claude/ninja/node_modules/three/'+u.split('three@0.170.0/')[1] if 'three@0.170.0/' in u else B+u.split('x.test/')[-1]
   if not os.path.isfile(f): return await route.fulfill(status=404)
   ct={'js':'text/javascript','ml':'text/html'}.get(f[-2:],'font/woff2')
   await route.fulfill(body=open(f,'rb').read(),content_type=ct,headers={'access-control-allow-origin':'*'})
  await g.route('**/*',r); await g.goto('http://x.test/film.html'); await g.wait_for_function('self.film',timeout=90000); return b,g
async def main(ts):
 async with async_playwright() as p:
  b,g=await page(p); print(await g.evaluate('[film.TOTAL,JSON.stringify(film.PAGES)]'))
  for i,t in enumerate(ts):
   s=time.time(); d=await g.evaluate('t=>film.jpg(t)',t); open(f'st{i:02d}.jpg','wb').write(base64.b64decode(d.split(',')[1])); print(t,round(time.time()-s,2))
  await b.close()
if __name__=='__main__': asyncio.run(main([float(x) for x in sys.argv[1:]]))
