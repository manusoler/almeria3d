import { M, tint } from './mesh.js'
import { mul, pose } from './math.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'

export const rojo=0xec3e26,metal=0x202126,aluminio=0xc4cbd2,cal=0xf9f8f3,madera=0xd4a16d

export function rotulo(m,x,y,z,texto,ancho,alto,color=cal){
  letters(m,texto,[x,y,z],[1,0],ancho,alto,color)
}

function luminarias(m,x,y,z,campana){
  m.post(x,y,z,.391,.013,metal,M.metal,5)
  if(campana){
    m.post(x,y-.05,z,.156,.163,aluminio,M.metal,10,.065)
    m.post(x,y-.073,z,.025,.146,cal,M.light,10)
  }else{
    m.box(x,y,z,.237,.107,1.743,aluminio,M.metal)
    for(const s of [-1,1])m.box(x+s*.052,y-.068,z,.077,.049,1.639,cal,M.light)
  }
}

function ventilacion(m,z,d){
  const y=5.923
  m.box(0,y,z,.731,.521,d,aluminio,M.metal)
  for(const s of [-1,1]){
    m.box(s*.378,y,z,.032,.567,.748,0xe2e7ed,M.metal)
    m.box(s*.397,y,z,.01,.381,.621,0x353942)
    for(let i=0;i<5;i++)m.box(s*.412,y+i*.069-.131,z,.047,.028,.642,aluminio,M.metal)
    m.box(0,y+s*.282,z,.777,.044,.749,aluminio,M.metal)
    m.post(.342*s,6.167,z,1.493,.012,metal,M.metal,5)
  }
  for(const t of [-.49,-.23,.23,.49])m.box(0,y,z+d*t,.765,.549,.023,0x989fa4,M.metal)
}

// Pórticos vistos, correas y lucernarios. La chapa queda fuera de la pasada
// de sombras para dejar entrar la luz por la parte superior de la sala.
export function estructura(m,r,techo,climb){
  const {w,h,d}=r,alto=1.52,n=8,paso=d*2/n
  const p=(s,z,y=h)=>[s*w,y+alto*(1-Math.abs(s)),z]
  for(const s of [-1,1]){
    const c=climb?0x90979b:0xe6cf9c,viga=climb?0x963c38:0xb8b1a3
    techo.quad(p(-1,-s*d),p(1,-s*d),p(1,-s*d,0),p(-1,-s*d,0),cal,M.plaster,[0,0,w,h],[0,0,s])
    techo.tri(p(-1,-s*d),p(1,-s*d),p(0,-s*d),cal,M.plaster,[0,0,s])
    techo.quad(p(s,d),p(s,-d),p(s,-d,0),p(s,d,0),cal,climb?M.siding:M.plaster,[0,0,d*.57,h*2],[-s,0,0])
    techo.quad(p(s,d),p(0,d),p(0,-d),p(s,-d),c,M.siding,[0,0,w,d*2],[s*.21,-.98,0])
    for(let j=0;j<5;j++){
      const t=(j+.37)/5
      techo.box(...p(s*t,0,h-.097),.074,.159,2*d,viga,M.metal)
    }
    for(let i=0;i<=n;i++){
      const z=paso*i-d
      const a=p(s,z,h-.213),b=p(0,z,h-.213)
      for(const dt of [-.108,.108])
        techo.tube([a[0],a[1]+dt,z],[0,b[1]+dt,z],.05,.05,aluminio,M.metal,5)
      techo.quad([a[0],a[1]-.108,z],[0,b[1]-.108,z],[0,b[1]+.108,z],[a[0],a[1]+.108,z],
        aluminio,M.metal,[0,0,1,1],[0,0,s])
      if(i===n)continue
      const mid=z+.5*paso
      techo.quad(p(.17*s,mid+.439,h-.025),p(.87*s,mid+.439,h-.025),
        p(.87*s,mid-.439,h-.025),p(.17*s,mid-.439,h-.025),0xe2f3ff,M.light,[0,0,1,1],[0,-1,0])
      luminarias(techo,s*.467*w,h+.213,mid-paso*.296,climb)
      if(s>0 && climb && i>=2 && i<7)ventilacion(techo,mid,paso)
    }
  }
  const u=r.exit[0],ancho=climb?5.735:6.14,marco=climb?0x777d82:metal
  m.at(pose(u,0,d-.02,Math.PI),()=>{
    m.box(0,2.213,.016,ancho,4.52,.087,marco,M.metal)
    paño(m,0,2.168,.064,ancho-.173,4.312,climb?0xe9ebeb:0x7f9ba6,climb?M.siding:M.window,[0,0,3,11])
    for(let i=-2;i<=2;i++)m.box(i*.165*ancho,2.211,.092,.057,4.425,.091,marco,M.metal)
    for(const y of [.123,2.48,3.54])m.box(0,y,.098,ancho,.072,.118,marco,M.metal)
    for(const x of [-.13,.13])m.box(x,1.081,.181,.052,.548,.079,metal,M.metal)
    m.box(0,2.713,.162,1.188,.388,.133,0x167749)
    rotulo(m,0,2.718,.24,'SALIDA',1.012,.272)
  })
}

export function botella(m,x,y,z,c){
  m.post(x,y,z,.211,.047,c,M.metal,9)
  m.post(x,y+.211,z,.042,.047,tint(c,.87),M.metal,9,.025)
  m.post(x,y+.253,z,.026,.026,metal,M.rubber,8)
}

export function posicion(room,{u,v,yaw=0,nivel=0}){
  return mul(pose(room.x,room.y,room.z,room.yaw),pose(u,nivel,v,yaw))
}
