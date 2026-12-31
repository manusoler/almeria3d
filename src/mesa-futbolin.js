import { barras, campo, giroBarra, mesaRock } from './futbolin-fisica.js'
import { posicion } from './interior-deporte.js'
import { M, Mesh } from './mesh.js'
import { mul, pose, TAU } from './math.js'

const azul=0x18b6ff,rojo=0xff4b37,marfil=0xfff6d8,negro=0x1e1b21
const vino=0x8e2228,acero=0xb3b6ba,oro=0xffb517
const {x,z,meta,alto:y,eje,radio}=campo

function tablero(m){
  m.box(0,.226,0,.49,.439,.976,0x63242b,M.iroko)
  m.box(0,.084,0,.559,.147,1.121,negro,M.rubber)
  m.box(0,.626,0,2*x+.12,.372,2*z+.136,vino,M.iroko)
  m.floor(0,y,0,2*x+.015,2*z+.014,0x196450,M.plain)
  for(let i=0;i<5;i++)m.floor(0,y+.0003,(i-2)*.253,.703,.126,0x23725c,M.plain)
  const raya=(cx,cz,w,d)=>m.floor(cx,y+.001,cz,w,d,marfil,M.paint)
  raya(0,0,x*2,.004)
  for(let i=0;i<30;i++){
    const a=TAU*i/30
    m.at(pose(0,0,0,a),()=>raya(0,.098,.021,.004))
  }
  for(const s of [-1,1]){
    raya(s*(x-.018),0,.005,z*2-.031)
    raya(0,s*(z-.017),.673,.005)
    raya(0,s*(z-.157),.395,.005)
    for(const a of [-1,1])raya(.194*a,s*(z-.087),.005,.139)
    const col=s>0?azul:rojo
    // Fondo abierto entre los postes, con el cajón por debajo.
    const d=z+.038
    m.box(0,y+.076,s*(z+.082),2*x+.122,.185,.021,vino,M.iroko)
    m.box(0,y-.016,s*d,.249,.025,.096,negro,M.rubber)
    for(const q of [-1,1]){
      const w=x+.059-meta
      m.box(q*(meta+w/2),y+.076,s*d,w,.154,.076,vino,M.iroko)
      m.box(q*(meta+.006),y+.048,s*z,.012,.093,.017,marfil,M.metal)
    }
    m.box(0,y+.123,s*d,meta*2,.061,.079,negro,M.rubber)
    m.box(0,y+.099,s*z,2*meta+.024,.012,.017,marfil,M.metal)
    m.box(0,y+.164,s*d,2*x+.128,.021,.101,col,M.paint)
    m.box(0,y+.181,s*d,.228,.011,.036,negro,M.rubber)
    m.tube([-.123,y+.203,s*d],[.123,y+.203,s*d],.005,.005,acero,M.chrome,6)
    for(const q of [-1,1])m.box(.121*q,y+.184,s*d,.016,.054,.03,negro,M.metal)
    // Pasadores, rodamientos y embellecedor de la banda.
    m.box(s*(x+.032),y+.066,0,.063,.17,2*z+.021,vino,M.iroko)
    m.box(s*(x+.032),y+.157,0,.068,.017,2*z+.025,0xd78d61,M.iroko)
    for(const b of barras)m.tube([s*(x-.006),y+eje,b.z],[s*(x+.074),y+eje,b.z],.021,.021,negro,M.rubber,9)
    m.box(s*(x+.015),y-.177,0,.111,.122,.247,negro,M.metal)
    m.box(s*(x+.07),y-.155,0,.023,.084,.173,acero,M.metal)
    m.box(s*(x+.088),y-.154,0,.019,.035,.113,negro,M.metal)
  }
}

function jugador(m,u,e){
  const c=e?rojo:azul,s=e?1:-1
  m.post(u,.027,0,.028,.014,0xf5b786,M.plain,8)
  m.post(u,.047,0,.012,.015,negro,M.paint,8,.01)
  m.box(u,.007,0,.042,.034,.024,c,M.paint)
  m.box(u,.011,s*.013,.034,.008,.003,marfil,M.plain)
  m.box(u,-.016,0,.031,.016,.022,e?marfil:0x1a357d,M.paint)
  m.box(u,-.039,0,.022,.035,.018,c,M.paint)
  m.box(u,-.056,0,.028,.008,.021,marfil,M.paint)
  m.box(u,-.068,s*.003,.036,.018,.026,negro,M.rubber)
}

function barra(f){
  const m=new Mesh(1024),s=f.equipo?1:-1
  const varilla=(a,b,r,c,mat)=>m.tube([s*a,0,0],[s*b,0,0],r,r,c,mat,9)
  varilla(-.603,.664,.0084,acero,M.chrome)
  varilla(-.611,-.591,.013,negro,M.rubber)
  varilla(.582,.736,.018,negro,M.rubber)
  varilla(.611,.711,.0196,f.equipo?rojo:azul,M.paint)
  varilla(.724,.747,.023,negro,M.rubber)
  for(const u of f.centros)jugador(m,u,f.equipo)
  return m
}

export function montarMesa(m,r){
  const sitio=mesaRock,base=posicion(r,sitio)
  m.at(pose(sitio.u,0,sitio.v),()=>tablero(m))
  r.block(sitio.u,sitio.v,1.792,1.494,1.038)
  // Una copia por línea de juego. Los veintidós muñecos comparten
  // el desplazamiento y la rotación de sus barras sin rehacer vértices.
  r.mobiles=barras.map(f=>({mesh:barra(f),motion(time,state){
    const p=state?.practica
    const u=p?(f.equipo?p.rojos:p.azules)*f.recorrido:0
    const giro=p?giroBarra(p.chute[f.equipo],f.equipo):0
    return mul(base,pose(u,y+eje,f.z,0,giro))
  }}))
  for(let i=0;i<2;i++){
    const c=new Mesh(128)
    c.tube([-.012,0,0],[.012,0,0],.014,.014,marfil,M.paint,10)
    r.mobiles.push({mesh:c,copies(time,state){
      const puntos=state?.practica?.goles[i]||0
      return [0,1,2].map(j=>mul(base,pose((j<puntos?-.099:.035)+j*.031,y+.203,(i?-1:1)*(z+.038))))
    }})
  }
  const pelota=new Mesh(512)
  pelota.ellipsoid(0,0,0,radio,radio,radio,oro,M.light,14,9)
  // Los tramos del aro siguen visibles cuando la bola pasa bajo un eje.
  const punto=(j,r)=>[r*Math.sin(j*TAU/24),.002-radio,r*Math.cos(j*TAU/24)]
  for(let j=0;j<24;j++)if(j%6)pelota.quad(punto(j,.033),punto(j,.04),
    punto(j+1,.04),punto(j+1,.033),oro,M.light)
  r.mobiles.push({mesh:pelota,motion(time,state){
    const b=state?.practica?.pelota
    return mul(base,pose(b?.x||0,y+radio+.001,b?.z||0))
  }})
}
