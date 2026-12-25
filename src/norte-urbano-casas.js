import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { letters } from './lettering.js'
import { cuarterones, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,hierro=0x304346,azul=0x1e4f80,barro=0xb65f3f
const hojas=[0x336a66,0x844635,0x336d92,0xb68349,0x596a37,0x683328]

export function placaCalle(m,x,y,nombre,w=1.147){
  m.box(x,y,.084,w,.519,.136,cal,M.porcelain)
  paño(m,x,y,.169,w-.069,.453,azul,M.porcelain,[0,0,6,3])
  letters(m,'CALLE',[x,y+.099,.18],[1,0],.552,.115,cal)
  letters(m,nombre,[x,y-.079,.18],[1,0],w-.105,.178,cal)
}

function persiana(m,x,alto,w,h,c){
  const y=alto-h
  paño(m,x,y+h/2,.154,w,h,c,M.metal)
  for(let k=0;k<h;k+=.074)paño(m,x,y+k,.167,w,.013,tint(c,.712))
  m.box(x,y,.175,w,.054,.047,tint(c,.815),M.metal)
}

function hueco(m,x,y,w,c,n,detalle){
  const alto=1.393,ancho=Math.min(1.724,w*.648)
  paño(m,x,y,.037,ancho+.231,alto+.292,c)
  ventana(m,x,y,.059,ancho,alto,cal,0x425860,detalle,n%2?2:3)
  if(!detalle)return
  persiana(m,x,y+.627,ancho-.11,.113+.209*(n%4),0xffead1)
  if(n%3===0){
    m.box(x,y-.789,.151,ancho+.358,.111,.396,0xb8704d,M.porcelain)
    maceta(m,x+ancho*.232,y-.736,.21,.154,n%2?0xa82d74:0xe54636)
  }else{
    reja(m,x,y,.225,ancho+.105,alto+.141,hierro)
    m.box(x,y-.468,.232,ancho+.105,.041,.046,hierro,M.metal)
  }
}

function entrada(m,x,y,ancho,c,color,detalle){
  const w=Math.min(ancho*.522,1.27)
  paño(m,x,y+1.052,.049,w+.295,2.489,c,M.porcelain,[0,0,7,11])
  cuarterones(m,x,y-.176,.057,w,2.359,color,detalle)
  if(!detalle)return
  m.box(x,y+2.274,.149,w+.417,.124,.326,cal,M.marble)
  m.box(x+w/2+.102,y+1.381,.091,.139,.241,.077,hierro,M.metal)
  m.box(x+w/2+.102,y+1.398,.136,.096,.043,.027,cal,M.metal)
}

function azotea(m,w,h,c,detalle,modo){
  m.box(0,h+.179,0,w,.401,.143,c,M.plaster)
  m.box(0,h+.383,.01,w+.021,.074,.231,cal,M.marble)
  if(!detalle || w<4.96)return
  if(modo%4===0){
    const u=w*.255
    m.post(u,h,-.397,2.441,.029,hierro,M.metal,6)
    m.box(u,h+2.288,-.379,.067,.054,1.446,hierro,M.metal)
    for(let i=0;i<6;i++)m.box(u,h+2.32,.081-i*.19,.786-i*.064,.032,.027,0x807d72,M.metal)
  }else if(modo%3===1){
    for(let j=0;j<3;j++){
      const x=w*(j-1)*.27
      m.box(x,h+.425,0,1.195,.214,.051,cal)
      for(let i=-1;i<=1;i++)paño(m,x+i*.328,h+.423,.032,.224,.108,hierro)
    }
  }
}

function carpinteria(m,x,y,w,hoja,detalle){
  m.box(x,y+.984,.041,w-.135,2.357,.106,cal,M.ashlar)
  paño(m,x,y+.976,.111,w-.322,2.263,hoja,M.metal)
  if(!detalle)return
  for(let j=-5;j<=5;j++)paño(m,x+(w-.359)*j/11,y+.991,.126,.024,2.177,tint(hoja,.676))
  for(let j=-3;j<=3;j++)paño(m,x+(w-.44)*j/7,y+1.821,.146,(w-.443)/10,.169,hierro,M.glass)
  m.box(x,y+1.152,.146,.039,1.834,.045,tint(hoja,.742),M.metal)
  m.box(x+.093,y+1.053,.174,.098,.052,.044,cal,M.metal)
}

// Las viviendas bajas proceden de épocas diferentes y dan a cuestas.
// Cada puerta arranca a su cota y los huecos de los pisos altos quedan
// alineados con el terrao de la casa, sin escalonar la cubierta.
function casa(lados,indice,revoco,zocalo,placa){
  const c=revoco[indice%revoco.length],baseColor=zocalo[indice%zocalo.length]
  return (m,b,city,detalle)=>volumen(m,b,city,c,({i,x,z,w,yaw,base,low,wall})=>{
    wall()
    if(!lados.includes(i) || w<2.1)return
    const h=b.height,n=Math.max(1,Math.round((h-base)/3.35)),piso=(h-base)/n
    const nivel=u=>base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
    const t=indice+i
    azotea(m,w,h,c,detalle,t)
    paño(m,0,(low+base+.586)/2,.019,w,base+.586-low,baseColor,M.porcelain,[0,0,w/.271,(base+.586-low)/.224])
    m.box(0,h-.134,.043,w+.025,.124,.173,t%2?cal:barro,M.ashlar)
    const frentes=Math.max(1,Math.round(w/8.116)),tramo=w/frentes
    for(let j=0;j<frentes;j++){
      const k=t+j,columnas=Math.max(1,Math.floor(tramo/2.285)),ancho=tramo/columnas
      const hoja=hojas[k%hojas.length],dintel=t%2?cal:0xe8c08b
      const portal=k%2?0:columnas-1
      for(let l=0;l<columnas;l++){
        const u=(j*columnas+l+.5)*ancho-w/2,y=nivel(u)
        const acceso=l===portal
        if(y+2.464<=base+piso){
          if(acceso)entrada(m,u,y,ancho,dintel,hoja,detalle)
          else if(k%3===0 && columnas>2 && l===1)carpinteria(m,u,y,ancho,hoja,detalle)
          else hueco(m,u,y+1.552,ancho,dintel,k+l,detalle)
        }
        for(let pisoAlto=1;pisoAlto<n;pisoAlto++){
          const centro=base+piso*(pisoAlto+.492)
          if(centro-y>1.054)hueco(m,u,centro,ancho,dintel,k+l+pisoAlto,detalle)
        }
      }
    }
    if(detalle && placa?.[0]===i){
      const u=placa[1]*(w/2-.843)
      placaCalle(m,u,nivel(u)+2.611,placa[2])
    }
  },b.height,0xd1936e)
}

export function* casas(city,lista,colores,zocalo){
  let i=0
  for(const [x,z,lados,placa] of lista){
    const b=parcela(city,x,z,'')
    if(!b)continue
    b.modelo=casa(lados,i++,colores,zocalo,placa)
    if(i%6===0)yield
  }
}
