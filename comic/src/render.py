import asyncio,sys,base64,subprocess,os,json
from playwright.async_api import async_playwright
from stills import page
async def main(ids):
 async with async_playwright() as p:
  b,g=await page(p); P=json.loads(await g.evaluate('JSON.stringify(film.PAGES)'))
  for i in ids:
   f0,f1=round(P[i]['t0']*30),round((P[i]['t0']+P[i]['d'])*30); o=f'part{i}.mp4'; tmp=f'tmp{i}.mp4'
   ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','19','-preset','veryfast','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
   for f in range(f0,f1):
    d=await g.evaluate('t=>film.jpg(t,.93)',f/30); ff.stdin.write(base64.b64decode(d.split(',')[1]))
   ff.stdin.close()
   if ff.wait()==0: os.rename(tmp,o); print('done',i,f1-f0,flush=True)
  await b.close()
asyncio.run(main([int(x) for x in sys.argv[1:]]))
