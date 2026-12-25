import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { volumen } from './levante-arquitectura.js'
import { arboles, cartel, flores, isla, plaza, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { panel } from './viviendas.js'
import { hueco } from './cortijo-grande-viviendas.js'

// Las 104 Viviendas de Marina Española. Seis bloques de dos escaleras y
// el de José María Artero con un solo núcleo. Dos viviendas por rellano.
const parcelas=[
  [[1591.465,685.515,1],[1655.844,677.332,1],0x508079],
  [[1586.225,708.78,1],[1674.903,676.695,1],0xbb8556],
  [[1635.45,691.3,0],[1629.693,675.179,3],0x5d7890],
  [[1656.66,690.18,3],[1629.914,692.653,3],0xb8764a],
  [[1685.055,688.03,0],[1627.658,710.089,3],0x508079],
  [[1706.97,686.04,2],[1722.748,677.74,1],0xb8764a],
  [[1728.03,684.62,0],[1721.181,696.728,1],0x5d7890]
]
const cal=0xfff8e9,marfil=0xefe3c9,hierro=0x384948

function escalera(m,x,ancho,nivel,techo,h,plantas,detalle,c){
  const w=Math.min(ancho*.222,2.573),a=w-.436
  panel(m,x,nivel-.264,.016,w,techo-nivel+.227,c,M.plaster)
  panel(m,x,nivel,.034,a,2.544,hierro,M.metal)
  if(!detalle)return
  const puerta=Math.min(a-.125,1.719)
  panel(m,x,nivel+.179,.046,puerta,2.263,0x405562,M.window)
  panel(m,x,nivel+.117,.056,.059,2.39,marfil,M.metal)
  for(const s of [-1,1]){
    panel(m,x+s*puerta*.438,nivel+.124,.056,.063,2.334,marfil,M.metal)
    panel(m,x+s*.133,nivel+.884,.062,.047,.438,marfil,M.metal)
  }
  m.box(x,nivel+2.644,.287,w+.137,.173,.622,cal,M.plaster)
  m.box(x,nivel+.032,.079,a+.156,.115,.214,0xcac1b2,M.marble)
  for(let f=1;f<plantas;f++){
    const y=h*f
    panel(m,x,y+.122,.038,a,h-.334,0x425252,M.window)
    for(let i=0;i<5;i++){
      const u=x+a*(i-2)/4
      panel(m,u,y+.094,.061,.071,h-.285,cal,M.plaster)
    }
    for(let j=0;j<4;j++)panel(m,x,y+.092+j*(h-.303)/3,.072,a+.071,.082,cal,M.plaster)
    panel(m,x,y-.234,.042,w,.256,cal)
  }
}

function galeria(m,x,y,w,k,piso,c){
  const verde=0x3e5b55,ancho=w-.227,z=.229
  panel(m,x,y+.211,.023,w,2.713,marfil,M.plaster)
  panel(m,x,y+.36,.041,ancho,2.401,0x434d52,M.window)
  const cerrada=k%3!==0
  if(cerrada)panel(m,x,y+.327,z-.017,ancho,2.397,0x40555a,M.window)
  m.box(x,y+.236,.098,w,.125,.297,cal,M.marble)
  m.box(x,y+2.744,.103,w,.112,.317,cal,M.plaster)
  panel(m,x,y+.272,z,ancho,.673,k%4?c:marfil,M.plaster)
  for(let j=0;j<5;j++){
    const u=x+(j-2)*ancho*.25
    panel(m,u,y+.256,z+.023,.055,cerrada?2.492:.986,cal,M.metal)
    if(cerrada && j<4 && (j+k)%3===1){
      const h=k%2?.629:1.613
      panel(m,u+ancho*.125,y+2.69-h,z+.018,ancho*.25-.041,h,marfil,M.shutter,[0,0,.961,h])
    }
  }
  panel(m,x,y+.88,z+.031,w,.064,cal,M.metal)
  panel(m,x,y+1.215,z+.038,w,.076,verde,M.metal)
  if(!piso)for(let i=-6;i<=6;i++)panel(m,x+ancho*i/14,y+1.275,z+.023,.031,1.494,hierro,M.metal)
}

function alzado(m,{w,base,wall,i},frente,n,h,k,detalle,color){
  const lado=i===frente,reverso=(i+2)%4===frente
  const techo=h*n
  wall()
  panel(m,0,base-.5,.013,w,1.117,0xcbbea8,M.ashlar,[0,0,w/2.54,.488])
  panel(m,0,techo-.284,.015,w,.286,marfil)
  if(!lado && !reverso){
    const ancho=Math.min(3.229,w*.438)
    panel(m,0,.186,.018,ancho,techo-.476,tint(color,1.22))
    if(detalle)for(let j=0;j<n;j++){
      const y=j*h
      hueco(m,0,y+1.018,ancho*.562,1.493,k+71*j,true)
      panel(m,0,y+.547,.046,ancho,.106,marfil)
    }
    return
  }
  const pares=w>31?2:1,modulo=w/pares
  if(!detalle)panel(m,0,.686,.026,w-.53,techo-1.144,0xfffcf6,M.levante,[0,0,pares,n*.25])
  for(let j=0;j<pares;j++){
    const x=(j+.5-pares*.5)*modulo
    if(lado)escalera(m,x,modulo,base,techo,h,n,detalle,color)
    if(!detalle)continue
    for(let planta=0;planta<n;planta++){
      const y=planta*h
      if(reverso)hueco(m,x,y+1.494,1.175,.877,k+94*planta,true)
      for(const s of [-1,1]){
        const v=k+planta*71+j*170+s*11+23,u=x+s*modulo*.178
        const a=Math.min(1.485,modulo*.137)
        hueco(m,u,y+.991,a,1.56,v,true)
        if(!planta){
          for(let t=-3;t<=3;t++)panel(m,u+t*a/8,y+.993,.152,.025,1.539,hierro,M.metal)
          for(const d of [1.029,2.473])panel(m,u,y+d,.164,a+.051,.047,hierro,M.metal)
        }
        const g=x+modulo*.365*s
        if(lado && modulo>13.24)galeria(m,g,y,modulo*.198,v,planta,color)
        else hueco(m,g,y+.982,modulo*.132,1.612,v+117,true)
      }
    }
    if(!lado)continue
    // En cubierta aparecen grupos de cuatro chimeneas sobre cada caja.
    const z=-3.836
    m.box(x,techo+.083,z,1.848,.19,1.364,0xadada7,M.ashlar)
    for(const a of [-.439,.439])for(const b of [-.302,.302]){
      m.box(x+a,techo+.422,z+b,.334,.532,.338,cal,M.plaster)
      m.box(x+a,techo+.72,z+b,.421,.079,.419,0x766e65,M.metal)
    }
  }
}

function viviendas(m,b,city,detalle,frente,color){
  if(b.facades?.size)return false
  const n=b.levels||Math.round(b.height/3.246)
  return volumen(m,b,city,cal,paño=>alzado(m,paño,frente,n,b.height/n,Math.abs(b.seed),detalle,color),
    b.height,0xcac5bb)
}

const alcala={
  real:[...offset([1735,658],-133,24,-.111),-.111],
  borde:[[-31.871,-7.365],[5.415,-6.915],[6.419,-17.29],[24.995,-17.056],
    [24.125,17.521],[-9.48,16.798],[-9.174,4.32],[-31.947,3.546]]
}

function patio(site,borde){
  const {tree}=site
  solado(site,borde,0xe3d6c6,M.paving,.029)
  ribbon(site,borde,.229,0x986857,M.tile,.046,true)
  for(const [x,z,r] of [[-13.42,.65,1.364],[-4.363,.171,1.645],[3.32,.154,1.291],
    [12.216,.851,1.871],[18.114,9.163,1.337],[18.572,-11.86,1.784],[-4.489,8.96,1.566]]){
    isla(site,[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],0x819d58,.086)
  }
  for(const [l,r,z] of [[-30.473,22.64,-4.536],[-6.492,22.337,4.511],[-6.35,22.143,13.418]])
    ribbon(site,[[l,z],[r,z+.633]],.174,0xac775e,M.tile,.055)
  arboles(site,[[12.209,12.148,8.983],[10.578,-11.947,9.878],[-21.316,1.293,8.961]],'extendida')
  for(const [x,z,a] of [[-22.635,-5.627,Math.PI],[-12.475,-5.35,Math.PI],[7.12,12.844,0],
    [3.981,12.671,0],[12.245,-6.546,Math.PI],[16.65,-6.433,Math.PI]])tree(x,z,'bench',.887,a)
  for(const [x,z] of [[-16.938,-5.486],[14.5,-6.591],[9.752,13.19]])tree(x,z,'lamp',5.39)
  for(const x of [3.337,6.51])flores(site,[x,13.779],[x+2.156,13.793],0xe9a455)
  cartel(site,1.154,15.567,0,'PLAZA DE ALCALÁ','104 VIVIENDAS')
  visita(site,'Cortijo Grande','Alcala','Plaza de Alcalá · Las 104 Viviendas',[20.674,6.874],[-6.356,-1.022],
    -.057,11.771,['Marina Española','grupo de las 104 viviendas'],site.p(9.741,23.688))
}

export function marinaEspañola(world){
  const {city}=world
  for(const [real,local,color] of parcelas)
    edificio(city,{real,local,nombre:'',dibuja:(m,b,c,d,i)=>viviendas(m,b,c,d,i,color)})
  if(city.survey)plaza(world,alcala,patio,42,248)
}
