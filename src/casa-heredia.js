import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xffefcf,clara=0xf5dfbe,piedra=0xdfc9a6,madera=0x5d3925,forja=0x262727,zocalo=0x916157

// Arcos rebajados, con la clave resaltada en los balcones del primer piso.
function dintel(m,x,y,w,z,realce,detalle){
  const punto=(j,h)=>[x+w*(j/8-.5),y+h+.164*(1-(j/4-1)**2),z]
  for(let j=0;j<8;j++){
    m.quad(punto(j,0),punto(j+1,0),punto(j+1,.129),punto(j,.129),realce?cal:piedra,M.marble)
    const a=punto(j,0),b=punto(j+1,0)
    m.quad([a[0],y-.021,z],[b[0],y-.021,z],b,a,madera,M.iroko)
    if(detalle && realce)m.tube(punto(j,.174),punto(j+1,.174),.071,.071,cal,M.marble,5,false)
  }
  if(detalle && realce){
    m.box(x,y+.238,z,.172,.252,.175,cal,M.marble)
    for(const s of [-1,1])m.box(x+s*w/2,y-.042,z,.217,.227,.259,piedra,M.marble)
  }
}

function bajos({m,w,y,top,cota,detalle,filas},plaza,n){
  const h=top-y,d=w/n
  paño(m,0,y+h/2,.006,w,h,clara,M.plaster,[0,0,w/4,h/4])
  const z=(u,v)=>[u,cota(u)+v,.026]
  m.quad(z(-w/2,-.52),z(w/2,-.52),z(w/2,.448),z(-w/2,.448),zocalo,M.marble)
  m.box(0,top-.074,.056,w+.155,.149,.246,piedra,M.marble)
  if(detalle){
    for(let j=1;j<=7;j++){
      const a=top-.49*j
      paño(m,0,a,.016,w,.013,0xbca584)
      for(let k=-n;k<=n;k++){
        const x=(k+(j%2?.25:-.25))*d
        if(Math.abs(x)<w*.5)paño(m,x,a+.247,.017,.014,.488,0xbda78a)
      }
    }
  }
  if(w<2.1)return
  const bar=plaza && filas?.find(t=>t.kind==='food')
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*d
    if(plaza && k===(n-1)/2)continue
    if(!plaza && filas?.some(t=>t.kind==='pub' && x+w/2>t.l && x+w/2<t.r))continue
    const base=cota(x),completo=plaza || k===0 || k===n-1
    const a=base+(completo?.027:.698),h=top-.607-a
    dintel(m,x,a+h,1.34,.116,false,detalle)
    if(bar && Math.abs(x+w/2-bar.u)<.116){
      paño(m,x,a+h-.314,.044,1.336,.669,madera,M.iroko)
      continue
    }
    const iluminada=bar && x+w/2>bar.r
    ventana(m,x,a+h/2,.049,1.336,h,madera,iluminada?0xc88045:0x4b4442,detalle,2,true)
    if(iluminada && detalle)paño(m,x,a+h/2,.127,1.211,h-.118,0xf2bd84,M.grocers,[.569,.012,.698,.23])
    paño(m,x,a+h/2,.173,1.338,h,forja,M.rail,[0,0,1.34,h*.49])
    if(detalle){
      for(const s of [-1,1])m.box(x+s*.636,a+h/2,.115,.077,h,.17,forja,M.metal)
      m.box(x,a+.833,.182,1.326,.054,.072,forja,M.metal)
      if(!completo)m.box(x,a-.059,.081,1.554,.121,.277,piedra,M.marble)
    }
  }
  if(!detalle)return
  placaCalle(m,plaza?w/2-.748:-w/2+.752,top-.823,plaza?'MARQUÉS DE HEREDIA':'POETA VILLAESPESA',plaza?'PLAZA':'CALLE')
  if(plaza && n===5)for(const x of [-.305,.305]){
    const u=w*x
    m.box(u,top-1.159,.318,.074,.084,.625,forja,M.metal)
    m.post(u,top-1.355,.562,.199,.027,forja,M.metal,6)
    m.ellipsoid(u,top-1.501,.562,.16,.154,.16,0xffe6bc,M.lamp,7,5)
  }
}

function altos({m,w,base,top,detalle},n){
  const altura=top-base,mitad=base+altura*.54
  paño(m,0,(base+top)/2,.004,w,altura,cal,M.plaster,[0,0,w/3,altura/3])
  // La hilera de ménsulas sigue por el chaflán sin interrumpir la cornisa.
  m.box(0,mitad-.303,.085,w+.109,.105,.225,piedra,M.marble)
  m.box(0,mitad-.052,.164,w+.166,.221,.473,clara,M.marble)
  if(detalle){
    const num=Math.max(2,Math.round(w/.472))
    for(let j=0;j<num;j++)m.box(((j+.5)/num-.5)*w,mitad-.237,.163,.231,.215,.296,piedra,M.marble)
  }
  m.box(0,top-.319,.148,w+.176,.228,.416,clara,M.marble)
  m.box(0,top-.061,.08,w+.1,.217,.202,piedra,M.marble)
  if(w<2.1)return
  for(let j=0;j<2;j++)for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5),a=(j?mitad:base)+.131
    const h=(j?top-.814:mitad-1.018)-a,ancho=j?1.179:1.324
    ventana(m,x,a+h/2,.073,ancho,h,madera,0x473e39,detalle,2,true)
    dintel(m,x,a+h,ancho+.057,.136,!j,detalle)
    const persiana=h*(j?.96:.304+.128*((3*k+2)%6))
    paño(m,x,a+h-persiana/2,.183,ancho-.119,persiana,0x8c5841,M.shutter,[0,0,1.224,persiana])
    vuelo(m,x,a,j?1.674:1.843,j?.34:.525,clara,detalle)
  }
}

export function portadaHeredia(m,t,w,h,detalle){
  paño(m,0,h/2-.173,.059,w,h+.346,piedra,M.ashlar)
  paño(m,0,1.512,.091,w-.241,3.126,madera,M.iroko)
  dintel(m,0,3.075,w-.249,.123,true,detalle)
  if(detalle){
    for(const s of [-1,1]){
      const x=s*(w-.24)*.25
      paño(m,x,1.891,.128,w*.317,1.823,0x423e38,M.glass)
      paño(m,x,1.891,.164,w*.317,1.819,forja,M.rail)
      m.box(s*.102,1.058,.209,.039,.368,.065,0xc0ad77,M.metal)
    }
    paño(m,0,2.919,.177,.231,.205,cal,M.marble)
    letters(m,t.number,[0,2.919,.193],[1,0],.131,.156,forja)
    m.box(-w/2+.157,1.184,.161,.201,.609,.056,0xad9671,M.metal)
  }
  return true
}

export function casaHeredia(datos){
  // En el mapa real hay un quiebro más en el patio del piso alto.
  const {w,i,b}=datos,plaza=i===(b.minHeight && b.points.length>5?2:1)
  const n=plaza?(w<8?3:5):Math.max(1,Math.round(w/3.5))
  if(b.minHeight)altos(datos,n)
  else bajos(datos,plaza,n)
}
