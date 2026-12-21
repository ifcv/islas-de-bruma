// Simulación local de la parte de SpreadsheetApp empleada por la plantilla.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const copy=o=>JSON.parse(JSON.stringify(o));

function iniciar(delimitador=','){
 const tabs=[], avisos=[];
 const ui={alert(s){avisos.push(s)}};
 function sheet(name){
  const hoja={name,datos:[],cols:26,getLastRow(){return this.datos.length},getLastColumn(){return this.datos[0]?.length||0},
   setName(n){this.name=n},getMaxRows:()=>1000,getMaxColumns(){return this.cols},
   insertColumnsAfter(k,n){this.cols+=n},getImages:()=>[],getDrawings:()=>[],getCharts:()=>[],
   setHiddenGridlines(){return this},setTabColor(){},setFrozenRows(){},setColumnWidths(){},setRowHeightsForced(){},
   getRange(a,col,height,width){
    const h=this;
    return {
     setFormula(){},getValue:()=>delimitador===','?7:'#ERROR!',clearContent(){},
     setValues(v){if(typeof a==='number'){
       assert.equal(v.length,height);assert(v.every(r=>r.length===width));assert(width<=h.cols);
       h.datos=copy(v)
      }else{
       assert.equal(a,'A5:H51');h.datos.splice(4,47,...copy(v))
      }
      return this
     },
     getValues(){
      const [,first,lastCol,last]=a.match(/^A(\d+):([A-Z])(\d+)$/);
      return h.datos.slice(+first-1,+last).map(r=>r.slice(0,lastCol.charCodeAt(0)-64).map(v=>
        typeof v==='string'&&v.startsWith('=Mundo!B')?app.getSheetByName('Mundo').datos[+v.slice(8)-1][1]:v
      ))
     },
     setBackgrounds(matrix){assert(matrix.every(r=>r.every(c=>/^#[0-9a-f]{6}$/i.test(c))));return this},
     setFontColors(){return this},setFontSizes(){return this},setFontWeights(){return this},
     setHorizontalAlignments(){return this},setVerticalAlignment(){return this},setWrapStrategies(){return this},
     merge(){},setDataValidation(){}
    }
   }
  };
  tabs.push(hoja);return hoja;
 }
 const app={getSheets:()=>tabs,getSheetByName:n=>tabs.find(t=>t.name===n),insertSheet:sheet,setActiveSheet(){}};
 sheet('Hoja 1');
 const api={SpreadsheetApp:{getActive:()=>app,getUi:()=>ui,flush(){},WrapStrategy:{WRAP:'wrap',CLIP:'clip'},
 newDataValidation(){return {setAllowInvalid(){return this},requireNumberBetween(){},requireValueInList(){},build(){return {}}}}},
 LockService:{getDocumentLock:()=>({waitLock(){},releaseLock(){}})}};
 vm.createContext(api);
 for(const n of ['Codigo.gs','Plantilla.gs'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',n),'utf8'),api);
 api.prepararBruma();
 assert.match(avisos[0],/Libro listo/);
 assert.equal(tabs.length,15);
 assert(tabs[0].datos[37][0].includes('Jugador!B5'+delimitador+'CHOOSE'));
 const db=Object.fromEntries(tabs.map(t=>[t.name,t.datos.slice(4)]));
 const r=api.cargarBruma();
 assert.equal(r.cfg.sp.length,11);assert.equal(r.cfg.npc.length,11);assert.equal(r.rows.length,47);
 api.prepararBruma();assert.match(avisos[1],/sola pestaña vacía/);assert.equal(tabs.length,15);
 return {api,app,db}
}
module.exports=iniciar;
if(require.main===module){
 for(const sep of [',',';']){
  const {api}=iniciar(sep);
  const a=api.cargarBruma().rows;
  assert.equal(api.guardarBruma(a,copy(a)).revision,1);
  assert(api.guardarBruma(a,copy(a)).conflicto);
 }
 console.log('OK · instalación, dos separadores, protección de datos, guardado y conflictos');
}
