import { maquina } from './alzados-escorpio.js'
import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { cristalera } from './ventanas.js'

const cal=0xfcf9f1,gris=0x9a9893,piedra=0xc9ae99,acero=0x817973,plomo=0x343032
const vidrio=0x42565b

function gres(m,w,y,top,color,detalle){
  paño(m,0,(y+top)/2,0,w,top-y,color,M.marble,[0,0,w/3,(top-y)/3])
  if(!detalle)return
  const n=Math.ceil(w/.921)
  for(let i=1;i<n;i++)paño(m,(i/n-.5)*w,(y+top)/2,.009,.014,top-y,0xaa9082)
  for(let v=top-.896;v>y;v-=.896)paño(m,0,v,.012,w,.017,0x9f8d7f)
}

export function porteria(m,t,w,h,detalle){
  const tres=t.number==='3',ancho=w-(tres?.449:.321),alto=Math.min(h-.481,3.126)
  paño(m,0,h/2-.186,.042,w,h+.373,tres?0xefdbca:piedra,M.marble)
  paño(m,0,alto*.5,.071,ancho,alto,plomo,M.metal)
  if(tres){
    paño(m,0,1.228,.092,ancho-.1,2.411,0x544d4b,M.shutter)
    paño(m,0,2.769,.105,ancho-.124,.471,0x271e1e,M.rail,[0,0,ancho,1])
    if(detalle)for(let k=-2;k<=2;k++)m.box(k*.227,1.236,.118,.026,2.452,.039,plomo,M.metal)
  }else{
    cristalera(m,0,.052,ancho-.077,alto-.072,0x4c403b,0x36434a,detalle)
    if(detalle)for(let j=0;j<5;j++)m.box(0,alto-.097-j*.093,.172,ancho,.036,.034,acero,M.metal)
  }
  m.box(0,alto+.182,.081,.423,.271,.062,0x29496c,M.metal)
  letters(m,t.number,[0,alto+.183,.124],[1,0],.184,.198,cal)
  if(detalle)m.box(w*.5-.088,1.305,.098,.127,.326,.065,acero,M.metal)
  return true
}

// La banda oscura del antiguo local bancario sigue por la esquina.
// No se ha identificado un rótulo actual en ninguno de los dos frentes.
export function tiendaGuillen(datos){
  const {m,w,y,top,cota,filas}=datos
  const inicio=filas[1].r+.11,l=w-inicio
  paño(m,-l/2,(y+top)/2,0,inicio,top-y,piedra,M.marble)
  m.at(pose(inicio/2,0,0),()=>bajoUno({...datos,w:l,cota:x=>cota(x+inicio/2),i:3}))
}

export function bajoUno({m,i,w,y,top,cota,filas,detalle}){
  gres(m,w,y,top,0xe4cbb9,detalle)
  const lateral=i===11,n=lateral?5:2,a=lateral?filas[0].l:w,paso=a/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*paso-w*.5,b=cota(x)+.537
    const l=paso-.459,alto=top-b-.956
    const esPuerta=i===10 && j===1
    const z=esPuerta?cota(x)+.045:b
    paño(m,x,(b+alto+z)/2,.034,l,b+alto-z,plomo,M.metal)
    const u=j%3*.244
    paño(m,x,(b+alto+z)/2,.052,l-.143,b+alto-z-.194,0x8e9998,M.services,[u+.038,.753,u+.493,.996])
    if(detalle){
      for(const s of [-1,1])m.box(x+s*l*.5,(b+alto+z)/2,.055,.091,b+alto-z,.157,acero,M.metal)
      m.box(x,z,.075,l+.111,.072,.159,piedra,M.marble)
      if(esPuerta){
        m.box(x,z+1.301,.127,.092,2.571,.092,plomo,M.metal)
        m.box(x+.093,z+1.246,.183,.034,.581,.077,acero,M.chrome)
      }else if(!lateral || j%2===0){
        paño(m,x,z+.823,.106,l*.536,.839,0xd3ddd8)
        paño(m,x,z+.895,.119,l*.453,.447,j%2?0xb5c6b8:0xb8a398)
        paño(m,x,z+.536,.122,l*.375,.052,plomo)
      }else{
        paño(m,x,z+alto*.716,.089,l-.172,alto*.545,0xaba7a0,M.shutter)
        m.box(x,z+alto*.438,.106,l-.173,.052,.044,acero,M.metal)
      }
    }
  }
  if(lateral){
    const borde=filas[0].r,x=borde/2,z=cota(x)
    paño(m,x,(top+z-.968)*.5,.034,w-borde-.261,top-z-.957,0x847971,M.shutter,[0,0,1.67,4.35])
  }
  m.box(0,top-.438,.079,w,.742,.229,plomo,M.metal)
  m.box(0,top-.071,.145,w+.023,.083,.392,0x787272,M.metal)
  if(detalle)for(let i=0;i<3;i++)m.box(0,top-.247-.095*i,.197,w,.022,.03,0x62544c,M.metal)
}

export function bajoTres({m,w,y,top,cota,detalle}){
  gres(m,w,y,top,0xe6cbbb,detalle)
  for(const x of [-3.32,.533,2.715]){
    const a=1.124,b=cota(x),h=top-b-1.339
    paño(m,x,b+h/2,.067,a,h,gris,M.shutter,[0,0,1.8,3.7])
    if(detalle){
      for(const s of [-1,1])m.box(x+s*a*.5,b+h/2,.086,.061,h,.075,acero,M.metal)
      if(x<0)reja(m,x,b+h/2,.114,a,h,acero)
    }
  }
  if(detalle){
    maquina(m,.567,top-.881)
    for(const s of [-1,1])m.box(0,top-.251+s*.056,.071,w,.039,.037,plomo,M.metal)
  }
}

export function abakan(m,t,w,h,detalle){
  const alto=Math.min(2.893,h-.208)
  paño(m,0,h*.5-.139,.059,w,h+.278,0xdbbc8f,M.marble)
  cristalera(m,-.273,.043,w-.898,alto,0x373c42,vidrio,detalle)
  const x=w*.5-.441
  m.box(x,1.629,.12,.787,.435,.047,cal,M.metal)
  letters(m,'ABAKAN',[x,1.704,.155],[1,0],.701,.145,0x224575)
  letters(m,'SISTEMAS',[x,1.542,.155],[1,0],.559,.091,plomo)
  m.box(x,2.497,.092,.259,.207,.105,plomo,M.metal)
  letters(m,'5',[x,2.496,.153],[1,0],.157,.143,cal)
  return true
}

export function bajoCinco({m,w,i,nivel,y,cota,detalle,filas}){
  const lateral=i===14
  gres(m,w,y,nivel,0xe2c69a,detalle)
  const fin=lateral?w:filas[0].l,n=lateral?2:4,paso=fin/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*paso-w*.5
    const base=cota(x),h=nivel-base-.704
    paño(m,x,base+h/2-.148,.037,paso-.174,h+.295,0xd0cdc6,M.plaster)
    paño(m,x,nivel-.413,.056,paso-.326,.413,0x789096,M.glass)
    if(detalle){
      const k=Math.round(paso/.226)
      for(let u=1;u<k;u++)m.box(x+(paso-.326)*(u/k-.5),nivel-.418,.071,.032,.42,.061,piedra,M.marble)
      m.box(x,nivel-.416,.069,paso-.326,.023,.051,piedra,M.marble)
    }
  }
  if(!lateral){
    const x=filas[0].r/2,h=nivel-cota(x)-.412
    paño(m,x,nivel-.411-h/2,.047,w-filas[0].r-.087,h,acero,M.shutter,[0,0,2.31,3.761])
  }else{
    paño(m,-w/2+.931,nivel-.835,.097,1.61,.372,cal,M.marble)
    letters(m,'GONZÁLEZ GARBÍN',[-w/2+.932,nivel-.834,.109],[1,0],1.487,.177,plomo)
  }
}
