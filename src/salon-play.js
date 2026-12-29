import { aro, pletina } from './estacion-forja.js'
import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xe6d6c1,antracita=0x262328,aluminio=0xbeb9b0,cristal=0x35373c
const teja=0x824c3b,granito=0xa98c75,verde=0xadd637,naranja=0xd54922,bronce=0x795738

function boton(m,x,y,z,r,detalle){
  if(detalle)aro(m,x+.017,y-.019,z,r,r*.244,bronce,16)
  aro(m,x,y,z+.019,r,r*.164,naranja,16)
  m.tri([x-r*.297,y-r*.594,z+.024],[x+r*.544,y,z+.024],[x-r*.297,y+r*.594,z+.024],naranja,M.metal)
}

function bandera(m,x,y){
  m.box(x,y,.442,.105,.651,.823,antracita,M.metal)
  for(const s of [-1,1])m.at(pose(x-s*.062,y,.468,s*Math.PI/2),()=>{
    paño(m,0,0,0,.699,.606,verde,M.lamp)
    letters(m,'C',[0,0,.014],[1,0],.572,.714,antracita)
    for(const k of [-1,1])for(let i=-2;i<=2;i++)paño(m,i*.074,k*.271,.024,.021,.063,antracita)
  })
}

// Los paneles y los seis círculos doblan la esquina sobre la entrada.
// Desde Lima se lee el nombre, desde Jaén se ve el rótulo del café.
function frentePlay(m,w,h,detalle,lima){
  paño(m,0,h/2-.186,.021,w,h+.526,teja,M.marble,[0,0,w/2.132,h/2.132])
  const s=lima?-1:1,esquina=-s*w/2,x=esquina+s*1.092,y=h-1.153
  const u=d=>esquina+s*d
  if(detalle){
    for(let i=1;i<8;i++)paño(m,0,h-i*.506,.035,w,.022,0x966147)
    for(let j=1;j<w;j+=1.128)paño(m,u(j),h/2,.035,.02,h,0x92624f)
  }
  paño(m,0,1.061,.046,w,.029,crema,M.metal)
  const alto=y-.407
  paño(m,x,alto/2-.13,.067,2.184,alto+.264,granito,M.granito,[0,0,1.517,1.72])
  if(!lima){
    const v=u(1.191)
    paño(m,v,alto/2,.089,1.355,alto,antracita,M.metal)
    paño(m,v,alto/2,.117,1.144,alto-.052,0x15191c,M.glass)
    if(detalle){
      paño(m,v+.388,alto/2,.132,.247,alto,0x435039,M.glass)
      m.box(v+.176,1.142,.159,.059,1.314,.066,aluminio,M.chrome)
      m.box(v,.052,.104,1.424,.121,.238,granito,M.granito)
      for(const k of [-1,1])m.box(v+k*.649,alto/2,.121,.125,alto,.116,0x948068,M.chrome)
      m.box(v,alto-.079,.146,1.297,.071,.061,cal,M.lamp)
    }
  }else if(detalle){
    paño(m,x,1.247,.084,2.183,.015,crema)
    m.box(u(.79),1.357,.101,.207,.335,.079,cal,M.metal)
  }
  m.box(x,y,.118,2.181,.778,.244,antracita,M.metal)
  paño(m,x,y,.254,2.084,.697,verde,M.lamp)
  for(let i=0;i<3;i++)boton(m,u(.498+i*.588),h-.466,.094,.259,detalle)
  if(lima){
    letters(m,'SALÓN DE JUEGO',[x,y+.118,.271],[1,0],1.953,.311,antracita)
    letters(m,'PLAY',[x,y-.143,.271],[1,0],1.318,.346,antracita)
    for(const d of [3.048,5.217,7.555]){
      const v=u(d)
      paño(m,v,1.91,.068,.919,1.267,antracita,M.metal)
      paño(m,v,1.923,.083,.796,1.133,0x2d2726,M.window)
      if(detalle)reja(m,v,1.915,.125,.819,1.162,antracita)
    }
    if(detalle)bandera(m,u(2.908),y)
  }else{
    m.quad([u(.948),y-.352,.263],[u(2.135),y-.352,.263],[u(2.135),y+.352,.263],[u(1.218),y+.352,.263],antracita)
    letters(m,'C',[u(1.791),y,.281],[1,0],.574,.63,verde,null,M.backlit)
    const v=u(3.964),a=h-.911
    m.box(v,a,.119,3.456,1.588,.236,bronce,M.metal)
    paño(m,v,a,.246,3.373,1.522,cal,M.plain)
    letters(m,'SALOON',[v-.489,a+.432,.266],[1,0],2.116,.584,bronce)
    letters(m,'PLAY',[v-.415,a-.056,.266],[1,0],1.796,.598,bronce)
    letters(m,'CAFÉ',[v-.124,a-.507,.266],[1,0],1.34,.375,bronce)
    boton(m,v+1.068,a+.054,.27,.473,detalle)
    if(detalle){
      for(const d of [.767,.828,.889])pletina(m,u(d),y-.345,u(d+.27),y+.345,.269,.032,antracita)
      bandera(m,u(5.934),y)
      m.box(u(5.021),1.186,.099,.366,.518,.096,cal,M.metal)
    }
  }
}

export function salonPlay(m,t,w,h,detalle){
  frentePlay(m,w,h,detalle,false)
  m.box(-w/2-.117,h-1.153,.119,.253,.774,.241,antracita,M.metal)
  m.box(-w/2+.037,(h-1.56)/2-.109,.052,.456,h-1.259,.387,granito,M.granito)
  if(detalle)paño(m,-w/2+.037,1.247,.254,.456,.016,crema)
  return true
}

export function edificioRestoy({m,i,w,y,nivel,top,plantas,detalle,cota}){
  const lima=i===7,esquina=lima || i===8,alto=top-nivel
  paño(m,0,(nivel+y)*.5,0,w,nivel-y,esquina?teja:0x867b73,M.marble,[0,0,w/2,1.825])
  if(lima){
    const suelo=cota(w/2)
    m.at(pose(0,suelo,0),()=>frentePlay(m,w,nivel-suelo-.063,detalle,true))
  }
  const d=esquina?.595:.194
  // Cornisa escalonada que cubre las dos caras y el portal retranqueado.
  for(let k=0;k<3;k++){
    const vuelo=d+.114*k
    m.box(0,nivel+.051+k*.112,vuelo/2,w+vuelo*.25,.108,vuelo,crema,M.marble)
  }
  paño(m,0,nivel+alto/2,0,w,alto,esquina?0xd4bea8:0x897f79,
    esquina?M.buffBrick:M.marble,[0,0,w/2.39,alto/2.39])
  const paso=(alto-.354)/(plantas-1)
  for(let j=0;j<plantas-1;j++){
    const v=nivel+.254+(j+.53)*paso
    if(lima || i===10){
      const n=lima?3:2
      for(let k=0;k<n;k++){
        const x=(k-(n-1)*.5)*w/n
        ventana(m,x,v,.039,lima?1.787:.803,1.543,aluminio,cristal,detalle,2)
      }
    }else if(i===8){
      paño(m,-w*.348,v,.024,w*.298,paso+.032,0x857979,M.marble)
      ventana(m,.733,v,.035,2.639,1.564,crema,cristal,detalle,3)
      if(j%3)paño(m,.733,v+.344,.183,2.484,.738,0xe5dac9,M.shutter,[0,0,2.41,.822])
    }
  }
  for(const a of [nivel+.298,top-.355])m.box(0,a,.185,w,.129,.421,cal,M.marble)
}
