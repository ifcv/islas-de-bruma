/** @OnlyCurrentDoc */
// Islas de Bruma 2.0 — una partida por libro. Sin servicios externos.
function onOpen(){
  SpreadsheetApp.getUi().createMenu('Islas de Bruma')
    .addItem('Jugar','jugarBruma')
    .addItem('Jugar en el lateral','lateralBruma')
    .addItem('Preparar libro vacío','prepararBruma')
    .addSeparator().addItem('Comprobar el libro','revisarBruma').addToUi();
}
function jugarBruma(){
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutputFromFile('Juego').setWidth(1040).setHeight(700),'Islas de Bruma 2.0 · Las cinco mareas');
}
function lateralBruma(){
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutputFromFile('Juego').setTitle('Islas de Bruma 2.0'));
}
function revisarBruma(){
  const ui=SpreadsheetApp.getUi();
  try{
    const r=cargarBruma();
    ui.alert('Libro conectado. Revisión '+r.rows[0][0]+'. '+r.cfg.sp.length+' especies y '+r.cfg.npc.length+' entrenadores. Abre Jugar para validar la partida.');
  }catch(e){ui.alert(e.message)}
}
function hoja_(n){
  const h=SpreadsheetApp.getActive().getSheetByName(n);
  if(!h)throw Error('Falta la pestaña '+n+'. Usa el libro de la versión 2.0.');
  return h;
}
function bloque_(){return hoja_('Jugador').getRange('A5:H51')}
function validar_(ok,msg){if(!ok)throw Error(msg)}
function entero_(n,min,max){return Number.isInteger(n)&&n>=min&&n<=max}
function reglas_(){
  function leer(n,a){
    const t=hoja_(n).getRange(a).getValues();
    // Se aceptan textos corrientes, sin etiquetas HTML, fechas ni fórmulas exportadas como texto.
    t.forEach((r,i)=>r.forEach(v=>validar_(typeof v==='number'||(typeof v==='string'&&!/[<>&\u0000-\u001f]/.test(v)&&v.length<240&&v.charAt(0)!=='='),n+' · texto no admitido en la fila '+(i+5))));
    while(t.length&&t[t.length-1].every(v=>v===''))t.pop();
    return t;
  }
  const sp=leer('Especies','A5:G28'),npc=leer('NPC','A5:G24'),world=leer('Mundo','A5:E9'),
    shop=leer('Tiendas','A5:E9'),moves=leer('Movimientos','A5:C10'),settings=leer('Ajustes','A5:B11').map(r=>r[1]);
  const nombre=v=>typeof v==='string'&&v.trim()&&v.length<=22;
  const num=entero_,ok=validar_;
  ok(sp.length>=11&&npc.length>=10&&world.length===5&&shop.length===5&&moves.length===6&&settings.length===7,'Faltan datos. Conserva las filas originales de los editores.');
  sp.forEach(([id,n,t,h,z,d,l],i)=>ok(id===i&&nombre(n)&&['Hoja','Marea','Brasa'].includes(t)&&num(h,10,90)&&num(z,i<6?0:1,i<6?0:5)&&num(d,0,10)&&typeof l==='string'&&l.length<=150,'Especies · fila '+(5+i)+'. Comprueba ID, nombre, tipo, PV, isla y dibujo.'));
  npc.forEach(([id,z,rol,n,s,lv,d],i)=>ok(id===i&&num(z,1,5)&&(i>=10||z===i%5+1)&&rol===(i<5?'Ruta':i<10?'Líder':'Villa')&&nombre(n)&&num(s,0,sp.length-1)&&num(lv,1,15)&&typeof d==='string'&&d.length<=150,'NPC · revisa la fila '+(5+i)));
  world.forEach(([id,n,t,c,b],i)=>ok(id===i+1&&nombre(n)&&nombre(t)&&nombre(c)&&num(b,1,14)&&sp.some(v=>v[4]===id),'Mundo · revisa la isla '+id+' y asigna al menos un salvaje.'));
  shop.forEach((r,i)=>ok(r[0]===i+1&&r.slice(2).every(v=>num(v,1,999)),'Tiendas · revisa la fila '+(5+i)));
  moves.forEach((r,i)=>ok(num(r[1],1,[80,80,80,100,3,100][i])&&num(r[2],0,10),'Movimientos · revisa la fila '+(5+i)));
  settings.forEach((v,i)=>ok(num(v,[50,5,10,0,1,2,3][i],[180,90,300,50,1000,9,15][i]),'Ajustes · revisa la fila '+(5+i)));
  ok(settings[5]<settings[6],'Ajustes · las evoluciones deben estar en orden.');
  return {sp,npc,world,shop,moves,settings};
}
function cargarBruma(){
  const cfg=reglas_(),rows=bloque_().getValues();
  validar_(rows.every(r=>r.every(v=>typeof v==='string'||typeof v==='number')),'Jugador solo admite números y textos. Comprueba los formatos.');
  validar_(rows.slice(4,9).every((r,i)=>r[0]===i+1&&r.slice(1,7).every(v=>v===0||v===1))&&rows[2].slice(4).every(v=>v===0||v===1),'Las banderas de Jugador deben valer 0 o 1.');
  validar_(rows[1][0]==='Monedas'&&rows[9][0]==='Especie · ID'&&rows[38][0]==='Pasos','Formato de Jugador incorrecto. Instala el código en la hoja 2.0.');
  return {cfg,rows};
}
// El cliente envía solo números y un conjunto cerrado de estados.
// La comparación con la lectura previa protege frente a ventanas desactualizadas.
function guardarBruma(anterior,nuevo){
  const lock=LockService.getDocumentLock();
  lock.waitLock(12000);
  try{
    const range=bloque_(),live=range.getValues();
    if(JSON.stringify(live)!==JSON.stringify(anterior))return {conflicto:true};
    const ok=validar_,num=entero_;
    ok(Array.isArray(nuevo)&&nuevo.length===47,'Tamaño de partida incorrecto');
    const headers=[1,3,9,34,36,38];
    nuevo.forEach((r,i)=>{
      ok(Array.isArray(r)&&r.length===8,'Fila no válida');
      if(headers.includes(i)){nuevo[i]=live[i];return}
      r.forEach((v,j)=>ok(num(v,-999,1e9)||v===''||
        (i===35&&j===0&&['trainer','leader','extra','wild','boss'].includes(v))||
        (i>=39&&j===3&&['Victoria','Captura','Retirada','Derrota'].includes(v)),'Dato no válido en Jugador, fila '+(5+i)));
    });
    ok(num(live[0][0],0,1e9)&&num(nuevo[0][1],1,5)&&num(nuevo[0][4],0,2),'Ubicación incorrecta');
    const team=nuevo.slice(10,34);
    const slots=team.map(r=>r[5]).filter(Boolean);
    ok(new Set(slots).size===slots.length&&slots.length>=1&&slots.length<=6&&team[nuevo[2][3]]&&team[nuevo[2][3]][5]>0,'Revisa el equipo');
    team.forEach(([id,seen,lv,hp,xp,slot],i)=>ok(i===id&&num(seen,0,1)&&num(lv,0,15)&&num(slot,0,6)&&num(hp,0,165)&&num(xp,0,104)&&(lv?hp>0:!slot&&!hp&&!xp),'Revisa la especie '+i));
    nuevo[0][0]=live[0][0]+1;
    range.setValues(nuevo);
    SpreadsheetApp.flush();
    return {revision:nuevo[0][0]};
  }finally{lock.releaseLock()}
}
