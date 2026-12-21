// Ejecutar con Node y Playwright desde la raíz del proyecto.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {api:mock,app}=require('./libro.cjs')();
const copy=x=>JSON.parse(JSON.stringify(x));
const db=Object.fromEntries(app.getSheets().map(t=>[t.name,t.datos.slice(4)]));
async function qa(){
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM || undefined})
try{
const pg=await browser.newPage({viewport:{width:1030,height:650}}),errors=[];
pg.on('pageerror',err=>{errors.push(err.message);console.log('PAGE ERROR',err.message)});
pg.setDefaultTimeout(4000);
await pg.route('http://localhost:8217/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('src/Juego.html')}));
await pg.exposeFunction('getMock',()=>copy(mock.cargarBruma()))
await pg.exposeFunction('putMock',(rev,p)=>copy(mock.guardarBruma(rev,p)))
await pg.addInitScript(()=>{window.google={script:{run:{withSuccessHandler(ok){return {cargarBruma:()=>getMock().then(ok,console.error)}},withFailureHandler(err){return {withSuccessHandler(ok){return {cargarBruma:()=>getMock().then(ok,err),guardarBruma:(r,p)=>putMock(r,p).then(ok,err)}}}}}}}})
const js=s=>pg.evaluate(s);
const shot=async n=>{await pg.waitForTimeout(100);if(process.env.CAPTURAS)await pg.screenshot({path:n+'.png'})}
const wait=async()=>{await pg.waitForFunction('ready').catch(async e=>{throw Error(await pg.locator('body').innerText())})}
const sync=async()=>{await js('flush()');await pg.waitForFunction('!busy'); console.log('sync',await js('[$("sync").textContent,$("caption").textContent]'));assert(await js('dirty===saved&&!conflict'))}
await pg.goto('http://localhost:8217/');await wait()
await shot('start')
await pg.keyboard.press('ArrowUp');await pg.keyboard.press('ArrowUp');await pg.keyboard.press('Space');await shot('town')
assert.equal(await js("p.inside"),2);
await sync()
await pg.reload();await wait();assert.equal(await js('p.inside'),2);
await js(`Math.random=()=>.44;
function follow(X,Y){
 let paths=[[p.x,p.y,[]]],tried=new Set();
 while(paths.length){
  let [x,y,seq]=paths.shift();
  if(x===X&&y===Y){
   seq.forEach(d=>move(...d));if(p.x!==x||p.y!==y)throw Error('path '+[x,y,p.x,p.y]);return
  }
  if(tried.has(x+','+y))continue;
  tried.add(x+','+y);
  for(let [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
   if(p.inside?canWalk(x+dx,y+dy,p.zone,p.inside):path(x+dx,y+dy))paths.push([x+dx,y+dy,[...seq,[dx,dy]]])
  }
 }
 throw Error('unreachable '+[X,Y])
}
function battle(){
 for(let it=0;p.battle&&it<50;it++){
  let b=p.battle;
  if(!isDuel(b)&&chance()===100)turn('catch');
  else if(forecast()==='Impacto fuerte')turn('guard');
  else if(mine().hp<15&&p.potions)turn('potion');
  else if(isDuel(b)&&b.energy)turn('burst');
  else turn('hit')
 }
}
function visit(i){
 if(i)dispatch('zone'+i);
 if(p.zone!==i)throw Error('zona no disponible');
 const [ch,tr,bo]=routes[i];
 follow(...ch);interact();if(!p.chests[i])throw Error('cofre');
 follow(...tr);interact();battle();
 if(!p.trainers[i])throw Error('derrota: '+i);
 follow(17,8);interact();if(p.inside!==1)throw Error('cave');
 follow(3,3);interact();if(!p.gems[i])throw Error('cristal');
 follow(16,3);interact();battle();if(!p.medals[i])throw Error('medal '+i);
}
function boss(i){
 exitArea();follow(...routes[i][2]);interact();battle();
 if(!p.notes[i])throw Error('guardian: '+i+' '+message);
 closePanel();check(p);return [noteCount(),form(mine()),mine().lv]
}
true`)
await js("follow(16,4);interact();follow(4,4);interact();dispatch('buyP');closePanel();exitArea();follow(3,8);true")
assert.equal(await js('p.gold'),23);
for(let i=0;i<5;i++){
 await js('visit('+i+')')
 if(i===0)await shot('cave')
 console.log('passed',await js('boss('+i+')'));
 if(i===1)await shot('night')
 await sync()
}
await js("start('wild');turn('guard');true")
await sync();await pg.reload();await wait()
assert.equal(await js('p.battle.energy'),1)
console.log('reload battle',await js('JSON.stringify(p.battle)'))
await js("p.battle.enemy.hp=1;turn('catch');true")
assert.equal(await js("yes(p.team)"),7)
await js("dispatch('team');dispatch('swap10');true")
assert.equal(await js("p.active"),10)
await sync()
assert.equal(mock.cargarBruma().rows[2][3],10);
for(const name of ['team','bag','tasks','dex','info','sail','save'])await js("panel('"+name+"');closePanel();true")
const code2=await js('JSON.stringify(p)')
await js("dispatch('newAsk');dispatch('new');true")
await pg.waitForFunction("!busy")
assert.equal(await js("noteCount()"),0)
await js("panel('save')");await pg.fill('#code',code2);await js("dispatch('importAsk');dispatch('import');true")
await pg.waitForFunction("!busy")
assert.equal(await js("noteCount()"),5)
app.getSheetByName('Jugador').datos[6][0]=42
await js("p.gold=909;mark();flush()");await pg.waitForFunction('!busy')
assert.equal(await js('conflict'),true);assert.equal(mock.cargarBruma().rows[2][0],42)
console.log('conflict passed')
app.getSheetByName("Especies").datos[15]=[11,'Turba','Hoja',27,5,3,'Le gustan los volcanes.']
app.getSheetByName('NPC').datos[15]=[11,5,'Villa','Fabi',11,4,'Buenas.']
db.Tiendas[4][3]=3
await pg.reload();await wait()
assert.equal(await js("names.length"),12);
await js("enter(2);panel('hall');dispatch('duel11');true")
assert.equal(await js('p.battle.enemy.id'),11)
await shot('duel')
await js("turn('run');dispatch('buyN');closePanel();true");assert.equal(await js('p.gold'),39);
await pg.setViewportSize({width:300,height:750});await shot('side')
const old=await js(`(()=>{let s=fresh();s.v=1;s.team=s.team.slice(0,11);s.seen=s.seen.slice(0,11);s.zone=1;s.notes[0]=true;s.trainers[0]=true;s.team[1]=unit(1,2);s.seen[1]=true;return restore(s)})()`)
assert.equal(old.zone,1);assert.equal(old.medals[0],true)
console.log('migrated',old.party)
await js("dispatch('zone0');start('wild');p.battle.enemy.hp=1;turn('catch');true")
await js("start('trainer');dispatch('pick1');true")
assert.equal(await js("p.active"),1)
await js("turn('run');true");await sync();
console.log('errors',errors);assert(!errors.length)
}finally{await browser.close()}
}
qa();
