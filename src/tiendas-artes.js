import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const crema=0xffefcf,negro=0x23232c,hueso=0xf5ede7,bronce=0xbd956d,rojo=0xcb3b32
const colores=[0xf1ba46,0x236074,0xa84b46,0x739c8e,0x64476a,0xe47551,0xe4c896,0x34446a]

function vinilo(m,x,y,z,r,color){
  const n=r>.237?24:11
  m.tube([x,y,z],[x,y,z+.022],r,r,negro,M.plain,n)
  m.tube([x,y,z+.023],[x,y,z+.031],r*.368,r*.368,color,M.plain,n)
}

// Las portadas reducidas del escaparate alternan discos y figuras
// geométricas. No dependen de fotos ni de texturas descargadas.
function cubetas(m,u,b,w,derecha){
  for(let j=0;j<3;j++){
    const d=w/8
    for(let i=0;i<8;i++){
      const x=u+(i-3.5)*d,y=b+(j+.53)*d,k=(i*3+j*5+(derecha?2:0))%8
      paño(m,x,y,.168,d-.029,d-.037,colores[k])
      if((i+j)%3===0)vinilo(m,x,y,.174,d*.361,colores[(k+5)%8])
      else {
        for(let l=0;l<=k%3;l++){
          paño(m,x-d*.323+l*d*.189,y,.178,d*.098,d*(.832-l*.19),colores[(k+l+4)%8])
        }
        paño(m,x+d*.118,y+d*.258,.183,d*.447,d*.062,crema)
      }
    }
    m.box(u,b+j*d,.183,w,.043,.107,bronce,M.iroko)
  }
}

export function discosFanzine(m,t,w,h,detalle){
  const y=h-.902,estante=(w-2.053)/2
  paño(m,0,h*.5-.166,.034,w,h+.332,negro,M.metal)
  paño(m,0,h-.424,.076,w-.101,.812,0xe4b958,M.metal)
  letters(m,'DISCOS FANZINE',[0,h-.403,.109],[1,0],w*.676,.507,negro)
  for(const s of [-1,1]){
    const x=s*(.867+estante/2)
    vinilo(m,s*(w/2-.514),h-.407,.112,.329,rojo)
    paño(m,x,y*.5+.147,.084,estante,y-.359,0x4f5657,M.window)
    paño(m,x,.269,.121,estante,.437,0xb35b3d,M.iroko)
    if(detalle){
      cubetas(m,x,.523,estante-.081,s===1)
      paño(m,x,y-.485,.144,estante-.036,.678,0x373738)
      for(let j=-1;j<2;j++)vinilo(m,x+j*.842,y-.482,.174,.259,colores[4+s*2+j])
      m.box(x,y-.162,.181,estante-.086,.058,.081,0xffedb5,M.lamp)
    }
    m.box(x,y-.878,.124,estante,.048,.098,crema,M.metal)
    m.box(s*.794,y/2,.112,.059,y,.139,bronce,M.metal)
  }
  paño(m,0,y*.5+.13,.088,1.492,y-.274,0x453531,M.workshops,[.031,.528,.242,.725])
  paño(m,0,y*.5+.112,.114,1.496,y-.267,0x544e4f,M.glass)
  m.box(.571,1.175,.179,.043,.688,.096,bronce,M.chrome)
  m.box(0,.154,.139,1.59,.131,.291,0xdfd5bd,M.marble)
  m.box(0,y-.167,.147,1.527,.106,.157,negro,M.metal)
  return true
}

export function complementos(m,t,w,h,detalle){
  const y=h-.863,n=t?3:2,d=w/n
  paño(m,0,h/2-.162,.039,w,h+.324,hueso,M.marble,[0,0,w/3,h/3])
  for(let j=0;j<n;j++){
    const u=d*(j+.5-n/2),puerta=t && j===0
    const base=puerta?.148:.387
    paño(m,u,(y+base)/2,.072,d-.157,y-base,negro,M.metal)
    paño(m,u,(y+base)/2,.084,d-.254,y-base-.109,0x564f45,M.window)
    if(!detalle)continue
    for(let k=0;k<3;k++){
      const x=u+(k-1)*d*.238
      m.box(x,base+.186,.134,d*.183,.297,.098,hueso,M.marble)
      if(!puerta)m.tube([x,base+.338,.126],[x,base+.634,.131],.118,.077,colores[1+2*k],M.plain,6)
    }
    if(puerta)m.box(u+.341,1.068,.159,.063,.563,.141,crema,M.chrome)
    m.box(u,y-.113,.114,d-.244,.053,.075,0xffe6c1,M.lamp)
  }
  letters(m,'DILÓ',[0,y+.397,.114],[1,0],Math.min(w*.65,2.067),.424,negro)
  if(t && detalle){
    m.box(w/2-.274,h-.364,.551,.047,.667,1.082,negro,M.metal)
    for(const s of [-1,1])letters(m,'DILÓ',[w/2-.274+s*.033,h-.364,.556],[0,-s],.947,.313,hueso)
  }
  return true
}

export function telefoniaLabra(m,t,w,h,detalle){
  const y=h-.832,azul=0x19364e
  paño(m,0,h/2-.133,.038,w,h+.266,azul,M.metal)
  letters(m,'LABRA TELECOM',[0,h-.412,.088],[1,0],w*.816,.392,crema)
  const d=w/3
  for(let i=-1;i<=1;i++){
    const u=d*i
    paño(m,u,y/2+.102,.066,d-.118,y-.223,0x476172,M.window)
    if(!detalle)continue
    if(i===1)m.box(u-.56,1.143,.121,.05,.611,.095,crema,M.chrome)
    else for(let j=0;j<4;j++){
      const x=u+(j-1.5)*.371
      m.box(x,.467,.116,.346,.816,.097,0xe0e7e8,M.plaster)
      paño(m,x,1.06,.144,.171,.353,negro)
      paño(m,x,1.071,.152,.147,.289,colores[j+2])
    }
  }
  return true
}
