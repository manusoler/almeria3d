import { letters } from './lettering.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { panel, windowFrame } from './viviendas.js'

const cal=0xf6f1e8,acero=0x5c6366,forja=0x2d3435

// Marcos, cierres y cartelas en coordenadas del paño. La pendiente
// bajo el dintel de cada comercio se mide en su propia puerta.
export function edificio(b,h,color,caras,pintar,acera,azotea=h){
  if(!b)return
  // En las calles más estrechas la calzada del plano deja entre 28 y
  // 93 cm hasta el paramento. Retranquear sólo el paño correspondiente
  // del juego antes de colocar sus portales. La misma poligonal sirve
  // de fachada y de colisión, sin tocar el extracto ni el ancho vial.
  if(acera){
    const [i,d]=acera,p=contorno(b),{yaw}=frente(p,i)
    b.points=b.outer=p.map((q,j)=>j===i || j===(i+1)%p.length?offset(q,0,-d,yaw):q)
  }
  b.height=h
  b.modelo=(m,b,city,detalle)=>volumen(m,b,city,color,lado=>{
    const {i,x,z,w,yaw,low,wall}=lado
    wall()
    if(!caras.includes(i))return
    const nivel=u=>city.land.base(...offset([x,z],u,0,yaw))-city.land.base(b.cx,b.cz)
    const placa=(u,y,num)=>{
      if(!detalle)return
      m.box(u,y,.149,.246,.197,.025,cal,M.porcelain)
      letters(m,String(num),[u,y,.174],[1,0],.198,.138,0x1e435c)
    }
    const cristal=(u,y,an,al,hojas=2,c=cal,v=.064)=>{
      panel(m,u,y,v,an,al,forja)
      panel(m,u,y+.058,v+.013,an-.119,al-.114,0x425d68,M.window)
      if(!detalle)return
      for(let j=0;j<=hojas;j++)panel(m,u+(j/hojas-.5)*(an-.082),y+.036,v+.029,.062,al-.082,c,M.metal)
      for(const d of [.018,al-.085])panel(m,u,y+d,v+.036,an,.069,c,M.metal)
    }
    const puerta=(u,num,an=1.383,c=forja)=>{
      const y=nivel(u)
      panel(m,u,y-.113,.047,an+.344,2.978,0xcac0b2,M.marble)
      cristal(u,y+.08,an,2.604,2,c)
      if(detalle){
        panel(m,u,y+2.189,.109,an,.075,c,M.metal)
        panel(m,u,y+.104,.112,an,.192,c,M.metal)
        m.box(u-.089,y+1.079,.138,.047,.336,.067,0xd1bb93,M.metal)
        m.box(u+an/2+.102,y+1.414,.108,.122,.423,.058,acero,M.metal)
        if(num!=null)placa(u+an*.394,y+2.785,num)
      }
    }
    const cierre=(u,an,al=2.617,c=0xa9a7a3)=>{
      const y=nivel(u)
      panel(m,u,y-.15,.051,an+.162,al+.24,acero)
      panel(m,u,y-.114,.067,an,al+.114,c,M.shutter,[0,0,an*.8,al*.8])
      if(detalle)m.box(u,y+.192,.091,an,.063,.029,acero,M.metal)
    }
    const ventana=(u,y,an,al,k,c=cal)=>{
      if(detalle)windowFrame(m,u,y,.056,an,al,k,true,c)
      else cristal(u,y,an,al)
    }
    const balcon=(u,y,an,fondo,c=forja,tablero)=>{
      m.box(u,y-.075,fondo/2,an,.153,fondo,cal,M.marble)
      panel(m,u,y,fondo-.046,an-.058,.881,tablero||c,tablero?M.plaster:M.rail,[0,0,an/1.49,1])
      if(!detalle)return
      for(const s of [-1,1]){
        m.box(u+s*(an/2-.046),y+.454,fondo/2,.055,.883,fondo-.045,c,M.metal)
        m.box(u+s*(an/2-.051),y+.891,fondo/2,.052,.054,fondo,c,M.metal)
      }
      for(const d of [.021,.783,.9])m.box(u,y+d,fondo-.04,an,.042,.058,c,M.metal)
      if(!tablero)return
      const n=Math.ceil(an/2.426)
      for(let j=0;j<=n;j++)m.box(u+(an-.12)*(j/n-.5),y+.45,fondo-.012,.079,.902,.066,c,M.metal)
    }
    const rotulo=(u,y,an,al,texto,fondo,c,letra)=>{
      m.box(u,y,.116,an,al,.144,fondo,M.metal)
      if(detalle)letters(m,texto,[u,y,.206],[1,0],an*.916,letra||al*.677,c)
    }
    const calle=(u,y,texto)=>{
      if(!detalle)return
      m.box(u,y,.154,1.254,.34,.058,cal,M.porcelain)
      panel(m,u,y-.143,.19,1.196,.286,0x2d537b)
      letters(m,texto,[u,y,.204],[1,0],1.081,.167,cal)
    }
    const bajo=(al,c,mat=M.granito)=>panel(m,0,low,.021,w,al-low,c,mat,[0,0,w/3,(al-low)/3])
    pintar({m,b,i,w,h,low,detalle,cristal,nivel,placa,puerta,cierre,ventana,balcon,rotulo,calle,bajo})
  },azotea)
  return b
}
