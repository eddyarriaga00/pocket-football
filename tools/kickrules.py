"""Run from the repository root with Python Playwright and Chromium installed."""
from pathlib import Path
from shutil import which
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':640},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 p.add_init_script("localStorage.setItem('pg.settings',JSON.stringify({gfx:'2d',snd:false,mus:false}))")
 # Expose only in the intercepted local test copy.
 p.route('**/js/game.js',lambda r:r.fulfill(content_type='application/javascript',body=Path('js/game.js').read_text().replace('dbg: {','dbg: { setupPlay, finish, FIN, canChallenge, kickNow, kickTick, kickoffTo, onsideOk, finishTry, finishBlockedPat, fumbleBack,',1)))
 p.goto(f'http://localhost:{s.server_port}/dev.html?test')
 print(p.evaluate("""()=>{
 const d=PG.dbg;d.auto(true);
 let cases=0;
 function check(ok,label){if(!ok)throw Error(label);cases++}
 function start(t,free,back=0,on=false){
   PG.startGame({a:1,b:6,ql:120});
   d.G.koBack=back; d.beginKickoff(t,free,on);
   return d.ps;
 }
 for(const t of [0,1])for(const free of [false,true]){
   const dir=t===0?1:-1,own=t===0?0:100;
   const rec=()=>d.P.filter(p=>p.team===t);
   let ps=start(t,free);
   check(ps.ko.dyn && rec().filter(p=>(p.sy-own)*dir>=30).length===9,'setup');
   ps=start(t,free,0,true);
   check(rec().filter(p=>{const z=(ps.los-p.sy)*dir;return z>=10&&z<=25}).length===9,'onside setup');
   d.kickNow();
   for(let i=0;i<300 && d.G.state==='kicka';i++)d.kickTick(.02);
   check(d.G.state==='dead','onside completion');
   for(const [back,dist,expected] of [[0,24,free?50:40],[5,26,free?55:45],[0,44,free?50:44],[0,-1,35],...free?[]:[[-15,-1,20]]]){
     ps=start(t,free,back);
     Object.assign(ps.ko,{x:5,y:own+dir*dist,tb:dist<=0,short:dist>20});
     d.kickNow();
     for(let i=0;i<300 && d.G.state==='kicka';i++)d.kickTick(.02);
     check(d.G.los===own+dir*expected,[t,free,back,dist,expected,d.G.los].join('/'));
   }
 }
 for(const sign of [-1,1]){
   const ps=start(1,false);
   d.kickoffTo(-8,sign);
   check(ps.ko.oob&&!ps.ko.tb,'wide before goal');
   for(let i=0;i<300 && d.G.state==='kicka';i++)d.kickTick(.02);
   check(d.G.los===60 && (d.G.bx-26.67)*sign>0,'hash');
 }
 for(const off of [0,1]){
   const own=off===0?0:100, dir=off===0?1:-1;
   for(const [team,y,kind,got,pts,who] of [
     [off,100-own,'td',null,2,off],
     [1-off,own,'td',null,2,1-off],
     [1-off,100-own,'tackle',own+dir*90,1,off],
     [1-off,100-own,'tackle',own+dir*98,0,off],
     [off,own,'oob',null,1,1-off],
     [off,50,'tackle',null,0,off]]){
     const ps=start(off,false), g=d.G;
     g.try2=off;ps.mode='pass';ps.carrier=d.P.find(p=>p.team===team);
     ps.carrier.y=y;ps.gotY=got;
     d.finishTry(kind);
     check(g.score[who]===pts&&g.score[1-who]===0&&g.try2===null&&g.pendKO===1-off,'try '+[off,team,y,got,pts,g.score]);
   }
   for(const returned of [true,false]){
     const ps=start(off,false), g=d.G;
     g.patKick=off; ps.mode='kick';ps.carrier=d.P.find(p=>p.team!==off);
     ps.carrier.y=returned?own:100-own;ps.gotY=own+dir*80;
     d.finishBlockedPat(returned?'td':'tackle');
     check(g.score[returned?1-off:off]===(returned?2:1)&&g.pendKO===1-off,'blocked kick');
   }
   const ps=start(off,false),g=d.G;
   g.try2=off;ps.mode='run';ps.turnover=false;
   const by=d.P.find(p=>p.team===off),other=d.P.find(p=>p.team===off&&p!==by);
   const ball={y:50+dir*3};
   check(!d.fumbleBack({by,y0:50},ball,by),'own recovery');
   check(d.fumbleBack({by,y0:50},ball,other),'try teammate');
   check(!d.fumbleBack({by,y0:50,tb:true},ball,null),'end zone');
 }
 start(1,true);
 d.auto(false);
 check(d.onsideOk(),'declare after safety');
 return cases+' rule checks passed';
 }"""))
 assert not errors,errors
 print(p.evaluate(Path('tools/spotcheck.js').read_text()))
 assert not errors,errors
 print(p.evaluate(Path('tools/timeouts.js').read_text()))
 assert not errors,errors
