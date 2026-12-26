import { flag } from './brisa.js'
import { escaleraMachado, techo, umbral } from './escalera-machado.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfff9ef,granito=0xb3afad,gris=0x9c9993,cerco=0x57595b,cristal=0x485763,azul=0x214365

function marquesina(m,detalle){
  m.box(0,techo+.221,1.127,6.854,.442,2.254,cal,M.marble)
  m.box(0,techo+.465,1.15,6.941,.07,2.312,granito,M.metal)
  letters(m,'DIPUTACIÓN DE ALMERÍA',[0,techo+.22,2.281],[1,0],4.143,.401,azul)
  if(detalle)for(const x of [-2,0,2])m.box(x,techo-.009,1.274,.621,.038,.168,cal,M.light)
  const banderas=[[0x243b84],[0xc52834,0xffcb29,0xc52834],[0x11854a,cal,0x11854a]]
  for(let i=0;i<3;i++){
    const x=(i-1)*1.554,h=techo+3.322
    m.post(x,techo+.439,1.891,h-techo-.439,.042,0x716c62,M.metal,7,.027)
    m.at(pose(x,h-.087,1.891,.775),()=>{
      flag(m,0,0,0,1.379,1.019,banderas[i],{stripe:i===1?.25:1/3,stars:!i && detalle})
    })
  }
}

// Los huecos tienen jambas profundas, con la carpintería y el estor
// detrás de una embocadura del mismo color que la fachada.
function oficina(m,x,y,w,h,detalle,tono,hojas){
  paño(m,x,y,.018,w+.052,h+.027,0x574d47,M.plaster)
  ventana(m,x,y,.031,w-.197,h-.115,cerco,cristal,detalle,hojas)
  m.box(x,y-h/2,.132,w+.127,.088,.296,granito,M.marble)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*w/2,y,.104,.074,h,.231,tono,M.plaster)
  m.box(x,y+h/2,.112,w+.093,.073,.245,tono,M.plaster)
  if(hojas>2)paño(m,x,y+h*.279,.136,w-.186,h*.326,0xebe4d9,M.shutter)
}

function bajos({m,i,w,base,y,detalle}){
  const corte=base+4.831
  paño(m,0,(y+corte)/2,0,w,corte-y,granito,M.marble,[0,0,w/3,(corte-y)/3])
  m.box(0,base+.433,.009,w,1.284,.076,gris,M.marble)
  if(detalle){
    for(let j=1;j<6;j++)paño(m,0,base+1.079+j*.596,.009,w,.014,gris)
    const n=Math.round(w/1.316)
    for(let j=1;j<n;j++)paño(m,w*(j/n-.5),base+2.954,.011,.014,3.717,gris)
  }
  m.at(pose(0,base,0),()=>{
    if(i===0){
      for(const x of [-6.453,6.453])oficina(m,x,2.761,3.537,2.055,detalle,granito,3)
      paño(m,0,2.682,.024,5.673,3.322,0x383c3c,M.marble)
      cristalera(m,0,umbral,4.087,techo-umbral,0x606465,0x30414d,detalle)
      m.box(-2.537,2.67,.147,.373,.442,.096,cal,M.marble)
      letters(m,'27',[-2.537,2.68,.207],[1,0],.326,.296,azul)
      marquesina(m,detalle)
      placaCalle(m,w/2-.969,4.318,'HERMANOS MACHADO')
    }else if(i===1){
      placaCalle(m,.968-w/2,4.318,'GENERAL MOSCARDÓ')
      for(const x of [-6.467,-2.015,1.881,5.186,7.867]){
        paño(m,x,.637,.067,2.113,.487,0x343338,M.shutter)
        if(x> -3 && x<6)oficina(m,x,2.662,1.774,1.235,detalle,granito,2)
      }
      paño(m,-3.906,1.92,.028,.821,3.878,gris,M.marble)
      paño(m,-3.906,1.886,.059,.661,3.473,cerco,M.shutter)
      paño(m,7.862,1.641,.088,1.247,3.44,cerco,M.metal)
      m.box(7.46,1.273,.154,.064,.544,.111,cal,M.metal)
    }
  })
}

function alzado(datos){
  const {m,b,i,w,y,top,base,detalle}=datos
  const bajo=!b.minHeight,frontal=i===(bajo?0:6),lateral=i===(bajo?1:7)
  const claro=bajo?base+8.047:base,tono=lateral?0xcb8773:0xf9e0ca
  if(bajo){
    bajos(datos)
    const c=base+4.831
    paño(m,0,(c+claro)/2,0,w,claro-c,cal)
    for(const z of [c+.113,claro-.186])m.box(0,z,.029,w,.078,.134,0xe2dbd2,M.marble)
    const n=frontal?3:lateral?4:0
    for(let j=0;j<n;j++)oficina(m,w*((j+.5)/n-.5),c+1.504,frontal?3.973:2.606,1.247,detalle,cal,3)
  }
  paño(m,0,(claro+top)/2,0,w,top-claro,tono,M.brick,[0,0,w/3.2,(top-claro)/3.2])
  const filas=bajo?3:2
  for(let j=0;j<filas;j++){
    const z=claro+(j+.53)*(top-claro-.296)/filas
    if(frontal){
      for(const s of [-1,0,1])oficina(m,s*6.376,z,3.988,1.432,detalle,tono,4)
    }else if(lateral){
      for(const x of [w/2-2.51,w/2-7.132])oficina(m,x,z,2.578,1.372,detalle,tono,3)
    }else if(w>4.7 && ((bajo && i!==7) || !bajo)){
      const n=Math.max(1,Math.floor(w/4.496))
      for(let k=0;k<n;k++)oficina(m,w*((k+.5)/n-.5),z,2.413,1.349,detalle,tono,2)
    }
  }
  m.box(0,top-.108,.037,w+.044,.205,.251,0xd7b59d,M.marble)
}

export function hermanosMachado(world,finca){
  const b=finca(359.76,437.73),atico=finca(359.03,432.86)
  if(b?.type!=='public' || !b.plinth || atico?.minHeight!==b.height || contorno(b).length!==8)return
  const f=frente(contorno(b),0)
  if(Math.abs(f.w-19.13)>.15)return
  for(const t of [b,atico])t.frentesCentro=contorno(t).map(()=>alzado)
  const {city,p}=escaleraMachado(world,f)
  const access=p(3.553,5.593),q=city.net.nearest(...access,{drive:true,radius:14,
    filter:e=>e.road.name==='Calle Hermanos Machado'})
  vistaBarrio(city,'Oliveros',{key:'HermanosMachado',description:'Hermanos Machado, 27 · Diputación',
    aliases:['Diputación Hermanos Machado','Calle Hermanos Machado 27','Fomento Diputación'],
    access,face:p(0,0),carAccess:q && [q.x,q.z],pitch:-.278,hour:11.66})
}
