import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'

const crema=0xfff1d4,caramelo=0xb36721,manteca=0xffc265,cacao=0x5c2c28
const guinda=0xba1b34,cristal=0xb0e4eb,metal=0xa8bec5,luz=0xc6f5ff,azul=0x214967

function tarta(m,x,h,z,c,i){
  m.post(x,h,z,.013,.172,crema,M.porcelain,18)
  m.post(x,h+.013,z,.108,.142,c,M.plaster,20)
  for(const a of [.035,.074])m.post(x,h+a,z,.013,.144,crema,M.plaster,20)
  m.post(x,h+.12,z,.007,.146,i%2?cacao:guinda,M.porcelain,20)
  for(let k=0;k<8;k++){
    const a=TAU*k/8
    m.post(x+.108*Math.cos(a),h+.127,z+.108*Math.sin(a),.032,.023,crema,M.plaster,7,.004)
  }
  for(const a of [-1,0,1])m.ellipsoid(x+a*.029,h+.142,z+.025*(a?1:-1),.023,.022,.023,guinda,M.porcelain,7,4)
}

function milhojas(m,x,y,z,c){
  m.box(x,y+.051,z,.139,.102,.107,crema)
  for(let i=0;i<4;i++){
    const h=y+i*.034
    m.box(x,h+.005,z,.145,.01,.111,caramelo)
    m.box(x,h+.012,z,.15,.008,.113,manteca)
  }
  m.box(x,y+.12,z,.146,.011,.11,c)
  for(let i=-2;i<3;i++)m.box(x+.024*i,y+.126,z,.007,.002,.107,c===crema?cacao:crema)
}

function palmerita(m,x,y,z,c){
  for(const s of [-1,1])m.at(pose(x+s*.034,y,z,-s*.596),()=>{
    for(const [h,r,color] of [[0,.047,c],[.037,.033,manteca],[.039,.02,c],[.042,.011,manteca]])
      m.post(0,h,0,h?.004:.037,r,color,M.plaster,10)
    m.box(-s*.025,.018,.033,.052,.035,.086,c)
  })
}

function bollo(m,x,y,z,c){
  m.ellipsoid(x,y+.043,z,.074,.044,.058,caramelo,M.plaster,10,5)
  m.ellipsoid(x,y+.041,z,.071,.016,.06,crema,M.plaster,10,5)
  m.ellipsoid(x,y+.069,z,.071,.022,.057,c,M.porcelain,10,5)
  m.post(x,y+.087,z,.021,.015,crema,M.plaster,8,.004)
  m.ellipsoid(x,y+.106,z,.011,.011,.011,guinda,M.porcelain,6,3)
}

// Una vitrina baja con dos bandejas y otra vertical de tartas.
// Los planos de cristal comparten el pase transparente del interior.
export function vitrinas(m,g){
  const x=-1.477,z=-.863,w=2.326
  m.box(x,.217,z,w,.434,1.02,0x344653,M.metal)
  m.box(x,.269,z+.517,w,.143,.024,0x9b2b47,M.porcelain)
  letters(m,'CONFITERÍA',[x,.266,z+.533],[1,0],.923,.106,crema)
  m.box(x,.781,z-.494,w,.714,.037,azul,M.metal)
  for(const s of [-1,1]){
    m.box(x+s*w/2,.774,z+.499,.031,.684,.029,metal,M.metal)
  }
  for(let i=0;i<2;i++){
    const h=.456+i*.318
    m.box(x,h,z,w,.026,.964,metal,M.chrome)
    m.box(x,h+.014,z+.503,w,.016,.014,luz,M.lamp)
  }
  m.box(x,1.107,z,w+.036,.055,1.038,metal,M.metal)
  m.box(x,1.071,z+.493,w,.024,.021,luz,M.lamp)
  for(let k=0;k<2;k++)for(let i=0;i<5;i++){
    const u=x+(i-2)*.452,v=z+.047,h=.469+k*.318
    m.box(u,h+.015,v,.437,.027,.716,crema,M.porcelain)
    for(let j=0;j<3;j++)for(const s of [-1,1]){
      const dulce=[milhojas,bollo,palmerita,milhojas,bollo][(i+2*k)%5]
      dulce(m,u+s*.098,h+.029,v+(j-1)*.201,[crema,cacao,manteca,guinda,cacao][(i+3*k)%5])
    }
  }
  paño(g,x,.765,z+.516,w,.67,cristal,M.balustrade)
  for(const s of [-1,1]){
    g.at(pose(x+s*w/2,.765,z,-s*Math.PI/2),()=>paño(g,0,0,0,1.016,.674,cristal,M.balustrade))
    const u=x+s*.737
    m.post(u,1.136,z,.018,.163,crema,M.porcelain,18)
    m.post(u,1.154,z,.152,.036,metal,M.chrome,9)
    m.post(u,1.306,z,.029,.259,crema,M.porcelain,18)
    for(let i=-1;i<=1;i++)for(const j of [-1,1])
      palmerita(m,u+i*.157,1.335,z+j*.08,s===1?caramelo:cacao)
    g.post(u,1.336,z,.123,.261,cristal,M.balustrade,18,.253)
    m.post(u,1.458,z,.011,.249,metal,M.chrome,18)
    m.ellipsoid(u,1.49,z,.044,.034,.044,oroViejo,M.metal,9,5)
  }
  m.box(x,1.309,z,.754,.341,.054,azul,M.porcelain)
  letters(m,'LA CÚPULA',[x,1.365,z+.03],[1,0],.627,.131,crema)
  letters(m,'GRANADA 41',[x,1.228,z+.03],[1,0],.459,.068,0xffcb80)

  const a=-3.151,b=-.885
  m.box(a,.188,b,.947,.376,.966,crema,M.porcelain)
  m.box(a,1.172,b-.481,.956,1.659,.057,0xccddd7,M.metal)
  for(const d of [-1,1]){
    m.box(a+.457*d,1.178,b+.467,.026,1.634,.032,metal,M.metal)
    g.at(pose(a+d*.456,1.164,b,-d*Math.PI/2),()=>paño(g,0,0,0,.933,1.604,cristal,M.balustrade))
  }
  paño(g,a,1.164,b+.482,.911,1.604,cristal,M.balustrade)
  for(let i=0;i<5;i++){
    const h=.379+.328*i
    m.box(a,h,b,.921,.022,.94,metal,M.metal)
    m.box(a,h-.015,b+.446,.891,.012,.02,luz,M.lamp)
    for(const d of [-1,1])tarta(m,a+.207*d,h+.011,b+.181,d>0?cacao:manteca,i)
  }
  m.box(a,1.992,b,.954,.081,.982,crema,M.porcelain)
}

const oroViejo=0xba804d

export function merienda(m,x,h,z){
  m.post(x-.187,h,z,.012,.16,crema,M.porcelain,16)
  milhojas(m,x-.187,h+.012,z,cacao)
  m.post(x+.158,h,z,.013,.099,crema,M.porcelain,15)
  m.post(x+.158,h+.013,z,.097,.046,azul,M.porcelain,16,.061)
  m.post(x+.158,h+.11,z,.003,.054,caramelo,M.plaster,14)
  m.tube([x+.209,h+.093,z],[x+.242,h+.085,z],.007,.007,azul,M.porcelain,6)
  m.tube([x+.242,h+.085,z],[x+.204,h+.042,z],.007,.007,azul,M.porcelain,6)
}
