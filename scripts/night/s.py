import asyncio,base64,sys,json,time
from playwright.async_api import async_playwright
SET=open('/home/claude/night/set.js').read()
async def main():
  p=await async_playwright().start()
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  g=await b.new_page(viewport={'width':960,'height':540}); g.on('pageerror',lambda e:print('E',str(e)[:300]))
  g.set_default_timeout(900000)
  await g.goto('http://127.0.0.1:4210/office?check=1&hq=1',wait_until='domcontentloaded')
  await g.wait_for_function('window.office&&window.office.seatedReady&&window.office.seatedReady.size>=18',timeout=400000)
  await g.wait_for_timeout(5000)
  print('ready',flush=True)
  import os
  while True:
    # simple command loop: run each job file dropped in the folder
    js=[f for f in sorted(os.listdir('/home/claude/night/jobs')) if f.endswith('.json')]
    if not js: await asyncio.sleep(1); continue
    f='/home/claude/night/jobs/'+js[0]; j=json.load(open(f)); os.remove(f)
    if j.get('quit'): break
    t=time.time()
    try:
      if j.get('js'): print('R',await g.evaluate(j['js']),flush=True)
      if j.get('out'):
        d=await g.evaluate(open('/home/claude/night/set.js').read()+';window.shoot('+json.dumps(j)+')')
        open(j['out'],'wb').write(base64.b64decode(d.split(',')[1])); print('shot',j['out'],round(time.time()-t),flush=True)
    except Exception as e: print('ERR',str(e)[:800],flush=True)
  await b.close()
asyncio.run(main())
