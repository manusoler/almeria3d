import { M } from './mesh.js'
import { pose } from './math.js'
import { drawFronts } from './tiendas.js'
import { flatRoof } from './azoteas.js'
import { elevationUV } from './balcones.js'
import { volumenConPaso } from './porticos.js'
import { contorno, paño } from './levante-arquitectura.js'
import { edificio } from './fincas.js'
import { letrero, personalizar, tapas, zebras } from './zapillo-barrio-escaparates.js'

const cal=0xfff8e9,piedra=0xe0d5bf
const bloques=[
  [[760.305,1011.725,24],[755.391,1035.461,1],'VAM Bar',tapas],
  [[756.17,1045.6,8],[768.121,1046.913,1],'Librería papelería Zebras',zebras],
  [[802.025,1048.975,11],[780.921,1064.214,1],'El Cable Ingles',tapas]
]

function mirador(m,x,y,paso,alto,k){
  const corto=k%7===1,puerta=!corto && k%4===0
  const w=Math.min(paso*.698,corto?1.044:puerta?1.618:1.482)
  const h=alto*(corto?.263:puerta?.777:.527),z=.061
  const tope=y+alto*.841
  if(puerta)paño(m,x,y+alto*.399,.035,w+.407,alto*.879,cal)
  // En las hileras altas basta un cerco plano, reservando el volumen
  // y la cara inferior para los vierteaguas que se ven desde la plaza.
  const y0=tope-h,iz=x-w*.5-.072,dr=x+w*.5+.072
  paño(m,x,tope-h*.5,z,w,h,cal,M.metal)
  paño(m,x,tope-h*.5,z+.013,w-.171,h-.172,k%3?0x405463:0x5d7076,M.window)
  paño(m,x,tope-h*.5,z+.032,.076,h,cal,M.metal)
  if(!corto)paño(m,x,tope-h*.317,z+.032,w,.066,cal,M.metal)
  paño(m,x,y0,z+.151,w+.144,.121,cal,M.marble)
  for(const d of [-.06,.06])m.quad([iz,y0+d,0],[dr,y0+d,0],[dr,y0+d,z+.151],[iz,y0+d,z+.151],
    cal,M.marble,undefined,[0,Math.sign(d),0])
  if(k%3===1){
    const b=h*(k%5?.44:.894)
    paño(m,x,tope-b*.5,.204,w-.044,b,0xe6e1d3,M.shutter)
  }
  if(puerta){
    m.box(x,y+.112,.201,w+.211,.157,.586,cal,M.marble)
    paño(m,x,y+.627,.479,w+.114,.862,0x434e51,M.rail,[0,0,w/1.717,1])
    paño(m,x,y+1.064,.513,w+.183,.043,cal,M.metal)
    for(const s of [-1,1])paño(m,x+s*w*.5,y+.634,.508,.054,.849,cal,M.metal)
  }
}

function alzado(m,w,base,techo,n,k,detalle){
  const h=techo-base,alto=h/n
  if(!detalle && w>2.519){
    paño(m,0,base+h*.5,.024,w,h,0xffeee0,M.exposed,elevationUV(M.exposed,w,n,k))
    return
  }
  if(!detalle)return
  const columnas=Math.round(w/3.486),paso=columnas?w/columnas:0
  for(let j=0;j<n;j++){
    const y=base+alto*j
    for(const d of [.054,.233])paño(m,0,y+d,.016,w,.072,cal,M.plaster)
    if(w<2.124)continue
    for(let i=0;i<columnas;i++){
      const x=(i+.5-columnas*.5)*paso
      mirador(m,x,y,paso,alto,k+7*j+i)
    }
  }
  m.box(0,techo-.074,.056,w,.147,.194,cal,M.marble)
}

function placa(m,x,y,w){
  const azul=0x284977
  m.box(x,y,.067,w,1.139,.091,cal,M.marble)
  paño(m,x,y,.124,w-.041,1.083,azul)
  paño(m,x,y,.134,w-.11,1.029,cal)
  for(const [texto,dy,h] of [['PLAZA',.339,.231],['BALNEARIO',.012,.351],['SAN MIGUEL',-.284,.303]])
    letrero(m,texto,x,y+dy,.141,w-.24,h,azul)
}

function bajo(m,w,base,top,detalle){
  const h=top-base,ancho=Math.min(2.31,w*.21)
  if(h<1.663 || w<4.2)return
  const altura=Math.min(2.551,h-.14)
  paño(m,0,base+altura/2,.045,ancho,altura,0x3f4545,M.window)
  if(detalle){
    paño(m,0,base+altura*.5,.154,.092,altura,cal,M.metal)
    m.box(0,base+altura,.109,ancho+.374,.111,.197,piedra,M.marble)
    for(const s of [-1,1]){
      paño(m,s*ancho*.5,base+altura*.5,.153,.103,altura,cal,M.metal)
      paño(m,s*.131,base+1.156,.179,.039,.452,0x95978e,M.chrome)
    }
    paño(m,0,base+.24,.057,ancho,.549,0x64625d,M.metal)
    paño(m,0,base+altura*.777,.056,ancho,.066,cal,M.metal)
  }
  const a=(w-ancho-.514)*.481
  for(const s of [-1,1]){
    const x=(ancho+a+.203)*s/2
    paño(m,x,base+altura*.488,.034,a,altura,0xc0bcb2,M.shutter,[0,0,Math.ceil(a/3.517),1])
    if(detalle){
      paño(m,x,base+altura,.137,a,.132,cal,M.marble)
      paño(m,x,base+.059,.108,a,.159,0x545e5d,M.metal)
    }
  }
}

function bloque(m,b,city,detalle,frente,tienda,title){
  const base=city.land.base(...(b.datum||[b.cx,b.cz])),top=b.height
  const plantas=Math.max(1,(b.levels||Math.round(top/3.24))-1)
  const arranque=b.clearance||Math.min(3.736,top/(plantas+1)+.309)
  const paños=contorno(b)
  volumenConPaso(m,b,city,detalle,piedra,({i,w,low,base:y,wall})=>{
    if(!b.passages){
      wall(-w/2,w/2,low,arranque)
      const local=!city.survey && i===frente
      if(local){
        const ancho=Math.min(w*.71,title.startsWith('Librería')?7.413:9.146)
        const u=(w-ancho)*.307
        m.at(pose(u,y,0,0),()=>tienda(m,{title},ancho,arranque-y-.043,detalle))
        const a=w*.5+u-ancho*.5
        m.at(pose((a-w)*.5,0,0,0),()=>bajo(m,a,y,arranque,detalle))
        if(detalle && tienda===zebras)placa(m,w*.5-.861,y+1.873,1.545)
      }else if(!b.facades?.has(i))bajo(m,w,y,arranque,detalle)
      else if(detalle && tienda===zebras){
        const fin=b.facades.get(i).find(t=>t.modelo===zebras)?.r
        if(fin && w-fin>2.212)placa(m,fin/2,y+1.813,2.073)
      }
    }
    wall(-w/2,w/2,arranque,top,0xffebdf,M.brick)
    alzado(m,w,arranque,top,plantas,Math.abs(b.seed+17*i),detalle)
  },({i,l,r,top,base,patio})=>{
    if(patio || b.facades?.has(i) || r-l<4.2)return
    m.at(pose((l+r)*.5,0,0,0),()=>bajo(m,r-l,base,top,detalle))
  })
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,base+top,base+arranque,detalle)
  flatRoof(m,b,city,[paños,...b.holes||[]],base+top,0xd7b5a2,cal,false,detalle)
  return true
}

export function bloquesBalneario(city){
  if(city.survey)personalizar(city,[
    [767.242,1051.408,'Librería papelería Zebras',zebras],
    [753.31,1036.91,'VAM Bar',tapas],
    [785.659,1047.918,'El Cable Ingles',tapas]
  ])
  for(const [real,local,title,tienda] of bloques){
    edificio(city,{nombre:'',real,local,pasaje:true,portalPropio:true,
      dibuja:(m,b,c,d,i)=>bloque(m,b,c,d,i,tienda,title)})
  }
}
