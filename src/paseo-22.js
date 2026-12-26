import { vuelo } from './escaparates-centro.js'
import { hueco } from './goya-locales.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { along, pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const rosa=0xe6c2aa,piedra=0xe9d9ba,cal=0xf9eed8,hierro=0x383432,madera=0x684635
const blanco=0xfffaf3,fucsia=0xca275c,menta=0x58aea9,lados=[-1,1]

function pilastra(m,x,y,h,detalle){
  m.box(x,y+h/2,.081,.43,h,.154,piedra,M.marble)
  m.box(x,y+.167,.113,.538,.336,.231,cal,M.marble)
  m.box(x,y+h-.109,.122,.589,.214,.252,cal,M.marble)
  if(!detalle)return
  for(let i=-2;i<=2;i++)paño(m,x+.076*i,y+h/2+.033,.168,.034,h-.709,0xbcae94,M.marble)
  for(const s of lados)m.ellipsoid(x+s*.203,y+h-.218,.241,.104,.097,.077,piedra,M.marble,7,4)
  for(const v of [.354,h-.308])m.box(x,y+v,.12,.485,.053,.213,cal,M.marble)
}

function balcon(m,x,y,h,arriba,detalle){
  const a=arriba?1.428:1.591
  paño(m,x,y+h/2,.066,a+.382,h+.196,piedra,M.marble)
  paño(m,x,y+h/2,.092,a,h,madera,M.iroko)
  for(const s of lados){
    paño(m,x+s*a*.25,y+.592*h,.116,a*.407,h*.724,0x354650,M.window)
    m.box(x+s*(a+.179)/2,y+h/2,.136,.178,h,.153,cal,M.marble)
    if(detalle){
      for(const f of [.211,.503,.806])paño(m,x+s*a*.25,y+f*h,.141,a*.427,.062,madera,M.iroko)
      paño(m,x+s*a*.25,y+.563*h,.145,.044,h*.791,madera,M.iroko)
      m.box(x+s*a*.25,y+.385,.129,a*.385,.436,.075,madera,M.iroko)
      paño(m,x+s*a*.25,y+.377,.174,a*.264,.291,0x88624c,M.iroko)
    }
  }
  if(arriba)m.box(x,y+h+.102,.123,a+.607,.208,.284,cal,M.marble)
  else{
    const p=(j,d)=>[x+j*.116,y+h+.265-.0043*j*j+d,.247]
    for(let j=-9;j<9;j++)m.quad(p(j,0),p(j+1,0),p(j+1,.143),p(j,.143),cal,M.marble)
    m.box(x,y+h+.317,.219,.248,.347,.167,piedra,M.marble)
    if(detalle)for(const s of lados){
      m.box(x+s*.966,y+h-.074,.146,.299,.174,.276,cal,M.marble)
      m.ellipsoid(x+s*.885,y+h+.165,.18,.142,.197,.114,piedra,M.marble,7,5)
    }
  }
  const d=arriba?.224:.595,w=a+.776
  vuelo(m,x,y,w,d,piedra,detalle)
  if(!detalle)return
  for(const z of [.163,.686])paño(m,x,y+z,d+.026,w,.042,hierro,M.metal)
  if(!arriba)for(let k=-2;k<=2;k++)for(const s of lados){
    const u=x+k*.427
    for(const q of [-1,1])m.quad([u,y+.414+q*.244,d+.032],[u+s*.186,y+.414,d+.032],
      [u+s*.148,y+.414,d+.032],[u,y+.414+q*.201,d+.032],hierro,M.metal)
  }
}

// La fachada de tres ejes continúa por delante del patio entre las dos
// alas de la planta alta. Las dos plantas posteriores arrancan detrás
// de la cornisa, a la profundidad del entrante que recoge el Catastro.
export function casaDruni(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(...b.datum)+b.minHeight
  const outer=[...p.slice(0,4),along(p[4],p[3],.185),along(p[9],p[0],.181)]
  volumen(m,{...b,outer},city,rosa,({wall,i,w})=>{
    wall()
    if(i===4)for(let k=-1;k<=1;k++)for(let j=0;j<2;j++)
      ventana(m,k*w*.31,b.height-1.433-j*2.56,.027,1.577,1.365,piedra,0x506069,detalle)
  })
  const {x,z,w,yaw}=frente([p[4],p[9]],0),a=w+.157,d=(a-.696)/3
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,4.387,-1.694,a,8.774,4.074,rosa,M.plaster)
    m.at(pose(0,0,.343),()=>{
      for(let j=0;j<2;j++){
        const base=j?4.493:.192,h=j?3.544:4.301
        m.box(0,base-.127,.073,a+.089,.246,.345,piedra,M.marble)
        m.box(0,base-.033,.148,a+.134,.101,.402,cal,M.marble)
        for(let i=0;i<4;i++)pilastra(m,(i-1.5)*d,base,h-.18,detalle)
        for(let k=-1;k<=1;k++)balcon(m,k*d,base+.073,j?2.492:3.015,j,detalle)
      }
      for(const [h,s,e] of [[7.943,.162,.213],[8.225,.112,.271],[8.477,.178,.362],[8.742,.194,.482]])
        m.box(0,h,e*.438,a+.141,s,e,cal,M.marble)
      if(detalle)for(let j=-19;j<=19;j++)m.box(j*a/40,8.342,.169,.145,.151,.208,piedra,M.marble)
    })
  })
  return true
}

export function druni(m,t,w,h,detalle){
  const alto=t.dintel-.921
  hueco(m,t,w,alto,1.567,blanco,M.showcase,[.006,.504,.994,.743])
  m.box(0,alto+.455,-.266,w,.932,.694,blanco,M.marble)
  m.box(.193,alto+.312,.16,w-.443,.449,.217,fucsia,M.metal)
  letters(m,t.title,[.679,alto+.322,.287],[1,0],2.274,.641,blanco,null,M.backlit)
  for(const [x,a] of [[-4.278,.974],[-2.348,.813],[-.537,.691],[3.559,.637],[4.653,.189]])
    m.box(x,alto/2-.186,-.246,a,alto+.372,.699,blanco,M.marble)
  for(const [x,a] of [[-3.257,1.111],[-1.402,1.094],[4.211,.692]]){
    paño(m,x,alto/2,-.328,a,alto,menta,M.metal)
    paño(m,x,alto/2,-.311,a-.127,alto-.426,blanco,M.showcase,[.062,.509,.254,.735])
    m.box(x,.182,-.159,a,.345,.455,blanco,M.marble)
    if(detalle){
      m.box(x,1.204,-.081,a-.076,.061,.291,blanco,M.metal)
      for(let i=-2;i<=2;i++){
        m.box(x+i*.116,1.335,-.104,.097,.219,.111,[menta,fucsia,rosa][(i+2)%3],M.glass)
        m.box(x+i*.116,1.473,-.104,.062,.047,.061,blanco,M.metal)
      }
    }
  }
  if(detalle){
    for(const x of [.109,2.914]){
      m.box(x,1.322,-.433,.072,2.491,.116,menta,M.metal)
      m.box(x,1.325,-.346,.036,.721,.052,0xb2b1ad,M.chrome)
    }
    for(const z of [-1.184,-.421])m.box(1.545,alto-.075,z,2.957,.056,.073,blanco,M.lamp)
    m.box(w/2-.069,alto+.297,.564,.153,.546,.987,fucsia,M.metal)
    for(const s of lados)letters(m,'DRUNI',[w/2-.069+s*.095,alto+.29,.567],[0,-s],.827,.275,blanco)
  }
  return true
}
