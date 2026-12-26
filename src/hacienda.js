import { flag } from './brisa.js'
import { vuelo } from './escaparates-centro.js'
import { cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const granito=0x757579,piedra=0xa7a4a0,cal=0xf5e0bb,arena=0xd6ac78
const madera=0x654130,vidrio=0x465059,negro=0x292a2d,marfil=0xfff8eb
const lados=[-1,1]

// El balcón central avanza en curva sobre la portada de granito.
// Los dos mástiles nacen del vuelo, a los lados del escudo.
function presidencia(m,y,detalle){
  const tramo=a=>[1.593*Math.sin(a),y,1.173*Math.cos(a)+.21]
  for(let i=0;i<12;i++){
    const a=tramo((i-6)*.18),b=tramo((i-5)*.18)
    m.tri(a,b,[0,y,0],cal,M.marble,[0,1,0])
    m.tri([a[0],y-.263,a[2]],[b[0],y-.263,b[2]],[0,y-.263,0],arena,M.marble,[0,-1,0])
    m.quad(a,[a[0],y-.263,a[2]],[b[0],y-.263,b[2]],b,cal,M.marble)
    m.tube([a[0],y+.955,a[2]],[b[0],y+.955,b[2]],.047,.047,negro,M.metal,5)
    const n=detalle?2:1
    for(let k=0;k<n;k++){
      const [x,,z]=tramo((i-6+k/n)*.18)
      m.post(x,y,z,.949,.023,negro,M.metal,5)
      if(detalle)m.post(x,y+.282,z,.116,.052,negro,M.metal,5,.029)
    }
  }
  m.box(0,y-.132,.364,3.54,.268,.864,arena,M.marble)
  ventana(m,0,y+1.336,.168,1.925,2.647,madera,vidrio,detalle,2,true)
  m.box(0,y+3.062,.17,3.484,.202,.627,cal,M.marble)
  m.box(0,y+2.803,.175,2.994,.234,.491,arena,M.marble)
  m.ellipsoid(0,y+3.411,.326,.613,.561,.148,arena,M.marble,8,5)
  for(const s of lados){
    m.box(s*1.226,y+1.429,.163,.416,2.844,.419,cal,M.marble)
    const colores=s<0?[0xae1c29,0xffcb43,0xae1c29]:[0x168459,marfil,0x168459]
    m.at(pose(s*.727,y+.03,1.229,Math.PI*.5-s*.573),()=>{
      m.tube([0,0,0],[.736,3.468,0],.033,.021,negro,M.metal,6)
      m.at(pose(.717,3.357,0,0,0,-.209),()=>flag(m,0,0,0,1.379,1.016,colores,{stripe:s<0?.25:1/3}))
    })
    if(detalle){
      for(const h of [2.529,2.701,3.152])m.box(s*1.226,y+h,.235,.603,.098,.389,arena,M.marble)
      m.post(s*1.534,y+.032,.497,.634,.143,cal,M.marble,7,.074)
      m.ellipsoid(s*1.534,y+.698,.497,.114,.157,.114,arena,M.marble,7,4)
      for(let j=0;j<4;j++)m.ellipsoid(s*(.226+.157*j),y+3.55-j*.096,.449,.132,.122,.103,cal,M.marble,5,4)
    }
  }
}

function portada(m,base,detalle){
  cuarterones(m,0,base-.121,.137,2.717,3.177-base,0x42312a,detalle)
  for(const s of lados){
    const u=s*1.914
    m.box(u,(3.269+base)/2,.324,1.184,3.573-base,.753,granito,M.marble)
    for(let j=0;j<3;j++){
      const v=.433+j*1.03
      m.box(u,v,.709,1.08,.913,.158,piedra,M.marble)
      m.ellipsoid(u,v,.791,.368,.179,.053,0x484742,M.metal,10,5)
    }
    m.box(u,3.177,.524,1.201,.237,.739,piedra,M.marble)
    if(detalle){
      for(const t of lados)m.box(u+.283*t,3.513,.597,.152,.548,.566,piedra,M.marble)
      m.box(u+s*1.036,2.758,.231,.086,.293,.311,negro,M.metal)
      m.post(u+s*1.036,2.827,.457,.159,.119,marfil,M.lamp,7,.19)
      m.post(u+s*1.036,2.978,.457,.062,.223,negro,M.metal,7)
    }
  }
  m.box(0,3.48,.327,4.809,.823,.726,granito,M.marble)
  m.box(0,3.941,.374,5.51,.219,.988,piedra,M.marble)
  m.box(0,3.064,.367,3.012,.143,.816,piedra,M.marble)
  letters(m,'DELEGACIÓN DE HACIENDA',[0,3.489,.704],[1,0],2.652,.27,0xdacdb1)
  presidencia(m,4.694,detalle)
}

export function hacienda(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,0xe4c094,({i,w,wall,base,low})=>{
    wall()
    if(city.survey && i>10)return
    paño(m,0,(low+3.816)*.5,.018,w,3.816-low,granito,M.marble)
    for(const [y,d] of [[3.736,.443],[h-.807,.332],[h-.267,.774]])
      m.box(0,y,.048,w+.068,.199,d,cal,M.marble)
    if(detalle){
      for(let y=.248;y<3.632;y+=.509)paño(m,0,y,.035,w,.033,0x46474c)
      for(let j=.2;j<w;j+=.692)m.box(j-w*.5,h-.521,.138,.25,.348,.383,arena,M.marble)
    }
    const vano=(x,d,ancho=false)=>{
      ventana(m,x,2.063,.059,d,1.806,negro,vidrio,detalle,2,true)
      if(detalle)reja(m,x,2.061,.217,d+.083,1.875,negro)
      ventana(m,x,5.988,.068,d,2.622,madera,vidrio,detalle)
      ventana(m,x,9.169,.059,d*.811,1.281,arena,vidrio,detalle)
      if(!ancho)vuelo(m,x,4.714,d+.341,.286,cal,detalle)
      if(detalle)for(const y of [1.046,3.063,8.483])m.box(x,y,.111,d+.231,.127,.352,y>4?cal:piedra,M.marble)
    }
    if(i===frente){
      portada(m,base,detalle)
      for(const s of lados){
        const x=s*(w*.25+1.393)
        const paso=(w*.5-3.682)/2
        for(const t of lados)vano(x+t*paso*.5,1.853,true)
        vuelo(m,x,4.723,paso*2-.281,.721,cal,detalle)
      }
    }else if(w>3.517){
      const n=Math.max(1,Math.floor(w/3.24))
      for(let j=0;j<n;j++)vano(w*((j+.5)/n-.5),1.81)
    }
  })
}

// El frente blanco tapa sólo tres crujías. A la izquierda se ve la
// estructura oscura de las terrazas, que en el ático ocupa todo el ancho.
function habitaciones(m,w,h,detalle){
  const blanco=0xf5f2ee,aluminio=0xc4c5c6,dorado=0xdbaf54
  const izq=w*.357,der=w-izq,paso=(h-4.064)/6
  const alto=paso*5
  m.box(0,4.068+3*paso,.026,w,6*paso,.092,negro,M.metal)
  m.box(izq/2,4.064+alto/2,.339,der,alto,.609,blanco,M.plaster)
  if(detalle){
    for(let i=1;i<9;i++)paño(m,izq/2+der*(i/9-.5),4.064+alto/2,.657,.022,alto,aluminio)
    for(let j=1;j<25;j++)paño(m,izq/2,4.064+alto*j/25,.658,der,.023,aluminio)
  }
  for(let j=0;j<6;j++){
    const y=4.064+j*paso,atico=j===5
    const centro=atico?0:-der/2,largo=atico?w:izq
    if(!atico)for(let k=-1;k<=1;k++){
      const x=izq/2+der*k/3
      ventana(m,x,y+1.482,.677,der*.199,1.269,0x67696d,vidrio,detalle,2)
      if(detalle && (3*j+k)%4===0)paño(m,x,y+1.806,.726,der*.174,.467,0xd7d0bc,M.shutter)
    }
    const n=atico?5:2
    m.box(centro,y+.062,.412,largo,.197,.879,negro,M.metal)
    for(let k=0;k<n;k++){
      const x=centro+largo*((k+.5)/n-.5)
      ventana(m,x,y+1.264,.136,largo/n-.327,2.214,aluminio,vidrio,detalle,2)
      paño(m,x,y+.657,.828,largo/n-.052,.997,0x538087,M.glass)
      if(detalle){
        m.box(x,y+.652,.843,.025,.995,.038,aluminio,M.metal)
        m.box(x-largo/(2*n),y+.651,.825,.054,1.016,.087,aluminio,M.metal)
      }
    }
    m.box(centro,y+1.143,.825,largo,.052,.082,aluminio,M.metal)
    if(detalle)for(let k=0;k<2*n;k++)
      paño(m,centro+largo*(k/(2*n)-.5),y+paso-.217,.089,.02,.428,0x979696)
  }
  m.box(0,h-.091,.391,w+.18,.176,1.257,negro,M.metal)
  m.box(0,h+.062,.978,w+.186,.168,.127,0xa76559,M.metal)
  const nombre='COSTASOL',dx=Math.min(1.134,w*.079)
  for(let j=0;j<nombre.length;j++){
    const x=(j-3.5)*dx
    m.box(x,h+.578,.735,.046,1.036,.074,negro,M.metal)
    letters(m,nombre[j],[x,h+.782,.791],[1,0],dx*.714,1.355,dorado,null,M.backlit)
  }
  if(!detalle)return
  const x=w*.346
  m.box(x,6.573,.959,.24,4.947,.849,negro,M.metal)
  m.box(x,4.125,.959,.257,.114,.884,dorado,M.metal)
  for(const s of lados)for(let j=0;j<nombre.length;j++)
    letters(m,nombre[j],[x+.138*s,8.558-j*.573,.959],[0,-s],.718,.659,dorado,null,M.backlit)
}

export function costasol(m,b,city,detalle,frente){
  const dorado=0xeabc54,aluminio=0xc4c5c6
  return volumen(m,b,city,marfil,({i,w,wall,base,low})=>{
    wall()
    if(i!==frente)return
    paño(m,0,(low+3.916)/2,.036,w,3.916-low,negro,M.metal)
    cristalera(m,0,base,w-.49,3.34-base,aluminio,vidrio,detalle)
    if(detalle)for(const s of lados){
      const d=w/2-1.583
      const n=Math.max(2,Math.round(d/1.53))
      for(let j=0;j<n;j++){
        const x=s*(1.262+d*(j+.5)/n)
        for(const t of lados)paño(m,x+t*d*.313/n,(base+3.164)/2,.095,d*.299/n,3.036-base,
          0xe6e1d7,M.cloth,[0,0,.79,4.188])
      }
      m.box(s*w*.342,1.779,.157,2.139,.547,.042,negro,M.metal)
    }
    m.box(0,3.626,.385,w,.69,.879,negro,M.metal)
    letters(m,'HOTEL COSTASOL',[0,3.627,.846],[1,0],7.875,.789,dorado,null,M.backlit)
    if(detalle)for(const s of lados){
      const x=s*2.087
      maceta(m,x,base+.048,.422,.318,0x447740)
      m.post(x,base+.437,.422,.659,.055,madera,M.iroko,6)
      m.ellipsoid(x,base+1.217,.422,.347,.389,.347,0x386639,M.grass,8,5)
      letters(m,'PASEO 58',[s*w*.342,1.766,.204],[1,0],1.921,.355,marfil)
    }
    habitaciones(m,w,b.height,detalle)
  })
}
